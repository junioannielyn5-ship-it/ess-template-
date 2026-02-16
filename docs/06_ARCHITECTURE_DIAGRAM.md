# System Architecture Diagram & Module Boundaries
## Employee Self-Service Portal & HR Request Workflow System

**Date**: February 10, 2026 | **Version**: 1.0

---

## 1. SYSTEM ARCHITECTURE OVERVIEW

### High-Level Architecture

```
┌──────────────────────────────────────────────────────────────────────┐
│                          INTERNET / NETWORK                          │
└──────────────────────┬───────────────────────────────────────────────┘
                       │ HTTPS
                       │
         ┌─────────────▼────────────────┐
         │   LOAD BALANCER / GATEWAY    │
         │  (Reverse Proxy - Optional)  │
         └─────────────┬────────────────┘
                       │
         ┌─────────────▼────────────────────────────┐
         │       WEB APPLICATION SERVER             │
         │         (Laravel 11 + PHP 8.2)           │
         │                                          │
         │  ┌─────────────────────────────────────┐ │
         │  │   Inertia.js SSR Middleware        │ │
         │  └─────────────────────────────────────┘ │
         │                                          │
         │  ┌─────────────────────────────────────┐ │
         │  │   API Routes & Controllers          │ │
         │  │   • RequestController               │ │
         │  │   • ApprovalController              │ │
         │  │   • EmployeeController              │ │
         │  │   • AnnouncementController          │ │
         │  │   • NotificationController          │ │
         │  │   • DashboardController             │ │
         │  └─────────────────────────────────────┘ │
         │                                          │
         │  ┌─────────────────────────────────────┐ │
         │  │   Service Layer (Business Logic)    │ │
         │  │   • RequestService                  │ │
         │  │   • ApprovalService                 │ │
         │  │   • NotificationService             │ │
         │  │   • AuditService                    │ │
         │  │   • EmailService                    │ │
         │  └─────────────────────────────────────┘ │
         │                                          │
         │  ┌─────────────────────────────────────┐ │
         │  │   Eloquent ORM & Models             │ │
         │  │   • User, Employee, Request, etc.   │ │
         │  └─────────────────────────────────────┘ │
         │                                          │
         │  ┌─────────────────────────────────────┐ │
         │  │   Queue & Jobs (Async)              │ │
         │  │   • Email sending                   │ │
         │  │   • Report generation               │ │
         │  │   • Notifications                   │ │
         │  └─────────────────────────────────────┘ │
         │                                          │
         └──────────────┬───────────────────────────┘
                        │
        ┌───────────────┼───────────────┐
        │               │               │
        ▼               ▼               ▼
    ┌────────┐    ┌─────────┐    ┌──────────┐
    │ SQLite │    │  Cache  │    │   File   │
    │Database│    │(Redis)  │    │ Storage  │
    └────────┘    └─────────┘    └──────────┘
```

### Client-Side Architecture

```
┌─────────────────────────────────────────────────────┐
│              FRONTEND (React + TypeScript)          │
│                                                     │
│  ┌──────────────────────────────────────────────┐  │
│  │        React Components                      │  │
│  │  ┌────────────────────────────────────────┐  │  │
│  │  │ Pages:                                 │  │  │
│  │  │ • Dashboard                            │  │  │
│  │  │ • RequestList                          │  │  │
│  │  │ • RequestDetail                        │  │  │
│  │  │ • RequestForm                          │  │  │
│  │  │ • ApprovalQueue                        │  │  │
│  │  │ • Profile                              │  │  │
│  │  │ • Announcements                        │  │  │
│  │  │ • Settings                             │  │  │
│  │  └────────────────────────────────────────┘  │  │
│  │  ┌────────────────────────────────────────┐  │  │
│  │  │ Components:                            │  │  │
│  │  │ • Button, Form, Table, Modal           │  │  │
│  │  │ • Sidebar, NavBar, Footer              │  │  │
│  │  │ • NotificationCenter, Toast            │  │  │
│  │  └────────────────────────────────────────┘  │  │
│  └──────────────────────────────────────────────┘  │
│                                                     │
│  ┌──────────────────────────────────────────────┐  │
│  │        State Management & Hooks             │  │
│  │  • React useContext / useState              │  │
│  │  • Custom hooks for API calls               │  │
│  │  • Form validation hooks                    │  │
│  └──────────────────────────────────────────────┘  │
│                                                     │
│  ┌──────────────────────────────────────────────┐  │
│  │        Inertia.js Integration               │  │
│  │  • Server-side rendering                    │  │
│  │  • Props validation                         │  │
│  │  • Route generation                         │  │
│  └──────────────────────────────────────────────┘  │
│                                                     │
└─────────────────────────────────────────────────────┘
```

