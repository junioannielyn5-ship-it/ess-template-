# AI Implementation Prompt Pack
## Employee Self-Service Portal & HR Request Workflow System

**Date**: February 10, 2026 | **Version**: 1.0 | **Format**: Optimized for Claude, GPT-4, GitHub Copilot

---

## How to Use This Document

Each prompt below is designed to be comprehensive yet focused on a specific module. Copy and paste the entire prompt into your AI assistant to get implementation guidance, code generation, or review assistance.

---

## MODULE 1: AUTHENTICATION & AUTHORIZATION

### Prompt Template

```
You are a Laravel development expert. I'm building an Employee Self-Service Portal 
using Laravel 11, React TypeScript, and Inertia.js. 

PROJECT CONTEXT:
- Stack: Laravel 11, Fortify, React 18, TypeScript, Inertia.js, Tailwind CSS
- Database: SQLite (scalable to MySQL/PostgreSQL)
- Security: RBAC with 4 roles (Employee, Manager, HR Admin, System Admin)
- Authentication Method: Email/Password with Laravel Fortify

TASK: Implement Authentication & Authorization Module

DETAILED REQUIREMENTS:
1. User login with email/password using Fortify
2. Role-based access control middleware
3. Policy classes for authorization checks
4. Prevent users from accessing resources they don't own
5. Session timeout after 30 minutes inactivity
6. Strong password requirements: 8+ chars, uppercase, lowercase, number, symbol
7. Log all authentication attempts (success & failure) with IP addresses
8. Implement account lockout after 5 failed attempts
9. Email verification required before account activation

DELIVERABLES:
1. LoginController (or use Fortify's built-in)
2. AuthServiceProvider with policy registrations
3. Middleware for role checking (CheckRole)
4. Policies directory structure (UserPolicy, RequestPolicy, etc.)
5. Authentication/Authorization test cases
6. Configuration files (auth.php, fortify.php)

CONSTRAINTS:
- Use Laravel best practices
- Follow PSR-12 coding standards
- Include proper error handling
- Add PHPDoc comments
- Security-first approach

Please provide:
1. Complete code for each file
2. Explanation of implementation choices
3. Testing recommendations
4. Security considerations
5. Integration points with other modules
```

---

## MODULE 2: REQUEST MANAGEMENT

### Prompt Template

```
You are a Laravel backend specialist. I need to implement the Request Management Module 
for an HR portal where employees can submit various types of requests.

PROJECT CONTEXT:
- Framework: Laravel 11 with Eloquent ORM
- Database: SQLite with proper relationships & constraints
- Frontend: React with Inertia.js integration
- Dynamic forms based on request type

TASK: Build Request Management Module

REQUIREMENTS:
1. Support multiple request types: Leave Request, Document Request, Profile Update, General HR Concern
2. Dynamic form generation based on request_type_id
3. Draft saving capability (user can save and edit later)
4. Request submission with validation
5. File attachment support (max 10MB, PDF/DOC/JPG/PNG only)
6. Request status tracking: draft → submitted → pending → approved/rejected → completed
7. Search & filter functionality (by type, status, date range)
8. Pagination for large lists (20 items per page)

DATA STRUCTURE:
Tables: requests, request_types, request_details, attachments

REQUEST TYPE SCHEMA EXAMPLE:
```json
{
  "fields": [
    {
      "name": "leave_type",
      "label": "Type of Leave",
      "type": "dropdown",
      "required": true,
      "options": ["Annual", "Sick", "Maternity"]
    }
  ]
}
```

DELIVERABLES:
1. RequestController (CRUD operations)
2. RequestService (business logic)
3. RequestFormBuilder class (dynamic form generation)
4. Migration files for tables
5. Eloquent models with relationships
6. Form validation rules (FormRequest classes)
7. React components for request list & form
8. API endpoints (JSON responses)
9. Test cases (feature & unit tests)

CONSTRAINTS:
- Use dependency injection
- Service layer abstraction
- Query optimization (eager loading)
- Proper error handling

Please provide:
1. Complete implementation
2. Code organization strategy
3. Database relationship diagram
4. API documentation
5. React component structure
6. Testing strategy
```

---

## MODULE 3: APPROVAL WORKFLOW ENGINE

### Prompt Template

