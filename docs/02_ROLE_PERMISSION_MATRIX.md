# Role-Permission Matrix
## Employee Self-Service Portal & HR Request Workflow System

**Date**: February 10, 2026 | **Version**: 1.0

---

## Overview

This document defines all system roles, their responsibilities, and granular permissions for Access Control and Authorization.

---

## Roles Summary

| Role | Description | Primary Users |
|------|-------------|---|
| **Employee** | Submits requests, views own records | All staff members |
| **Manager** | Approves requests for assigned employees/team | Managers/Supervisors |
| **Manager/Supervisor** | Supervises team operations and handles initial approvals | Team leads, supervisors |
| **Top Management** | High-level reporting and visibility across the organization | Executives, C-level |
| **HR Admin** | Manages employees, handles approvals, publishes announcements, exports reports | HR Team |
| **System Admin** | Manages system configuration, roles, permissions | IT / System Admin |
| **IT/System Admin** | Handles user provisioning, access control, and system settings | IT department |

---

## Detailed Permission Matrix

### 1. EMPLOYEE Role
**Responsibility**: Submits requests, views own records

| Feature | Create | Read | Update | Delete | Comments |
|---------|--------|------|--------|--------|----------|
| **Dashboard** | - | ✅ Own | - | - | View personal stats only |
| **Requests** | ✅ | ✅ All | ✅ Draft only | ✅ Draft only | Cannot edit submitted requests |
| **Request Tracking** | - | ✅ Own | - | - | Full history visibility |
| **Profile Management** | - | ✅ Own | ✅ Allowed fields | - | Address, phone, emergency contacts |
| **Password Change** | - | - | ✅ Own | - | With current password verification |
| **Notifications** | - | ✅ Own | ✅ Read/Unread | ✅ Own | Mark as read/unread |
| **Announcements** | - | ✅ All | - | - | Company-wide view |
| **Documents** | ✅ Upload | ✅ Own | - | ✅ Own | Max 10MB, whitelisted formats |
| **Approvals** | - | - | - | - | Cannot approve |

**Limitations**:
- Cannot approve requests
- Cannot delete submitted requests
- Cannot modify published announcements

---

### 2. MANAGER Role
**Responsibility**: Approves requests for assigned employees/team

| Feature | Create | Read | Update | Delete | Comments |
|---------|--------|------|--------|--------|----------|
| **Dashboard** | - | ✅ Team | - | - | Team metrics and pending approvals |
| **Requests** | - | ✅ All | - | - | Full visibility into all requests |
| **Approvals** | ✅ Action | ✅ Team | ✅ Own comment | - | Approve/Reject/Return |
| **Team Profiles** | - | ✅ Team | - | - | View direct reports |
| **Reports** | ✅ Generate | ✅ Team | - | - | Team activity reports |
| **Notifications** | - | ✅ Own | ✅ Read/Unread | ✅ Own | Personal notifications |
| **Comments** | ✅ | ✅ | ✅ Own | ✅ Own | On team requests |
| **Approval Delegation** | ✅ | ✅ | - | ✅ | Delegate to other managers |
| **Profile** | - | ✅ Own | ✅ Own | - | Cannot edit team profiles |

**Limitations**:
- Cannot create requests (non-employee role)
- Cannot approve requests outside assigned approval level
- Cannot delete requests
- Cannot create announcements
- Cannot modify system settings

---

### 3. MANAGER/SUPERVISOR Role
**Responsibility**: Supervises team operations and handles initial approvals

| Feature | Create | Read | Update | Delete | Comments |
|---------|--------|------|--------|--------|----------|
| **Dashboard** | - | ✅ Team | - | - | Team metrics and pending approvals |
| **Requests** | - | ✅ All | - | - | Full visibility into all requests |
| **Approvals** | ✅ Action | ✅ Team | ✅ Own comment | - | Approve/Reject/Return |
| **Team Profiles** | - | ✅ Team | - | - | View direct reports |
| **Reports** | ✅ Generate | ✅ Team | - | - | Team activity reports |
| **Notifications** | - | ✅ Own | ✅ Read/Unread | ✅ Own | Personal notifications |
| **Comments** | ✅ | ✅ | ✅ Own | ✅ Own | On team requests |
| **Approval Delegation** | ✅ | ✅ | - | ✅ | Delegate to other managers |
| **Profile** | - | ✅ Own | ✅ Own | - | Cannot edit team profiles |

