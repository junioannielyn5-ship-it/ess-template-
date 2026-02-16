<?php

namespace App\Services;

use App\Models\Announcement;
use App\Models\AuditLog;
use App\Models\Department;
use App\Models\Employee;
use App\Models\Position;
use App\Models\Request;
use App\Models\RequestType;
use App\Models\Role;
use App\Models\User;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Log;

class AIAssistantService
{
    /**
     * Role-based capabilities mapping
     */
    protected array $roleCapabilities = [
        'Employee' => [
            'faq',
            'request_guidance',
            'own_requests',
            'policy_info',
            'self_service',
            'announcements_view',
        ],
        'Manager' => [
            'faq',
            'request_guidance',
            'own_requests',
            'policy_info',
            'self_service',
            'announcements_view',
            'team_summary',
            'approval_insights',
            'schedule_check',
            'team_members',
        ],
        'HR Admin' => [
            'faq',
            'request_guidance',
            'own_requests',
            'policy_info',
            'self_service',
            'announcements_view',
            'announcement_draft',
            'report_summary',
            'bottleneck_detection',
            'all_requests_view',
            'employees_view',
            'departments_view',
            'positions_view',
        ],
        'System Admin' => [
            'faq',
            'request_guidance',
            'own_requests',
            'policy_info',
            'self_service',
            'announcements_view',
            'system_diagnostics',
            'config_help',
            'audit_analysis',
            'all_access',
            'employees_view',
            'departments_view',
            'positions_view',
            'roles_view',
            'users_view',
        ],
    ];

    /**
     * Intent patterns for query understanding (English + Filipino)
     */
    protected array $intentPatterns = [
        'greeting' => ['hello', 'hi', 'hey', 'kumusta', 'musta', 'good morning', 'good afternoon', 'good evening', 'magandang'],
        'help' => ['help', 'tulong', 'assist', 'guide', 'how', 'paano', 'ano', 'what can'],
        'leave_policy' => ['leave', 'vacation', 'policy', 'pto', 'time off', 'bakasyon', 'day off', 'sick leave', 'absent'],
        'request_status' => ['status', 'pending', 'approved', 'rejected', 'request status', 'ano na', 'update'],
        'submit_request' => ['submit', 'create', 'new request', 'file', 'mag-file', 'request for', 'apply'],
        'leave_balance' => ['balance', 'remaining', 'how many', 'ilang araw', 'leave credits', 'vacation days'],
        'pending_approvals' => ['pending', 'approval', 'approve', 'waiting', 'queue', 'naghihintay'],
        'team' => ['team', 'summary', 'members', 'subordinates', 'my team', 'koponan', 'grupo'],
        'announcements' => ['announcement', 'news', 'updates', 'balita', 'anunsyo', 'notice'],
        'employees' => ['employees', 'staff', 'empleyado', 'workers', 'how many employees', 'ilan empleyado'],
        'departments' => ['department', 'division', 'section', 'departamento', 'opisina'],
        'positions' => ['position', 'job', 'title', 'posisyon', 'trabaho', 'role'],
        'request_types' => ['request type', 'types of request', 'uri ng request', 'what requests', 'anong pwede'],
        'audit' => ['audit', 'log', 'activity', 'history', 'changes', 'who changed', 'sino nagbago'],
        'report' => ['report', 'statistics', 'stats', 'analytics', 'ulat', 'datos'],
        'system' => ['system', 'health', 'status', 'uptime', 'error', 'problema'],
        'user_count' => ['how many users', 'total users', 'ilan users', 'user count'],
        'today' => ['today', 'ngayon', 'this day', 'araw na ito'],
        'this_week' => ['this week', 'ngayong linggo', 'week'],
        'this_month' => ['this month', 'ngayong buwan', 'month'],
    ];

