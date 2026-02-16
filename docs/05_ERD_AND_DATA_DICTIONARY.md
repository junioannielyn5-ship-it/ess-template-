# Entity Relationship Diagram & Data Dictionary
## Employee Self-Service Portal & HR Request Workflow System

**Date**: February 10, 2026 | **Version**: 1.0

---

## 1. ENTITY RELATIONSHIP DIAGRAM (ERD)

### ER Diagram

```
┌─────────────────────┐
│      USERS          │
├─────────────────────┤
│ id (PK)            │
│ email (U)          │
│ password           │
│ role_id (FK)       │──┐
│ created_at         │  │
│ updated_at         │  │
└─────────────────────┘  │
                        │
                    1:N │
                        │
                    ┌───▼──────────────┐
                    │     ROLES        │
                    ├──────────────────┤
                    │ id (PK)          │
                    │ name             │
                    │ permissions      │
                    │ created_at       │
                    └──────────────────┘

┌──────────────────────────┐
│    DEPARTMENTS           │
├──────────────────────────┤
│ department_id (PK)       │
│ name                     │
│ description              │
│ parent_id (FK) [Tree]    │
│ created_at               │
└──────────────────────────┘
          ▲
          │
          │ 1:N
          │
┌─────────┴──────────────────┐
│      EMPLOYEES             │
├────────────────────────────┤
│ employee_id (PK)           │
│ user_id (FK)──┐            │
│ first_name    │            │
│ last_name     │            │
│ email         │            │
│ phone         │            │
│ department_id (FK)         │
│ position_id (FK)           │
│ manager_id (FK) [Self-ref] │
│ hire_date                  │
│ status (active/inactive)   │
│ created_at                 │
│ updated_at                 │
└────────────────────────────┘
          ▲
          │ 1:N
          │
          ├──────────────────────┐
          │                      │
    ┌─────┴──────┐         ┌─────┴──────────────┐
    │             │         │                    │
    │ (Manager)   │         │ (Approver)         │
    │             │         │                    │

┌────────────────────────────┐
│     POSITIONS              │
├────────────────────────────┤
│ position_id (PK)           │
│ title                      │
│ description                │
│ seniority_level            │
│ created_at                 │
└────────────────────────────┘
          ▲
          │ 1:N
          │
EMPLOYEES ──┘

┌──────────────────────────────┐
│    REQUEST_TYPES             │
├──────────────────────────────┤
│ request_type_id (PK)         │
│ name                         │
│ description                  │
│ form_fields (JSON)           │
│ approval_levels              │
│ sla_days                     │
│ created_at                   │
└──────────────────────────────┘
          ▲
          │ 1:N
          │
    ┌─────┴──────────────────────┐
    │                            │
    │                    ┌───────▼──────────┐
    │                    │    REQUESTS      │
    │                    ├──────────────────┤
    │                    │ request_id (PK)  │
    │                    │ employee_id (FK)─┼─────┐
    │                    │ request_type_id (FK)   │
    │                    │ subject                │
    │                    │ description            │
    │                    │ status                 │
    │                    │ submitted_at           │
    │                    │ completed_at           │
    │                    │ created_at             │
    │                    └──────────┬─────────────┘
    │                               │
    │                               │ 1:N
    │                               │
    │                    ┌──────────▼────────────┐
    │                    │  REQUEST_DETAILS      │
    │                    ├───────────────────────┤
    │                    │ detail_id (PK)        │
    │                    │ request_id (FK)       │
    │                    │ field_name            │
    │                    │ field_value           │
    │                    └───────────────────────┘

    │                    ┌──────────────────────┐
    │                    │ APPROVAL_WORKFLOW    │
    │                    ├──────────────────────┤
    │                    │ approval_id (PK)     │
    │                    │ request_id (FK)      │
    │                    │ approver_id (FK)─┐   │
    │                    │ approval_level   │   │
    │                    │ action           │   │
    │                    │ comments         │   │
    │                    │ action_date      │   │
    │                    └──────────────────┘   │
    │                                            │
    │                        EMPLOYEES ─────────┘

    ├─────────────────────────────────────────┐
    │                                         │
    │                    ┌────────────────────▼──────┐
    │                    │    ATTACHMENTS            │
    │                    ├───────────────────────────┤
    │                    │ attachment_id (PK)        │
    │                    │ request_id (FK, nullable) │
    │                    │ employee_id (FK, nullable)│
    │                    │ file_path                 │
    │                    │ file_name                 │
    │                    │ file_type                 │
    │                    │ file_size                 │
    │                    │ uploaded_at               │
    │                    └───────────────────────────┘

    │                    ┌───────────────────────────┐
    │                    │   ANNOUNCEMENTS           │
    │                    ├───────────────────────────┤
    │                    │ announcement_id (PK)      │
    │                    │ title                     │
    │                    │ content                   │
    │                    │ target_audience           │
    │                    │ published_by (FK)─┐       │
    │                    │ published_at      │       │
    │                    │ expires_at        │       │
    │                    │ created_at        │       │
    │                    └───────────────────┼───────┘
    │                                        │
    │                                   EMPLOYEES

    │                    ┌──────────────────────────────┐
    │                    │ ANNOUNCEMENT_ATTACHMENTS     │
    │                    ├──────────────────────────────┤
    │                    │ announcement_attachment_id   │
    │                    │ announcement_id (FK)         │
    │                    │ attachment_id (FK)           │
    │                    └──────────────────────────────┘

    │                    ┌───────────────────────────┐
    │                    │   NOTIFICATIONS           │
    │                    ├───────────────────────────┤
    │                    │ notification_id (PK)      │
    │                    │ user_id (FK)              │
    │                    │ type (request/approval...)│
    │                    │ title                     │
    │                    │ message                   │
    │                    │ reference_id              │
    │                    │ is_read                   │
    │                    │ created_at                │
    │                    └───────────────────────────┘

    │                    ┌──────────────────────────────────┐
    │                    │ NOTIFICATION_PREFERENCES         │
    │                    ├──────────────────────────────────┤
    │                    │ preference_id (PK)               │
    │                    │ user_id (FK)                     │
    │                    │ notify_in_app (boolean)          │
    │                    │ notify_email (boolean)           │
    │                    │ quiet_hours_start                │
    │                    │ quiet_hours_end                  │
    │                    └──────────────────────────────────┘

    └─────────────────────────────────────────┐
                                              │
                                    ┌─────────▼────────────┐
                                    │    AUDIT_LOG         │
                                    ├──────────────────────┤
                                    │ log_id (PK)          │
                                    │ user_id (FK)         │
                                    │ action               │
                                    │ resource_type        │
                                    │ resource_id          │
                                    │ old_values (JSON)    │
                                    │ new_values (JSON)    │
                                    │ ip_address           │
                                    │ timestamp            │
                                    └──────────────────────┘

                                    ┌─────────────────────────────┐
                                    │ EMAIL_NOTIFICATION_LOG      │
                                    ├─────────────────────────────┤
                                    │ log_id (PK)                 │
                                    │ user_id (FK)                │
                                    │ notification_id (FK)        │
                                    │ email_address               │
                                    │ status (sent/failed/bounce) │
                                    │ sent_at                     │
                                    │ error_message (nullable)    │
                                    └─────────────────────────────┘
```

