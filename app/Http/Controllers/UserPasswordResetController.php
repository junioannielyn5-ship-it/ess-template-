<?php

namespace App\Http\Controllers;

use App\Models\AuditLog;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;

class UserPasswordResetController extends Controller
{
    /**
     * Display the HR password reset page.
     */
    public function index(Request $request)
    {
        // Get list of users that can have their passwords reset
        // HR can reset Employee and Manager passwords
        // System Admin can reset all passwords except their own
        $currentUser = $request->user();
        $query = User::with('role', 'employee');

        if ($currentUser->isHrAdmin()) {
            // HR Admin can only reset Employee and Manager passwords
            $query->whereHas('role', function ($q) {
                $q->whereIn('role_name', ['Employee', 'Manager']);
            });
        } elseif ($currentUser->isSystemAdmin()) {
            // System Admin can reset anyone except themselves
            $query->where('id', '!=', $currentUser->id);
        }

        $users = $query->orderBy('name')
            ->get()
            ->map(function ($user) {
                return [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'role' => $user->role?->role_name ?? 'No Role',
                    'employee_id' => $user->employee?->employee_id ?? null,
                    'department' => $user->employee?->department?->department_name ?? null,
                    'status' => $user->status,
                ];
            });

        return Inertia::render('management/password-reset', [
            'users' => $users,
        ]);
    }

    /**
     * Reset a user's password.
     */
    public function reset(Request $request, User $user)
    {
        $currentUser = $request->user();

        // Validate the request
        $validated = $request->validate([
            'password' => ['required', Password::defaults(), 'confirmed'],
            'notify_user' => ['boolean'],
            'force_change' => ['boolean'],
        ]);

        // Check authorization
        if (! $this->canResetPassword($currentUser, $user)) {
            return back()->withErrors([
                'error' => 'You are not authorized to reset this user\'s password.',
            ]);
        }

        // Update password
        $user->password = Hash::make($validated['password']);

        // If force change is enabled, we could set a flag (if the column exists)
        // For now, we'll just log this intent
        $forceChange = $validated['force_change'] ?? true;

        $user->save();

        // Log the password reset
        AuditLog::create([
            'user_id' => $currentUser->id,
            'action' => 'admin_password_reset',
            'entity' => 'users',
            'entity_id' => $user->id,
            'old_values' => null,
            'new_values' => [
                'reset_for_user_id' => $user->id,
                'reset_for_email' => $this->maskEmail($user->email),
                'force_change' => $forceChange,
                'notify_user' => $validated['notify_user'] ?? false,
            ],
            'ip_address' => $request->ip(),
            'user_agent' => $request->userAgent(),
        ]);

        // TODO: Send notification email if notify_user is true
        // This would be implemented with the NotificationService

        return back()->with('success', "Password for {$user->name} has been reset successfully.");
    }

    /**
     * Generate a random temporary password for a user.
     */
    public function generateTemporary(Request $request, User $user)
    {
        $currentUser = $request->user();

        // Check authorization
        if (! $this->canResetPassword($currentUser, $user)) {
            return response()->json([
                'error' => 'You are not authorized to reset this user\'s password.',
            ], 403);
        }

        // Generate a random password
        $tempPassword = Str::random(12);

        // Update password
        $user->password = Hash::make($tempPassword);
        $user->save();

        // Log the password reset
        AuditLog::create([
            'user_id' => $currentUser->id,
            'action' => 'admin_password_generate_temp',
            'entity' => 'users',
            'entity_id' => $user->id,
            'old_values' => null,
            'new_values' => [
                'reset_for_user_id' => $user->id,
                'reset_for_email' => $this->maskEmail($user->email),
                'type' => 'temporary',
            ],
            'ip_address' => $request->ip(),
            'user_agent' => $request->userAgent(),
        ]);

        return back()->with([
            'success' => "Temporary password generated for {$user->name}.",
            'tempPassword' => $tempPassword,
        ]);
    }

    /**
     * Check if current user can reset target user's password.
     */
    private function canResetPassword(User $currentUser, User $targetUser): bool
    {
        // Can't reset your own password through this interface
        if ($currentUser->id === $targetUser->id) {
            return false;
        }

        // System Admin can reset anyone else's password
        if ($currentUser->isSystemAdmin()) {
            return true;
        }

        // HR Admin can reset Employee and Manager passwords
        if ($currentUser->isHrAdmin()) {
            $targetRole = $targetUser->role?->role_name;

            return in_array($targetRole, ['Employee', 'Manager'], true);
        }

        return false;
    }

    /**
     * Mask email for logging.
     */
    private function maskEmail(string $email): string
    {
        $parts = explode('@', $email);
        if (count($parts) !== 2) {
            return '***@***';
        }

        $username = $parts[0];
        $domain = $parts[1];

        $maskedUsername = strlen($username) > 2
            ? substr($username, 0, 2).str_repeat('*', strlen($username) - 2)
            : $username;

        return $maskedUsername.'@'.$domain;
    }
}
