import { usePage } from '@inertiajs/react';
import { useMemo } from 'react';
import type { SharedData } from '@/types';
import type { User, Permission, RoleName, Flash } from '@/types/auth';
import { ROLES, PERMISSIONS } from '@/types/auth';

/**
 * Hook to access authentication state and helpers.
 * Provides role checks, permission checks, and user data.
 */
export function useAuth() {
    const { auth, flash } = usePage<SharedData>().props;

    const user = auth?.user ?? null;
    const role = auth?.role ?? null;
    const permissions = auth?.permissions ?? [];

    return useMemo(() => ({
        // User data
        user,
        role,
        permissions,
        flash: flash ?? {},

        // Authentication state
        isAuthenticated: !!user,
        isVerified: !!user?.email_verified_at,
        has2FAEnabled: !!user?.two_factor_enabled,
        isActive: user?.status === 'active',

        // Role checks
        isEmployee: user?.is_employee ?? false,
        isManager: user?.is_manager ?? false,
        isHrAdmin: user?.is_hr_admin ?? false,
        isSystemAdmin: user?.is_system_admin ?? false,

        /**
         * Check if user has a specific role.
         */
        hasRole: (roleName: RoleName): boolean => {
            return role === roleName;
        },

        /**
         * Check if user has any of the specified roles.
         */
        hasAnyRole: (...roleNames: RoleName[]): boolean => {
            return roleNames.includes(role as RoleName);
        },

        /**
         * Check if user has a specific permission.
         */
        can: (permission: Permission | string): boolean => {
            return permissions.includes(permission);
        },

        /**
         * Check if user has all specified permissions.
         */
        canAll: (...permissionList: (Permission | string)[]): boolean => {
            return permissionList.every((p) => permissions.includes(p));
        },

        /**
         * Check if user has any of the specified permissions.
         */
        canAny: (...permissionList: (Permission | string)[]): boolean => {
            return permissionList.some((p) => permissions.includes(p));
        },

        /**
         * Check if user is at least a certain role level (hierarchy).
         * System Admin > HR Admin > Manager > Employee
         */
        isAtLeast: (roleName: RoleName): boolean => {
            const hierarchy: Record<RoleName, number> = {
                [ROLES.EMPLOYEE]: 1,
                [ROLES.MANAGER]: 2,
                [ROLES.HR_ADMIN]: 3,
                [ROLES.SYSTEM_ADMIN]: 4,
                [ROLES.TOP_MANAGEMENT]: 5,
            };

            const userLevel = hierarchy[role as RoleName] ?? 0;
            const requiredLevel = hierarchy[roleName] ?? 0;

            return userLevel >= requiredLevel;
        },

        /**
         * Check if current user can manage another user based on role hierarchy.
         */
        canManageUser: (targetRoleName: RoleName): boolean => {
            const hierarchy: Record<RoleName, number> = {
                [ROLES.EMPLOYEE]: 1,
                [ROLES.MANAGER]: 2,
                [ROLES.HR_ADMIN]: 3,
                [ROLES.SYSTEM_ADMIN]: 4,
                [ROLES.TOP_MANAGEMENT]: 5,
            };

            const userLevel = hierarchy[role as RoleName] ?? 0;
            const targetLevel = hierarchy[targetRoleName] ?? 0;

            // Can only manage users at lower level (except System Admin can manage all)
            return userLevel > targetLevel || role === ROLES.SYSTEM_ADMIN;
        },
    }), [user, role, permissions, flash]);
}

/**
 * Get the current user from the page props.
 * Returns null if not authenticated.
 */
export function useUser(): User | null {
    const { auth } = usePage<SharedData>().props;
    return auth?.user ?? null;
}

/**
 * Get the current user's permissions.
 */
export function usePermissions(): string[] {
    const { auth } = usePage<SharedData>().props;
    return auth?.permissions ?? [];
}

/**
 * Get flash messages from the session.
 */
export function useFlash(): Flash {
    const { flash } = usePage<SharedData>().props;
    return flash ?? {};
}

// Re-export constants for convenience
export { ROLES, PERMISSIONS };
