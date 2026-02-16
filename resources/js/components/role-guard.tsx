import { type ReactNode } from 'react';
import { useAuth, ROLES } from '@/hooks/use-auth';
import type { RoleName, Permission } from '@/types/auth';

interface RoleGuardProps {
    /** Child components to render if access is granted */
    children: ReactNode;
    /** Alternative content to show if access is denied (optional) */
    fallback?: ReactNode;
    /** Allow access to these specific roles */
    roles?: RoleName[];
    /** Allow access if user has any of these permissions */
    permissions?: (Permission | string)[];
    /** Require all permissions (default: false - any permission matches) */
    requireAll?: boolean;
    /** Minimum role level in hierarchy (e.g., 'Manager' allows Manager and above) */
    minRole?: RoleName;
}

/**
 * Component that conditionally renders children based on user role/permissions.
 * Use this to hide UI elements from users who don't have access.
 *
 * @example
 * // Show only to HR Admin and System Admin
 * <RoleGuard roles={['HR Admin', 'System Admin']}>
 *   <EmployeeManagementSection />
 * </RoleGuard>
 *
 * @example
 * // Show to anyone with 'manage.employees' permission
 * <RoleGuard permissions={['manage.employees']}>
 *   <EditEmployeeButton />
 * </RoleGuard>
 *
 * @example
 * // Show to Manager and above
 * <RoleGuard minRole="Manager">
 *   <ApprovalButton />
 * </RoleGuard>
 */
export function RoleGuard({
    children,
    fallback = null,
    roles,
    permissions,
    requireAll = false,
    minRole,
}: RoleGuardProps) {
    const { isAtLeast, hasAnyRole, canAll, canAny } = useAuth();

    // If no restrictions specified, show content
    if (!roles && !permissions && !minRole) {
        return <>{children}</>;
    }

    // Check minimum role level
    if (minRole && !isAtLeast(minRole)) {
        return <>{fallback}</>;
    }

    // Check specific roles
    if (roles && roles.length > 0) {
        if (!hasAnyRole(...roles)) {
            return <>{fallback}</>;
        }
    }

    // Check permissions
    if (permissions && permissions.length > 0) {
        if (requireAll) {
            if (!canAll(...permissions)) {
                return <>{fallback}</>;
            }
        } else {
            if (!canAny(...permissions)) {
                return <>{fallback}</>;
            }
        }
    }

    return <>{children}</>;
}

/**
 * Component that shows content only to Employees.
 */
export function EmployeeOnly({ children, fallback }: { children: ReactNode; fallback?: ReactNode }) {
    return (
        <RoleGuard roles={[ROLES.EMPLOYEE]} fallback={fallback}>
            {children}
        </RoleGuard>
    );
}

/**
 * Component that shows content only to Managers and above.
 */
export function ManagerOnly({ children, fallback }: { children: ReactNode; fallback?: ReactNode }) {
    return (
        <RoleGuard minRole={ROLES.MANAGER} fallback={fallback}>
            {children}
        </RoleGuard>
    );
}

/**
 * Component that shows content only to HR Admin and above.
 */
export function HrAdminOnly({ children, fallback }: { children: ReactNode; fallback?: ReactNode }) {
    return (
        <RoleGuard minRole={ROLES.HR_ADMIN} fallback={fallback}>
            {children}
        </RoleGuard>
    );
}

/**
 * Component that shows content only to System Admins.
 */
export function SystemAdminOnly({ children, fallback }: { children: ReactNode; fallback?: ReactNode }) {
    return (
        <RoleGuard roles={[ROLES.SYSTEM_ADMIN]} fallback={fallback}>
            {children}
        </RoleGuard>
    );
}

/**
 * Component that hides content from guests (unauthenticated users).
 */
export function AuthenticatedOnly({ children, fallback }: { children: ReactNode; fallback?: ReactNode }) {
    const { isAuthenticated } = useAuth();

    if (!isAuthenticated) {
        return <>{fallback}</>;
    }

    return <>{children}</>;
}

/**
 * Component that only shows content to guests (unauthenticated users).
 */
export function GuestOnly({ children }: { children: ReactNode }) {
    const { isAuthenticated } = useAuth();

    if (isAuthenticated) {
        return null;
    }

    return <>{children}</>;
}

export default RoleGuard;
