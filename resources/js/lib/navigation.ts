import type { LucideIcon } from 'lucide-react';
import {
    LayoutGrid,
    Bell,
    FileText,
    Users,
    Building2,
    Briefcase,
    Settings,
    Shield,
    BarChart3,
    ClipboardList,
    UserCog,
    KeyRound,
    History,
    Workflow,
    FolderKanban,
    Clock,
} from 'lucide-react';
import { dashboard } from '@/routes';
import { index as announcementsIndex } from '@/routes/announcements';
import { index as requestsIndex } from '@/routes/requests';
import { index as attendanceIndex } from '@/routes/attendance';
import { ROLES, type RoleName, PERMISSIONS, type Permission } from '@/types/auth';

/**
 * Extended navigation item with role-based access control.
 */
export interface RoleBasedNavItem {
    title: string;
    href: string;
    icon: LucideIcon;
    /** Roles that can access this item (OR logic - any role matches) */
    allowedRoles?: RoleName[];
    /** Permissions required to see this item (OR logic - any permission matches) */
    requiredPermissions?: (Permission | string)[];
    /** If true, only show if ALL permissions are present */
    requireAllPermissions?: boolean;
    /** Badge count (for notifications, pending items, etc.) */
    badge?: number;
    /** Nested items */
    children?: RoleBasedNavItem[];
}

/**
 * Navigation section with role-based items.
 */
export interface NavSection {
    title?: string;
    items: RoleBasedNavItem[];
}

/**
 * Main navigation sections - role-based.
 */
export const mainNavSections: NavSection[] = [
    // Core section - visible to all authenticated users
    {
        title: 'Core',
        items: [
            {
                title: 'Dashboard',
                href: dashboard.url(),
                icon: LayoutGrid,
                // Available to all roles
            },
            {
                title: 'Announcements',
                href: announcementsIndex.url(),
                icon: Bell,
                // Available to all roles
            },
        ],
    },

    // Self-Service section - Employee focused
    {
        title: 'Self-Service',
        items: [
            {
                title: 'My Requests',
                href: requestsIndex.url(),
                icon: FileText,
                requiredPermissions: [PERMISSIONS.VIEW_OWN_REQUESTS],
            },
            {
                title: 'Attendance',
                href: attendanceIndex.url(),
                icon: Clock,
                // Available to all authenticated users
            },
        ],
    },

    // Team section - Manager and above
    {
        title: 'Team',
        items: [
            {
                title: 'Approval Queue',
                href: '/approval-queue',
                icon: ClipboardList,
                allowedRoles: [ROLES.MANAGER, ROLES.HR_ADMIN, ROLES.SYSTEM_ADMIN, ROLES.TOP_MANAGEMENT],
                requiredPermissions: [PERMISSIONS.APPROVE_REQUESTS],
            },
        ],
    },

    // HR Management section - HR Admin and System Admin
    {
        title: 'HR Management',
        items: [
            {
                title: 'HR Dashboard',
                href: '/hr',
                icon: FolderKanban,
                allowedRoles: [ROLES.HR_ADMIN, ROLES.SYSTEM_ADMIN],
            },
            {
                title: 'All Requests',
                href: '/hr/requests',
                icon: FileText,
                allowedRoles: [ROLES.HR_ADMIN, ROLES.SYSTEM_ADMIN],
                requiredPermissions: [PERMISSIONS.VIEW_ALL_REQUESTS],
            },
            {
                title: 'Employees',
                href: '/management/employees',
                icon: Users,
                allowedRoles: [ROLES.HR_ADMIN, ROLES.SYSTEM_ADMIN],
                requiredPermissions: [PERMISSIONS.MANAGE_EMPLOYEES],
            },
            {
                title: 'Departments',
                href: '/management/departments',
                icon: Building2,
                allowedRoles: [ROLES.HR_ADMIN, ROLES.SYSTEM_ADMIN],
                requiredPermissions: [PERMISSIONS.MANAGE_DEPARTMENTS],
            },
            {
                title: 'Positions',
                href: '/management/positions',
                icon: Briefcase,
                allowedRoles: [ROLES.HR_ADMIN, ROLES.SYSTEM_ADMIN],
                requiredPermissions: [PERMISSIONS.MANAGE_POSITIONS],
            },
            {
                title: 'Manage Announcements',
                href: '/hr/announcements',
                icon: Bell,
                allowedRoles: [ROLES.HR_ADMIN, ROLES.SYSTEM_ADMIN],
                requiredPermissions: [PERMISSIONS.MANAGE_ANNOUNCEMENTS],
            },
            {
                title: 'Reports',
                href: '/hr/reports',
                icon: BarChart3,
                allowedRoles: [ROLES.HR_ADMIN, ROLES.SYSTEM_ADMIN],
                requiredPermissions: [PERMISSIONS.GENERATE_REPORTS],
            },
        ],
    },

    // System Administration - System Admin only
    {
        title: 'System',
        items: [
            // TODO: User Management page not yet implemented
            // {
            //     title: 'User Management',
            //     href: '/management/users',
            //     icon: UserCog,
            //     allowedRoles: [ROLES.SYSTEM_ADMIN],
            //     requiredPermissions: [PERMISSIONS.MANAGE_USERS],
            // },
            {
                title: 'Role Management',
                href: '/management/roles',
                icon: Shield,
                allowedRoles: [ROLES.SYSTEM_ADMIN],
                requiredPermissions: [PERMISSIONS.MANAGE_ROLES],
            },
            {
                title: 'Password Reset',
                href: '/management/password-reset',
                icon: KeyRound,
                allowedRoles: [ROLES.HR_ADMIN, ROLES.SYSTEM_ADMIN],
                requiredPermissions: [PERMISSIONS.RESET_USER_PASSWORDS],
            },
            // TODO: Approval Workflows page not yet implemented
            // {
            //     title: 'Approval Workflows',
            //     href: '/management/workflows',
            //     icon: Workflow,
            //     allowedRoles: [ROLES.SYSTEM_ADMIN],
            //     requiredPermissions: [PERMISSIONS.MANAGE_APPROVAL_WORKFLOWS],
            // },
            {
                title: 'Audit Logs',
                href: '/management/audit-logs',
                icon: History,
                allowedRoles: [ROLES.HR_ADMIN, ROLES.SYSTEM_ADMIN],
                requiredPermissions: [PERMISSIONS.VIEW_AUDIT_LOGS],
            },
            // TODO: System Settings page not yet implemented
            // {
            //     title: 'System Settings',
            //     href: '/settings/system',
            //     icon: Settings,
            //     allowedRoles: [ROLES.SYSTEM_ADMIN],
            //     requiredPermissions: [PERMISSIONS.MANAGE_SYSTEM_SETTINGS],
            // },
        ],
    },

    // Top Management - Executive oversight
    {
        title: 'Executive',
        items: [
            {
                title: 'Executive Dashboard',
                href: '/top-management',
                icon: BarChart3,
                allowedRoles: [ROLES.TOP_MANAGEMENT],
            },
        ],
    },
];