**Limitations**:
- Cannot create requests (non-employee role)
- Cannot approve requests outside assigned approval level
- Cannot delete requests
- Cannot create announcements
- Cannot modify system settings

---

### 4. TOP MANAGEMENT Role
**Responsibility**: High-level oversight and organizational visibility

| Feature | Create | Read | Update | Delete | Comments |
|---------|--------|------|--------|--------|----------|
| **Dashboard** | - | ✅ All | - | - | Organization-wide metrics and insights |
| **Requests** | - | ✅ All | - | - | Full visibility into all requests |
| **Employees** | - | ✅ All | - | - | View all employee records |
| **Departments** | - | ✅ All | - | - | Organizational structure visibility |
| **Positions** | - | ✅ All | - | - | View position hierarchy |
| **Approvals** | - | ✅ All | - | - | Monitor approval workflows |
| **Reports** | ✅ Generate | ✅ All | - | - | Executive reporting and analytics |
| **Announcements** | - | ✅ All | - | - | View all announcements |
| **Notifications** | - | ✅ Own | ✅ Read/Unread | ✅ Own | Personal notifications |

**Limitations**:
- Cannot create or modify employee records
- Cannot approve or reject requests
- Cannot manage system configuration
- Cannot create announcements
- Read-only access to organizational data

---

### 5. HR ADMIN Role
**Responsibility**: Manages employees, handles approvals, publishes announcements, exports reports

| Feature | Create | Read | Update | Delete | Comments |
|---------|--------|------|--------|--------|----------|
| **Dashboard** | - | ✅ All | - | - | Full organization visibility |
| **Requests** | - | ✅ All | ✅ Status | ✅ Archived only | Cannot create; can finalize approval |
| **Employees** | ✅ | ✅ All | ✅ Full record | ✅ Deactivate | Manage employee master data |
| **Approvals** | ✅ Override | ✅ All | ✅ All | - | Final approval authority |
| **Announcements** | ✅ | ✅ All | ✅ All | ✅ Archive | Create, edit, publish schedules |
| **Documents** | ✅ Upload | ✅ All | - | ✅ | Official document management |
| **Reports** | ✅ Generate | ✅ All | - | - | Complex reporting & exports |
| **Request Types** | - | ✅ | ✅ Limited | - | View and modify form fields |
| **Departments** | - | ✅ All | ✅ Limited | - | View organizational structure |
| **Workflows** | ✅ Design | ✅ All | ✅ Update | - | Configure approval chains |

**Limitations**:
- Cannot access system settings (admin domain)
- Cannot create user accounts
- Cannot assign roles
- Cannot view audit logs (admin domain)

---

### 6. SYSTEM ADMIN Role
**Responsibility**: Manages system configuration, roles, permissions

| Feature | Create | Read | Update | Delete | Comments |
|---------|--------|------|--------|--------|----------|
| **Users** | ✅ | ✅ All | ✅ All | ✅ Deactivate | Full account management |
| **Roles** | ✅ | ✅ All | ✅ | - | Cannot delete built-in roles |
| **Permissions** | ✅ | ✅ All | ✅ | ✅ | Fine-grained access control |
| **Departments** | ✅ | ✅ All | ✅ All | ✅ Archive | Organizational hierarchy |
| **Request Types** | ✅ | ✅ All | ✅ All | ✅ Deactivate | Form configuration |
| **Approval Config** | ✅ | ✅ All | ✅ All | - | Workflow setup |
| **Settings** | - | ✅ All | ✅ All | - | System parameters |
| **Audit Logs** | - | ✅ All | - | - | Complete visibility (read-only) |
| **Security** | ✅ Policy | ✅ All | ✅ | - | Password policy, 2FA, encryption |
| **Integrations** | ✅ | ✅ All | ✅ All | ✅ | External system connections |
| **Backups** | ✅ | ✅ All | - | - | Data backup management |
| **Monitoring** | - | ✅ All | - | - | System health & performance |

**Limitations**:
- Cannot perform user impersonation (security)
- Cannot make HR decisions on requests
- Cannot delete critical system configuration

