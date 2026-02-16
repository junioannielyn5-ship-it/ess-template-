/**
 * Role object returned from the API.
 */
export type Role = {
    id: number;
    name: string;
};

/**
 * Extended User type with role information.
 */
export type User = {
    id: number;
    name: string;
    email: string;
    avatar?: string;
    email_verified_at: string | null;
    two_factor_enabled?: boolean;
    role_id: number | null;
    role: Role | null;
    status: 'active' | 'inactive';
    is_employee: boolean;
    is_manager: boolean;
    is_hr_admin: boolean;
    is_system_admin: boolean;
    employee_id?: string | null;
    created_at: string;
    updated_at: string;
    [key: string]: unknown;
};

/**
 * Auth context with user, role, and permissions.
 */
export type Auth = {
    user: User | null;
    role: string | null;
    permissions: string[];
};

/**
 * Flash messages for notifications.
 */
export type Flash = {
    success?: string | null;
    error?: string | null;
    warning?: string | null;
    info?: string | null;
};

export type TwoFactorSetupData = {
    svg: string;
    url: string;
};

export type TwoFactorSecretKey = {
    secretKey: string;
};

/**
 * Role name constants for type-safe checks.
 */
export const ROLES = {
    EMPLOYEE: 'Employee',
    MANAGER: 'Manager',
    HR_ADMIN: 'HR Admin',
    SYSTEM_ADMIN: 'System Admin',
    TOP_MANAGEMENT: 'Top Management',
} as const;

export type RoleName = (typeof ROLES)[keyof typeof ROLES];

/**
 * Permission helpers.
 */
export const PERMISSIONS = {
    // Profile
    VIEW_OWN_PROFILE: 'view.own.profile',
    EDIT_OWN_PROFILE: 'edit.own.profile',
    
    // Announcements
    VIEW_ANNOUNCEMENTS: 'view.announcements',
    MANAGE_ANNOUNCEMENTS: 'manage.announcements',
    
    // Requests
    CREATE_REQUESTS: 'create.requests',
    VIEW_OWN_REQUESTS: 'view.own.requests',
    VIEW_TEAM_REQUESTS: 'view.team.requests',
    VIEW_ALL_REQUESTS: 'view.all.requests',
    APPROVE_REQUESTS: 'approve.requests',
    REJECT_REQUESTS: 'reject.requests',
    
    // Employee Management
    MANAGE_EMPLOYEES: 'manage.employees',
    MANAGE_DEPARTMENTS: 'manage.departments',
    MANAGE_POSITIONS: 'manage.positions',
    
    // User Management
    MANAGE_USERS: 'manage.users',
    MANAGE_ROLES: 'manage.roles',
    RESET_USER_PASSWORDS: 'reset.user.passwords',
    DELETE_USERS: 'delete.users',
    
    // Reports & Logs
    GENERATE_REPORTS: 'generate.reports',
    VIEW_AUDIT_LOGS: 'view.audit.logs',
    VIEW_SYSTEM_LOGS: 'view.system.logs',
    
    // System
    MANAGE_SYSTEM_SETTINGS: 'manage.system.settings',
    MANAGE_APPROVAL_WORKFLOWS: 'manage.approval.workflows',
} as const;

export type Permission = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];