```
You are an expert in workflow and business process automation. I need to build 
a sophisticated approval workflow engine for an HR system.

PROJECT CONTEXT:
- Multi-level approvals (1-3 levels)
- Sequential and conditional routing
- Manager hierarchy-based approvers
- Escalation for overdue requests
- Support for override by HR Admin

TASK: Implement Approval Workflow Engine

REQUIREMENTS:
1. Determine approvers based on employee's reporting line
2. Support multi-level sequential approvals
3. Log approval history with timestamps, comments, and approver info
4. Actions: Approve, Reject (with reason), Return for Revision (with feedback)
5. Escalation rules: Auto-escalate to HR Admin if pending > 3 days
6. Approval delegation (manager can delegate to another manager)
7. Prevent self-approval
8. Bulk approval/rejection for similar requests
9. SLA tracking (target approval time per level)
10. Audit trail of all approval decisions

WORKFLOW EXAMPLES:

Leave Request (5+ days):
- Level 1: Direct Manager → Approve/Reject/Return
- Level 2: HR Admin (if escalated)

Document Request:
- Level 1: Manager OR HR Admin → Auto-complete

Profile Change:
- Level 1: Auto-approve for non-sensitive fields
- Level 1: Manager approval for position/department changes

DELIVERABLES:
1. ApprovalWorkflow model & migrations
2. ApprovalService class
3. ApprovalEngine class (workflow logic)
4. ApprovalPolicy (authorization)
5. ApprovalController
6. Notification triggers on approval state changes
7. Escalation job (scheduled)
8. Admin views for override capability
9. Test cases for all scenarios

DATABASE:
approval_workflow table columns:
- approval_id, request_id, approver_id, approval_level, action, comments, action_date

CONSTRAINTS:
- Immutable audit trail
- Role-based approval authority
- Timeout handling for escalations

Please provide:
1. Complete ApprovalEngine implementation
2. State machine diagram
3. Database schema & migrations
4. Test cases for approval flows
5. Integration with Notification module
6. SLA configuration
```

---

## MODULE 4: NOTIFICATIONS & COMMUNICATIONS

### Prompt Template

```
You are a backend specialist building a notification system for an enterprise HR portal.

PROJECT CONTEXT:
- Multiple notification channels: In-app, Email, SMS (future)
- Async processing with jobs
- User notification preferences
- Notification history
- Delivery tracking

TASK: Build Notification System

REQUIREMENTS:
1. Send in-app notifications (real-time)
2. Send email notifications (async via queue)
3. Track notification delivery status
4. Email notification log with send/failure/bounce tracking
5. User can manage notification preferences
6. Unread notification badge on UI
7. Notification types: request_submitted, request_approved, request_rejected, etc.
8. Quiet hours support (don't send between certain times)
9. Batch notifications (daily digest option)

NOTIFICATION TRIGGERS:
- Request submitted → Notify manager
- Request approved → Notify employee
- Request rejected → Notify employee with reason
- Request returned → Notify employee with feedback
- Announcement published → Notify audience
- Approval overdue (3+ days) → Notify manager daily
- Employee added to team → Notify manager/employee

DELIVERABLES:
1. Notification model & migration
2. NotificationPreference model & migration
3. NotificationService class
4. SendEmailJob (queued job)
5. NotificationController
6. Email templates (Mailable classes)
7. Email log tracking
8. React component for notification center
9. Notification preferences UI
10. Test cases

CONSTRAINTS:
- Respect user preferences
- Graceful failure (don't block main process if email fails)
- Email template inheritance
- MIME type validation

Please provide:
1. NotificationService implementation
2. Job classes (SendEmailJob, SendSMSJob)
3. Email templates
4. Database migrations
5. React NotificationCenter component
6. API endpoints for preferences
7. Delivery tracking logic
```

---

## MODULE 5: EMPLOYEE RECORDS & PROFILE MANAGEMENT

### Prompt Template