---

## 2. MODULE ARCHITECTURE

### Core Modules & Boundaries

```
┌──────────────────────────────────────────────────────────────────┐
│                  EMPLOYEE SELF-SERVICE SYSTEM                    │
└──────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────┐
│ MODULE 1: AUTHENTICATION & AUTHORIZATION (Fortify)                  │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  Components:                                                       │
│  • LoginController (Fortify)                                       │
│  • RegisterController (Fortify)                                    │
│  • Middleware: Authenticate, VerifyEmail, ThrottleRequests        │
│  • Models: User, Role                                             │
│                                                                     │
│  Responsibilities:                                                │
│  ✓ User login/logout                                              │
│  ✓ Password reset & change                                        │
│  ✓ Two-factor authentication (optional)                           │
│  ✓ Email verification                                             │
│  ✓ Role assignment & permission checking                          │
│  ✓ Session management                                             │
│                                                                     │
│  Interfaces:                                                      │
│  → POST /login                                                    │
│  → POST /logout                                                   │
│  → GET /forgot-password                                           │
│  → POST /reset-password                                           │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────┐
│ MODULE 2: DASHBOARD & ANALYTICS                                     │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  Components:                                                       │
│  • DashboardController (routes/web.php)                            │
│  • Services: DashboardService, AnalyticsService                   │
│  • Models: Request, Announcement, Employee                        │
│                                                                     │
│  Responsibilities:                                                │
│  ✓ Display role-specific dashboard                                │
│  ✓ Calculate request statistics                                   │
│  ✓ Show pending approvals (managers)                              │
│  ✓ Display announcements                                          │
│  ✓ Team metrics & insights                                        │
│  ✓ Recent activity feed                                           │
│                                                                     │
│  Interfaces:                                                      │
│  → GET / (Dashboard page)                                         │
│  → GET /api/dashboard/stats                                       │
│  → GET /api/dashboard/recent-activity                             │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────┐
│ MODULE 3: REQUEST MANAGEMENT                                        │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  Components:                                                       │
│  • RequestController                                              │
│  • RequestService, RequestValidationService                       │
│  • Models: Request, RequestType, RequestDetail                    │
│  • Forms: RequestFormBuilder                                      │
│                                                                     │
│  Responsibilities:                                                │
│  ✓ Create & submit requests                                       │
│  ✓ Save draft requests                                            │
│  ✓ Validate request data                                          │
│  ✓ Dynamic form generation based on request type                  │
│  ✓ File attachment handling                                       │
│  ✓ Request status tracking                                        │
│  ✓ Search & filter requests                                       │
│                                                                     │
│  Interfaces:                                                      │
│  → GET /requests (List)                                           │
│  → POST /requests (Create)                                        │
│  → GET /requests/{id} (Detail)                                    │
│  → PUT /requests/{id} (Update)                                    │
│  → DELETE /requests/{id} (Delete draft)                           │
│  → GET /request-types (Get form schema)                           │
│                                                                     │
│  Sub-modules:                                                     │
│  ┌──────────────────────────────────────────────────────┐        │
│  │ 3a. Leave Request Processing                         │        │
│  │ • Validate leave balance                             │        │
│  │ • Calculate leave days                               │        │
│  │ • Auto-attachment of policies                        │        │
│  └──────────────────────────────────────────────────────┘        │
│                                                                     │
│  ┌──────────────────────────────────────────────────────┐        │
│  │ 3b. Document Request Processing                      │        │
│  │ • Generate official documents                        │        │
│  │ • Attach document templates                          │        │
│  │ • Track document delivery                            │        │
│  └──────────────────────────────────────────────────────┘        │
│                                                                     │
│  ┌──────────────────────────────────────────────────────┐        │
│  │ 3c. Profile Update Processing                        │        │
│  │ • Update employee records                            │        │
│  │ • Validate changes                                   │        │
│  │ • Trigger notifications                              │        │
│  └──────────────────────────────────────────────────────┘        │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────┐
│ MODULE 4: APPROVAL WORKFLOW ENGINE                                  │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  Components:                                                       │
│  • ApprovalController                                             │
│  • ApprovalService, ApprovalEngine                                │
│  • ApprovalPolicy                                                 │
│  • Models: ApprovalWorkflow, Request                              │
│                                                                     │
│  Responsibilities:                                                │
│  ✓ Determine approval requirements                                │
│  ✓ Route requests to approvers                                    │
│  ✓ Support multi-level approvals                                  │
│  ✓ Handle approval actions (Approve/Reject/Return)                │
│  ✓ Track approval history                                         │
│  ✓ Manage escalation & timeouts                                   │
│  ✓ Support approval delegation                                    │
│                                                                     │
│  Interfaces:                                                      │
│  → GET /approvals (Pending for user)                              │
│  → GET /approvals/{request_id} (History)                          │
│  → POST /approvals/{request_id}/approve                           │
│  → POST /approvals/{request_id}/reject                            │
│  → POST /approvals/{request_id}/return                            │
│  → PUT /approvals/{request_id}/delegate                           │
│                                                                     │
│  Approval Rules:                                                  │
│  • Sequential: Level 1 → Level 2 → Level 3                        │
│  • Parallel: Multiple approvers at same level                     │
│  • Conditional: Route based on request type/amount                │
│  • Escalation: Auto-escalate if overdue > 3 days                  │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────┐
│ MODULE 5: NOTIFICATIONS & COMMUNICATIONS                            │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  Components:                                                       │
│  • NotificationController                                         │
│  • NotificationService, EmailService                              │
│  • Queued Jobs: SendEmailJob, SendSMSJob                          │
│  • Models: Notification, EmailNotificationLog                     │
│                                                                     │
│  Responsibilities:                                                │
│  ✓ Send in-app notifications                                      │
│  ✓ Send email notifications                                       │
│  ✓ Queue async notifications                                      │
│  ✓ Track notification delivery                                    │
│  ✓ User notification preferences                                  │
│  ✓ Notification history                                           │
│  ✓ Unread notification badge                                      │
│                                                                     │
│  Interfaces:                                                      │
│  → GET /notifications (Unread)                                    │
│  → GET /notifications/history (All)                               │
│  → PUT /notifications/{id}/read                                   │
│  → PUT /notifications/mark-all-read                               │
│  → GET /notification-preferences                                  │
│  → PUT /notification-preferences                                  │
│                                                                     │
│  Triggers:                                                        │
│  • Request submitted → Notify manager                             │
│  • Request approved → Notify employee                             │
│  • Request rejected → Notify employee + reasons                   │
│  • Request returned → Notify employee + feedback                  │
│  • Announcement published → Notify audience                       │
│  • Approval overdue → Notify manager daily                        │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────┐
│ MODULE 6: EMPLOYEE RECORDS & PROFILE MANAGEMENT                     │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  Components:                                                       │
│  • EmployeeController, ProfileController                          │
│  • EmployeeService                                                │
│  • EmployeePolicy (Authorization)                                 │
│  • Models: Employee, User, Attachment                             │
│                                                                     │
│  Responsibilities:                                                │
│  ✓ View employee profile (own or employees)                       │
│  ✓ Update profile information                                     │
│  ✓ Upload profile documents                                       │
│  ✓ Manage emergency contacts                                      │
│  ✓ Change password securely                                       │
│  ✓ View employment history                                        │
│  ✓ HR: Manage all employee records                                │
│                                                                     │
│  Interfaces:                                                      │
│  → GET /profile (Own profile)                                     │
│  → PUT /profile (Update own)                                      │
│  → GET /employees (HR only)                                       │
│  → POST /employees (HR only - create)                             │
│  → GET /employees/{id} (View)                                     │
│  → PUT /employees/{id} (HR - edit)                                │
│  → DELETE /employees/{id} (HR - deactivate)                       │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────┐
│ MODULE 7: ANNOUNCEMENTS & COMMUNICATIONS                            │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  Components:                                                       │
│  • AnnouncementController                                         │
│  • AnnouncementService, AnnouncementPublisher                     │
│  • Models: Announcement, AnnouncementAttachment                   │
│                                                                     │
│  Responsibilities:                                                │
│  ✓ Create & publish announcements (HR only)                       │
│  ✓ Schedule announcements                                         │
│  ✓ Target specific audiences                                      │
│  ✓ Add attachments to announcements                               │
│  ✓ View announcements (all employees)                             │
│  ✓ Archive old announcements                                      │
│                                                                     │
│  Interfaces:                                                      │
│  → GET /announcements (List - all users)                          │
│  → GET /announcements/{id} (Detail)                               │
│  → POST /announcements (Create - HR only)                         │
│  → PUT /announcements/{id} (Edit - HR only)                       │
│  → DELETE /announcements/{id} (Archive - HR only)                 │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────┐
│ MODULE 8: AUDIT & COMPLIANCE                                        │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  Components:                                                       │
│  • AuditService, ComplianceService                                │
│  • Models: AuditLog, EmailNotificationLog                         │
│  • Middleware: LogActivity                                        │
│                                                                     │
│  Responsibilities:                                                │
│  ✓ Log all system actions                                         │
│  ✓ Track data changes (before/after)                              │
│  ✓ Record authentication attempts                                 │
│  ✓ Monitor approval workflows                                     │
│  ✓ Generate audit reports                                         │
│  ✓ Ensure immutability of logs                                    │
│  ✓ Track file access                                              │
│                                                                     │
│  Interfaces:                                                      │
│  → GET /admin/audit-logs (System Admin only)                      │
│  → GET /admin/audit-logs/filter (Advanced search)                 │
│  → POST /admin/audit-logs/export (Export audit data)              │
│                                                                     │
├─────────────────────────────────────────────────────────────────────┤
│ Logged Events:                                                      │
│  • User login/logout                                              │
│  • Request creation, submission, status change                    │
│  • Approval actions                                               │
│  • Profile updates                                                │
│  • Employee records modifications                                 │
│  • Announcement publication                                       │
│  • File uploads/downloads                                         │
│  • Authorization failures                                         │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────┐
│ MODULE 9: REPORTING & ANALYTICS (Phase 2)                           │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  Components:                                                       │
│  • ReportController                                               │
│  • ReportService, AnalyticsService                                │
│  • ReportGenerators (PDF, Excel, CSV)                             │
│                                                                     │
│  Responsibilities:                                                │
│  ✓ Generate request volume reports                                │
│  ✓ Approval timeline analysis                                     │
│  ✓ Department performance metrics                                 │
│  ✓ User adoption metrics                                          │
│  ✓ Export reports (PDF, Excel, CSV)                               │
│  ✓ Schedule recurring reports                                     │
│  ✓ Email report delivery                                          │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────┐
│ MODULE 10: SYSTEM ADMINISTRATION                                    │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  Components:                                                       │
│  • SystemAdminController                                          │
│  • RoleService, PermissionService                                 │
│  • Models: Role, Permission, Setting                              │
│                                                                     │
│  Responsibilities (System Admin only):                            │
│  ✓ User account management (create/edit/delete)                   │
│  ✓ Role & permission assignment                                   │
│  ✓ Request type configuration                                     │
│  ✓ Approval workflow setup                                        │
│  ✓ System settings & parameters                                   │
│  ✓ Department & position management                               │
│  ✓ Audit log viewing                                              │
│  ✓ System health monitoring                                       │
│                                                                     │
│  Interfaces:                                                      │
│  → GET /admin/users (List)                                        │
│  → POST /admin/users (Create)                                     │
│  → PUT /admin/users/{id} (Edit)                                   │
│  → GET /admin/roles (Manage)                                      │
│  → GET /admin/request-types (Configure)                           │
│  → GET /admin/settings (System config)                            │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

---

## 3. MODULE INTERACTION DIAGRAM

```
REQUEST SUBMISSION FLOW:
───────────────────────

