<?php

namespace App\Services;

use App\Models\Announcement;
use App\Models\AuditLog;
use App\Models\Department;
use App\Models\Employee;
use App\Models\Position;
use App\Models\Request as RequestModel;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;

class HRService
{
    /**
     * Get dashboard statistics for HR.
     */
    public function getDashboardStats(): array
    {
        return [
            'total_employees' => Employee::where('status', 'active')->count(),
            'pending_requests' => RequestModel::whereIn('status', ['submitted', 'pending'])->count(),
            'active_announcements' => Announcement::where('is_active', true)->count(),
            'departments_count' => Department::count(),
            'positions_count' => Position::count(),
        ];
    }

    /**
     * Get employees with filters and pagination.
     */
    public function getEmployees(array $filters): LengthAwarePaginator
    {
        $query = Employee::with(['user', 'department', 'position', 'manager']);

        // Search functionality
        if (! empty($filters['search'])) {
            $search = $filters['search'];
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
        if (! empty($filters['department_id'])) {
            $query->where('department_id', $filters['department_id']);
        }

        // Filter by position
        if (! empty($filters['position_id'])) {
            $query->where('position_id', $filters['position_id']);
        }

        // Filter by role
        if (! empty($filters['role_id'])) {
            $query->whereHas('user', function ($q) use ($filters) {
                $q->where('role_id', $filters['role_id']);
            });
        }

        // Filter by status
        if (! empty($filters['status'])) {
            $query->where('status', $filters['status']);
        }

        return $query->orderBy('first_name')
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
    }

    /**
     * Get employees for CSV export (no pagination).
     */
    public function getEmployeesForExport(array $filters): Collection
    {
        $query = Employee::with(['user', 'department', 'position']);

        if (! empty($filters['search'])) {
            $search = $filters['search'];
            $query->where(function ($q) use ($search) {
                $q->where('first_name', 'like', "%{$search}%")
                    ->orWhere('last_name', 'like', "%{$search}%")
                    ->orWhere('employee_code', 'like', "%{$search}%");
            });
        }

        if (! empty($filters['department_id'])) {
            $query->where('department_id', $filters['department_id']);
        }

        if (! empty($filters['position_id'])) {
            $query->where('position_id', $filters['position_id']);
        }

        if (! empty($filters['status'])) {
            $query->where('status', $filters['status']);
        }

        return $query->orderBy('first_name')->get();
    }

    /**
     * Create a new employee with associated user account.
     */
    public function createEmployee(array $data): Employee
    {
        return DB::transaction(function () use ($data) {
            // Create user account first
            $user = User::create([
                'name' => $data['first_name'].' '.$data['last_name'],
                'email' => $data['email'],
                'password' => Hash::make('password'), // Default password
                'role_id' => $data['role_id'],
            ]);

            // Create employee record
            $employee = Employee::create([
                'user_id' => $user->id,
                'employee_code' => $data['employee_code'],
                'first_name' => $data['first_name'],
                'last_name' => $data['last_name'],
                'phone' => $data['phone'] ?? null,
                'job_title' => $data['job_title'] ?? null,
                'department_id' => $data['department_id'],
                'position_id' => $data['position_id'],
                'manager_id' => $data['manager_id'] ?? null,
                'date_of_joining' => $data['date_of_joining'],
                'address' => $data['address'] ?? null,
                'status' => 'active',
            ]);

            // Log the action
            $this->logAction('employee.created', 'Employee', $employee->employee_id, [
                'employee_code' => $employee->employee_code,
                'name' => $employee->first_name.' '.$employee->last_name,
            ]);

            return $employee;
        });
    }

    /**
     * Get requests with filters and pagination.
     */
    public function getRequests(array $filters): LengthAwarePaginator
    {
        $query = RequestModel::with(['requestType', 'employee.department', 'employee.user']);

        // Search
        if (! empty($filters['search'])) {
            $search = $filters['search'];
            $query->where(function ($q) use ($search) {
                $q->where('request_code', 'like', "%{$search}%")
                    ->orWhere('subject', 'like', "%{$search}%")
                    ->orWhereHas('employee', function ($empQuery) use ($search) {
                        $empQuery->where('first_name', 'like', "%{$search}%")
                            ->orWhere('last_name', 'like', "%{$search}%");
                    });
            });
        }

        // Filter by status
        if (! empty($filters['status'])) {
            $query->where('status', $filters['status']);
        }

        // Filter by request type
        if (! empty($filters['request_type_id'])) {
            $query->where('request_type_id', $filters['request_type_id']);
        }

        // Filter by priority
        if (! empty($filters['priority'])) {
            $query->where('priority', $filters['priority']);
        }

        return $query->orderByDesc('created_at')
            ->paginate(20)
            ->through(function ($request) {
                return [
                    'request_id' => $request->request_id,
                    'request_code' => $request->request_code,
                    'request_type' => $request->requestType?->type_name ?? 'Unknown',
                    'subject' => $request->subject,
                    'status' => $request->status,
                    'priority' => $request->priority ?? 'normal',
                    'submitted_at' => $request->submitted_at?->format('Y-m-d H:i'),
                    'employee' => [
                        'full_name' => $request->employee
                            ? $request->employee->first_name . ' ' . $request->employee->last_name
                            : 'Deleted Employee',
                        'employee_code' => $request->employee?->employee_code ?? 'N/A',
                        'department' => $request->employee?->department?->department_name ?? 'N/A',
                    ],
                    'current_approver' => null, // Can be expanded with workflow
                    'days_pending' => $request->submitted_at
                        ? Carbon::parse($request->submitted_at)->diffInDays(now())
                        : 0,
                ];
            });
    }

    /**
     * Get request statistics for HR dashboard.
     */
    public function getRequestStats(): array
    {
        $today = Carbon::today();

        return [
            'pending' => RequestModel::whereIn('status', ['submitted', 'pending'])->count(),
            'approved_today' => RequestModel::where('status', 'approved')
                ->whereDate('updated_at', $today)
                ->count(),
            'rejected_today' => RequestModel::where('status', 'rejected')
                ->whereDate('updated_at', $today)
                ->count(),
            'avg_processing_time' => $this->calculateAvgProcessingTime(),
        ];
    }

    /**
     * Calculate average processing time in hours.
     */
    private function calculateAvgProcessingTime(): int
    {
        $requests = RequestModel::whereIn('status', ['approved', 'rejected'])
            ->whereNotNull('submitted_at')
            ->whereNotNull('updated_at')
            ->select(['submitted_at', 'updated_at'])
            ->limit(500)
            ->get();

        if ($requests->isEmpty()) {
            return 24;
        }

        $totalHours = $requests->sum(function ($r) {
            return Carbon::parse($r->submitted_at)->diffInHours(Carbon::parse($r->updated_at));
        });

        return (int) ($totalHours / $requests->count());
    }

    /**
     * Process (approve/reject) a request.
     */
    public function processRequest(RequestModel $request, string $status, ?string $comments = null): void
    {
        $previousStatus = $request->status;

        $updateData = [
            'status' => $status,
            'last_updated_at' => now(),
        ];

        if (in_array($status, ['approved', 'rejected', 'completed'])) {
            $updateData['completed_at'] = now();
        }

        $request->update($updateData);

        // Log the action
        $this->logAction('request.'.$status, 'Request', $request->request_id, [
            'previous_status' => $previousStatus,
            'new_status' => $status,
            'comments' => $comments,
        ]);

        // TODO: Send notification to employee
    }

    /**
     * Get announcements with filters and pagination.
     */
    public function getAnnouncements(array $filters): LengthAwarePaginator
    {
        $query = Announcement::with('publisher');

        // Search
        if (! empty($filters['search'])) {
            $search = $filters['search'];
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                    ->orWhere('message', 'like', "%{$search}%");
            });
        }