    /**
     * Process a query from the AI assistant
     */
    public function processQuery(User $user, string $query, array $context = []): array
    {
        $role = $user->role?->role_name ?? 'Employee';
        $capabilities = $this->roleCapabilities[$role] ?? $this->roleCapabilities['Employee'];

        // Log the interaction
        $this->logInteraction($user, $query, $role);

        // Determine intent and respond
        $response = $this->generateResponse($user, $query, $role, $capabilities, $context);

        return [
            'success' => true,
            'response' => $response['message'],
            'type' => $response['type'],
            'suggestions' => $response['suggestions'] ?? [],
            'role' => $role,
            'capabilities' => $this->getCapabilityDescriptions($capabilities),
        ];
    }

    /**
     * Detect query intent
     */
    protected function detectIntent(string $query): array
    {
        $queryLower = strtolower($query);
        $detectedIntents = [];

        foreach ($this->intentPatterns as $intent => $patterns) {
            foreach ($patterns as $pattern) {
                if (str_contains($queryLower, strtolower($pattern))) {
                    $detectedIntents[] = $intent;
                    break;
                }
            }
        }

        return array_unique($detectedIntents);
    }

    /**
     * Generate response based on query intent
     */
    protected function generateResponse(User $user, string $query, string $role, array $capabilities, array $context): array
    {
        $intents = $this->detectIntent($query);
        $queryLower = strtolower($query);

        // Handle greetings
        if (in_array('greeting', $intents)) {
            return $this->getGreetingResponse($user, $role);
        }

        // Handle help
        if (in_array('help', $intents) && count($intents) === 1) {
            return $this->getHelpResponse($role);
        }

        // Handle system/report queries for admins
        if (in_array('system', $intents) || in_array('report', $intents) || in_array('audit', $intents)) {
            if (in_array('all_access', $capabilities) || in_array('audit_analysis', $capabilities)) {
                return $this->handleSystemQuery($user, $queryLower);
            }
        }

        // Handle employee-related queries
        if (in_array('employees', $intents) || in_array('user_count', $intents)) {
            return $this->handleEmployeesQuery($user, $role, $capabilities, $queryLower);
        }

        // Handle department queries
        if (in_array('departments', $intents)) {
            return $this->handleDepartmentsQuery($user, $role, $capabilities);
        }

        // Handle position queries
        if (in_array('positions', $intents)) {
            return $this->handlePositionsQuery($user, $role, $capabilities);
        }

        // Handle request type queries
        if (in_array('request_types', $intents)) {
            return $this->handleRequestTypesQuery();
        }

        // Handle pending/approval queries
        if (in_array('pending_approvals', $intents)) {
            return $this->handlePendingQuery($user, $role, $capabilities);
        }

        // Handle team queries
        if (in_array('team', $intents)) {
            return $this->handleTeamQuery($user, $role, $capabilities);
        }

        // Handle announcements
        if (in_array('announcements', $intents)) {
            return $this->handleAnnouncementQuery($user, $role, $capabilities);
        }

        // Handle leave policy
        if (in_array('leave_policy', $intents)) {
            return $this->getLeavePolicyResponse();
        }

        // Handle request status
        if (in_array('request_status', $intents)) {
            return $this->handleRequestStatusQuery($user);
        }

        // Handle submit request guidance
        if (in_array('submit_request', $intents)) {
            return $this->getSubmitRequestResponse();
        }

        // Handle leave balance
        if (in_array('leave_balance', $intents)) {
            return $this->handleLeaveBalanceQuery($user);
        }

        // Default response
        return $this->getDefaultResponse($role);
    }

