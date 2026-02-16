<?php

namespace App\Policies;

use App\Models\Employee;
use App\Models\User;

class EmployeePolicy
{
    /**
     * Determine whether the user can view any models.
     */
    public function viewAny(User $user): bool
    {
        return $user->isManager() || $user->isHrAdmin() || $user->isSystemAdmin() || $user->isTopManagement();
    }

    /**
     * Determine whether the user can view the model.
     */
    public function view(User $user, Employee $employee): bool
    {
        // HR Admin and above can view all employees
        if ($user->isHrAdmin() || $user->isSystemAdmin() || $user->isTopManagement()) {
            return true;
        }

        // Managers can only view their direct reports
        if ($user->isManager() && $user->employee) {
            return $employee->manager_id === $user->employee->employee_id;
        }

        return false;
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
    public function update(User $user, Employee $employee): bool
    {
        return $user->isHrAdmin() || $user->isSystemAdmin();
    }

    /**
     * Determine whether the user can delete the model.
     */
    public function delete(User $user, Employee $employee): bool
    {
        return $user->isHrAdmin() || $user->isSystemAdmin();
    }
}