```
You are a Laravel expert building employee record management for an HR system.

PROJECT CONTEXT:
- Centralized employee profiles
- Document management (ID, certificates, etc.)
- Self-service profile updates
- HR admin bulk management
- Organizational hierarchy

TASK: Implement Employee Records Module

REQUIREMENTS:
1. Employee profile with personal, contact, employment info
2. Self-service profile updates (allowed fields only)
3. HR Admin: manage all employee records
4. Document uploads (ID, passport, certificates)
5. Change password with current password verification
6. View employment history
7. Team hierarchy (manager-subordinate relationships)
8. Search & filter employees (HR only)
9. Employee deactivation (soft delete)
10. Audit trail of profile changes

PROFILE FIELDS:
Readable by Employee:
- Personal: Name, DOB, Email, Phone
- Contact: Address, City, State, Country, Postal Code
- Employment: Employee ID, Hire Date, Department, Position, Manager

Editable by Employee:
- Address fields, Phone (non-work)

Editable by HR Admin:
- All fields (with audit trail)

Read-only:
- Employee ID (cannot change)
- Hire Date (cannot change)

DELIVERABLES:
1. Employee model with relationships
2. EmployeeController (profile view/edit)
3. EmployeeService (business logic)
4. EmployeePolicy (authorization)
5. Profile update request (validation)
6. Document upload handling
7. Employee list view (HR only)
8. Components for profile sections
9. Test cases
10. Migrations

CONSTRAINTS:
- Audit sensitive fields (position, salary info)
- Respect GDPR data export
- Profile photo optimization
- Soft delete for deactivation

Please provide:
1. Employee model structure
2. EmployeeController with all CRUD
3. EmployeeService implementation
4. Profile validation rules
5. Document storage strategy
6. React profile components
7. API endpoints
```

---

## MODULE 6: ANNOUNCEMENT MANAGEMENT

### Prompt Template

```
You are building a content management system for HR announcements.

PROJECT CONTEXT:
- HR Admins publish announcements
- Target specific audiences
- Schedule publication
- Attachments support
- Archive old announcements
- All employees can view

TASK: Implement Announcement Module

REQUIREMENTS:
1. Create announcements with rich HTML content
2. Target audiences: All, Specific Department, Specific Groups
3. Schedule publication (immediate or future)
4. Upload attachments (PDF, images)
5. Display latest 3 announcements on dashboard
6. View all announcements with pagination
7. Archive announcements (HR Admin)
8. Expiration date support (auto-archive after expiry)
9. Search & filter announcements
10. Track announcement reads (optional)

DELIVERABLES:
1. Announcement model
2. AnnouncementAttachment model
3. AnnouncementController
4. AnnouncementService
5. AnnouncementPolicy
6. Migration files
7. Rich text editor integration (Quill or similar)
8. React components (AnnouncementList, AnnouncementDetail, AnnouncementForm)
9. Scheduled publishing job
10. Test cases

CONSTRAINTS:
- Only HR Admin can create/edit
- All employees can read
- Immutable published announcements (HR Admin can archive but not delete)
- Proper access control

Please provide:
1. Announcement model & relationships
2. AnnouncementService with publishing logic
3. Scheduled job for publication
4. React components structure
5. API endpoints
6. Database migrations
7. Rich text editor setup
```

---

## MODULE 7: AUDIT & COMPLIANCE

### Prompt Template

```
You are implementing an audit logging system for compliance requirements.

PROJECT CONTEXT:
- Immutable audit trail
- 10-year retention
- GDPR/SOX compliance
- Performance optimization (async logging)
- Sensitive data masking

TASK: Build Audit & Compliance Module

REQUIREMENTS:
1. Log all user actions (Create, Read, Update, Delete)
2. Track who, what, when, where (IP address)
3. Record old & new values for updates
4. Prevent audit log modification (immutable)
5. Log authentication attempts
6. Log approval actions
7. Log file downloads
8. Mask sensitive data (passwords, tokens)
9. Export audit reports (PDF, Excel)
10. Search & filter audit logs (System Admin only)

AUDIT EVENTS:
- User login/logout
- Request create/submit/status change
- Approval action
- Profile update
- Employee record change
- Announcement publication
- File upload/download
- Permission/role assignment

DELIVERABLES:
1. AuditLog model & migration
2. Create audit logs table
3. AuditService class
4. Middleware to log actions (LogActivity)
5. Events for audit triggers
6. AuditController (System Admin only)
7. Audit export/reporting
8. React admin audit viewer
9. Query optimization & archiving
10. Test cases

DATABASE:
audit_log columns:
- log_id, user_id, action, resource_type, resource_id, 
  old_values (JSON), new_values (JSON), ip_address, user_agent, timestamp

CONSTRAINTS:
- No deletion of audit records
- Efficient querying for large logs
- Async processing to avoid performance impact
- GDPR compliance for data export

Please provide:
1. AuditLog model & migration
2. LogActivity middleware
3. AuditService implementation
4. Event listeners
5. Reporting/export logic
6. React audit dashboard
7. Query optimization strategy
```

