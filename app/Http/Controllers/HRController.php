<?php

namespace App\Http\Controllers;

use App\Models\Announcement;
use App\Models\Department;
use App\Models\Employee;
use App\Models\Position;
use App\Models\Request as RequestModel;
use App\Models\RequestType;
use App\Models\Role;
use App\Services\HRService;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;

class HRController extends Controller
{
    use AuthorizesRequests;

    protected HRService $hrService;

    public function __construct(HRService $hrService)
    {
        $this->hrService = $hrService;
    }

    /**
     * Display the HR Dashboard.
     */
    public function dashboard()
    {
        $stats = $this->hrService->getDashboardStats();

        return Inertia::render('hr/index', [
            'stats' => $stats,
        ]);
    }

    /**
     * Display the employee directory.
     */
    public function employees(Request $request)
    {
        $this->authorize('viewAny', Employee::class);

        $employees = $this->hrService->getEmployees(
            $request->only(['search', 'department_id', 'position_id', 'role_id', 'status'])
        );

        $departments = Department::orderBy('department_name')->get(['department_id', 'department_name']);
        $positions = Position::orderBy('position_name')->get(['position_id', 'position_name']);

        return Inertia::render('hr/employees', [
            'employees' => $employees,
            'departments' => $departments,
            'positions' => $positions,
            'filters' => $request->only(['search', 'department_id', 'position_id', 'role_id', 'status']),
        ]);
    }

    /**
     * Show form to create a new employee.
     */
    public function createEmployee()
    {
        $this->authorize('create', Employee::class);

        $departments = Department::orderBy('department_name')->get(['department_id', 'department_name']);
        $positions = Position::orderBy('position_name')->get(['position_id', 'position_name']);
        $roles = Role::orderBy('role_name')->get(['role_id', 'role_name']);
        $managers = Employee::with('user')
            ->whereHas('user', function ($query) {
                $query->whereHas('role', function ($q) {
                    $q->whereIn('role_name', ['Manager', 'HR Admin', 'System Admin']);
                });
            })
            ->get()
            ->map(fn ($emp) => [
                'employee_id' => $emp->employee_id,
                'full_name' => $emp->first_name.' '.$emp->last_name,
            ]);

        return Inertia::render('hr/employees/create', [
            'departments' => $departments,
            'positions' => $positions,
            'roles' => $roles,
            'managers' => $managers,
        ]);
    }

    /**
     * Store a new employee.
     */
    public function storeEmployee(Request $request)
    {
        $this->authorize('create', Employee::class);

        $validated = $request->validate([
            'first_name' => ['required', 'string', 'max:100'],
            'last_name' => ['required', 'string', 'max:100'],
            'email' => ['required', 'email', 'unique:users,email'],
            'phone' => ['nullable', 'string', 'max:20'],
            'employee_code' => ['required', 'string', 'max:50', 'unique:employees,employee_code'],
            'job_title' => ['nullable', 'string', 'max:100'],
            'department_id' => ['required', 'exists:departments,department_id'],
            'position_id' => ['required', 'exists:positions,position_id'],
            'role_id' => ['required', 'exists:roles,role_id'],
            'manager_id' => ['nullable', 'exists:employees,employee_id'],
            'date_of_joining' => ['required', 'date'],
            'address' => ['nullable', 'string', 'max:500'],
        ]);

        $employee = $this->hrService->createEmployee($validated);

        return redirect()->route('hr.employees')
            ->with('success', 'Employee created successfully. Default password is "password".');
    }

    /**
     * Display the request queue for HR.
     */
    public function requests(Request $request)
    {
        try {
            $requests = $this->hrService->getRequests(
                $request->only(['search', 'status', 'request_type_id', 'priority'])
            );

            $requestTypes = RequestType::orderBy('type_name')->get(['request_type_id', 'type_name']);

            $stats = $this->hrService->getRequestStats();

            return Inertia::render('hr/requests', [
                'requests' => $requests,
                'requestTypes' => $requestTypes,
                'stats' => $stats,
                'filters' => $request->only(['search', 'status', 'request_type_id', 'priority']),
            ]);
        } catch (\Exception $e) {
            Log::error('HR Requests Error: ' . $e->getMessage(), [
                'trace' => $e->getTraceAsString(),
                'user_id' => Auth::id(),
            ]);

            return redirect()->back()->withErrors([
                'error' => 'An error occurred while loading requests. Please try again.',
            ]);
        }
    }

    /**
     * Approve a request.
     */
    public function approveRequest(Request $request, RequestModel $requestModel)
    {
        $validated = $request->validate([
            'comments' => ['nullable', 'string', 'max:1000'],
        ]);

        $this->hrService->processRequest($requestModel, 'approved', $validated['comments'] ?? null);

        return redirect()->back()->with('success', 'Request approved successfully.');
    }