        // Filter by status
        if (! empty($filters['status'])) {
            switch ($filters['status']) {
                case 'active':
                    $query->where('is_active', true);
                    break;
                case 'inactive':
                    $query->where('is_active', false);
                    break;
            }
        }

        return $query->orderByDesc('created_at')
            ->paginate(20)
            ->through(function ($announcement) {
                return [
                    'announcement_id' => $announcement->announcement_id,
                    'title' => $announcement->title,
                    'message' => $announcement->message,
                    'target_type' => $announcement->target_type,
                    'is_active' => $announcement->is_active,
                    'published_at' => $announcement->published_at?->format('Y-m-d H:i'),
                    'created_at' => $announcement->created_at?->format('Y-m-d H:i'),
                    'author' => [
                        'name' => $announcement->publisher
                            ? $announcement->publisher->first_name . ' ' . $announcement->publisher->last_name
                            : 'System',
                    ],
                    'attachments_count' => $announcement->attachments()->count(),
                ];
            });
    }

    /**
     * Get announcement statistics.
     */
    public function getAnnouncementStats(): array
    {
        return [
            'total' => Announcement::count(),
            'active' => Announcement::where('is_active', true)->count(),
            'inactive' => Announcement::where('is_active', false)->count(),
        ];
    }

    /**
     * Create a new announcement.
     */
    public function createAnnouncement(array $data): Announcement
    {
        $employee = Employee::where('user_id', Auth::id())->first();

        $announcement = Announcement::create([
            'title' => $data['title'],
            'message' => $data['message'],
            'target_type' => $data['target_type'] ?? 'all',
            'target_department_id' => $data['target_department_id'] ?? null,
            'target_role_id' => $data['target_role_id'] ?? null,
            'is_active' => $data['is_active'] ?? true,
            'published_at' => now(),
            'published_by' => $employee?->employee_id,
        ]);

        $this->logAction('announcement.created', 'Announcement', $announcement->announcement_id, [
            'title' => $announcement->title,
            'is_active' => $announcement->is_active,
        ]);

        return $announcement;
    }

    /**
     * Get report summary for HR reports page.
     */
    public function getReportSummary(): array
    {
        $startOfMonth = Carbon::now()->startOfMonth();
        $endOfMonth = Carbon::now()->endOfMonth();

        $totalRequestsThisMonth = RequestModel::whereBetween('created_at', [$startOfMonth, $endOfMonth])->count();
        $approvedThisMonth = RequestModel::where('status', 'approved')
            ->whereBetween('updated_at', [$startOfMonth, $endOfMonth])
            ->count();

        return [
            'total_requests_this_month' => $totalRequestsThisMonth,
            'approval_rate' => $totalRequestsThisMonth > 0
                ? round(($approvedThisMonth / $totalRequestsThisMonth) * 100)
                : 0,
            'avg_processing_time' => $this->calculateAvgProcessingTime(),
            'active_employees' => Employee::where('status', 'active')->count(),
            'new_hires_this_month' => Employee::whereBetween('date_of_joining', [$startOfMonth, $endOfMonth])->count(),
            'terminations_this_month' => Employee::where('status', 'terminated')
                ->whereBetween('updated_at', [$startOfMonth, $endOfMonth])
                ->count(),
        ];
    }

    /**
     * Get employee analytics data.
     */
    public function getEmployeeAnalytics(): array
    {
        $totalEmployees = Employee::count();
        $activeEmployees = Employee::where('status', 'active')->count();
        $inactiveEmployees = Employee::where('status', 'inactive')->count();
        $terminatedEmployees = Employee::where('status', 'terminated')->count();

        // Demographics by department
        $departmentBreakdown = Employee::select('departments.department_name', DB::raw('COUNT(*) as count'))
            ->join('departments', 'employees.department_id', '=', 'departments.department_id')
            ->where('employees.status', 'active')
            ->groupBy('departments.department_name')
            ->get();

        // Demographics by position
        $positionBreakdown = Employee::select('positions.position_name', DB::raw('COUNT(*) as count'))
            ->join('positions', 'employees.position_id', '=', 'positions.position_id')
            ->where('employees.status', 'active')
            ->groupBy('positions.position_name')
            ->get();

        // Turnover rate (last 12 months)
        $oneYearAgo = Carbon::now()->subYear();
        $hiredLastYear = Employee::where('date_of_joining', '>=', $oneYearAgo)->count();
        $terminatedLastYear = Employee::where('status', 'terminated')
            ->where('updated_at', '>=', $oneYearAgo)
            ->count();

        $turnoverRate = $activeEmployees > 0 ? round(($terminatedLastYear / ($activeEmployees + $hiredLastYear)) * 100, 2) : 0;

        // Average tenure
        $avgTenure = Employee::where('status', 'active')
            ->whereNotNull('date_of_joining')
            ->selectRaw('AVG(DATEDIFF(CURDATE(), date_of_joining)) / 365 as avg_tenure_years')
            ->first()
            ->avg_tenure_years ?? 0;

        return [
            'total_employees' => $totalEmployees,
            'active_employees' => $activeEmployees,
            'inactive_employees' => $inactiveEmployees,
            'terminated_employees' => $terminatedEmployees,
            'department_breakdown' => $departmentBreakdown,
            'position_breakdown' => $positionBreakdown,
            'turnover_rate' => $turnoverRate,
            'average_tenure_years' => round($avgTenure, 1),
        ];
    }

    /**
     * Get department statistics.
     */
    public function getDepartmentStatistics(): array
    {
        $departments = Department::with(['employees' => function ($query) {
            $query->where('status', 'active');
        }])->get();

        $departmentStats = $departments->map(function ($department) {
            $employees = $department->employees;
            $employeeCount = $employees->count();

            // Calculate average leave balance
            $avgLeaveBalance = $employeeCount > 0
                ? $employees->avg('leave_balance')
                : 0;

            // Count requests in the last 30 days
            $recentRequests = RequestModel::whereHas('employee', function ($query) use ($department) {
                $query->where('department_id', $department->department_id);
            })
            ->where('created_at', '>=', Carbon::now()->subDays(30))
            ->count();

            return [
                'department_name' => $department->department_name,
                'employee_count' => $employeeCount,
                'avg_leave_balance' => round($avgLeaveBalance, 2),
                'recent_requests' => $recentRequests,
                'requests_per_employee' => $employeeCount > 0 ? round($recentRequests / $employeeCount, 2) : 0,
            ];
        });

        return [
            'departments' => $departmentStats,
            'total_departments' => $departments->count(),
            'total_employees' => $departments->sum(function ($dept) {
                return $dept->employees->count();
            }),
        ];
    }

    /**
     * Get attendance/leave reports.
     */
    public function getAttendanceReports(): array
    {
        $currentYear = Carbon::now()->year;

        // Leave requests by month
        $leaveByMonth = RequestModel::selectRaw('strftime(\'%m\', created_at) as month, COUNT(*) as count')
            ->whereYear('created_at', $currentYear)
            ->whereHas('requestType', function ($query) {
                $query->where('type_name', 'Leave Request');
            })
            ->groupBy('month')
            ->orderBy('month')
            ->get()
            ->keyBy('month');

        // Leave requests by type
        $leaveByType = RequestModel::select('request_types.type_name', DB::raw('COUNT(*) as count'))
            ->join('request_types', 'requests.request_type_id', '=', 'request_types.request_type_id')
            ->whereYear('requests.created_at', $currentYear)
            ->groupBy('request_types.type_name')
            ->get();

        // Employee leave balance distribution
        $leaveBalanceDistribution = Employee::selectRaw('
                CASE
                    WHEN leave_balance = 0 THEN "0 days"
                    WHEN leave_balance <= 5 THEN "1-5 days"
                    WHEN leave_balance <= 10 THEN "6-10 days"
                    WHEN leave_balance <= 15 THEN "11-15 days"
                    ELSE "16+ days"
                END as balance_range,
                COUNT(*) as count
            ')
            ->where('status', 'active')
            ->groupBy('balance_range')
            ->get();

        // Top employees by leave usage (last 12 months)
        $topLeaveUsers = RequestModel::select('employees.first_name', 'employees.last_name', DB::raw('COUNT(*) as leave_count'))
            ->join('employees', 'requests.employee_id', '=', 'employees.employee_id')
            ->whereHas('requestType', function ($query) {
                $query->where('type_name', 'Leave Request');
            })
            ->where('requests.created_at', '>=', Carbon::now()->subYear())
            ->groupBy('employees.employee_id', 'employees.first_name', 'employees.last_name')
            ->orderBy('leave_count', 'desc')
            ->limit(10)
            ->get();

        return [
            'leave_by_month' => $leaveByMonth,
            'leave_by_type' => $leaveByType,
            'leave_balance_distribution' => $leaveBalanceDistribution,
            'top_leave_users' => $topLeaveUsers,
            'current_year' => $currentYear,
        ];
    }

    /**
     * Get custom report data.
     */
    public function getCustomReportData(array $filters = []): array
    {
        $query = Employee::with(['user', 'department', 'position']);

        // Apply filters
        if (!empty($filters['department_id'])) {
            $query->where('department_id', $filters['department_id']);
        }

        if (!empty($filters['position_id'])) {
            $query->where('position_id', $filters['position_id']);
        }

        if (!empty($filters['status'])) {
            $query->where('status', $filters['status']);
        }

        if (!empty($filters['date_from'])) {
            $query->where('date_of_joining', '>=', $filters['date_from']);
        }

        if (!empty($filters['date_to'])) {
            $query->where('date_of_joining', '<=', $filters['date_to']);
        }

        $employees = $query->get();

        // Calculate metrics
        $totalEmployees = $employees->count();
        $activeEmployees = $employees->where('status', 'active')->count();
        $avgTenure = $employees->where('status', 'active')->whereNotNull('date_of_joining')
            ->avg(function ($employee) {
                return Carbon::parse($employee->date_of_joining)->diffInDays(Carbon::now()) / 365;
            }) ?? 0;

        return [
            'employees' => $employees,
            'metrics' => [
                'total_employees' => $totalEmployees,
                'active_employees' => $activeEmployees,
                'inactive_employees' => $totalEmployees - $activeEmployees,
                'average_tenure_years' => round($avgTenure, 1),
            ],
            'filters_applied' => $filters,
        ];
    }
}
