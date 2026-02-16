<?php

namespace App\Http\Controllers;

use App\Models\Request as RequestModel;
use App\Models\RequestDetail;
use App\Models\RequestType;
use App\Services\NotificationService;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class RequestController extends Controller
{
    use AuthorizesRequests;

    protected $notificationService;

    public function __construct(NotificationService $notificationService)
    {
        $this->notificationService = $notificationService;
    }

    /**
     * Display a listing of the user's requests.
     */
    public function index(Request $request)
    {
        try {
            $user = $request->user();
            $employee = $user->employee;

            if (! $employee) {
                return redirect()->route('dashboard')->withErrors(['error' => 'Employee record not found.']);
            }

            $query = RequestModel::with(['requestType', 'employee'])
                ->where('employee_id', $employee->employee_id)
                ->orderBy('created_at', 'desc');

            // Filter by status
            if ($request->filled('status') && $request->status !== 'all') {
                $query->where('status', $request->status);
            }

            // Filter by type
            if ($request->filled('type') && $request->type !== 'all') {
                $query->where('request_type_id', $request->type);
            }

            // Search
            if ($request->filled('search')) {
                $search = $request->search;
                $query->where(function ($q) use ($search) {
                    $q->where('subject', 'like', "%{$search}%")
                        ->orWhere('description', 'like', "%{$search}%");
                });
            }

            $requests = $query->paginate(15);

            $requestTypes = RequestType::where('is_active', true)->get();

            return Inertia::render('requests/index', [
                'requests' => $requests,
                'requestTypes' => $requestTypes,
                'filters' => $request->only(['status', 'type', 'search']),
            ]);
        } catch (\Exception $e) {
            \Log::error('Request index error: ' . $e->getMessage(), [
                'user_id' => $request->user()?->id,
                'trace' => $e->getTraceAsString(),
            ]);

            return redirect()->route('dashboard')->withErrors([
                'error' => 'An error occurred while loading requests. Please try again.',
            ]);
        }
    }

    /**
     * Show the form for creating a leave request (legacy).
     */
    public function create(Request $request)
    {
        // Get leave request type
        $leaveRequestType = RequestType::where('type_name', 'Leave Request')
            ->where('is_active', true)
            ->first();

        if (! $leaveRequestType) {
            return Inertia::render('requests/leave', [
                'leaveTypes' => [],
                'error' => 'Leave request type not configured.',
            ]);
        }

        // Parse form fields to get leave types
        $formFields = $leaveRequestType->form_fields ?? [];
        $leaveTypeField = collect($formFields)->firstWhere('name', 'leave_type');

        $leaveTypes = [];
        if ($leaveTypeField && isset($leaveTypeField['options'])) {
            $leaveTypes = $leaveTypeField['options'];
        } else {
            // Fallback to common leave types
            $leaveTypes = [
                ['value' => 'annual', 'label' => 'Annual Leave'],
                ['value' => 'sick', 'label' => 'Sick Leave'],
                ['value' => 'maternity', 'label' => 'Maternity Leave'],
                ['value' => 'paternity', 'label' => 'Paternity Leave'],
                ['value' => 'emergency', 'label' => 'Emergency Leave'],
            ];
        }

        return Inertia::render('requests/leave', [
            'leaveTypes' => $leaveTypes,
        ]);
    }

    /**
     * Show the form for creating a new request.
     */
    public function createGeneral(Request $request)
    {
        $requestTypes = RequestType::where('is_active', true)->get();

        $selectedType = null;
        if ($request->filled('type')) {
            // Try to find by ID first, then by type_name
            $selectedType = RequestType::find($request->type) ?? RequestType::where('type_name', $request->type)->first();
        }

        return Inertia::render('requests/create', [
            'requestTypes' => $requestTypes,
            'selectedType' => $selectedType,
        ]);
    }

    /**
     * Store a leave request (legacy).
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'leave_type' => 'nullable|string',
            'start_date' => 'nullable|date|after:today',
            'end_date' => 'nullable|date|after_or_equal:start_date',
            'reason' => 'nullable|string|max:1000',
            'contact_during_leave' => 'nullable|string|max:255',
            'emergency_contact' => 'nullable|string|max:255',
        ]);

        $user = $request->user();
        $employee = $user->employee;

        if (! $employee) {
            return back()->withErrors(['error' => 'Employee record not found.']);
        }

        // Get leave request type
        $requestType = RequestType::where('type_name', 'Leave Request')->first();

        if (! $requestType) {
            return back()->withErrors(['error' => 'Leave request type not configured. Please contact HR.']);
        }

        DB::transaction(function () use ($validated, $employee, $requestType) {
            // Create the request
            $leaveType = $validated['leave_type'] ?? 'General Leave';
            $startDate = $validated['start_date'] ?? 'TBD';
            $endDate = $validated['end_date'] ?? 'TBD';

            $request = RequestModel::create([
                'employee_id' => $employee->employee_id,
                'request_type_id' => $requestType->request_type_id,
                'request_code' => RequestModel::generateRequestCode(),
                'subject' => "Leave Request - {$leaveType} ({$startDate} to {$endDate})",
                'status' => 'pending',
                'submitted_at' => now(),
                'priority' => 'normal',
            ]);

            // Create request details
            foreach ($validated as $key => $value) {
                if ($value !== null) {
                    RequestDetail::create([
                        'request_id' => $request->request_id,
                        'field_name' => $key,
                        'field_value' => $value,
                    ]);
                }
            }
        });

        return redirect()->route('dashboard')->with('success', 'Leave request submitted successfully!');
    }

    /**
     * Store a newly created request in storage.
     */
    public function storeGeneral(Request $request)
    {
        $validated = $request->validate([
            'request_type_id' => 'required|exists:request_types,request_type_id',
            'subject' => 'required|string|max:255',
            'description' => 'nullable|string',
            'priority' => 'nullable|in:low,normal,high,urgent',
            'form_data' => 'nullable|array',
            'is_draft' => 'boolean',
        ]);

        $user = $request->user();
        $employee = $user->employee;

        if (! $employee) {
            return back()->withErrors(['error' => 'Employee record not found.']);
        }

        $status = $validated['is_draft'] ?? false ? 'draft' : 'submitted';

        DB::transaction(function () use ($validated, $employee, $status) {
            $requestModel = RequestModel::create([
                'employee_id' => $employee->employee_id,
                'request_type_id' => $validated['request_type_id'],
                'request_code' => RequestModel::generateRequestCode(),
                'subject' => $validated['subject'],
                'description' => $validated['description'],
                'priority' => $validated['priority'] ?? 'normal',
                'status' => $status,
                'submitted_at' => $status === 'submitted' ? now() : null,
            ]);

            // Store form data
            if (isset($validated['form_data'])) {
                foreach ($validated['form_data'] as $key => $value) {
                    if ($value !== null && $value !== '') {
                        RequestDetail::create([
                            'request_id' => $requestModel->request_id,
                            'field_name' => $key,
                            'field_value' => is_array($value) ? json_encode($value) : $value,
                        ]);
                    }
                }
            }
        });

        return redirect()->route('requests.index')->with('success', 'Request '.($status === 'draft' ? 'saved as draft' : 'submitted').' successfully!');
    }

    /**
     * Display the specified request.
     */
    public function show($requestId)
    {
        try {
            $request = RequestModel::findOrFail($requestId);
        } catch (\Exception $e) {
            \Log::error('Request not found: ' . $requestId, [
                'error' => $e->getMessage()
            ]);
            abort(404, 'Request not found');
        }

        try {
            $this->authorize('view', $request);
        } catch (\Exception $e) {
            \Log::error('Authorization failed for request ID: ' . $request->request_id, [
                'error' => $e->getMessage()
            ]);
            abort(403, 'Not authorized to view this request');
        }

        // Load basic relationships safely
        try {
            $request->load(['requestType', 'employee']);
        } catch (\Exception $e) {
            \Log::error('Failed to load basic relationships for request ID: ' . $request->request_id, [
                'error' => $e->getMessage()
            ]);
            // Continue without relationships
        }
        
        // Load details and attachments safely
        try {
            $request->load(['details', 'attachments']);
        } catch (\Exception $e) {
            \Log::warning('Failed to load request details/attachments for request ID: ' . $request->request_id, [
                'error' => $e->getMessage()
            ]);
        }
        
        // Load approval workflow separately to avoid issues
        try {
            $request->load(['approvalWorkflow.approver']);
        } catch (\Exception $e) {
            \Log::warning('Failed to load approval workflow for request ID: ' . $request->request_id, [
                'error' => $e->getMessage()
            ]);
        }

        return Inertia::render('requests/show', [
            'request' => $request,
        ]);
    }

    /**
     * Show the form for editing the specified request.
     */
    public function edit(RequestModel $request)
    {
        $this->authorize('update', $request);

        $request->load(['requestType', 'details']);

        $requestTypes = RequestType::where('is_active', true)->get();

        // Build form data from details
        $formData = [];
        foreach ($request->details as $detail) {
            $formData[$detail->field_name] = $detail->field_value;
        }

        return Inertia::render('requests/edit', [
            'request' => $request,
            'requestTypes' => $requestTypes,
            'formData' => $formData,
        ]);
    }

    /**
     * Update the specified request in storage.
     */
    public function update(Request $request, RequestModel $requestModel)
    {
        $this->authorize('update', $requestModel);

        $validated = $request->validate([
            'subject' => 'required|string|max:255',
            'description' => 'nullable|string',
            'form_data' => 'nullable|array',
        ]);

        DB::transaction(function () use ($validated, $requestModel) {
            $requestModel->update([
                'subject' => $validated['subject'],
                'description' => $validated['description'],
            ]);

            // Update form data
            $requestModel->details()->delete(); // Remove old details
            if (isset($validated['form_data'])) {
                foreach ($validated['form_data'] as $key => $value) {
                    if ($value !== null && $value !== '') {
                        RequestDetail::create([
                            'request_id' => $requestModel->request_id,
                            'field_name' => $key,
                            'field_value' => is_array($value) ? json_encode($value) : $value,
                        ]);
                    }
                }
            }
        });

        return redirect()->route('requests.show', $requestModel)->with('success', 'Request updated successfully!');
    }

    /**
     * Remove the specified request from storage.
     */
    public function destroy(RequestModel $request)
    {
        $this->authorize('delete', $request);

        $request->delete();

        return redirect()->route('requests.index')->with('success', 'Request deleted successfully!');
    }

    /**
     * Submit a draft request for approval.
     */
    public function submit(RequestModel $request)
    {
        $this->authorize('submit', $request);

        $request->update([
            'status' => 'submitted',
            'submitted_at' => now(),
        ]);

        // Send notification
        $this->notificationService->notifyRequestSubmitted($request);

        // TODO: Trigger approval workflow

        return redirect()->route('requests.show', $request)->with('success', 'Request submitted for approval!');
    }

    /**
     * Cancel a submitted request.
     */
    public function cancel(RequestModel $request)
    {
        $this->authorize('cancel', $request);

        $request->update([
            'status' => 'cancelled',
        ]);

        return redirect()->route('requests.show', $request)->with('success', 'Request cancelled successfully!');
    }

    /**
     * Display the approval queue for the current user.
     */
    public function approvalQueue(Request $request)
    {
        try {
            $user = $request->user();
            $employee = $user->employee;
            $roleName = $user->role?->role_name ?? 'Employee';

            // Build base query for the user's accessible requests
            $buildQuery = function ($status) use ($employee, $roleName) {
                $query = RequestModel::with(['requestType', 'employee.department'])
                    ->where('status', $status);

                // If manager, get requests from direct reports
                if (($roleName === 'Manager' || $roleName === 'Manager/Supervisor') && $employee) {
                    $query->whereHas('employee', function ($q) use ($employee) {
                        $q->where('manager_id', $employee->employee_id);
                    });
                }
                // HR Admin and System Admin can see all
                elseif (! in_array($roleName, ['HR Admin', 'System Admin'])) {
                    // Other roles can't see approval queue
                    $query->whereRaw('1 = 0');
                }

                return $query->orderBy('submitted_at', 'desc');
            };

            // Get requests by status (include both 'pending' and 'submitted' in the pending queue)
            $pendingRequests = RequestModel::with(['requestType', 'employee.department'])
                ->whereIn('status', ['pending', 'submitted'])
                ->when(($roleName === 'Manager' || $roleName === 'Manager/Supervisor') && $employee, function ($query) use ($employee) {
                    $query->whereHas('employee', function ($q) use ($employee) {
                        $q->where('manager_id', $employee->employee_id);
                    });
                })
                ->when(! in_array($roleName, ['HR Admin', 'System Admin', 'Manager', 'Manager/Supervisor']), function ($query) {
                    $query->whereRaw('1 = 0');
                })
                ->orderBy('submitted_at', 'desc')
                ->get();
            $approvedRequests = $buildQuery('approved')->limit(20)->get();
            $rejectedRequests = $buildQuery('rejected')->limit(20)->get();

            $requestTypes = RequestType::where('is_active', true)->get();

            return Inertia::render('requests/approval-queue', [
                'pending_requests' => $pendingRequests,
                'approved_requests' => $approvedRequests,
                'rejected_requests' => $rejectedRequests,
                'requestTypes' => $requestTypes,
                'filters' => $request->only(['type', 'search']),
            ]);
        } catch (\Exception $e) {
            \Log::error('Approval queue error: ' . $e->getMessage(), [
                'user_id' => $request->user()?->id,
                'trace' => $e->getTraceAsString(),
            ]);

            return redirect()->route('dashboard')->withErrors([
                'error' => 'An error occurred while loading the approval queue. Please try again.',
            ]);
        }
    }

    /**
     * Approve the specified request.
     */
    public function approve(Request $request, RequestModel $requestModel)
    {
        $this->authorize('approve', $requestModel);

        $validated = $request->validate([
            'remarks' => 'nullable|string|max:1000',
        ]);

        $user = $request->user();

        DB::transaction(function () use ($requestModel, $user, $validated) {
            // Create approval record
            $requestModel->approvalWorkflow()->create([
                'approver_id' => $user->employee->employee_id,
                'action' => 'approved',
                'comments' => $validated['remarks'] ?? null,
                'approval_level' => $requestModel->current_approval_level,
                'action_date' => now(),
            ]);

            // Update request status
            $requestModel->update([
                'status' => 'approved',
                'current_approval_level' => $requestModel->current_approval_level + 1,
            ]);
        });

        // Send notification
        $this->notificationService->notifyRequestApproved($requestModel, $validated['remarks'] ?? '');

        return redirect()->route('requests.approval-queue')->with('success', 'Request approved successfully!');
    }

    /**
     * Reject the specified request.
     */
    public function reject(Request $request, RequestModel $requestModel)
    {
        $this->authorize('reject', $requestModel);

        $validated = $request->validate([
            'remarks' => 'required|string|max:1000',
        ]);

        $user = $request->user();

        DB::transaction(function () use ($requestModel, $user, $validated) {
            // Create approval record
            $requestModel->approvalWorkflow()->create([
                'approver_id' => $user->employee->employee_id,
                'action' => 'rejected',
                'comments' => $validated['remarks'],
                'approval_level' => $requestModel->current_approval_level,
                'action_date' => now(),
            ]);

            // Update request status
            $requestModel->update([
                'status' => 'rejected',
            ]);
        });

        // Send notification
        $this->notificationService->notifyRequestRejected($requestModel, $validated['remarks']);

        return redirect()->route('requests.approval-queue')->with('success', 'Request rejected successfully!');
    }
}