---

## 2. DATA DICTIONARY

### A. USERS Table

| Column | Type | Constraints | Description |
|--------|------|-------------|---|
| id | BIGINT | PK, AI | Unique user identifier |
| email | VARCHAR(255) | UNIQUE, NOT NULL | User login email |
| password | VARCHAR(255) | NOT NULL | Bcrypt hashed password |
| role_id | BIGINT | FK, NOT NULL | References ROLES table |
| created_at | TIMESTAMP | DEFAULT NOW | Account creation timestamp |
| updated_at | TIMESTAMP | DEFAULT NOW | Last account update |
| deleted_at | TIMESTAMP | NULLABLE | Soft delete timestamp |

**Indexes**: email (UNIQUE), role_id (FK), created_at  
**Sample Data**: 5 test accounts with different roles

---

### B. EMPLOYEES Table

| Column | Type | Constraints | Description |
|--------|------|-------------|---|
| employee_id | BIGINT | PK, AI | Unique employee identifier |
| user_id | BIGINT | FK, UNIQUE | References USERS table |
| first_name | VARCHAR(100) | NOT NULL | Employee first name |
| last_name | VARCHAR(100) | NOT NULL | Employee last name |
| email | VARCHAR(255) | NOT NULL | Work email address |
| phone | VARCHAR(20) | NULLABLE | Phone number |
| department_id | BIGINT | FK, NOT NULL | References DEPARTMENTS |
| position_id | BIGINT | FK, NULLABLE | References POSITIONS |
| manager_id | BIGINT | FK, NULLABLE | Self-reference for reporting line |
| hire_date | DATE | NOT NULL | Employment start date |
| status | ENUM | CHECK IN (active, inactive, on_leave) | Employment status |
| created_at | TIMESTAMP | DEFAULT NOW | Record creation |
| updated_at | TIMESTAMP | DEFAULT NOW | Last update |