    /**
     * Handle system/admin queries
     */
    protected function handleSystemQuery(User $user, string $query): array
    {
        $totalUsers = User::count();
        $activeUsers = User::where('is_active', true)->count();
        $totalEmployees = Employee::count();
        $totalDepartments = Department::count();
        $totalRequests = Request::count();
        $pendingRequests = Request::where('status', 'pending')->count();

        $todayRequests = Request::whereDate('created_at', Carbon::today())->count();
        $weekRequests = Request::whereBetween('created_at', [Carbon::now()->startOfWeek(), Carbon::now()->endOfWeek()])->count();

        $recentAuditLogs = AuditLog::orderBy('timestamp', 'desc')->limit(5)->get();

        $message = "📊 **System Dashboard**\n\n";
        $message .= "**Users & Employees:**\n";
        $message .= "- Total Users: **{$totalUsers}** (Active: {$activeUsers})\n";
        $message .= "- Total Employees: **{$totalEmployees}**\n";
        $message .= "- Departments: **{$totalDepartments}**\n\n";

        $message .= "**Request Statistics:**\n";
        $message .= "- Total Requests: **{$totalRequests}**\n";
        $message .= "- Pending: **{$pendingRequests}**\n";
        $message .= "- Today: **{$todayRequests}**\n";
        $message .= "- This Week: **{$weekRequests}**\n\n";

        if ($recentAuditLogs->count() > 0) {
            $message .= "**Recent Activity:**\n";
            foreach ($recentAuditLogs as $log) {
                $action = ucfirst(str_replace('_', ' ', $log->action));
                $entity = $log->entity ?? 'system';
                $message .= "- {$action} on {$entity}\n";
            }
        }

        return [
            'message' => $message,
            'type' => 'system',
            'suggestions' => ['View audit logs', 'Check all users', 'Department report'],
        ];
    }

    /**
     * Handle employees query
     */
    protected function handleEmployeesQuery(User $user, string $role, array $capabilities, string $query): array
    {
        // Check access
        if (! in_array('employees_view', $capabilities) && ! in_array('all_access', $capabilities)) {
            return [
                'message' => "⚠️ Employee listing is restricted to HR Admin and System Admin.\n\nAs an {$role}, you can view your own profile and team (if Manager).",
                'type' => 'access_denied',
                'suggestions' => ['View my profile', 'My requests', 'Leave policy'],
            ];
        }

        $totalEmployees = Employee::count();
        $byDepartment = Employee::selectRaw('department_id, COUNT(*) as count')
            ->groupBy('department_id')
            ->with('department')
            ->get();

        $message = "👥 **Employee Overview**\n\n";
        $message .= "Total Employees: **{$totalEmployees}**\n\n";

        $message .= "**By Department:**\n";
        foreach ($byDepartment as $dept) {
            $deptName = $dept->department?->department_name ?? 'Unassigned';
            $message .= "- {$deptName}: **{$dept->count}**\n";
        }

        $message .= "\nGo to **Management > Employees** to view full list.";

        return [
            'message' => $message,
            'type' => 'employees',
            'suggestions' => ['Add employee', 'Department breakdown', 'Export employees'],
        ];
    }

    /**
     * Handle departments query
     */
    protected function handleDepartmentsQuery(User $user, string $role, array $capabilities): array
    {
        $departments = Department::withCount('employees')->get();

        $message = "🏢 **Departments**\n\n";

        if ($departments->count() === 0) {
            $message .= 'No departments found.';
        } else {
            foreach ($departments as $dept) {
                $message .= "**{$dept->department_name}**\n";
                $message .= "- Employees: {$dept->employees_count}\n";
                if ($dept->description) {
                    $preview = strlen($dept->description) > 50 ? substr($dept->description, 0, 50).'...' : $dept->description;
                    $message .= "- {$preview}\n";
                }
                $message .= "\n";
            }
        }

        $suggestions = in_array('departments_view', $capabilities)
            ? ['Add department', 'Employee count', 'View positions']
            : ['My department', 'Request policy', 'Submit request'];

        return [
            'message' => $message,
            'type' => 'departments',
            'suggestions' => $suggestions,
        ];
    }