/**
 * Filter navigation items based on user role and permissions.
 */
export function filterNavItems(
    items: RoleBasedNavItem[],
    userRole: string | null,
    userPermissions: string[]
): RoleBasedNavItem[] {
    return items.filter((item) => {
        // If no access restrictions, item is visible to all
        if (!item.allowedRoles && !item.requiredPermissions) {
            return true;
        }

        // Check role-based access
        if (item.allowedRoles && item.allowedRoles.length > 0) {
            if (!item.allowedRoles.includes(userRole as RoleName)) {
                return false;
            }
        }

        // Check permission-based access
        if (item.requiredPermissions && item.requiredPermissions.length > 0) {
            if (item.requireAllPermissions) {
                // All permissions required
                const hasAll = item.requiredPermissions.every((perm) =>
                    userPermissions.includes(perm)
                );
                if (!hasAll) {
                    return false;
                }
            } else {
                // Any permission required
                const hasAny = item.requiredPermissions.some((perm) =>
                    userPermissions.includes(perm)
                );
                if (!hasAny) {
                    return false;
                }
            }
        }

        return true;
    });
}

/**
 * Filter navigation sections and remove empty ones.
 */
export function filterNavSections(
    sections: NavSection[],
    userRole: string | null,
    userPermissions: string[]
): NavSection[] {
    return sections
        .map((section) => ({
            ...section,
            items: filterNavItems(section.items, userRole, userPermissions),
        }))
        .filter((section) => section.items.length > 0);
}

/**
 * Get flat list of allowed navigation items for current user.
 */
export function getAllowedNavItems(
    userRole: string | null,
    userPermissions: string[]
): RoleBasedNavItem[] {
    return mainNavSections.flatMap((section) =>
        filterNavItems(section.items, userRole, userPermissions)
    );
}
