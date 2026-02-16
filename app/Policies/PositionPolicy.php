<?php

namespace App\Policies;

use App\Models\Position;
use App\Models\User;

class PositionPolicy
{
    /**
     * Determine whether the user can view any models.
     */
    public function viewAny(User $user): bool
    {
        return $user->isHrAdmin() || $user->isSystemAdmin() || $user->isTopManagement();
    }

    /**
     * Determine whether the user can view the model.
     */
    public function view(User $user, Position $position): bool
    {
        return $user->isHrAdmin() || $user->isSystemAdmin() || $user->isTopManagement();
    }

    /**
     * Determine whether the user can manage master data (Admin only).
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
    public function update(User $user, Position $position): bool
    {
        return $user->isHrAdmin() || $user->isSystemAdmin();
    }

    /**
     * Determine whether the user can delete the model.
     */
    public function delete(User $user, Position $position): bool
    {
        return $user->isHrAdmin() || $user->isSystemAdmin();
    }
}