    /**
     * Handle positions query
     */
    protected function handlePositionsQuery(User $user, string $role, array $capabilities): array
    {
        $positions = Position::withCount('employees')->get();

        $message = "💼 **Positions**\n\n";

        if ($positions->count() === 0) {
            $message .= 'No positions found.';
        } else {
            foreach ($positions->take(10) as $pos) {
                $message .= "**{$pos->position_name}**\n";
                $message .= "- Employees: {$pos->employees_count}\n";
                if ($pos->salary_level) {
                    $message .= "- Level: {$pos->salary_level}\n";
                }
                $message .= "\n";
            }

            if ($positions->count() > 10) {
                $remaining = $positions->count() - 10;
                $message .= "...and **{$remaining}** more positions.\n";
            }
        }

        $message .= "\nGo to **Management > Positions** for full list.";

        return [
            'message' => $message,
            'type' => 'positions',
            'suggestions' => ['Add position', 'View departments', 'Employee count'],
        ];
    }

    /**
     * Handle request types query
     */
    protected function handleRequestTypesQuery(): array
    {
        $requestTypes = RequestType::where('is_active', true)->get();

        $message = "📋 **Available Request Types**\n\n";

        if ($requestTypes->count() === 0) {
            $message .= 'No active request types found.';
        } else {
            foreach ($requestTypes as $type) {
                $message .= "**{$type->type_name}**\n";
                if ($type->description) {
                    $message .= "- {$type->description}\n";
                }
                $message .= "\n";
            }
        }

        $message .= 'Go to **Requests > New Request** to submit.';

        return [
            'message' => $message,
            'type' => 'request_types',
            'suggestions' => ['Submit request', 'Leave policy', 'My requests'],
        ];
    }

    /**
     * Handle request status query
     */
    protected function handleRequestStatusQuery(User $user): array
    {
        $employee = $user->employee;

        if (! $employee) {
            return [
                'message' => "⚠️ No employee profile found for your account.\n\nPlease contact HR to set up your employee record.",
                'type' => 'error',
                'suggestions' => ['Contact HR', 'View announcements', 'Get help'],
            ];
        }

        $requests = Request::where('employee_id', $employee->employee_id)
            ->with('requestType')
            ->orderBy('created_at', 'desc')
            ->limit(5)
            ->get();

        $pending = $requests->where('status', 'pending')->count();
        $approved = Request::where('employee_id', $employee->employee_id)->where('status', 'approved')->count();
        $rejected = Request::where('employee_id', $employee->employee_id)->where('status', 'rejected')->count();

        $message = "📊 **Your Request Status**\n\n";
        $message .= "**Summary:**\n";
        $message .= "- 🟡 Pending: **{$pending}**\n";
        $message .= "- 🟢 Approved: **{$approved}**\n";
        $message .= "- 🔴 Rejected: **{$rejected}**\n\n";

        if ($requests->count() > 0) {
            $message .= "**Recent Requests:**\n";
            foreach ($requests as $req) {
                $type = $req->requestType?->type_name ?? 'Request';
                $status = match ($req->status) {
                    'pending' => '🟡 Pending',
                    'approved' => '🟢 Approved',
                    'rejected' => '🔴 Rejected',
                    default => '⚪ '.ucfirst($req->status)
                };
                $date = $req->created_at ? Carbon::parse($req->created_at)->format('M d') : 'N/A';
                $message .= "- {$type} ({$date}): {$status}\n";
            }
        }

        $message .= "\nView details in **My Requests** section.";

        return [
            'message' => $message,
            'type' => 'request_status',
            'suggestions' => ['Submit new request', 'Leave balance', 'Leave policy'],
        ];
    }