**Relationships**:
- Foreign Keys: user_id → USERS, department_id → DEPARTMENTS, position_id → POSITIONS, manager_id → EMPLOYEES (self)
- Indexes: email (UNIQUE), department_id, manager_id, hire_date

---

### C. REQUESTS Table

| Column | Type | Constraints | Description |
|--------|------|-------------|---|
| request_id | BIGINT | PK, AI | Unique request identifier |
| employee_id | BIGINT | FK, NOT NULL | Requester (References EMPLOYEES) |
| request_type_id | BIGINT | FK, NOT NULL | References REQUEST_TYPES |
| subject | VARCHAR(255) | NOT NULL | Request title/subject |
| description | TEXT | NULLABLE | Detailed request description |
| status | ENUM | NOT NULL, DEFAULT 'draft' | Status: draft, submitted, pending, approved, rejected, returned, completed |
| current_approval_level | INT | DEFAULT 0 | Current approval workflow level (0=no approval needed) |
| submitted_at | TIMESTAMP | NULLABLE | When request was submitted |
| last_updated_at | TIMESTAMP | DEFAULT NOW | Last status update |
| completed_at | TIMESTAMP | NULLABLE | When request was completed |
| created_at | TIMESTAMP | DEFAULT NOW | Record creation |
| updated_at | TIMESTAMP | DEFAULT NOW | Last update |

**Relationships**: FK to EMPLOYEES, REQUEST_TYPES  
**Status Flow**: draft → submitted → pending → approved → completed  
**Indexes**: employee_id, request_type_id, status, submitted_at, current_approval_level

---

### D. REQUEST_DETAILS Table

| Column | Type | Constraints | Description |
|--------|------|-------------|---|
| detail_id | BIGINT | PK, AI | Unique detail record identifier |
| request_id | BIGINT | FK, NOT NULL | References REQUESTS |
| field_name | VARCHAR(100) | NOT NULL | Form field name |
| field_value | TEXT | NULLABLE | User-entered value for field |
| created_at | TIMESTAMP | DEFAULT NOW | Record creation |
| updated_at | TIMESTAMP | DEFAULT NOW | Last update |

**Purpose**: Store dynamic form field values per request  
**Note**: Support for different field types (text, date, dropdown, etc.)  
**Indexes**: request_id, field_name

---

### E. APPROVAL_WORKFLOW Table

| Column | Type | Constraints | Description |
|--------|------|-------------|---|
| approval_id | BIGINT | PK, AI | Unique approval record identifier |
| request_id | BIGINT | FK, NOT NULL | References REQUESTS |
| approver_id | BIGINT | FK, NOT NULL | References EMPLOYEES (approver) |
| approval_level | INT | NOT NULL | Approval sequence level (1, 2, 3, etc.) |
| action | ENUM | CHECK IN (pending, approved, rejected, returned) | Approval action taken |
| comments | TEXT | NULLABLE | Approval comments/feedback |
| action_date | TIMESTAMP | NULLABLE | When action was taken |
| created_at | TIMESTAMP | DEFAULT NOW | Record creation |
| updated_at | TIMESTAMP | DEFAULT NOW | Last update |

