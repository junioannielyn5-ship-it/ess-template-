<?php

namespace App\Http\Controllers;

use App\Models\Employee;
use App\Models\Request as RequestModel;
use App\Models\RequestType;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class ReportingController extends Controller
{
    use AuthorizesRequests;

    /**
     * Display the request reports page.
     */
    public function requestReports(Request $request)
    {
        // Check if user is HR Admin or System Admin
        $user = Auth::user();
        if (! $user || ! $user->role || ! in_array($user->role->role_name, ['HR Admin', 'System Admin', 'Top Management', 'IT/System Admin'])) {
            abort(403, 'Unauthorized access to reporting');
        }

        $query = RequestModel::with(['employee', 'requestType', 'approvalWorkflow.approver']);

        // Filter by date range
        if ($request->filled('start_date')) {
            $query->where('submitted_at', '>=', $request->start_date);
        }
        if ($request->filled('end_date')) {
            $query->where('submitted_at', '<=', $request->end_date.' 23:59:59');
        }

        // Filter by request type
        if ($request->filled('request_type_id')) {
            $query->where('request_type_id', $request->request_type_id);
        }

        // Filter by status
        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        $reports = $query->orderBy('submitted_at', 'desc')
            ->paginate(20)
            ->through(function ($req) {
                return [
                    'request_id' => $req->request_id,
                    'request_code' => 'REQ-'.str_pad($req->request_id, 5, '0', STR_PAD_LEFT),
                    'submitted_by' => $req->employee?->first_name.' '.$req->employee?->last_name,
                    'employee_id' => $req->employee_id,
                    'request_type' => $req->requestType?->type_name,
                    'request_type_id' => $req->request_type_id,
                    'subject' => $req->subject,
                    'description' => $req->description,
                    'status' => $req->status,
                    'submitted_at' => $req->submitted_at?->format('Y-m-d H:i:s'),
                    'completed_at' => $req->completed_at?->format('Y-m-d H:i:s'),
                    'turnaround_days' => $req->completed_at ? $req->submitted_at->diffInDays($req->completed_at) : null,
                ];
            });

        $requestTypes = RequestType::orderBy('type_name')->get(['request_type_id', 'type_name']);
        $statuses = ['pending', 'approved', 'rejected', 'completed', 'cancelled'];

        return Inertia::render('reporting/requests', [
            'reports' => $reports,
            'requestTypes' => $requestTypes,
            'statuses' => $statuses,
            'filters' => $request->only(['start_date', 'end_date', 'request_type_id', 'status']),
        ]);
    }

    /**
     * Export request reports to CSV.
     */
    public function exportRequestReports(Request $request)
    {
        // Check if user is HR Admin or System Admin
        $user = Auth::user();
        if (! $user || ! $user->role || ! in_array($user->role->role_name, ['HR Admin', 'System Admin', 'Top Management', 'IT/System Admin'])) {
            abort(403, 'Unauthorized access to reporting');
        }

        $query = RequestModel::with(['employee', 'requestType', 'approvalWorkflow.approver']);

        // Apply same filters as request reports
        if ($request->filled('start_date')) {
            $query->where('submitted_at', '>=', $request->start_date);
        }
        if ($request->filled('end_date')) {
            $query->where('submitted_at', '<=', $request->end_date.' 23:59:59');
        }
        if ($request->filled('request_type_id')) {
            $query->where('request_type_id', $request->request_type_id);
        }
        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        $data = $query->orderBy('submitted_at', 'desc')->get();

        // Generate CSV content
        $csvContent = "Request ID,Request Code,Submitted By,Request Type,Subject,Status,Submitted Date,Completed Date,Turnaround Days\n";

        foreach ($data as $req) {
            $turnaroundDays = $req->completed_at ? $req->submitted_at->diffInDays($req->completed_at) : '';
            $csvContent .= implode(',', [
                $req->request_id,
                'REQ-'.str_pad($req->request_id, 5, '0', STR_PAD_LEFT),
                '"'.($req->employee?->first_name.' '.$req->employee?->last_name ?? 'N/A').'"',
                '"'.($req->requestType?->type_name ?? 'N/A').'"',
                '"'.str_replace('"', '""', $req->subject).'"',
                $req->status,
                $req->submitted_at?->format('Y-m-d H:i:s') ?? 'N/A',
                $req->completed_at?->format('Y-m-d H:i:s') ?? 'N/A',
                $turnaroundDays,
            ])."\n";
        }

        return response($csvContent)
            ->header('Content-Type', 'text/csv; charset=utf-8')
            ->header('Content-Disposition', 'attachment; filename="request-reports-'.now()->format('Y-m-d-His').'.csv"');
    }

    /**
     * Display the SLA reports page.
     */
    public function slaReports(Request $request)
    {
        // Check if user is HR Admin or System Admin
        $user = Auth::user();
        if (! $user || ! $user->role || ! in_array($user->role->role_name, ['HR Admin', 'System Admin', 'Top Management', 'IT/System Admin'])) {
            abort(403, 'Unauthorized access to reporting');
        }

        $groupBy = $request->get('group_by', 'approver');  // Default to approver

        // Get approved requests with turnaround time
        $query = RequestModel::with(['employee', 'approvalWorkflow.approver'])
            ->whereHas('approvalWorkflow', function ($q) {
                $q->where('action', 'approved');
            });

        if ($request->filled('start_date')) {
            $query->where('submitted_at', '>=', $request->start_date);
        }
        if ($request->filled('end_date')) {
            $query->where('submitted_at', '<=', $request->end_date.' 23:59:59');
        }

        $approvedRequests = $query->get();

        // Calculate SLA data
        $slaData = [];

        if ($groupBy === 'approver') {
            $groupedByApprover = $approvedRequests->groupBy(function ($req) {
                // Get the last approved action
                $approval = $req->approvalWorkflow()
                    ->where('action', 'approved')
                    ->orderBy('action_date', 'desc')
                    ->first();

                return $approval?->approver?->employee_id ?? 'Unknown';
            });

            foreach ($groupedByApprover as $approverId => $requests) {
                $turnaroundTimes = [];
                foreach ($requests as $req) {
                    $approval = $req->approvalWorkflow()
                        ->where('action', 'approved')
                        ->orderBy('action_date', 'desc')
                        ->first();
                    if ($approval && $req->submitted_at) {
                        $hours = $req->submitted_at->diffInHours($approval->action_date);
                        $turnaroundTimes[] = $hours;
                    }
                }

                $approver = Employee::find($approverId);
                $slaData[] = [
                    'group_name' => $approverId !== 'Unknown' ? ($approver?->first_name.' '.$approver?->last_name) : 'Unknown Approver',
                    'approver_id' => $approverId,
                    'total_approvals' => count($requests),
                    'average_turnaround_hours' => count($turnaroundTimes) > 0 ? round(array_sum($turnaroundTimes) / count($turnaroundTimes), 2) : 0,
                    'average_turnaround_days' => count($turnaroundTimes) > 0 ? round(array_sum($turnaroundTimes) / count($turnaroundTimes) / 24, 2) : 0,
                    'min_turnaround_hours' => count($turnaroundTimes) > 0 ? min($turnaroundTimes) : 0,
                    'max_turnaround_hours' => count($turnaroundTimes) > 0 ? max($turnaroundTimes) : 0,
                ];
            }
        } else {
            // Group by department
            $groupedByDept = $approvedRequests->groupBy(function ($req) {
                return $req->employee?->department_id ?? 'Unknown';
            });

            foreach ($groupedByDept as $deptId => $requests) {
                $turnaroundTimes = [];
                foreach ($requests as $req) {
                    $approval = $req->approvalWorkflow()
                        ->where('action', 'approved')
                        ->orderBy('action_date', 'desc')
                        ->first();
                    if ($approval && $req->submitted_at) {
                        $hours = $req->submitted_at->diffInHours($approval->action_date);
                        $turnaroundTimes[] = $hours;
                    }
                }

                $dept = \App\Models\Department::find($deptId);
                $slaData[] = [
                    'group_name' => $deptId !== 'Unknown' ? ($dept?->department_name ?? 'Unknown Department') : 'Unknown Department',
                    'department_id' => $deptId,
                    'total_approvals' => count($requests),
                    'average_turnaround_hours' => count($turnaroundTimes) > 0 ? round(array_sum($turnaroundTimes) / count($turnaroundTimes), 2) : 0,
                    'average_turnaround_days' => count($turnaroundTimes) > 0 ? round(array_sum($turnaroundTimes) / count($turnaroundTimes) / 24, 2) : 0,
                    'min_turnaround_hours' => count($turnaroundTimes) > 0 ? min($turnaroundTimes) : 0,
                    'max_turnaround_hours' => count($turnaroundTimes) > 0 ? max($turnaroundTimes) : 0,
                ];
            }
        }

        // Sort by average turnaround time
        usort($slaData, fn ($a, $b) => $a['average_turnaround_hours'] <=> $b['average_turnaround_hours']);

        return Inertia::render('reporting/sla', [
            'slaData' => array_values($slaData),  // Re-index array
            'groupBy' => $groupBy,
            'filters' => $request->only(['start_date', 'end_date', 'group_by']),
        ]);
    }

    /**
     * Export SLA reports to CSV.
     */
    public function exportSlaReports(Request $request)
    {
        // Check if user is HR Admin or System Admin
        $user = Auth::user();
        if (! $user || ! $user->role || ! in_array($user->role->role_name, ['HR Admin', 'System Admin', 'Top Management', 'IT/System Admin'])) {
            abort(403, 'Unauthorized access to reporting');
        }

        $groupBy = $request->get('group_by', 'approver');

        $query = RequestModel::with(['employee', 'approvalWorkflow.approver'])
            ->whereHas('approvalWorkflow', function ($q) {
                $q->where('action', 'approved');
            });

        if ($request->filled('start_date')) {
            $query->where('submitted_at', '>=', $request->start_date);
        }
        if ($request->filled('end_date')) {
            $query->where('submitted_at', '<=', $request->end_date.' 23:59:59');
        }

        $approvedRequests = $query->get();

        // Calculate SLA data (same logic as slaReports)
        $slaData = [];

        if ($groupBy === 'approver') {
            $groupedByApprover = $approvedRequests->groupBy(function ($req) {
                $approval = $req->approvalWorkflow()
                    ->where('action', 'approved')
                    ->orderBy('action_date', 'desc')
                    ->first();

                return $approval?->approver?->employee_id ?? 'Unknown';
            });

            foreach ($groupedByApprover as $approverId => $requests) {
                $turnaroundTimes = [];
                foreach ($requests as $req) {
                    $approval = $req->approvalWorkflow()
                        ->where('action', 'approved')
                        ->orderBy('action_date', 'desc')
                        ->first();
                    if ($approval && $req->submitted_at) {
                        $hours = $req->submitted_at->diffInHours($approval->action_date);
                        $turnaroundTimes[] = $hours;
                    }
                }

                $approver = Employee::find($approverId);
                $avgHours = count($turnaroundTimes) > 0 ? round(array_sum($turnaroundTimes) / count($turnaroundTimes), 2) : 0;
                $minHours = count($turnaroundTimes) > 0 ? min($turnaroundTimes) : 0;
                $maxHours = count($turnaroundTimes) > 0 ? max($turnaroundTimes) : 0;

                $slaData[] = [
                    'group_name' => $approverId !== 'Unknown' ? ($approver?->first_name.' '.$approver?->last_name) : 'Unknown Approver',
                    'total_approvals' => count($requests),
                    'average_turnaround_hours' => $avgHours,
                    'average_turnaround_days' => round($avgHours / 24, 2),
                    'min_turnaround_hours' => $minHours,
                    'max_turnaround_hours' => $maxHours,
                ];
            }
        } else {
            // Group by department
            $groupedByDept = $approvedRequests->groupBy(function ($req) {
                return $req->employee?->department_id ?? 'Unknown';
            });

            foreach ($groupedByDept as $deptId => $requests) {
                $turnaroundTimes = [];
                foreach ($requests as $req) {
                    $approval = $req->approvalWorkflow()
                        ->where('action', 'approved')
                        ->orderBy('action_date', 'desc')
                        ->first();
                    if ($approval && $req->submitted_at) {
                        $hours = $req->submitted_at->diffInHours($approval->action_date);
                        $turnaroundTimes[] = $hours;
                    }
                }

                $dept = \App\Models\Department::find($deptId);
                $avgHours = count($turnaroundTimes) > 0 ? round(array_sum($turnaroundTimes) / count($turnaroundTimes), 2) : 0;
                $minHours = count($turnaroundTimes) > 0 ? min($turnaroundTimes) : 0;
                $maxHours = count($turnaroundTimes) > 0 ? max($turnaroundTimes) : 0;

                $slaData[] = [
                    'group_name' => $deptId !== 'Unknown' ? ($dept?->department_name ?? 'Unknown Department') : 'Unknown Department',
                    'total_approvals' => count($requests),
                    'average_turnaround_hours' => $avgHours,
                    'average_turnaround_days' => round($avgHours / 24, 2),
                    'min_turnaround_hours' => $minHours,
                    'max_turnaround_hours' => $maxHours,
                ];
            }
        }

        usort($slaData, fn ($a, $b) => $a['average_turnaround_hours'] <=> $b['average_turnaround_hours']);

        // Generate CSV content
        $csvContent = "Group Name,Total Approvals,Avg Turnaround (Hours),Avg Turnaround (Days),Min Turnaround (Hours),Max Turnaround (Hours)\n";

        foreach ($slaData as $item) {
            $csvContent .= implode(',', [
                '"'.$item['group_name'].'"',
                $item['total_approvals'],
                $item['average_turnaround_hours'],
                $item['average_turnaround_days'],
                $item['min_turnaround_hours'],
                $item['max_turnaround_hours'],
            ])."\n";
        }

        return response($csvContent)
            ->header('Content-Type', 'text/csv; charset=utf-8')
            ->header('Content-Disposition', 'attachment; filename="sla-reports-'.now()->format('Y-m-d-His').'.csv"');
    }
}
