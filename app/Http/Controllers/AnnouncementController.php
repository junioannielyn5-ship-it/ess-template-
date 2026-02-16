<?php

namespace App\Http\Controllers;

use App\Models\Announcement;
use App\Models\AnnouncementAttachment;
use App\Models\Department;
use App\Models\Role;
use App\Services\NotificationService;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class AnnouncementController extends Controller
{
    use AuthorizesRequests;

    protected $notificationService;

    public function __construct(NotificationService $notificationService)
    {
        $this->notificationService = $notificationService;
    }

    /**
     * Display a listing of announcements for employees.
     */
    public function index(Request $request)
    {
        try {
            $user = $request->user();
            $employee = $user->employee;

            $query = Announcement::with(['publisher', 'attachments', 'targetDepartment', 'targetRole'])
                ->active()
                ->orderBy('published_at', 'desc');

            // HR Admin and System Admin can see all announcements
            // Regular employees see filtered announcements
            if (! $user->isHrAdmin() && ! $user->isSystemAdmin()) {
                if (! $employee) {
                    return redirect()->route('dashboard')->withErrors(['error' => 'Employee record not found.']);
                }
                $query->forDepartment($employee->department_id)->forRole($user->role_id);
            }

            // Search functionality
            if ($request->filled('search')) {
                $search = $request->search;
                $query->where(function ($q) use ($search) {
                    $q->where('title', 'like', "%{$search}%")
                        ->orWhere('message', 'like', "%{$search}%");
                });
            }

            // Filter by date range
            if ($request->filled('start_date')) {
                $query->whereDate('published_at', '>=', $request->start_date);
            }
            if ($request->filled('end_date')) {
                $query->whereDate('published_at', '<=', $request->end_date);
            }

            // Filter by category (target_type)
            if ($request->filled('category') && $request->category !== 'all') {
                $query->where('target_type', $request->category);
            }

            $announcements = $query->paginate(10)->withQueryString();

            return Inertia::render('announcements/index', [
                'announcements' => $announcements,
                'filters' => $request->only(['search', 'start_date', 'end_date', 'category']),
            ]);
        } catch (\Exception $e) {
            \Log::error('Announcement index error: ' . $e->getMessage(), [
                'user_id' => $request->user()?->id,
                'trace' => $e->getTraceAsString(),
            ]);

            if ($request->header('X-Inertia')) {
                return Inertia::render('error', [
                    'message' => 'An error occurred while loading announcements. Please try again.',
                    'status' => 500,
                ])->toResponse($request)->setStatusCode(500);
            }

            return redirect()->route('dashboard')->withErrors([
                'error' => 'An error occurred while loading announcements. Please try again.',
            ]);
        }
    }

    /**
     * Show the form for creating a new announcement (HR/Admin only).
     */
    public function create()
    {
        $this->authorize('create', Announcement::class);

        $departments = Department::select('department_id', 'department_name')->get();
        $roles = Role::select('role_id', 'role_name')->get();

        return Inertia::render('announcements/create', [
            'departments' => $departments,
            'roles' => $roles,
        ]);
    }

    /**
     * Store a newly created announcement.
     */
    public function store(Request $request)
    {
        $this->authorize('create', Announcement::class);

        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'message' => 'required|string',
            'target_type' => ['required', Rule::in(['all', 'department', 'role'])],
            'target_department_id' => 'nullable|exists:departments,department_id',
            'target_role_id' => 'nullable|exists:roles,role_id',
            'is_active' => 'boolean',
            'attachments' => 'nullable|array',
            'attachments.*' => 'file|mimes:pdf,jpg,jpeg,png,gif|max:10240', // 10MB max
        ]);

        $user = $request->user();
        $employee = $user->employee;

        if (! $employee) {
            return back()->withErrors(['error' => 'Employee record not found.']);
        }

        $announcement = null;

        DB::transaction(function () use ($validated, $employee, $request, &$announcement) {
            $announcement = Announcement::create([
                'title' => $validated['title'],
                'message' => $validated['message'],
                'target_type' => $validated['target_type'],
                'target_department_id' => $validated['target_department_id'] ?? null,
                'target_role_id' => $validated['target_role_id'] ?? null,
                'published_by' => $employee->employee_id,
                'published_at' => now(),
                'is_active' => $validated['is_active'] ?? true,
            ]);

            // Handle file uploads
            if ($request->hasFile('attachments')) {
                foreach ($request->file('attachments') as $file) {
                    $fileName = $file->getClientOriginalName();
                    $filePath = $file->store('announcements', 'public');

                    AnnouncementAttachment::create([
                        'announcement_id' => $announcement->announcement_id,
                        'file_name' => $fileName,
                        'file_path' => $filePath,
                        'file_type' => $file->getMimeType(),
                        'file_size' => $file->getSize(),
                        'uploaded_by' => $employee->employee_id,
                        'uploaded_at' => now(),
                    ]);
                }
            }
        });

        // Send notifications about new announcement
        if ($announcement && $announcement->is_active) {
            $this->notificationService->notifyAnnouncementPublished($announcement);
        }

        return redirect()->route('announcements.index')->with('success', 'Announcement created successfully!');
    }

    /**
     * Display the specified announcement.
     */
    public function show(Announcement $announcement)
    {
        // Check if user can view this announcement
        $user = request()->user();
        $employee = $user->employee;

        if (! $announcement->is_active) {
            abort(404);
        }

        // HR Admin and System Admin can view all announcements
        if ($user->is_hr_admin || $user->is_system_admin) {
            $announcement->load(['publisher', 'attachments', 'targetDepartment', 'targetRole']);

            return Inertia::render('announcements/show', [
                'announcement' => $announcement,
            ]);
        }

        $canView = $announcement->target_type === 'all' ||
                  ($announcement->target_type === 'department' && $employee && $announcement->target_department_id === $employee->department_id) ||
                  ($announcement->target_type === 'role' && $announcement->target_role_id === $user->role_id);

        if (! $canView) {
            abort(403);
        }

        $announcement->load(['publisher', 'attachments', 'targetDepartment', 'targetRole']);

        return Inertia::render('announcements/show', [
            'announcement' => $announcement,
        ]);
    }

    /**
     * Show the form for editing the announcement (HR/Admin only).
     */
    public function edit(Announcement $announcement)
    {
        $this->authorize('update', $announcement);

        $departments = Department::select('department_id', 'department_name')->get();
        $roles = Role::select('role_id', 'role_name')->get();

        $announcement->load('attachments');

        return Inertia::render('announcements/edit', [
            'announcement' => $announcement,
            'departments' => $departments,
            'roles' => $roles,
        ]);
    }

    /**
     * Update the specified announcement.
     */
    public function update(Request $request, Announcement $announcement)
    {
        $this->authorize('update', $announcement);

        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'message' => 'required|string',
            'target_type' => ['required', Rule::in(['all', 'department', 'role'])],
            'target_department_id' => 'nullable|exists:departments,department_id',
            'target_role_id' => 'nullable|exists:roles,role_id',
            'is_active' => 'boolean',
            'attachments' => 'nullable|array',
            'attachments.*' => 'file|mimes:pdf,jpg,jpeg,png,gif|max:10240', // 10MB max
            'remove_attachments' => 'nullable|array',
            'remove_attachments.*' => 'integer|exists:announcement_attachments,attachment_id',
        ]);

        $user = $request->user();
        $employee = $user->employee;

        DB::transaction(function () use ($validated, $announcement, $employee, $request) {
            $announcement->update([
                'title' => $validated['title'],
                'message' => $validated['message'],
                'target_type' => $validated['target_type'],
                'target_department_id' => $validated['target_department_id'] ?? null,
                'target_role_id' => $validated['target_role_id'] ?? null,
                'is_active' => $validated['is_active'] ?? $announcement->is_active,
            ]);

            // Remove attachments if requested
            if (isset($validated['remove_attachments'])) {
                $attachmentsToRemove = AnnouncementAttachment::whereIn('attachment_id', $validated['remove_attachments'])
                    ->where('announcement_id', $announcement->announcement_id)
                    ->get();

                foreach ($attachmentsToRemove as $attachment) {
                    Storage::disk('public')->delete($attachment->file_path);
                    AnnouncementAttachment::destroy($attachment->attachment_id);
                }
            }

            // Handle new file uploads
            if ($request->hasFile('attachments')) {
                foreach ($request->file('attachments') as $file) {
                    $fileName = $file->getClientOriginalName();
                    $filePath = $file->store('announcements', 'public');

                    AnnouncementAttachment::create([
                        'announcement_id' => $announcement->announcement_id,
                        'file_name' => $fileName,
                        'file_path' => $filePath,
                        'file_type' => $file->getMimeType(),
                        'file_size' => $file->getSize(),
                        'uploaded_by' => $employee->employee_id,
                        'uploaded_at' => now(),
                    ]);
                }
            }
        });

        return redirect()->route('announcements.index')->with('success', 'Announcement updated successfully!');
    }

    /**
     * Toggle the active status of an announcement (publish/unpublish).
     */
    public function toggleStatus(Announcement $announcement)
    {
        $this->authorize('update', $announcement);

        $announcement->update([
            'is_active' => ! $announcement->is_active,
        ]);

        $status = $announcement->is_active ? 'published' : 'unpublished';

        return back()->with('success', "Announcement {$status} successfully!");
    }

    /**
     * Download an attachment.
     */
    public function downloadAttachment(AnnouncementAttachment $attachment)
    {
        // Check if user can access this announcement
        $announcement = $attachment->announcement;
        $user = request()->user();
        $employee = $user->employee;

        if (! $announcement->is_active) {
            abort(404);
        }

        $canView = $announcement->target_type === 'all' ||
                  ($announcement->target_type === 'department' && $announcement->target_department_id === $employee->department_id) ||
                  ($announcement->target_type === 'role' && $announcement->target_role_id === $user->role_id);

        if (! $canView) {
            abort(403);
        }

        return response()->download(Storage::disk('public')->path($attachment->file_path), $attachment->file_name);
    }
}