    /**
     * Reject a request.
     */
    public function rejectRequest(Request $request, RequestModel $requestModel)
    {
        $validated = $request->validate([
            'comments' => ['required', 'string', 'max:1000'],
        ]);

        $this->hrService->processRequest($requestModel, 'rejected', $validated['comments']);

        return redirect()->back()->with('success', 'Request rejected.');
    }

    /**
     * Display announcements management.
     */
    public function announcements(Request $request)
    {
        $this->authorize('viewAny', Announcement::class);

        $announcements = $this->hrService->getAnnouncements(
            $request->only(['search', 'status', 'category'])
        );

        $stats = $this->hrService->getAnnouncementStats();

        return Inertia::render('hr/announcements', [
            'announcements' => $announcements,
            'stats' => $stats,
            'filters' => $request->only(['search', 'status', 'category']),
        ]);
    }

    /**
     * Store a new announcement.
     */
    public function storeAnnouncement(Request $request)
    {
        $this->authorize('manageMasterData', Announcement::class);

        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'message' => ['required', 'string'],
            'target_type' => ['required', 'string', 'in:all,department,role'],
            'is_active' => ['boolean'],
        ]);

        $this->hrService->createAnnouncement($validated);

        return redirect()->back()->with('success', 'Announcement created successfully.');
    }

    /**
     * Toggle announcement active status.
     */
    public function toggleAnnouncementActive(Announcement $announcement)
    {
        $this->authorize('manageMasterData', Announcement::class);

        $announcement->update([
            'is_active' => ! $announcement->is_active,
            'published_at' => ! $announcement->is_active ? now() : $announcement->published_at,
        ]);

        return redirect()->back()->with('success', 'Announcement status updated.');
    }

    /**
     * Delete an announcement.
     */
    public function deleteAnnouncement(Announcement $announcement)
    {
        $this->authorize('manageMasterData', Announcement::class);

        $announcement->delete();

        return redirect()->back()->with('success', 'Announcement deleted.');
    }

    /**
     * Display HR reports overview.
     */
    public function reports()
    {
        $summary = $this->hrService->getReportSummary();

        return Inertia::render('hr/reports', [
            'summary' => $summary,
        ]);
    }

    /**
     * Display employee analytics reports.
     */
    public function employeeReports()
    {
        $analytics = $this->hrService->getEmployeeAnalytics();

        return Inertia::render('hr/reports/employees', [
            'analytics' => $analytics,
        ]);
    }

    /**
     * Display department statistics reports.
     */
    public function departmentReports()
    {
        $statistics = $this->hrService->getDepartmentStatistics();

        return Inertia::render('hr/reports/departments', [
            'statistics' => $statistics,
        ]);
    }

    /**
     * Display attendance reports.
     */
    public function attendanceReports()
    {
        $attendance = $this->hrService->getAttendanceReports();

        return Inertia::render('hr/reports/attendance', [
            'attendance' => $attendance,
        ]);
    }

    /**
     * Display custom reports builder.
     */
    public function customReports(Request $request)
    {
        $departments = Department::orderBy('department_name')->get(['department_id', 'department_name']);
        $positions = Position::orderBy('position_name')->get(['position_id', 'position_name']);

        $reportData = [];
        if ($request->hasAny(['department_id', 'position_id', 'status', 'date_from', 'date_to'])) {
            $reportData = $this->hrService->getCustomReportData($request->only([
                'department_id', 'position_id', 'status', 'date_from', 'date_to'
            ]));
        }

        return Inertia::render('hr/reports/custom', [
            'departments' => $departments,
            'positions' => $positions,
            'reportData' => $reportData,
            'filters' => $request->only(['department_id', 'position_id', 'status', 'date_from', 'date_to']),
        ]);
    }

    /**
     * Export employees to CSV.
     */
    public function exportEmployees(Request $request)
    {
        $employees = $this->hrService->getEmployeesForExport(
            $request->only(['search', 'department_id', 'position_id', 'status'])
        );

        $headers = [
            'Content-Type' => 'text/csv',
            'Content-Disposition' => 'attachment; filename="employees_'.date('Y-m-d').'.csv"',
        ];

        $callback = function () use ($employees) {
            $file = fopen('php://output', 'w');

            // Header row
            fputcsv($file, [
                'Employee Code',
                'First Name',
                'Last Name',
                'Email',
                'Phone',
                'Department',
                'Position',
                'Job Title',
                'Status',
                'Date of Joining',
            ]);

            // Data rows
            foreach ($employees as $emp) {
                fputcsv($file, [
                    $emp->employee_code,
                    $emp->first_name,
                    $emp->last_name,
                    $emp->user?->email ?? '',
                    $emp->phone ?? '',
                    $emp->department?->department_name ?? '',
                    $emp->position?->position_name ?? '',
                    $emp->job_title ?? '',
                    $emp->status,
                    $emp->date_of_joining?->format('Y-m-d') ?? '',
                ]);
            }

            fclose($file);
        };

        return response()->stream($callback, 200, $headers);
    }
}
