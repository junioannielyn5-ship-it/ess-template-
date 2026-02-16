<?php

namespace App\Http\Middleware;

use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        // Temporarily disable asset versioning to prevent 409 conflicts
        return null;
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $user = $request->user();

        return [
            ...parent::share($request),
            'name' => config('app.name'),
            'auth' => [
                'user' => $user ? $this->getUserData($user) : null,
                'role' => $user?->role?->role_name ?? null,
                'permissions' => $user ? $this->getUserPermissions($user) : [],
            ],
            'sidebarOpen' => ! $request->hasCookie('sidebar_state') || $request->cookie('sidebar_state') === 'true',
            'flash' => [
                'success' => fn () => $request->session()->get('success'),
                'error' => fn () => $request->session()->get('error'),
                'warning' => fn () => $request->session()->get('warning'),
                'info' => fn () => $request->session()->get('info'),
            ],
        ];
    }

    /**
     * Get user data with role information for the frontend.
     */
    private function getUserData($user): array
    {
        return [
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'avatar' => $user->avatar,
            'email_verified_at' => $user->email_verified_at,
            'two_factor_enabled' => $user->two_factor_confirmed_at !== null,
            'role_id' => $user->role_id,
            'role' => $user->role ? [
                'id' => $user->role->role_id,
                'name' => $user->role->role_name,
            ] : null,
            'status' => $user->status,
            'is_employee' => $user->isEmployee(),
            'is_manager' => $user->isManager(),
            'is_hr_admin' => $user->isHrAdmin(),
            'is_system_admin' => $user->isSystemAdmin(),
            'employee_id' => $user->employee?->employee_id ?? null,
        ];
    }

    /**
     * Get permissions based on user role.
     * Returns an array of permission strings for easy frontend checks.
     */
    private function getUserPermissions($user): array
    {
        $permissions = [];
        $roleName = $user->role?->role_name;

        if (! $roleName) {
            return $permissions;
        }

        // Base permissions for all authenticated users
        $permissions = [
            'view.own.profile',
            'edit.own.profile',
            'view.announcements',
        ];

        // Employee-specific permissions (users who can create and view their own requests)
        if ($user->isEmployee() || $user->isManager() || $user->isHrAdmin() || $user->isSystemAdmin() || $user->isTopManagement()) {
            $permissions = array_merge($permissions, [
                'view.own.requests',
            ]);
        }

        // Request creation permissions (only for actual employees who can submit requests)
        if ($user->isEmployee() || $user->isManager() || $user->isHrAdmin() || $user->isSystemAdmin()) {
            $permissions = array_merge($permissions, [
                'create.requests',
                'view.own.leave.balance',
                'submit.leave.request',
                'submit.overtime.request',
                'submit.travel.request',
            ]);
        }

        // Manager-specific permissions
        if ($user->isManager() || $user->isHrAdmin() || $user->isSystemAdmin()) {
            $permissions = array_merge($permissions, [
                'view.team.requests',
                'approve.requests',
                'reject.requests',
                'view.team.profiles',
            ]);
        }

        // HR Admin-specific permissions
        if ($user->isHrAdmin() || $user->isSystemAdmin()) {
            $permissions = array_merge($permissions, [
                'manage.employees',
                'manage.departments',
                'manage.positions',
                'manage.announcements',
                'reset.user.passwords',
                'view.all.requests',
                'generate.reports',
                'view.audit.logs',
            ]);
        }

        // System Admin-specific permissions
        if ($user->isSystemAdmin()) {
            $permissions = array_merge($permissions, [
                'manage.users',
                'manage.roles',
                'manage.system.settings',
                'manage.approval.workflows',
                'view.system.logs',
                'delete.users',
                'impersonate.users',
            ]);
        }

        return array_unique($permissions);
    }
}