    /**
     * Handle leave balance query
     */
    protected function handleLeaveBalanceQuery(User $user): array
    {
        $employee = $user->employee;

        if (! $employee) {
            return [
                'message' => "⚠️ No employee profile found.\n\nPlease contact HR to set up your employee record.",
                'type' => 'error',
                'suggestions' => ['Contact HR', 'View announcements'],
            ];
        }

        // Calculate used leaves this year
        $yearStart = Carbon::now()->startOfYear();
        $usedLeaves = Request::where('employee_id', $employee->employee_id)
            ->where('status', 'approved')
            ->whereHas('requestType', fn ($q) => $q->where('type_name', 'like', '%Leave%'))
            ->where('created_at', '>=', $yearStart)
            ->count();

        $annualAllowance = 15; // Default annual leave
        $remaining = max(0, $annualAllowance - $usedLeaves);

        $message = "💰 **Leave Balance**\n\n";
        $message .= "**Annual Leave:**\n";
        $message .= "- Total Allowance: **{$annualAllowance}** days\n";
        $message .= "- Used This Year: **{$usedLeaves}** days\n";
        $message .= "- Remaining: **{$remaining}** days\n\n";
        $message .= "**Other Leave Types:**\n";
        $message .= "- Sick Leave: 15 days/year\n";
        $message .= "- Personal Leave: 5 days/year\n";
        $message .= "- Emergency Leave: 3 days/year\n";

        return [
            'message' => $message,
            'type' => 'leave_balance',
            'suggestions' => ['Submit leave request', 'Leave policy', 'My requests'],
        ];
    }

    /**
     * Get leave policy response
     */
    protected function getLeavePolicyResponse(): array
    {
        return [
            'message' => "📋 **Leave Policy Summary**\n\n**Leave Types & Allowances:**\n- Annual Leave: 15 days/year\n- Sick Leave: 15 days/year\n- Personal Leave: 5 days/year\n- Emergency Leave: 3 days/year\n\n**Request Process:**\n1. Submit request at least 3 days in advance\n2. Manager approval required\n3. HR final approval for leaves > 5 days\n\n**Important Notes:**\n- Unused leaves may be carried over (max 5 days)\n- Medical certificate required for sick leave > 2 days\n- Emergency leave needs documentation within 3 days\n\nNeed to submit? Go to **Requests > New Request**.",
            'type' => 'faq',
            'suggestions' => ['Submit request', 'Check balance', 'My requests'],
        ];
    }

    /**
     * Get submit request guidance
     */
    protected function getSubmitRequestResponse(): array
    {
        return [
            'message' => "📝 **How to Submit a Request**\n\n**Steps:**\n1. Click **Requests** in the sidebar\n2. Click **New Request** button\n3. Select request type:\n   - Leave Request\n   - Work From Home\n   - Overtime Request\n   - Schedule Change\n4. Fill in the details (dates, reason)\n5. Attach supporting documents (if needed)\n6. Click **Submit**\n\n**Tips:**\n- Submit leave requests 3+ days in advance\n- Provide clear reasons for faster approval\n- Check for team schedule conflicts\n\nYour request will be sent to your manager for approval.",
            'type' => 'faq',
            'suggestions' => ['Leave policy', 'Request types', 'Check status'],
        ];
    }

    /**
     * Handle pending requests query
     */
    protected function handlePendingQuery(User $user, string $role, array $capabilities): array
    {
        $employee = $user->employee;

        if (in_array('team_summary', $capabilities) || in_array('all_requests_view', $capabilities) || in_array('all_access', $capabilities)) {
            // Manager, HR, or Admin - show team/all pending
            $query = Request::where('status', 'pending')
                ->with(['employee', 'requestType']);

            if ($role === 'Manager' && $employee) {
                $query->whereHas('employee', function ($q) use ($employee) {
                    $q->where('manager_id', $employee->employee_id);
                });
                $contextLabel = 'Team';
            } else {
                $contextLabel = 'All';
            }

            $pending = $query->count();
            $recent = $query->orderBy('submitted_at', 'desc')->limit(5)->get();

            $message = "📋 **{$contextLabel} Pending Requests**\n\n";
            $message .= "Total pending: **{$pending}** requests\n\n";

            if ($recent->count() > 0) {
                $message .= "**Recent submissions:**\n";
                foreach ($recent as $req) {
                    $name = $req->employee ? "{$req->employee->first_name} {$req->employee->last_name}" : 'Unknown';
                    $type = $req->requestType?->type_name ?? 'Request';
                    $date = $req->submitted_at ? Carbon::parse($req->submitted_at)->format('M d') : 'N/A';
                    $message .= "- **{$name}**: {$type} ({$date})\n";
                }
            }

            $message .= "\nGo to **Approval Queue** to review and take action.";

            return [
                'message' => $message,
                'type' => 'pending_approvals',
                'suggestions' => ['Team summary', 'Approve all', 'Schedule check'],
            ];
        }

        // Employee - show own pending
        if ($employee) {
            $pending = Request::where('employee_id', $employee->employee_id)
                ->where('status', 'pending')
                ->with('requestType')
                ->get();

            $message = "📊 **Your Pending Requests**\n\n";
            $message .= "You have **{$pending->count()}** pending request(s).\n\n";

            if ($pending->count() > 0) {
                foreach ($pending as $req) {
                    $type = $req->requestType?->type_name ?? 'Request';
                    $date = $req->submitted_at ? Carbon::parse($req->submitted_at)->format('M d') : 'N/A';
                    $message .= "- {$type} (submitted: {$date})\n";
                }
            }

            $message .= "\nView details in **My Requests** section.";

            return [
                'message' => $message,
                'type' => 'own_requests',
                'suggestions' => ['Check all requests', 'Submit new', 'Leave balance'],
            ];
        }

        return $this->getDefaultResponse($role);
    }