Employee               RequestController        RequestService
    │                      │                        │
    ├─ Form submission────▶│                        │
    │                      ├─ Validate data────────▶│
    │                      │                        │
    │                      │◀─ Validation OK────────┤
    │                      │                        │
    │                      ├─ Save request────────▶ [Database]
    │                      │                        │
    │                      │                        ├─ Create ApprovalWorkflow
    │                      │                        │
    │                      │                        ├─ Trigger notification job
    │                      │                        │
    │                      │◀─ Confirmation────────┤
    │                      │                        │
    │◀─ Success message────┤                        │
    │                      │                        │

APPROVAL FLOW:
──────────────

Manager             ApprovalController      ApprovalService
    │                   │                        │
    ├─ View pending────▶│                        │
    │                   ├─ Get pending items────▶│
    │                   │                        │
    │                   │◀─ List────────────────┤
    │◀─ Pending list────┤                        │
    │                   │                        │
    ├─ Approve request─▶│                        │
    │                   ├─ Validate authority───▶│
    │                   │                        │
    │                   │                        ├─ Update Request status
    │                   │                        │
    │                   │                        ├─ Create audit log
    │                   │                        │
    │                   │                        ├─ Trigger notifications
    │                   │                        │
    │                   │◀─ Success─────────────┤
    │                   │                        │
    │◀─ Confirmation────┤                        │
    │                   │                        │

