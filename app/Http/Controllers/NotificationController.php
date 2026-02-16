<?php

namespace App\Http\Controllers;

use App\Models\Notification;
use App\Models\NotificationPreference;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class NotificationController extends Controller
{
    /**
     * Get all notifications for the authenticated user (paginated)
     */
    public function index(Request $request)
    {
        $user = $request->user();
        $per_page = 15;

        $notifications = Notification::where('user_id', $user->id)
            ->orderBy('created_at', 'desc')
            ->paginate($per_page);

        $unread_count = Notification::where('user_id', $user->id)
            ->where('is_read', false)
            ->count();

        return Inertia::render('notifications/index', [
            'notifications' => $notifications,
            'unread_count' => $unread_count,
        ]);
    }

    /**
     * Get recent notifications for dropdown/header
     */
    public function getRecent(Request $request): JsonResponse
    {
        try {
            $user = $request->user();
            $limit = $request->query('limit', 10);

            $notifications = Notification::where('user_id', $user->id)
                ->orderBy('created_at', 'desc')
                ->limit($limit)
                ->get();

            $unread_count = Notification::where('user_id', $user->id)
                ->where('is_read', false)
                ->count();

            return response()->json([
                'notifications' => $notifications,
                'unread_count' => $unread_count,
            ]);
        } catch (\Exception $e) {
            \Log::error('Error in getRecent: ' . $e->getMessage(), [
                'user_id' => $request->user()?->id,
                'limit' => $request->query('limit', 10),
                'trace' => $e->getTraceAsString(),
            ]);

            return response()->json([
                'error' => 'Failed to load notifications',
                'message' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Mark a notification as read
     */
    public function markAsRead(Request $request, Notification $notification): JsonResponse
    {
        // Ensure the notification belongs to the authenticated user
        if ($notification->user_id !== Auth::id()) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        $notification->markAsRead();

        return response()->json([
            'success' => true,
            'message' => 'Notification marked as read',
        ]);
    }

    /**
     * Mark a notification as unread
     */
    public function markAsUnread(Request $request, Notification $notification): JsonResponse
    {
        // Ensure the notification belongs to the authenticated user
        if ($notification->user_id !== Auth::id()) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        $notification->markAsUnread();

        return response()->json([
            'success' => true,
            'message' => 'Notification marked as unread',
        ]);
    }

    /**
     * Mark all notifications as read
     */
    public function markAllAsRead(Request $request): JsonResponse
    {
        $user = Auth::user();

        Notification::where('user_id', $user->id)
            ->where('is_read', false)
            ->each(fn ($n) => $n->markAsRead());

        return response()->json([
            'success' => true,
            'message' => 'All notifications marked as read',
        ]);
    }

    /**
     * Delete a notification
     */
    public function destroy(Request $request, Notification $notification): JsonResponse
    {
        // Ensure the notification belongs to the authenticated user
        if ($notification->user_id !== Auth::id()) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        $notification->delete();

        return response()->json([
            'success' => true,
            'message' => 'Notification deleted',
        ]);
    }

    /**
     * Delete all notifications
     */
    public function destroyAll(Request $request): JsonResponse
    {
        $user = Auth::user();

        Notification::where('user_id', $user->id)->delete();

        return response()->json([
            'success' => true,
            'message' => 'All notifications deleted',
        ]);
    }

    /**
     * Get unread notification count
     */
    public function unreadCount(Request $request): JsonResponse
    {
        $user = Auth::user();

        $count = Notification::where('user_id', $user->id)
            ->where('is_read', false)
            ->count();

        return response()->json(['unread_count' => $count]);
    }

    /**
     * Get notification preferences
     */
    public function getPreferences(Request $request): JsonResponse
    {
        $user = Auth::user();
        $preferences = NotificationPreference::firstOrCreate(['user_id' => $user->id]);

        return response()->json($preferences);
    }

    /**
     * Update notification preferences
     */
    public function updatePreferences(Request $request): JsonResponse
    {
        $user = Auth::user();

        $validated = $request->validate([
            'in_app_enabled' => 'boolean',
            'email_enabled' => 'boolean',
            'request_submitted' => 'boolean',
            'request_approved' => 'boolean',
            'request_rejected' => 'boolean',
            'announcement_published' => 'boolean',
            'overdue_approval' => 'boolean',
            'email_request_submitted' => 'boolean',
            'email_request_approved' => 'boolean',
            'email_request_rejected' => 'boolean',
            'email_announcement_published' => 'boolean',
            'email_overdue_approval' => 'boolean',
        ]);

        $preferences = NotificationPreference::updateOrCreate(
            ['user_id' => $user->id],
            $validated
        );

        return response()->json([
            'success' => true,
            'message' => 'Notification preferences updated',
            'preferences' => $preferences,
        ]);
    }
}