    /**
     * Handle team query (for managers)
     */
    protected function handleTeamQuery(User $user, string $role, array $capabilities): array
    {
        if (! in_array('team_summary', $capabilities) && ! in_array('team_members', $capabilities)) {
            return [
                'message' => "⚠️ Team summary is only available for Managers and above.\n\nAs an Employee, you can view your own requests and status.",
                'type' => 'access_denied',
                'suggestions' => ['View my requests', 'Leave policy', 'Submit request'],
            ];
        }

        $employee = $user->employee;
        if (! $employee) {
            return $this->getDefaultResponse($role);
        }

        $teamMembers = Employee::where('manager_id', $employee->employee_id)->with('position')->get();
        $teamCount = $teamMembers->count();

        $pendingApprovals = Request::where('status', 'pending')
            ->whereHas('employee', function ($q) use ($employee) {
                $q->where('manager_id', $employee->employee_id);
            })
            ->count();

        $onLeaveToday = Request::where('status', 'approved')
            ->whereHas('requestType', fn ($q) => $q->where('type_name', 'like', '%Leave%'))
            ->whereDate('start_date', '<=', Carbon::today())
            ->whereDate('end_date', '>=', Carbon::today())
            ->whereHas('employee', function ($q) use ($employee) {
                $q->where('manager_id', $employee->employee_id);
            })
            ->count();

        $message = "👥 **Team Summary**\n\n";
        $message .= "**Overview:**\n";
        $message .= "- Team Members: **{$teamCount}**\n";
        $message .= "- Pending Approvals: **{$pendingApprovals}**\n";
        $message .= "- On Leave Today: **{$onLeaveToday}**\n\n";

        if ($teamMembers->count() > 0) {
            $message .= "**Team Members:**\n";
            foreach ($teamMembers->take(5) as $member) {
                $position = $member->position?->position_name ?? 'Staff';
                $message .= "- {$member->first_name} {$member->last_name} ({$position})\n";
            }
            if ($teamMembers->count() > 5) {
                $more = $teamMembers->count() - 5;
                $message .= "...and **{$more}** more\n";
            }
        }

        $message .= "\nManage your team's requests in the **Approval Queue**.";

        return [
            'message' => $message,
            'type' => 'team_summary',
            'suggestions' => ['Pending approvals', 'Team calendar', 'Approve requests'],
        ];
    }

