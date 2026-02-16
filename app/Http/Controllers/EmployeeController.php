<?php

namespace App\Http\Controllers;

use App\Models\AuditLog;
use App\Models\Department;
use App\Models\Employee;
use App\Models\Position;
use App\Models\Role;
use App\Models\User;
use App\Policies\EmployeePolicy;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;

class EmployeeController extends Controller
{
    /**
     * Display employee list.
     */
    public function index(Request $request)
    {
        try {
            $user = $request->user();
            $userRole = $user->role?->role_name ?? 'Employee';

            $query = Employee::with(['user.role', 'department', 'position']);

            // Role-based filtering
            if (in_array($userRole, ['Manager', 'Manager/Supervisor'])) {
                // Managers can only see their direct reports
                $employee = $user->employee;
                if ($employee) {
                    $query->where('manager_id', $employee->employee_id);
                } else {
                    // If manager has no employee record, show no employees
                    $query->whereRaw('1 = 0');
                }
            }
            // HR Admin, System Admin, Top Management can see all employees (no additional filtering needed)

            // Search
            if ($request->filled('search')) {
                $search = $request->search;
                $query->where(function ($q) use ($search) {
                    $q->where('first_name', 'like', "%{$search}%")
                        ->orWhere('last_name', 'like', "%{$search}%")
                        ->orWhere('employee_code', 'like', "%{$search}%")
                        ->orWhereHas('user', function ($userQuery) use ($search) {
                            $userQuery->where('email', 'like', "%{$search}%");
                        });
                });
            }

            // Filter by department
            if ($request->filled('department_id')) {
                $query->where('department_id', $request->department_id);
            }

            // Filter by status
            if ($request->filled('status')) {
                $query->where('status', $request->status);
            }

            $employees = $query->orderBy('last_name')
                ->orderBy('first_name')
                ->paginate(15)
                ->through(fn ($emp) => $this->formatEmployee($emp));

            $departments = Department::orderBy('department_name')->get(['department_id', 'department_name']);

            return Inertia::render('management/employees/index', [
                'employees' => $employees,
                'departments' => $departments,
                'filters' => $request->only(['search', 'department_id', 'status']),
            ]);
        } catch (\Exception $e) {
            \Log::error('Error in EmployeeController@index: ' . $e->getMessage(), [
                'user_id' => $request->user()?->id,
                'user_role' => $request->user()?->role?->role_name,
                'filters' => $request->all(),
                'trace' => $e->getTraceAsString(),
            ]);

            return response()->json([
                'error' => 'Failed to load employees',
                'message' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Show create employee form.
     */
    public function create()
    {
        $user = auth()->user();
        if (!$user || (!$user->isHrAdmin() && !$user->isSystemAdmin())) {
            abort(403, 'You do not have permission to create employees.');
        }

        $departments = Department::orderBy('department_name')->get(['department_id', 'department_name']);
        $positions = Position::orderBy('position_name')->get(['position_id', 'position_name']);
        $roles = Role::orderBy('role_name')->get(['role_id', 'role_name']);

        return Inertia::render('management/employees/create', [
            'departments' => $departments,
            'positions' => $positions,
            'roles' => $roles,
        ]);
    }

    /**
     * Store a new employee.
     */
    public function store(Request $request)
    {
        $this->authorize('create', Employee::class);

        $validated = $request->validate([
            'first_name' => ['required', 'string', 'max:50'],
            'middle_initial' => ['nullable', 'string', 'max:5'],
            'last_name' => ['required', 'string', 'max:50'],
            'email' => ['required', 'email', 'unique:users,email', 'max:255'],
            'password' => ['required', 'confirmed', Password::defaults()],
            'address' => ['nullable', 'string', 'max:500'],
            'phone' => ['nullable', 'string', 'max:20'],
            'department_id' => ['required', 'exists:departments,department_id'],
            'position_id' => ['nullable', 'exists:positions,position_id'],
            'role_id' => ['required', 'exists:roles,role_id'],
            'job_title' => ['nullable', 'string', 'max:100'],
            'date_of_joining' => ['nullable', 'date'],
        ]);

        DB::beginTransaction();

        try {
            // Create user account
            $user = User::create([
                'name' => trim($validated['first_name'].' '.($validated['middle_initial'] ?? '').' '.$validated['last_name']),
                'email' => $validated['email'],
                'password' => Hash::make($validated['password']),
                'role_id' => $validated['role_id'],
                'status' => 'active',
                'email_verified_at' => now(),
            ]);

            // Generate employee code
            $employeeCode = $this->generateEmployeeCode();

            // Create employee record
            $employee = Employee::create([
                'user_id' => $user->id,
                'employee_code' => $employeeCode,
                'first_name' => $validated['first_name'],
                'middle_initial' => $validated['middle_initial'] ?? null,
                'last_name' => $validated['last_name'],
                'department_id' => $validated['department_id'],
                'position_id' => $validated['position_id'] ?? null,
                'job_title' => $validated['job_title'] ?? 'Employee',
                'date_of_joining' => $validated['date_of_joining'] ?? now(),
                'phone' => $validated['phone'] ?? null,
                'address' => $validated['address'] ?? null,
                'status' => 'active',
                'leave_balance' => 15.00,
            ]);

            // Log the creation
            $this->logAudit('create', 'employees', $employee->employee_id, null, [
                'employee_code' => $employeeCode,
                'name' => $user->name,
                'email' => $validated['email'],
                'department_id' => $validated['department_id'],
                'role_id' => $validated['role_id'],
            ]);

            DB::commit();

            return redirect()->route('management.employees.index')
                ->with('success', "Employee {$user->name} created successfully with ID: {$employeeCode}");

        } catch (\Exception $e) {
            DB::rollBack();

            return back()->withErrors([
                'error' => 'Failed to create employee: '.$e->getMessage(),
            ])->withInput();
        }
    }

    /**
     * Show employee details.
     */
    public function show(Employee $employee)
    {
        $this->authorize('view', $employee);

        $employee->load(['user.role', 'department', 'position', 'manager']);

        return Inertia::render('management/employees/show', [
            'employee' => $this->formatEmployee($employee, true),
        ]);
    }

    /**
     * Show edit employee form.
     */
    public function edit(Employee $employee)
    {
        $this->authorize('update', $employee);

        $employee->load(['user.role', 'department', 'position']);

        $departments = Department::orderBy('department_name')->get(['department_id', 'department_name']);
        $positions = Position::orderBy('position_name')->get(['position_id', 'position_name']);
        $roles = Role::orderBy('role_name')->get(['role_id', 'role_name']);

        return Inertia::render('management/employees/edit', [
            'employee' => $this->formatEmployee($employee, true),
            'departments' => $departments,
            'positions' => $positions,
            'roles' => $roles,
        ]);
    }

    /**
     * Update an employee.
     */
    public function update(Request $request, Employee $employee)
    {
        $this->authorize('update', $employee);

        $validated = $request->validate([
            'first_name' => ['required', 'string', 'max:50'],
            'middle_initial' => ['nullable', 'string', 'max:5'],
            'last_name' => ['required', 'string', 'max:50'],
            'address' => ['nullable', 'string', 'max:500'],
            'phone' => ['nullable', 'string', 'max:20'],
            'department_id' => ['required', 'exists:departments,department_id'],
            'position_id' => ['nullable', 'exists:positions,position_id'],
            'job_title' => ['nullable', 'string', 'max:100'],
            'status' => ['required', 'in:active,inactive,terminated'],
        ]);

        $oldValues = [
            'first_name' => $employee->first_name,
            'middle_initial' => $employee->middle_initial,
            'last_name' => $employee->last_name,
            'department_id' => $employee->department_id,
            'position_id' => $employee->position_id,
            'status' => $employee->status,
        ];

        DB::beginTransaction();

        try {
            // Update employee
            $employee->update([
                'first_name' => $validated['first_name'],
                'middle_initial' => $validated['middle_initial'] ?? null,
                'last_name' => $validated['last_name'],
                'department_id' => $validated['department_id'],
                'position_id' => $validated['position_id'] ?? null,
                'job_title' => $validated['job_title'] ?? $employee->job_title,
                'phone' => $validated['phone'] ?? null,
                'address' => $validated['address'] ?? null,
                'status' => $validated['status'],
            ]);

            // Update user name
            if ($employee->user) {
                $employee->user->update([
                    'name' => trim($validated['first_name'].' '.($validated['middle_initial'] ?? '').' '.$validated['last_name']),
                    'status' => $validated['status'] === 'active' ? 'active' : 'inactive',
                ]);
            }

            // Log the update
            $this->logAudit('update', 'employees', $employee->employee_id, $oldValues, $validated);

            DB::commit();

            return redirect()->route('management.employees.index')
                ->with('success', 'Employee updated successfully.');

        } catch (\Exception $e) {
            DB::rollBack();

            return back()->withErrors([
                'error' => 'Failed to update employee: '.$e->getMessage(),
            ])->withInput();
        }
    }

    /**
     * Delete an employee.
     */
    public function destroy(Employee $employee)
    {
        $this->authorize('delete', $employee);

        $employeeName = $employee->first_name.' '.$employee->last_name;

        DB::beginTransaction();

        try {
            // Log before deletion
            $this->logAudit('delete', 'employees', $employee->employee_id, [
                'employee_code' => $employee->employee_code,
                'name' => $employeeName,
            ], null);

            // Soft delete by setting status
            $employee->update(['status' => 'terminated']);

            if ($employee->user) {
                $employee->user->update(['status' => 'inactive']);
            }

            DB::commit();

            return redirect()->route('management.employees.index')
                ->with('success', "Employee {$employeeName} has been deactivated.");

        } catch (\Exception $e) {
            DB::rollBack();

            return back()->withErrors([
                'error' => 'Failed to deactivate employee: '.$e->getMessage(),
            ]);
        }
    }

    /**
     * Generate unique employee code.
     */
    private function generateEmployeeCode(): string
    {
        $prefix = 'EMP';
        $year = date('Y');

        $lastEmployee = Employee::where('employee_code', 'like', "{$prefix}{$year}%")
            ->orderBy('employee_code', 'desc')
            ->first();

        if ($lastEmployee) {
            $lastNumber = (int) substr($lastEmployee->employee_code, -4);
            $newNumber = $lastNumber + 1;
        } else {
            $newNumber = 1;
        }

        return $prefix.$year.str_pad($newNumber, 4, '0', STR_PAD_LEFT);
    }

    /**
     * Format employee for response.
     */
    private function formatEmployee(Employee $employee, bool $detailed = false): array
    {
        $data = [
            'employee_id' => $employee->employee_id,
            'employee_code' => $employee->employee_code,
            'first_name' => $employee->first_name,
            'middle_initial' => $employee->middle_initial,
            'last_name' => $employee->last_name,
            'full_name' => trim($employee->first_name.' '.($employee->middle_initial ?? '').' '.$employee->last_name),
            'email' => $employee->user?->email,
            'phone' => $employee->phone,
            'address' => $employee->address,
            'department_id' => $employee->department_id,
            'department' => $employee->department ? ['department_name' => $employee->department->department_name] : null,
            'position_id' => $employee->position_id,
            'position' => $employee->position ? ['position_name' => $employee->position->position_name] : null,
            'job_title' => $employee->job_title,
            'status' => $employee->status,
            'date_of_joining' => $employee->date_of_joining?->format('Y-m-d'),
            'role_id' => $employee->user?->role_id,
            'role' => $employee->user?->role?->role_name,
        ];

        if ($detailed) {
            $data['leave_balance'] = $employee->leave_balance;
            $data['manager'] = $employee->manager ? [
                'employee_id' => $employee->manager->employee_id,
                'name' => $employee->manager->first_name.' '.$employee->manager->last_name,
            ] : null;
            $data['created_at'] = $employee->created_at?->format('Y-m-d H:i:s');
            $data['updated_at'] = $employee->updated_at?->format('Y-m-d H:i:s');
        }

        return $data;
    }

    /**
     * Log audit action.
     */
    private function logAudit(string $action, string $entity, int $entityId, ?array $oldValues, ?array $newValues): void
    {
        try {
            AuditLog::create([
                'user_id' => auth()->id(),
                'action' => $action,
                'entity' => $entity,
                'entity_id' => $entityId,
                'old_values' => $oldValues,
                'new_values' => $newValues,
                'ip_address' => request()->ip(),
                'user_agent' => request()->userAgent(),
                'timestamp' => now(),
            ]);
        } catch (\Exception $e) {
            \Illuminate\Support\Facades\Log::warning('Failed to log audit: '.$e->getMessage());
        }
    }
}
