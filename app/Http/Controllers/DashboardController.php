<?php

namespace App\Http\Controllers;

use App\Models\Announcement;
use App\Models\Employee;
use App\Models\Request as RequestModel;
use Illuminate\Http\Request;
use Inertia\Inertia;

class DashboardController extends Controller
{
    public function index(Request $request)
    {
        try {
            $user = $request->user();
            $employee = $user->employee;

            if (! $employee) {
                // Handle case where user doesn't have an employee record
                return Inertia::render('dashboard', [
                    'stats' => [
                        'pendingRequests' => 0,
                        'approvedRequests' => 0,
                        'rejectedRequests' => 0,
                        'leaveBalance' => 0,
                    ],
                    'recentRequests' => [],
                    'announcements' => [],
                ]);
            }

            // Get request statistics
            $stats = [
                'pendingRequests' => RequestModel::where('employee_id', $employee->employee_id)
                    ->where('status', 'pending')
                    ->count(),
                'approvedRequests' => RequestModel::where('employee_id', $employee->employee_id)
                    ->where('status', 'approved')
                    ->count(),
                'rejectedRequests' => RequestModel::where('employee_id', $employee->employee_id)
                    ->where('status', 'rejected')
                    ->count(),
                'leaveBalance' => $employee->leave_balance ?? 0,
            ];

            // Get recent requests
            $recentRequests = RequestModel::with('requestType')
                ->where('employee_id', $employee->employee_id)
                ->orderBy('created_at', 'desc')
                ->limit(5)
                ->get()
                ->map(function ($request) {
                    return [
                        'id' => $request->request_id,
                        'type' => $request->requestType?->type_name ?? 'Unknown',
                        'subject' => $request->subject ?? 'Request #'.$request->request_id,
                        'status' => $request->status,
                        'submitted_at' => $request->created_at->format('Y-m-d'),
                    ];
                });

            // Get announcements based on user's role and department
            $announcementsQuery = Announcement::where('is_active', true);

            // Filter announcements based on target
            $announcementsQuery->where(function ($query) use ($employee) {
                $query->where('target_type', 'all')
                    ->orWhere(function ($q) use ($employee) {
                        $q->where('target_type', 'department')
                            ->where('target_department_id', $employee->department_id);
                    })
                    ->orWhere(function ($q) use ($employee) {
                        $q->where('target_type', 'role')
                            ->where('target_role_id', $employee->user->role_id);
                    });
            });

            $announcements = $announcementsQuery->orderBy('published_at', 'desc')
                ->limit(5)
                ->get()
                ->map(function ($announcement) {
                    return [
                        'id' => $announcement->announcement_id,
                        'title' => $announcement->title,
                        'content' => $announcement->message,
                        'published_at' => $announcement->published_at?->format('Y-m-d'),
                    ];
                });

            return Inertia::render('dashboard', [
                'stats' => $stats,
                'recentRequests' => $recentRequests,
                'announcements' => $announcements,
            ]);
        } catch (\Exception $e) {
            \Log::error('Dashboard index error: ' . $e->getMessage(), [
                'user_id' => $request->user()?->id,
                'trace' => $e->getTraceAsString(),
            ]);

            return Inertia::render('dashboard', [
                'stats' => [
                    'pendingRequests' => 0,
                    'approvedRequests' => 0,
                    'rejectedRequests' => 0,
                    'leaveBalance' => 0,
                ],
                'recentRequests' => [],
                'announcements' => [],
            ]);
        }
    }
}