**Relationships**: FK to REQUESTS, EMPLOYEES  
**Purpose**: Track multi-level approval chain  
**Indexes**: request_id, approver_id, approval_level, action_date

---

### F. ATTACHMENTS Table

| Column | Type | Constraints | Description |
|--------|------|-------------|---|
| attachment_id | BIGINT | PK, AI | Unique attachment identifier |
| request_id | BIGINT | FK, NULLABLE | References REQUESTS (if request attachment) |
| employee_id | BIGINT | FK, NULLABLE | References EMPLOYEES (if profile document) |
| file_path | VARCHAR(255) | NOT NULL | Storage file path/key |
| file_name | VARCHAR(255) | NOT NULL | Original filename |
| file_type | VARCHAR(50) | NOT NULL | MIME type (application/pdf, image/jpeg) |
| file_size | INT | NOT NULL | File size in bytes |
| uploaded_by | BIGINT | FK, NULLABLE | References EMPLOYEES (uploader) |
| uploaded_at | TIMESTAMP | NOT NULL | Upload timestamp |
| is_deleted | BOOLEAN | DEFAULT FALSE | Soft delete flag |
| created_at | TIMESTAMP | DEFAULT NOW | Record creation |

**Constraints**:
- File size max: 10 MB (enforce in application)
- Allowed types: PDF, DOC, DOCX, JPG, PNG
- Either request_id OR employee_id must be NOT NULL

**Indexes**: request_id, employee_id, uploaded_at, file_type

---

### G. ANNOUNCEMENTS Table

| Column | Type | Constraints | Description |
|--------|------|-------------|---|
| announcement_id | BIGINT | PK, AI | Unique announcement identifier |
| title | VARCHAR(255) | NOT NULL | Announcement title |
| content | LONGTEXT | NOT NULL | Rich HTML content |
| target_audience | ENUM | NOT NULL | Audience type: all, department, group, specific |
| target_department_id | BIGINT | FK, NULLABLE | Department if audience=department |
| published_by | BIGINT | FK, NOT NULL | References EMPLOYEES (publisher) |
| published_at | TIMESTAMP | NOT NULL | Publication timestamp |
| expires_at | TIMESTAMP | NULLABLE | Expiration date (auto-archive after) |
| is_archived | BOOLEAN | DEFAULT FALSE | Archive status |
| created_at | TIMESTAMP | DEFAULT NOW | Record creation |
| updated_at | TIMESTAMP | DEFAULT NOW | Last update |

**Indexes**: published_at, expires_at, is_archived, target_audience

---

### H. NOTIFICATIONS Table

| Column | Type | Constraints | Description |
|--------|------|-------------|---|
| notification_id | BIGINT | PK, AI | Unique notification identifier |
| user_id | BIGINT | FK, NOT NULL | References USERS (recipient) |
| type | VARCHAR(50) | NOT NULL | Type: request_submitted, request_approved, etc. |
| title | VARCHAR(255) | NOT NULL | Notification title |
| message | TEXT | NOT NULL | Notification message |
| reference_id | BIGINT | NULLABLE | Related resource ID (request_id, etc.) |
| is_read | BOOLEAN | DEFAULT FALSE | Read status |
| created_at | TIMESTAMP | DEFAULT NOW | Creation timestamp |

**Indexes**: user_id, is_read, created_at, type

---

### I. AUDIT_LOG Table