---

### 7. IT/SYSTEM ADMIN Role
**Responsibility**: Handles user provisioning, access control, and system settings

| Feature | Create | Read | Update | Delete | Comments |
|---------|--------|------|--------|--------|----------|
| **Users** | ✅ | ✅ All | ✅ All | ✅ Deactivate | Full account management |
| **Roles** | ✅ | ✅ All | ✅ | - | Cannot delete built-in roles |
| **Permissions** | ✅ | ✅ All | ✅ | ✅ | Fine-grained access control |
| **Departments** | ✅ | ✅ All | ✅ All | ✅ Archive | Organizational hierarchy |
| **Request Types** | ✅ | ✅ All | ✅ All | ✅ Deactivate | Form configuration |
| **Approval Config** | ✅ | ✅ All | ✅ All | - | Workflow setup |
| **Settings** | - | ✅ All | ✅ All | - | System parameters |
| **Audit Logs** | - | ✅ All | - | - | Complete visibility (read-only) |
| **Security** | ✅ Policy | ✅ All | ✅ | - | Password policy, 2FA, encryption |
| **Integrations** | ✅ | ✅ All | ✅ All | ✅ | External system connections |
| **Backups** | ✅ | ✅ All | - | - | Data backup management |
| **Monitoring** | - | ✅ All | - | - | System health & performance |

**Limitations**:
- Cannot perform user impersonation (security)
- Cannot make HR decisions on requests
- Cannot delete critical system configuration

---

## Permission Level Definitions

### CRUD Operations

| Operation | Definition | Example |
|-----------|-----------|---------|
| **Create (C)** | Ability to create new records | Submit new request |
| **Read (R)** | Ability to view/access records | View request details |
| **Update (U)** | Ability to modify existing records | Change request status |
| **Delete (D)** | Ability to remove records | Delete draft request |

### Data Scope

| Scope | Definition |
|-------|-----------|
| **Own** | User's personal data only |
| **Team** | Direct reports (manager hierarchy) |
| **Department** | Same department members |
| **All** | Organization-wide access |

---

## Request Status Workflow & Permissions

```
DRAFT → SUBMITTED → PENDING APPROVAL → APPROVED → COMPLETED
                      ↓
                   REJECTED
                      ↓
                   RETURNED
```

| Status | Employee | Manager | Manager/Supervisor | Top Management | HR Admin | System Admin | IT/System Admin |
|--------|----------|---------|-------------------|---------------|----------|-------------|----------------|
| Draft | Create, Edit, Delete | - | - | View | View | View | View |
| Submitted | View, Track | View, Approve/Reject | View, Approve/Reject | View | View, Approve | View | View |
| Pending | View, Track | Approve/Reject, Return | Approve/Reject, Return | View | View, Approve | View | View |
| Approved | View, Track | View | View | View | View, Complete | View | View |
| Rejected | View, Resubmit | View | View | View | View | View | View |
| Returned | Edit, Resubmit | View | View | View |
| Completed | View | View | View, Document | View |

---

## Special Permissions

### Approval Authority Levels

| Level | Role | Authority |
|-------|------|-----------|
| 1 | Manager | Approve team requests |
| 2 | HR Admin | Override/final approval |
| 3 | System Admin | System-level decisions |

### Delegation & Escalation

- **Manager can delegate** to another manager (temporary absence)
- **HR Admin can escalate** approval chains
- **System Admin manages** delegation policies

---

## Audit Trail Requirements

All permission violations and denied actions are logged:
- User ID
- Role
- Attempted action
- Resource
- Timestamp
- IP Address
- Result (Allowed/Denied)

---

## Security Notes

1. **No Super User Across Modules**: Even System Admin cannot approve requests
2. **Separation of Duties**: Cannot approve own requests
3. **Approval Limits**: Approval authority based on organizational hierarchy
4. **Session Security**: Auto-logout after 30 minutes inactivity
5. **IP Whitelisting**: Optional for sensitive operations

---

## Change Control

| Version | Date | Changes | Author |
|---------|------|---------|--------|
| 1.0 | Feb 10, 2026 | Initial matrix | Tech Team |

---

**Owner**: Security & Access Management | **Review Cycle**: Quarterly
