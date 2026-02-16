<?php

namespace App\Policies;

use App\Models\User;

class ReportingPolicy
{
    /**
     * Only HR Admin and System Admin can access reporting features.
     */
    public function viewReports(User $user): bool
    {
        return $user->isHrAdmin() || $user->isSystemAdmin() || $user->isTopManagement();
    }

    /**
     * Only HR Admin, System Admin, and Top Management can generate and export reports.
     */
    public function generateReports(User $user): bool
    {
        return $user->isHrAdmin() || $user->isSystemAdmin() || $user->isTopManagement();
    }

    /**
     * Only HR Admin, System Admin, and Top Management can export reports.
     */
    public function exportReports(User $user): bool
    {
        return $user->isHrAdmin() || $user->isSystemAdmin() || $user->isTopManagement();
    }
}