    /**
     * Handle announcement query
     */
    protected function handleAnnouncementQuery(User $user, string $role, array $capabilities): array
    {
        $announcements = Announcement::where('is_active', true)
            ->orderBy('published_at', 'desc')
            ->limit(5)
            ->get();

        $message = "📢 **Announcements**\n\n";

        if ($announcements->count() === 0) {
            $message .= 'No active announcements at this time.';
        } else {
            foreach ($announcements as $ann) {
                $date = $ann->published_at ? Carbon::parse($ann->published_at)->format('M d, Y') : '';
                $message .= "**{$ann->title}**\n";
                if ($date) {
                    $message .= "- Posted: {$date}\n";
                }
                if ($ann->message) {
                    $preview = strlen($ann->message) > 80 ? substr($ann->message, 0, 80).'...' : $ann->message;
                    $message .= "- {$preview}\n";
                }
                $message .= "\n";
            }
        }

        $message .= 'View all in the **Announcements** section.';

        $suggestions = in_array('announcement_draft', $capabilities)
            ? ['Draft announcement', 'All announcements', 'Create notice']
            : ['Leave policy', 'Submit request', 'My requests'];

        return [
            'message' => $message,
            'type' => 'announcements',
            'suggestions' => $suggestions,
        ];
    }

    /**
     * Get greeting response
     */
    protected function getGreetingResponse(User $user, string $role): array
    {
        $name = explode(' ', $user->name ?? 'there')[0];
        $hour = (int) date('H');

        $greeting = match (true) {
            $hour < 12 => 'Good morning',
            $hour < 18 => 'Good afternoon',
            default => 'Good evening'
        };

        // Get quick stats for personalized greeting
        $employee = $user->employee;
        $pendingCount = 0;
        $quickInfo = '';

        if ($employee) {
            if ($role === 'Manager') {
                $pendingCount = Request::where('status', 'pending')
                    ->whereHas('employee', fn ($q) => $q->where('manager_id', $employee->employee_id))
                    ->count();
                if ($pendingCount > 0) {
                    $quickInfo = "\n\n📌 You have **{$pendingCount}** pending approvals.";
                }
            } else {
                $pendingCount = Request::where('employee_id', $employee->employee_id)
                    ->where('status', 'pending')
                    ->count();
                if ($pendingCount > 0) {
                    $quickInfo = "\n\n📌 You have **{$pendingCount}** pending request(s).";
                }
            }
        }

        $roleGreeting = match ($role) {
            'System Admin' => "I'm your **Technical Assistant**. I can help with system overview, audit logs, user management, and configurations.",
            'HR Admin' => "I'm your **HR Operations Assistant**. I can help with employee data, announcements, reports, and request management.",
            'Manager' => "I'm your **Decision Support Assistant**. I can help with team summaries, pending approvals, and approval insights.",
            default => "I'm your **Personal Assistant**. I can help with request submissions, leave policies, and tracking your requests."
        };

        return [
            'message' => "👋 **{$greeting}, {$name}!**\n\n{$roleGreeting}{$quickInfo}\n\nHow can I help you today?",
            'type' => 'greeting',
            'suggestions' => $this->getSuggestions($role),
        ];
    }

    /**
     * Get help response based on role
     */
    protected function getHelpResponse(string $role): array
    {
        $message = "🆘 **How Can I Help You?**\n\n";

        $sections = match ($role) {
            'System Admin' => [
                '**System & Admin:**' => [
                    '🔧 System dashboard & stats',
                    '📊 Audit log analysis',
                    '👥 User & employee counts',
                    '🏢 Department overview',
                ],
                '**Data Access:**' => [
                    '📋 All requests view',
                    '📢 Announcements',
                    '💼 Positions & roles',
                ],
            ],
            'HR Admin' => [
                '**HR Operations:**' => [
                    '👥 Employee overview',
                    '🏢 Department breakdown',
                    '📋 All pending requests',
                    '📢 Draft announcements',
                ],
                '**Reports:**' => [
                    '📊 Request statistics',
                    '💼 Position summary',
                    '📈 Bottleneck detection',
                ],
            ],
            'Manager' => [
                '**Team Management:**' => [
                    '👥 Team summary',
                    '📋 Pending approvals',
                    '📅 Leave calendar',
                    '✍️ Approval insights',
                ],
                '**Personal:**' => [
                    '📊 My request status',
                    '💰 Leave balance',
                    '📢 Announcements',
                ],
            ],
            default => [
                '**Requests:**' => [
                    '📝 How to submit requests',
                    '📊 Check request status',
                    '💰 Leave balance',
                    '📋 Request types',
                ],
                '**Information:**' => [
                    '📋 Leave policy',
                    '📢 Announcements',
                    '❓ FAQ',
                ],
            ],
        };

        foreach ($sections as $header => $items) {
            $message .= "{$header}\n";
            foreach ($items as $item) {
                $message .= "- {$item}\n";
            }
            $message .= "\n";
        }

        $message .= 'Just type your question in plain language (English or Filipino)!';

        return [
            'message' => $message,
            'type' => 'help',
            'suggestions' => $this->getSuggestions($role),
        ];
    }