NOTIFICATION FLOW:
──────────────────

NotificationService          Queue          EmailService
    │                         │                   │
    ├─ Create notification────▶│                  │
    │                         │                  │
    │                         ├─ Send email job─▶│
    │                         │                  │├─ Connect to SMTP
    │                         │                  │├─ Render template
    │                         │                  │├─ Send email
    │                         │                  │├─ Track delivery
    │                         │                  │
    │                         │◀─ Delivery status┤
    │                         │                  │
    │◀─ Update log────────────┤                  │
    │                         │                  │
```

---

## 4. TECHNOLOGY LAYERS

### Presentation Layer
- **Framework**: Laravel Inertia.js with React
- **Components**: React TypeScript components
- **Styling**: Tailwind CSS + Shadcn/ui
- **State**: React Context + Custom hooks
- **Build Tool**: Vite

### Application/Business Logic Layer
- **Framework**: Laravel 11
- **Controllers**: Handle HTTP requests, delegate to services
- **Services**: Implement business logic
- **Policies**: Enforce authorization rules
- **Middleware**: Handle cross-cutting concerns

### Data Access Layer
- **ORM**: Eloquent ORM
- **Models**: Represent database entities
- **Database**: SQLite (with MySQL/PostgreSQL compatibility)
- **Migrations**: Version control for schema

### Infrastructure Layer
- **Authentication**: Laravel Fortify
- **Caching**: File-based (or Redis)
- **Queues**: Database-backed jobs
- **File Storage**: Local filesystem
- **Email**: SMTP via Mailer

---

## 5. DEPLOYMENT ARCHITECTURE

```
┌─────────────────────────────────────────────────────┐
│            PRODUCTION DEPLOYMENT                    │
└─────────────────────────────────────────────────────┘