| Column | Type | Constraints | Description |
|--------|------|-------------|---|
| log_id | BIGINT | PK, AI | Unique audit log identifier |
| user_id | BIGINT | FK, NULLABLE | References USERS (who performed action) |
| action | VARCHAR(100) | NOT NULL | Action: CREATE, UPDATE, DELETE, APPROVE, etc. |
| resource_type | VARCHAR(100) | NOT NULL | Resource: Request, Employee, Announcement, etc. |
| resource_id | BIGINT | NULLABLE | ID of affected resource |
| old_values | JSON | NULLABLE | Previous values (UPDATE operations) |
| new_values | JSON | NULLABLE | New values (UPDATE operations) |
| ip_address | VARCHAR(45) | NULLABLE | Client IP address |
| user_agent | VARCHAR(255) | NULLABLE | Browser user agent |
| timestamp | TIMESTAMP | NOT NULL, DEFAULT NOW | Action timestamp |

**Purpose**: Immutable audit trail for compliance  
**Indexes**: user_id, action, resource_type, timestamp, resource_id

---

### J. REQUEST_TYPES Table

| Column | Type | Constraints | Description |
|--------|------|-------------|---|
| request_type_id | BIGINT | PK, AI | Unique request type identifier |
| name | VARCHAR(100) | NOT NULL, UNIQUE | Request type name (e.g., "Leave Request") |
| description | TEXT | NULLABLE | Description of request type |
| form_fields | JSON | NOT NULL | Dynamic form field configuration |
| approval_levels | INT | DEFAULT 1 | Number of approval levels (1, 2, or 3) |
| sla_days | INT | DEFAULT 5 | SLA in days for completion |
| is_active | BOOLEAN | DEFAULT TRUE | Active/inactive status |
| created_at | TIMESTAMP | DEFAULT NOW | Record creation |
| updated_at | TIMESTAMP | DEFAULT NOW | Last update |

**Form Fields JSON Example**:
```json
{
  "fields": [
    {
      "name": "leave_type",
      "label": "Type of Leave",
      "type": "dropdown",
      "required": true,
      "options": ["Annual", "Sick", "Maternity"]
    },
    {
      "name": "start_date",
      "label": "Start Date",
      "type": "date",
      "required": true
    }
  ]
}
```

---

### K. ROLES Table

| Column | Type | Constraints | Description |
|--------|------|-------------|---|
| id | BIGINT | PK, AI | Unique role identifier |
| name | VARCHAR(100) | NOT NULL, UNIQUE | Role name (Employee, Manager, HR Admin, System Admin) |
| description | TEXT | NULLABLE | Role description |
| permissions | JSON | NOT NULL | Array of permission strings |
| created_at | TIMESTAMP | DEFAULT NOW | Record creation |
| updated_at | TIMESTAMP | DEFAULT NOW | Last update |

**Permissions JSON Example**:
```json
{
  "permissions": [
    "create:request",
    "read:own_requests",
    "update:own_profile",
    "receive:notifications"
  ]
}
```

---

### L. DEPARTMENTS Table

| Column | Type | Constraints | Description |
|--------|------|-------------|---|
| department_id | BIGINT | PK, AI | Unique department identifier |
| name | VARCHAR(100) | NOT NULL, UNIQUE | Department name |
| description | TEXT | NULLABLE | Department description |
| parent_id | BIGINT | FK, NULLABLE | Parent department (hierarchical) |
| head_id | BIGINT | FK, NULLABLE | Department head (References EMPLOYEES) |
| created_at | TIMESTAMP | DEFAULT NOW | Record creation |
| updated_at | TIMESTAMP | DEFAULT NOW | Last update |

**Supports**: Organizational hierarchy (parent-child relationships)

---

### M. POSITIONS Table

| Column | Type | Constraints | Description |
|--------|------|-------------|---|
| position_id | BIGINT | PK, AI | Unique position identifier |
| title | VARCHAR(100) | NOT NULL, UNIQUE | Job title |
| description | TEXT | NULLABLE | Position description |
| seniority_level | INT | NULLABLE | Seniority ranking (for approval authority) |
| created_at | TIMESTAMP | DEFAULT NOW | Record creation |
| updated_at | TIMESTAMP | DEFAULT NOW | Last update |

---

## 3. DATABASE CONSTRAINTS & RELATIONSHIPS

