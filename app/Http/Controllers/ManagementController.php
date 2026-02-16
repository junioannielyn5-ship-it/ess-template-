<?php

namespace App\Http\Controllers;

use App\Models\Department;
use App\Models\Employee;
use App\Models\Position;
use App\Models\Request as RequestModel;
use App\Models\Role;
use Carbon\Carbon;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class ManagementController extends Controller
{
    use AuthorizesRequests;

    /**
     * Display the employee directory.
     */
    public function index(Request $request)
    {
        $this->authorize('viewAny', Employee::class);

        $query = Employee::with(['user', 'department', 'position', 'manager']);

        // Search functionality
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

        // Filter by position
        if ($request->filled('position_id')) {
            $query->where('position_id', $request->position_id);
        }

        // Filter by role
        if ($request->filled('role_id')) {
            $query->whereHas('user', function ($q) use ($request) {
                $q->where('role_id', $request->role_id);
            });
        }

        // Filter by status
        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        $employees = $query->orderBy('first_name')
            ->orderBy('last_name')
            ->paginate(20)
            ->through(function ($employee) {
                return [
                    'employee_id' => $employee->employee_id,
                    'employee_code' => $employee->employee_code,
                    'first_name' => $employee->first_name,
                    'last_name' => $employee->last_name,
                    'full_name' => $employee->first_name.' '.$employee->last_name,
                    'email' => $employee->user?->email ?? null,
                    'job_title' => $employee->job_title,
                    'position' => $employee->position?->position_name,
                    'position_id' => $employee->position_id,
                    'department' => $employee->department?->department_name,
                    'department_id' => $employee->department_id,
                    'role' => $employee->user?->role?->role_name ?? null,
                    'role_id' => $employee->user?->role_id ?? null,
                    'status' => $employee->status,
                    'date_of_joining' => $employee->date_of_joining?->format('Y-m-d'),
                    'phone' => $employee->phone,
                ];
            });

        $departments = Department::orderBy('department_name')->get(['department_id', 'department_name']);
        $positions = Position::orderBy('position_name')->get(['position_id', 'position_name']);
        $roles = Role::orderBy('role_name')->get(['role_id', 'role_name']);

        return Inertia::render('management/index', [
            'employees' => $employees,
            'departments' => $departments,
            'positions' => $positions,
            'roles' => $roles,
            'filters' => $request->only(['search', 'department_id', 'position_id', 'role_id', 'status']),
        ]);
    }

    /**
     * Display the HR Dashboard.
     */
    public function hrDashboard()
    {
        $stats = [
            'total_employees' => Employee::count(),
            'pending_requests' => \App\Models\Request::where('status', 'submitted')->count(),
            'active_announcements' => \App\Models\Announcement::where('is_active', true)->count(),
            'departments_count' => Department::count(),
            'positions_count' => Position::count(),
        ];

        return Inertia::render('hr/index', [
            'stats' => $stats,
        ]);
    }

    /**
     * Display the Manager Dashboard.
     */
    public function dashboard(Request $request)
    {
        $user = $request->user();
        $employee = $user->employee;
        $roleName = $user->role?->role_name ?? 'Employee';

        // Get team members (direct reports for managers)
        $teamMembers = collect();
        if ($roleName === 'Manager' && $employee) {
            $teamMembers = Employee::where('manager_id', $employee->employee_id)
                ->where('status', 'active')
                ->with('department')
                ->get();
        }

        // Get pending requests from team
        $pendingRequests = RequestModel::with(['requestType', 'employee'])
            ->whereIn('status', ['submitted', 'pending'])
            ->when($roleName === 'Manager' && $employee, function ($query) use ($employee) {
                $query->whereHas('employee', function ($q) use ($employee) {
                    $q->where('manager_id', $employee->employee_id);
                });
            })
            ->orderBy('submitted_at', 'desc')
            ->limit(10)
            ->get();

        // Get recent approvals/rejections from team
        $recentActions = RequestModel::with(['requestType', 'employee'])
            ->whereIn('status', ['approved', 'rejected'])
            ->when($roleName === 'Manager' && $employee, function ($query) use ($employee) {
                $query->whereHas('employee', function ($q) use ($employee) {
                    $q->where('manager_id', $employee->employee_id);
                });
            })
            ->orderBy('last_updated_at', 'desc')
            ->limit(10)
            ->get();

        // Get approval workflow stats
        $workflowStats = [
            'pending_approvals' => $pendingRequests->count(),
            'approved_this_month' => RequestModel::where('status', 'approved')
                ->whereMonth('last_updated_at', now()->month)
                ->whereYear('last_updated_at', now()->year)
                ->when($roleName === 'Manager' && $employee, function ($query) use ($employee) {
                    $query->whereHas('employee', function ($q) use ($employee) {
                        $q->where('manager_id', $employee->employee_id);
                    });
                })
                ->count(),
            'rejected_this_month' => RequestModel::where('status', 'rejected')
                ->whereMonth('last_updated_at', now()->month)
                ->whereYear('last_updated_at', now()->year)
                ->when($roleName === 'Manager' && $employee, function ($query) use ($employee) {
                    $query->whereHas('employee', function ($q) use ($employee) {
                        $q->where('manager_id', $employee->employee_id);
                    });
                })
                ->count(),
            'avg_approval_time' => $this->calculateAverageApprovalTime($employee, $roleName),
        ];

        return Inertia::render('manager/index', [
            'teamMembers' => $teamMembers,
            'pendingRequests' => $pendingRequests,
            'recentActions' => $recentActions,
            'workflowStats' => $workflowStats,
        ]);
    }

    /**
     * Display the Top Management Dashboard.
     */
    public function topManagementDashboard()
    {
        $stats = [
            'totalEmployees' => Employee::count(),
            'activeEmployees' => Employee::where('status', 'active')->count(),
            'totalDepartments' => Department::count(),
            'totalRequests' => RequestModel::count(),
            'pendingApprovals' => RequestModel::where('status', 'pending')->count(),
            'approvedThisMonth' => RequestModel::where('status', 'approved')
                ->whereMonth('created_at', now()->month)
                ->whereYear('created_at', now()->year)
                ->count(),
            'rejectedThisMonth' => RequestModel::where('status', 'rejected')
                ->whereMonth('created_at', now()->month)
                ->whereYear('created_at', now()->year)
                ->count(),
            'departmentStats' => Department::withCount(['employees', 'employees as request_count' => function ($query) {
                $query->join('requests', 'employees.employee_id', '=', 'requests.employee_id')
                      ->where('requests.created_at', '>=', now()->startOfMonth());
            }])->get(['department_id', 'department_name', 'employee_count', 'request_count']),
            'monthlyTrends' => [
                'employees' => Employee::whereMonth('created_at', now()->month)
                    ->whereYear('created_at', now()->year)
                    ->count(),
                'requests' => RequestModel::whereMonth('created_at', now()->month)
                    ->whereYear('created_at', now()->year)
                    ->count(),
                'approvals' => RequestModel::where('status', 'approved')
                    ->whereMonth('last_updated_at', now()->month)
                    ->whereYear('last_updated_at', now()->year)
                    ->count(),
            ],
        ];

        return Inertia::render('top-management/index', [
            'stats' => $stats,
        ]);
    }

    /**
     * Calculate average approval time for team requests.
     */
    private function calculateAverageApprovalTime($employee, $roleName)
    {
        $query = RequestModel::where('status', 'approved')
            ->whereNotNull('submitted_at')
            ->whereNotNull('last_updated_at');

        if ($roleName === 'Manager' && $employee) {
            $query->whereHas('employee', function ($q) use ($employee) {
                $q->where('manager_id', $employee->employee_id);
            });
        }

        $requests = $query->get();

        if ($requests->isEmpty()) {
            return 0;
        }

        $totalHours = 0;
        foreach ($requests as $request) {
            $submitted = Carbon::parse($request->submitted_at);
            $approved = Carbon::parse($request->last_updated_at);
            $totalHours += $submitted->diffInHours($approved);
        }

        return round($totalHours / $requests->count(), 1);
    }

    /**
     * Show the departments management page.
     */
    public function departments(Request $request)
    {
        $this->authorize('manageMasterData', Department::class);

        $departments = Department::withCount('employees')
            ->orderBy('department_name')
            ->paginate(20);

        return Inertia::render('management/departments', [
            'departments' => $departments,
        ]);
    }

    /**
     * Store a new department.
     */
    public function storeDepartment(Request $request)
    {
        $this->authorize('manageMasterData', Department::class);

        $validated = $request->validate([
            'department_name' => ['required', 'string', 'max:255', 'unique:departments,department_name'],
            'description' => ['nullable', 'string', 'max:1000'],
        ]);

        Department::create($validated);

        return redirect()->back()->with('success', 'Department created successfully.');
    }

    /**
     * Update a department.
     */
    public function updateDepartment(Request $request, Department $department)
    {
        $this->authorize('manageMasterData', Department::class);

        $validated = $request->validate([
            'department_name' => ['required', 'string', 'max:255', Rule::unique('departments')->ignore($department->department_id, 'department_id')],
            'description' => ['nullable', 'string', 'max:1000'],
        ]);

        $department->update($validated);

        return redirect()->back()->with('success', 'Department updated successfully.');
    }

    /**
     * Delete a department.
     */
    public function destroyDepartment(Department $department)
    {
        $this->authorize('manageMasterData', Department::class);

        // Check if department has employees
        if ($department->employees()->count() > 0) {
            return redirect()->back()->withErrors(['error' => 'Cannot delete department with active employees.']);
        }

        $department->delete();

        return redirect()->back()->with('success', 'Department deleted successfully.');
    }

    /**
     * Show the roles management page.
     */
    public function roles(Request $request)
    {
        $this->authorize('manageMasterData', Role::class);

        $roles = Role::withCount('users')
            ->orderBy('role_name')
            ->paginate(20);

        return Inertia::render('management/roles', [
            'roles' => $roles,
        ]);
    }

    /**
     * Store a new role.
     */
    public function storeRole(Request $request)
    {
        $this->authorize('manageMasterData', Role::class);

        $validated = $request->validate([
            'role_name' => ['required', 'string', 'max:255', 'unique:roles,role_name'],
            'description' => ['nullable', 'string', 'max:1000'],
        ]);

        Role::create($validated);

        return redirect()->back()->with('success', 'Role created successfully.');
    }

    /**
     * Update a role.
     */
    public function updateRole(Request $request, Role $role)
    {
        $this->authorize('manageMasterData', Role::class);

        $validated = $request->validate([
            'role_name' => ['required', 'string', 'max:255', Rule::unique('roles')->ignore($role->role_id, 'role_id')],
            'description' => ['nullable', 'string', 'max:1000'],
        ]);

        $role->update($validated);

        return redirect()->back()->with('success', 'Role updated successfully.');
    }

    /**
     * Delete a role.
     */
    public function destroyRole(Role $role)
    {
        $this->authorize('manageMasterData', Role::class);

        // Check if role has users
        if ($role->users()->count() > 0) {
            return redirect()->back()->withErrors(['error' => 'Cannot delete role with active users.']);
        }

        $role->delete();

        return redirect()->back()->with('success', 'Role deleted successfully.');
    }

    /**
     * Show the positions management page.
     */
    public function positions(Request $request)
    {
        $this->authorize('manageMasterData', Position::class);

        $positions = Position::withCount('employees')
            ->orderBy('position_name')
            ->paginate(20);

        return Inertia::render('management/positions', [
            'positions' => $positions,
        ]);
    }

    /**
     * Store a new position.
     */
    public function storePosition(Request $request)
    {
        $this->authorize('manageMasterData', Position::class);

        $validated = $request->validate([
            'position_name' => ['required', 'string', 'max:100', 'unique:positions,position_name'],
            'description' => ['nullable', 'string', 'max:1000'],
            'salary_level' => ['nullable', 'string', 'max:50'],
        ]);

        Position::create($validated);

        return redirect()->back()->with('success', 'Position created successfully.');
    }

    /**
     * Update a position.
     */
    public function updatePosition(Request $request, Position $position)
    {
        $this->authorize('manageMasterData', Position::class);

        $validated = $request->validate([
            'position_name' => ['required', 'string', 'max:100', Rule::unique('positions')->ignore($position->position_id, 'position_id')],
            'description' => ['nullable', 'string', 'max:1000'],
            'salary_level' => ['nullable', 'string', 'max:50'],
        ]);

        $position->update($validated);

        return redirect()->back()->with('success', 'Position updated successfully.');
    }

    /**
     * Delete a position.
     */
    public function destroyPosition(Position $position)
    {
        $this->authorize('manageMasterData', Position::class);

        // Check if position has employees
        if ($position->employees()->count() > 0) {
            return redirect()->back()->withErrors(['error' => 'Cannot delete position with active employees.']);
        }

        $position->delete();

        return redirect()->back()->with('success', 'Position deleted successfully.');
    }
}
