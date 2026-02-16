<?php

namespace App\Policies;

use App\Models\Request;
use App\Models\User;

class RequestPolicy
{
    /**
     * Determine whether the user can view any models.
     */
    public function viewAny(User $user): bool
    {
        return true; // All authenticated users can view their own requests
    }

    /**
     * Determine whether the user can view the model.
     */
    public function view(User $user, Request $request): bool
    {
        // All authenticated users can view requests (for transparency)
        return true;
    }

    /**
     * Determine whether the user can create models.
     */
    public function create(User $user): bool
    {
        return true; // All employees can create requests
    }

    /**
     * Determine whether the user can update the model.
     */
    public function update(User $user, Request $request): bool
    {
        // Only the owner can update draft requests
        return $user->employee && $request->employee_id === $user->employee->employee_id && $request->status === 'draft';
    }

    /**
     * Determine whether the user can delete the model.
     */
    public function delete(User $user, Request $request): bool
    {
        // Only the owner can delete draft requests
        return $user->employee && $request->employee_id === $user->employee->employee_id && $request->status === 'draft';
    }

    /**
     * Determine whether the user can submit the model.
     */
    public function submit(User $user, Request $request): bool
    {
        // Only the owner can submit their draft requests
        return $user->employee && $request->employee_id === $user->employee->employee_id && $request->status === 'draft';
    }

    /**
     * Determine whether the user can cancel the model.
     */
    public function cancel(User $user, Request $request): bool
    {
        // Only the owner can cancel their submitted/pending requests
        return $user->employee && $request->employee_id === $user->employee->employee_id && in_array($request->status, ['submitted', 'pending']);
    }

    /**
     * Determine whether the user can approve the model.
     */
    public function approve(User $user, Request $request): bool
    {
        // Managers, HR, System Admin, and Top Management can approve
        $roleName = $user->role?->role_name;
        return in_array($roleName, ['Manager', 'HR Admin', 'System Admin', 'IT/System Admin', 'Top Management']) && in_array($request->status, ['pending', 'submitted']);
    }

    /**
     * Determine whether the user can reject the model.
     */
    public function reject(User $user, Request $request): bool
    {
        // Managers, HR, System Admin, and Top Management can reject
        $roleName = $user->role?->role_name;
        return in_array($roleName, ['Manager', 'HR Admin', 'System Admin', 'IT/System Admin', 'Top Management']) && in_array($request->status, ['pending', 'submitted']);
    }
}