### Referential Integrity

- USERS.role_id → ROLES.id (Cannot delete role with active users)
- EMPLOYEES.user_id → USERS.id (1:1 relationship, unique)
- EMPLOYEES.manager_id → EMPLOYEES.employee_id (self-reference, cascading)
- REQUESTS.employee_id → EMPLOYEES.employee_id (cannot delete employee with active requests)
- REQUESTS.request_type_id → REQUEST_TYPES.request_type_id
- APPROVAL_WORKFLOW.request_id → REQUESTS.request_id (CASCADE DELETE)
- ATTACHMENTS.request_id → REQUESTS.request_id (CASCADE DELETE)

### Cascade Rules

| Relationship | ON DELETE | Rationale |
|---|---|---|
| REQUESTS → APPROVAL_WORKFLOW | CASCADE | Approvals tied to request |
| REQUESTS → ATTACHMENTS | CASCADE | Attachments tied to request |
| REQUESTS → REQUEST_DETAILS | CASCADE | Details tied to request |
| EMPLOYEES → REQUESTS | RESTRICT | Prevent deletion of active employees |
| EMPLOYEES (manager) → EMPLOYEES (subordinate) | SET NULL | Manager deletion doesn't delete subordinates |

---

## 4. DATA VALIDATION RULES

### At Application Level

| Table | Field | Validation Rule |
|---|---|---|
| USERS | email | Valid email format, unique |
| USERS | password | Min 8 chars, must contain Upper, Lower, Number, Symbol |
| EMPLOYEES | email | Valid format, unique |
| EMPLOYEES | phone | Optional, E.164 format if provided |
| REQUESTS | subject | Not empty, max 255 chars |
| ATTACHMENTS | file_size | Max 10 MB |
| ATTACHMENTS | file_type | Whitelist: pdf, doc, docx, jpg, png |
| ANNOUNCEMENTS | content | Not empty, max 50,000 chars |
| AUDIT_LOG | timestamp | Auto-populated, not nullable |

---

## 5. Indexes for Performance

### Primary Key Indexes (Default)

All primary keys are indexed automatically.

### Foreign Key Indexes

```sql
CREATE INDEX idx_employees_user_id ON employees(user_id);
CREATE INDEX idx_employees_department_id ON employees(department_id);
CREATE INDEX idx_employees_manager_id ON employees(manager_id);
CREATE INDEX idx_requests_employee_id ON requests(employee_id);
CREATE INDEX idx_requests_request_type_id ON requests(request_type_id);
CREATE INDEX idx_requests_status ON requests(status);
CREATE INDEX idx_approval_workflow_request_id ON approval_workflow(request_id);
CREATE INDEX idx_approval_workflow_approver_id ON approval_workflow(approver_id);
CREATE INDEX idx_attachments_request_id ON attachments(request_id);
CREATE INDEX idx_attachments_employee_id ON attachments(employee_id);
CREATE INDEX idx_notifications_user_id ON notifications(user_id);
CREATE INDEX idx_notifications_is_read ON notifications(is_read);
```

### Performance Indexes

```sql
CREATE INDEX idx_requests_submitted_at ON requests(submitted_at);
CREATE INDEX idx_requests_created_at ON requests(created_at);
CREATE INDEX idx_audit_log_timestamp ON audit_log(timestamp);
CREATE INDEX idx_audit_log_user_id ON audit_log(user_id);
CREATE INDEX idx_employees_email ON employees(email);
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_announcements_published_at ON announcements(published_at);
```

---

## 6. Data Retention & Archiving

| Data Type | Retention | Action |
|---|---|---|
| Draft Requests | 90 days | Auto-delete if not submitted |
| Completed Requests | 7 years | Archive then delete (compliance) |
| Notifications | 1 year | Auto-delete |
| Audit Logs | 10 years | Immutable, permanent |
| Deleted Employees | 3 years | Soft-delete record |
| Old Announcements | 2 years | Archive then delete |

---

**Document Owner**: Database Administration Team | **Review Cycle**: Annual