---

## MODULE 8: REPORTING & ANALYTICS

### Prompt Template

```
You are building advanced reporting for HR management decisions.

PROJECT CONTEXT:
- HR Admins generate reports
- Multiple report types
- Export to PDF, Excel, CSV
- Scheduled report delivery
- Dashboard analytics

TASK: Implement Reporting & Analytics Module

REQUIREMENTS:
1. Request volume report (by type, department, time period)
2. Approval timeline analysis (average approval time)
3. Department performance (request completion rate)
4. User adoption metrics (active users, requests per user)
5. Compliance reports (SLA violations)
6. Export to PDF, Excel, CSV
7. Schedule recurring reports (email delivery)
8. Dashboard with key metrics
9. Custom report builder (future)
10. Data visualization charts

REPORT TYPES:
1. Request Volume Report
   - Total requests by type
   - Requests by department
   - Trend over time (monthly)

2. Approval Timeline Report
   - Average approval time per level
   - Bottleneck identification
   - SLA violations

3. Department Performance
   - Request completion rate
   - Pending request count
   - Average processing time

4. User Adoption
   - Monthly active users
   - Requests per employee
   - Most active departments

DELIVERABLES:
1. ReportController
2. ReportService (abstract base)
3. Individual report generators
4. PDF export (Laravel PDF)
5. Excel export (Laravel Excel)
6. CSV export
7. ScheduledReportJob
8. React dashboard with charts (Chart.js)
9. Report builder UI
10. Test cases

CONSTRAINTS:
- Efficient queries for large datasets
- Caching for recurring reports
- Proper authorization (HR Admin only)
- Performance optimization

Please provide:
1. ReportService base class
2. Specific report generators
3. Export functionality
4. Scheduled job implementation
5. React dashboard components
6. API endpoints
```

---

## MODULE 9: SYSTEM ADMINISTRATION

### Prompt Template

```
You are building system administration features for configuration management.

PROJECT CONTEXT:
- System Admin manages configuration
- User management (create/edit/deactivate)
- Role & permission assignment
- Request type configuration
- Approval workflow setup

TASK: Implement Admin Module

REQUIREMENTS:
1. User management (CRUD)
2. Role assignment
3. Request type configuration (forms, approval levels)
4. Approval workflow configuration
5. Department & position management
6. System settings & parameters
7. User access logs
8. Bulk operations (import users from CSV)

DELIVERABLES:
1. AdminController (or multiple)
2. UserManagementService
3. RoleService
4. PermissionService
5. SystemSettingService
6. Admin views/components
7. Bulk import functionality
8. Test cases

CONSTRAINTS:
- Only System Admin access
- Immutable audit trail of changes
- Validation of configuration
- Data integrity checks

Please provide implementation guidance for admin module
```

---

## CROSS-MODULE CONSIDERATIONS

### Prompt Template

```
I'm integrating multiple modules in a Laravel HR system. 

MODULES: Authentication, Requests, Approvals, Notifications, Employee Records, 
Announcements, Audit, Reporting

INTEGRATION POINTS:
1. Approval workflow → Trigger notifications
2. Request submission → Create audit log + notification
3. Employee profile update → Audit log + notification
4. Announcement publication → Notification to audience
5. All user actions → Audit log

REQUIREMENTS:
1. Event-driven architecture (Laravel Events & Listeners)
2. Loose coupling between modules
3. Transactional consistency
4. Error handling & logging
5. Performance optimization

Please provide:
1. Event listeners structure
2. Integration workflow diagram
3. Best practices for Laravel modules
4. Testing strategy for integrated modules
5. Error handling approach
```

---

## TESTING PROMPTS

### Unit Test Template

```
I need comprehensive unit tests for [MODULE_NAME].

Requirements:
- Test all business logic
- Use Pest or PHPUnit
- Mock external dependencies
- Cover edge cases
- Achieve 80%+ coverage

Please provide:
1. Test file structure
2. Sample test cases
3. Mocking strategy
4. Test data factories
```

### Feature Test Template

```
I need feature/integration tests for [API_ENDPOINT].

Requirements:
- Test full workflow
- Include authentication
- Test authorization
- Validate responses
- Edge case scenarios

Please provide:
1. Test cases
2. Setup/teardown
3. Assertion strategies
4. Error scenarios
```

---

**Document Owner**: Development Team | **Last Updated**: Feb 10, 2026
