<?php

namespace App\Policies;

use App\Models\Announcement;
use App\Models\User;

class AnnouncementPolicy
{
    /**
     * Determine whether the user can view any models.
     */
    public function viewAny(User $user): bool
    {
        // All authenticated users can view announcements
        return true;
    }

    /**
     * Determine whether the user can view the model.
     */
    public function view(User $user, Announcement $announcement): bool
    {
        // HR Admin and System Admin can view all announcements (including inactive)
        if ($user->isHrAdmin() || $user->isSystemAdmin()) {
            return true;
        }

        // Check if announcement is active for regular users
        if (! $announcement->is_active) {
            return false;
        }

        $employee = $user->employee;
        if (! $employee) {
            return false;
        }

        return $announcement->target_type === 'all' ||
               ($announcement->target_type === 'department' && $announcement->target_department_id === $employee->department_id) ||
               ($announcement->target_type === 'role' && $announcement->target_role_id === $user->role_id);
    }

    /**
     * Determine whether the user can manage announcements (HR Admin and System Admin).
     */
    public function manageMasterData(User $user): bool
    {
        return $user->isHrAdmin() || $user->isSystemAdmin();
    }

    /**
     * Determine whether the user can create models.
     */
    public function create(User $user): bool
    {
        return $user->isHrAdmin() || $user->isSystemAdmin();
    }

    /**
     * Determine whether the user can update the model.
     */
    public function update(User $user, Announcement $announcement): bool
    {
        return $user->isHrAdmin() || $user->isSystemAdmin();
    }

    /**
     * Determine whether the user can delete the model.
     */
    public function delete(User $user, Announcement $announcement): bool
    {
        return $user->isHrAdmin() || $user->isSystemAdmin();
    }

    /**
     * Determine whether the user can restore the model.
     */
    public function restore(User $user, Announcement $announcement): bool
    {
        return false;
    }

    /**
     * Determine whether the user can permanently delete the model.
     */
    public function forceDelete(User $user, Announcement $announcement): bool
    {
        return false;
    }
}