    /**
     * Get default response
     */
    protected function getDefaultResponse(string $role): array
    {
        return [
            'message' => "🤔 Hindi ko masyadong naintindihan. Here are some things I can help with:\n\n• Leave policies and balances\n• How to submit requests\n• Check request status\n• Company announcements\n• Department/Employee info (for admins)\n\nTry asking in a different way, or type **help** for more options.",
            'type' => 'default',
            'suggestions' => $this->getSuggestions($role),
        ];
    }

    /**
     * Get suggestions based on role
     */
    protected function getSuggestions(string $role): array
    {
        return match ($role) {
            'System Admin' => ['System overview', 'Total employees', 'Audit logs', 'All departments'],
            'HR Admin' => ['Employee count', 'Pending requests', 'Draft announcement', 'All departments'],
            'Manager' => ['Pending approvals', 'Team summary', 'My requests', 'Announcements'],
            default => ['Submit request', 'My pending requests', 'Leave balance', 'Leave policy'],
        };
    }

    /**
     * Get capability descriptions
     */
    protected function getCapabilityDescriptions(array $capabilities): array
    {
        $descriptions = [
            'faq' => 'Answer frequently asked questions',
            'request_guidance' => 'Guide through request process',
            'own_requests' => 'View and summarize your requests',
            'policy_info' => 'Explain company policies',
            'self_service' => 'Self-service help and navigation',
            'announcements_view' => 'View announcements',
            'team_summary' => 'Summarize team requests and status',
            'team_members' => 'View team members',
            'approval_insights' => 'Provide approval decision insights',
            'schedule_check' => 'Check for schedule conflicts',
            'announcement_draft' => 'Help draft announcements',
            'report_summary' => 'Generate report summaries',
            'bottleneck_detection' => 'Detect workflow bottlenecks',
            'all_requests_view' => 'View all requests in system',
            'employees_view' => 'View employees data',
            'departments_view' => 'View departments data',
            'positions_view' => 'View positions data',
            'roles_view' => 'View roles data',
            'users_view' => 'View users data',
            'system_diagnostics' => 'System diagnostics and analysis',
            'config_help' => 'Configuration assistance',
            'audit_analysis' => 'Audit log analysis',
            'all_access' => 'Full system access',
        ];

        return array_filter($descriptions, fn ($key) => in_array($key, $capabilities), ARRAY_FILTER_USE_KEY);
    }

    /**
     * Log AI interaction for audit
     */
    protected function logInteraction(User $user, string $query, string $role): void
    {
        try {
            AuditLog::create([
                'user_id' => $user->id,
                'action' => 'ai_query',
                'entity' => 'ai_assistant',
                'entity_id' => null,
                'old_values' => null,
                'new_values' => [
                    'query' => substr($query, 0, 500),
                    'role' => $role,
                ],
                'ip_address' => request()->ip(),
                'user_agent' => request()->userAgent(),
                'timestamp' => now(),
            ]);
        } catch (\Exception $e) {
            Log::warning('Failed to log AI interaction: '.$e->getMessage());
        }
    }
}
