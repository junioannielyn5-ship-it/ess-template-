<?php

namespace App\Policies;

use App\Models\Attendance;
use App\Models\User;
use Illuminate\Auth\Access\Response;

class AttendancePolicy
{
    /**
     * Determine whether the user can view any models.
     */
    public function viewAny(User $user): bool
    {
        // Employee, Manager, HR Admin, System Admin, and Top Management can view all attendance records
        return $user->isEmployee() || $user->isManager() || $user->isHrAdmin() || $user->isSystemAdmin() || $user->isTopManagement();
    }

    /**
     * Determine whether the user can view the model.
     */
    public function view(User $user, Attendance $attendance): bool
    {
        // HR Admin and System Admin can view all attendance
        if ($user->isHrAdmin() || $user->isSystemAdmin() || $user->isTopManagement()) {
            return true;
        }

        // Managers can view attendance of their direct reports
        if ($user->isManager() && $user->employee) {
            return $attendance->employee->manager_id === $user->employee->employee_id;
        }

        // Employees can view their own attendance
        return $user->employee && $attendance->employee_id === $user->employee->employee_id;
    }

    /**
     * Determine whether the user can create models.
     */
    public function create(User $user): bool
    {
        // Only HR Admin and System Admin can manually create attendance records
        return $user->isHrAdmin() || $user->isSystemAdmin();
    }

    /**
     * Determine whether the user can update the model.
     */
    public function update(User $user, Attendance $attendance): bool
    {
        // HR Admin and System Admin can update attendance records
        return $user->isHrAdmin() || $user->isSystemAdmin();
    }

    /**
     * Determine whether the user can delete the model.
     */
    public function delete(User $user, Attendance $attendance): bool
    {
        // Only System Admin can delete attendance records
        return $user->isSystemAdmin();
    }

    /**
     * Determine whether the user can restore the model.
     */
    public function restore(User $user, Attendance $attendance): bool
    {
        return false;
    }

    /**
     * Determine whether the user can permanently delete the model.
     */
    public function forceDelete(User $user, Attendance $attendance): bool
    {
        return false;
    }
}