Traffic
  │
  ▼
┌──────────────────┐
│    Firewall      │
└────────┬─────────┘
         │
         ▼
┌──────────────────┐        ┌──────────────────┐
│  Load Balancer   │───────▶│ App Server 1     │
│  (Optional)      │        │ (Laravel + PHP)  │
└──────────────────┘        └──────────────────┘
         │
         ├─ ┌──────────────────┐
         │  │ App Server 2     │
         │  │ (Laravel + PHP)  │
         │  └──────────────────┘
         │
         └─ ┌──────────────────┐
            │ App Server N     │
            │ (Laravel + PHP)  │
            └──────────────────┘
                    │
         ┌──────────┼──────────┐
         │          │          │
         ▼          ▼          ▼
    ┌────────┐ ┌────────┐ ┌──────────┐
    │Database│ │ Cache  │ │   File   │
    │(MySQL) │ │(Redis) │ │ Storage  │
    └────────┘ └────────┘ └──────────┘
         │                      │
    (Replication)         (Backup Location)
         │                      │
         ▼                      ▼
    ┌────────────┐        ┌──────────────┐
    │Backup DB   │        │Cloud Storage │
    │(Daily)     │        │              │
    └────────────┘        └──────────────┘

Queue Service
    │
    ├─ Email queue
    ├─ Report generation
    └─ Notification processing
```

---

## 6. API Gateway & Routing

```
ROUTING ARCHITECTURE:
─────────────────────

/auth/*
├─ POST /login
├─ POST /logout
├─ POST /register (disabled)
├─ POST /forgot-password
└─ POST /reset-password

/dashboard
└─ GET / (dashboard view)

/requests
├─ GET / (list user's requests)
├─ POST / (create new)
├─ GET /{id} (detail)
├─ PUT /{id} (update draft)
└─ DELETE /{id} (delete draft)

/api/requests
├─ GET (filtered list)
├─ POST (JSON create)
├─ GET /{id}/approvals (approval history)
└─ GET /types (request types with forms)

/approvals
├─ GET / (pending manager approvals)
├─ GET /{request_id}/history
├─ POST /{request_id}/approve
├─ POST /{request_id}/reject
└─ POST /{request_id}/return

/profile
├─ GET / (view own)
├─ PUT / (update own)
└─ POST /upload-document (upload profile doc)

/announcements
├─ GET / (view all)
└─ GET /{id} (detail)

/admin/announcements (HR Admin only)
├─ POST / (create)
├─ PUT /{id} (edit)
└─ DELETE /{id} (archive)

/admin/users (System Admin only)
├─ GET / (list)
├─ POST / (create)
├─ PUT /{id} (edit)
└─ DELETE /{id} (deactivate)

/admin/audit (System Admin only)
└─ GET /logs (view audit trail)

/api/notifications
├─ GET (unread)
├─ GET /history (all)
├─ PUT /{id}/read
└─ PUT /mark-all-read
```

---

**Document Owner**: Architecture & Infrastructure Team | **Review Date**: Q2 2026
