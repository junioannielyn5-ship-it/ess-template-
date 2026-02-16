# User Stories & Acceptance Criteria
## Employee Self-Service Portal & HR Request Workflow System

**Date**: February 10, 2026 | **Version**: 1.0 | **Format**: Gherkin BDD

---

## EMPLOYEE USER STORIES

### US-EMP-001: View Employee Dashboard

**As an** Employee  
**I want to** view my personalized dashboard upon login  
**So that** I can see a quick overview of my requests and important information

**Acceptance Criteria:**

```gherkin
Feature: Employee Dashboard
  Scenario: Employee sees welcome dashboard
    Given an employee is logged in
    When page loads
    Then display welcome message with employee name and department
    And show request summary (pending, approved, rejected count)
    And display latest 3 announcements
    And show quick action buttons for common tasks
    And request data updates within 3 seconds

  Scenario: Dashboard displays correct request statistics
    Given employee has 2 pending, 3 approved, 1 rejected requests
    When dashboard loads
    Then show pending: 2
    And show approved: 3
    And show rejected: 1
    And total matches: 6

  Scenario: Quick actions are accessible
    Given dashboard is loaded
    When I click "Submit Request"
    Then redirect to request creation form
    When I click "View All Requests"
    Then navigate to request list with filters

  Scenario: Announcements display properly
    Given 5 announcements exist in system
    When dashboard loads
    Then display latest 3 announcements
    And show announcement title, date, and preview
    And allow click-through to full announcement
```

**Priority**: P0 (Must Have) | **Points**: 5 | **Sprint**: Phase 1

---

### US-EMP-002: Submit HR Request

**As an** Employee  
**I want to** submit a request with required information and attachments  
**So that** I can formally request leave, documents, or other HR services

**Acceptance Criteria:**

```gherkin
Feature: Submit Request
  Scenario: Employee submits a complete leave request
    Given employee navigates to create request
    When select "Leave Request" as type
    Then display dynamic form with:
      - Employee name (auto-filled, read-only)
      - Leave type (dropdown: Annual, Sick, Maternity, etc.)
      - From date (date picker)
      - To date (date picker)
      - Reason (text area)
      - Supporting documents (file upload, optional)
    
  Scenario: Form validation prevents invalid data
    Given form is displayed
    When try to submit without filling required fields
    Then show validation errors on each field
    And highlight required fields in red
    And prevent form submission
    
  Scenario: File upload restrictions enforced
    Given file upload field is active
    When upload file > 10MB
    Then show error: "File size exceeds 10MB limit"
    When upload .exe file
    Then show error: "File type not allowed"
    When upload .pdf, .doc, .jpg file
    Then accept and show filename
    
  Scenario: Success confirmation after submission
    Given all required fields filled correctly
    When click "Submit" button
    Then save request as "submitted" status
    And display confirmation page with tracking number
    And send email confirmation to employee
    And redirect to request details page
    And show "Successfully submitted" notification

  Scenario: Save request as draft
    Given request form partially filled
    When click "Save as Draft"
    Then save with status "draft"
    And allow employee to edit later
    And show confirmation message
```

**Priority**: P0 (Must Have) | **Points**: 8 | **Sprint**: Phase 1

---

### US-EMP-003: Track Request Status

**As an** Employee  
**I want to** view all my requests and their current status  
**So that** I can monitor progress of my submissions

**Acceptance Criteria:**

```gherkin
Feature: Request Tracking
  Scenario: View requests list with filters
    Given employee navigates to "My Requests"
    When page loads
    Then display table with columns:
      - Request ID
      - Type
      - Subject
      - Status
      - Submitted Date
      - Last Updated
    And show all requests (newest first)
    
  Scenario: Filter requests by status
    Given requests list is displayed
    When click filter dropdown for "Status"
    Then show options: Draft, Submitted, Pending, Approved, Rejected, Returned, Completed
    When select "Approved"
    Then display only approved requests
    When clear filter
    Then show all requests again
    
  Scenario: View detailed request information
    Given requests list is displayed
    When click on a request row
    Then navigate to request detail page
    And display:
      - Full request information
      - Approval history with dates
      - Approver names and comments
      - Current status and next steps
      - All attachments with download links
    
  Scenario: Search requests by keyword
    Given requests list is displayed
    When type "annual leave" in search box
    Then filter requests matching keyword
    And highlight matching text
    And show "3 results found"

  Scenario: Export request history
    Given requests list is displayed
    When click "Export to PDF"
    Then generate PDF with all request details
    And download file as "my_requests_[date].pdf"
```

**Priority**: P0 (Must Have) | **Points**: 5 | **Sprint**: Phase 1

---

### US-EMP-004: Update Profile Information

**As an** Employee  
**I want to** manage and update my profile information  
**So that** my personal records are current and accurate

**Acceptance Criteria:**

```gherkin
Feature: Profile Management
  Scenario: View complete profile
    Given employee navigates to Profile
    When page loads
    Then display sections:
      - Personal Information
      - Contact Information
      - Employment Details
      - Qualifications & Documents
    And show all fields with current values
    
  Scenario: Update allowed fields
    Given profile is displayed
    When update Address field
    Then enable edit mode
    And allow text input
    When update Phone field
    Then validate phone format
    When click Save
    Then update in database
    And show "Profile updated successfully"
    
  Scenario: Restricted fields cannot be modified
    Given profile is displayed
    When view Employee ID field
    Then show as read-only (disabled input)
    And show "Read-only: Contact HR to change" message
    
  Scenario: Upload documents
    Given profile page is displayed
    When click "Upload Document"
    Then show file upload dialog
    And support formats: PDF, JPG, PNG
    When upload document
    Then store in employee records
    And display as attachment
    
  Scenario: Change password with verification
    Given user clicks "Change Password"
    When page loads
    Then show form with:
      - Current Password
      - New Password
      - Confirm New Password
    When enter incorrect current password
    Then show error: "Current password is incorrect"
    When enter matching new passwords
    And click Save
    Then update password
    And show "Password changed successfully"
    And logout user with message to login again
```

**Priority**: P1 (Should Have) | **Points**: 5 | **Sprint**: Phase 1

---

### US-EMP-005: Receive Request Notifications

**As an** Employee  
**I want to** receive notifications when my request status changes  
**So that** I stay informed without constantly checking the system

**Acceptance Criteria:**

```gherkin
Feature: Notifications
  Scenario: In-app notification on status change
    Given my request status changes to "Approved"
    When I view the dashboard
    Then show notification toast: "Request #123 has been approved"
    And display notification badge on bell icon
    And add to notification history
    
  Scenario: Email notification sent
    Given my request status changes
    When status update is saved in database
    Then trigger email notification
    And send to employee email address
    And include request ID, new status, and next steps
    
  Scenario: View notification history
    Given user clicks notification bell icon
    When dropdown opens
    Then display last 10 notifications
    And show time, type, and status of each
    When click "View All"
    Then navigate to full notification history page
    
  Scenario: Mark notifications as read
    Given notification is displayed
    When click notification
    Then mark as read
    And remove bold/highlighting
    When click "Mark all as read"
    Then update all notifications to read status
```

**Priority**: P1 (Should Have) | **Points**: 5 | **Sprint**: Phase 2

---

## MANAGER USER STORIES

### US-MGR-001: Review Pending Approvals

**As a** Manager  
**I want to** review and approve requests from my team members  
**So that** I can ensure quality and timely processing of requests

**Acceptance Criteria:**

```gherkin
Feature: Manager Approval Workflow
  Scenario: View pending approvals dashboard
    Given manager is logged in
    When dashboard loads
    Then display:
      - Number of pending approvals (badge with count)
      - Overdue approvals requiring attention
      - Recent approvals (last 5)
      - Team request statistics
    
  Scenario: View pending requests from team
    Given manager clicks "Pending Approvals"
    When page loads
    Then display table with:
      - Employee name
      - Request type
      - Subject
      - Submitted date
      - Days pending
    And highlight overdue requests (red)
    And allow sorting and filtering
    
  Scenario: Approve request with optional comments
    Given pending request is displayed
    When click "Approve"
    Then show modal with:
      - Request summary
      - Comment text area (optional)
      - Buttons: Approve, Reject, Return for Revision
    When add comment and click "Approve"
    Then:
      - Update request status to "approved"
      - Save comment with timestamp
      - Send notification to employee
      - Move to completed approvals list
    
  Scenario: Reject request with required reason
    Given pending request is displayed
    When click "Reject"
    Then show modal with:
      - Reason dropdown (required)
      - Comment text area (required)
      - Buttons: Reject, Cancel
    When provide reason and comments
    And click "Reject"
    Then:
      - Update status to "rejected"
      - Log reason and comments
      - Notify employee with feedback
    
  Scenario: Return request for revision
    Given pending request is displayed
    When click "Return for Revision"
    Then show modal with:
      - Required revision items (checkboxes)
      - Feedback text area (required)
      - Due date for revision (auto-calculated: 3 days)
    When supply feedback
    And click "Return"
    Then:
      - Update status to "returned"
      - Save feedback with timestamp
      - Notify employee with revision request
      - Set auto-reminder for due date
```

**Priority**: P0 (Must Have) | **Points**: 8 | **Sprint**: Phase 1

---

### US-MGR-002: View Team Information

**As a** Manager  
**I want to** view information about my team members  
**So that** I can make informed approval decisions

**Acceptance Criteria:**

```gherkin
Feature: Team Management
  Scenario: View team members list
    Given manager navigates to "My Team"
    When page loads
    Then display:
      - Team member names
      - Positions
      - Departments
      - Direct/Indirect reports count
    And allow filtering by department
    
  Scenario: View team member details
    Given team members list is displayed
    When click on team member name
    Then show profile with:
      - Personal information
      - Contact information
      - Employment history
      - Request history (team member's)
    And allow comment/note feature
```

**Priority**: P1 (Should Have) | **Points**: 3 | **Sprint**: Phase 2

---

## HR ADMIN USER STORIES

### US-HR-001: Manage Employee Records

**As an** HR Admin  
**I want to** maintain and update employee master data  
**So that** employee information remains current and accurate

**Acceptance Criteria:**

```gherkin
Feature: Employee Management
  Scenario: Create new employee record
    Given HR Admin navigates to "Employees"
    When click "Add Employee"
    Then show form with fields:
      - Personal: Name, Email, Phone, DOB
      - Employment: Employee ID, Hire Date, Department, Position
      - Reporting: Manager assignment
      - Status: Active/Inactive
    When fill all required fields
    And click "Create"
    Then save employee record
    And show "Employee created successfully"
    
  Scenario: Search and filter employees
    Given employees list is displayed
    When type in search (name/ID/email)
    Then filter results in real-time
    When use filter dropdown for Department
    Then show only employees in that department
    
  Scenario: Update employee information
    Given employee record is displayed
    When click "Edit"
    Then enable form editing
    When update fields
    And click "Save"
    Then update database
    And show audit trail of changes
    
  Scenario: Deactivate employee
    Given active employee is displayed
    When click "Deactivate"
    Then show confirmation dialog
    When confirm
    Then set status to "inactive"
    And prevent login
    And archive in system
```

**Priority**: P1 (Should Have) | **Points**: 8 | **Sprint**: Phase 2

---

### US-HR-002: Process Completed Requests

**As an** HR Admin  
**I want to** review and finalize approved requests  
**So that** I can generate documents and update employee records

**Acceptance Criteria:**

```gherkin
Feature: Request Processing
  Scenario: View all requests across organization
    Given HR Admin navigates to "All Requests"
    When page loads
    Then display requests from all departments
    And show advanced filters:
      - Department, Employee, Request Type
      - Status, Date Range, Approver
    And allow multiple filter combinations
    
  Scenario: Complete approved request
    Given approved request is displayed
    When click "Complete"
    Then show options:
      - Generate official document
      - Upload document to employee file
      - Update employee profile
      - Send confirmation email
    When select actions and confirm
    Then execute all selected actions
    And update to "completed" status
    And log completion date and details
```

**Priority**: P1 (Should Have) | **Points**: 8 | **Sprint**: Phase 2

---

### US-HR-003: Publish Announcements

**As an** HR Admin  
**I want to** create and publish company-wide announcements  
**So that** employees are informed of important updates

**Acceptance Criteria:**

```gherkin
Feature: Announcement Management
  Scenario: Create new announcement
    Given HR Admin navigates to "Announcements"
    When click "Create Announcement"
    Then show form with:
      - Title (required)
      - Content with rich text editor
      - Audience: All, Department, Specific Groups
      - Attachments upload
      - Publish date/time scheduling
    
  Scenario: Schedule announcement publication
    Given announcement is created
    When set publish date to future date
    And click "Schedule"
    Then save with pending status
    And auto-publish at scheduled time
    And send notifications to audience
    
  Scenario: Archive old announcements
    Given announcement list is displayed
    When click archive icon on announcement
    Then move to archive
    Then hide from active announcements
    And keep accessible in archive view
```

**Priority**: P2 (Nice to Have) | **Points**: 5 | **Sprint**: Phase 2

---

## SYSTEM ADMIN USER STORIES

### US-SA-001: Manage Users and Roles

**As a** System Admin  
**I want to** create users and assign roles and permissions  
**So that** system access is controlled and secure

**Acceptance Criteria:**

```gherkin
Feature: User Management
  Scenario: Create new user account
    Given System Admin navigates to "Users"
    When click "Add User"
    Then show form with:
      - Email (required, unique)
      - Name (required)
      - Role dropdown (Employee, Manager, HR Admin, System Admin)
      - Department assignment
      - Position assignment
    When fill required fields
    And click "Create"
    Then create user account
    And generate temporary password
    And send email with login instructions
    
  Scenario: Assign role to user
    Given user is created
    When click "Assign Role"
    Then show role selection:
      - Employee (no additional permissions)
      - Manager (team approval authority)
      - HR Admin (workflow management)
      - System Admin (system configuration)
    When select role
    And click "Assign"
    Then update user role
    And apply corresponding permissions
    And log role assignment in audit trail
    
  Scenario: Reset user password
    Given user exists
    When click "Reset Password"
    Then generate new temporary password
    And send via email
    And require change on next login
```

**Priority**: P0 (Must Have) | **Points**: 5 | **Sprint**: Phase 1

---

### US-SA-002: Configure Request Workflows

**As a** System Admin  
**I want to** configure approval workflows and request types  
**So that** the system adapts to organizational processes

**Acceptance Criteria:**

```gherkin
Feature: Workflow Configuration
  Scenario: Create request type
    Given System Admin navigates to "Request Types"
    When click "Add Request Type"
    Then show form to:
      - Name request type (e.g., "Leave Request")
      - Set approval levels (1, 2, or 3)
      - Define form fields:
        - Field name (text/date/dropdown/textarea)
        - Required/Optional toggle
        - Display order
      - Set default approvers by role
    When configure and save
    Then enable request type in system
    
  Scenario: Configure approval workflow
    Given request type is created
    When navigate to workflow config
    Then show diagram with approval levels
    And allow:
      - Add/remove approval levels
      - Set parallel or sequential
      - Define conditional routing
      - Set escalation rules (overdue > 3 days)
    When configure and save
    Then apply to all requests of that type
```

**Priority**: P1 (Should Have) | **Points**: 8 | **Sprint**: Phase 1

---

## Non-Functional User Scenarios

### US-NF-001: System Performance

```gherkin
Scenario: Dashboard loads within acceptable time
  Given user accesses dashboard
  When page starts loading
  Then complete load within 3 seconds
  And database queries optimized with caching
  
Scenario: Handle concurrent requests
  Given 100 users logged in simultaneously
  When each performs action
  Then system responds within 2 seconds
  And no timeouts or errors occur
```

**Priority**: P0 | **Points**: 13

---

### US-NF-002: Security & Audit

```gherkin
Scenario: Audit trail logging
  Given any action in system
  When action completes
  Then log: User, Action, Resource, Timestamp, IP
  And store in immutable audit table
  
Scenario: Data encryption
  Given sensitive data (passwords, documents)
  When storing in database
  Then encrypt at rest using AES-256
  And transmit over HTTPS only
```

**Priority**: P0 | **Points**: 13

---

## Summary of User Stories

| ID | Title | Priority | Points | Role |
|---|---|---|---|---|
| US-EMP-001 | View Dashboard | P0 | 5 | Employee |
| US-EMP-002 | Submit Request | P0 | 8 | Employee |
| US-EMP-003 | Track Status | P0 | 5 | Employee |
| US-EMP-004 | Update Profile | P1 | 5 | Employee |
| US-EMP-005 | Notifications | P1 | 5 | Employee |
| US-MGR-001 | Review Approvals | P0 | 8 | Manager |
| US-MGR-002 | View Team | P1 | 3 | Manager |
| US-HR-001 | Manage Employees | P1 | 8 | HR Admin |
| US-HR-002 | Process Requests | P1 | 8 | HR Admin |
| US-HR-003 | Create Announcements | P2 | 5 | HR Admin |
| US-SA-001 | Manage Users | P0 | 5 | System Admin |
| US-SA-002 | Configure Workflows | P1 | 8 | System Admin |

---

**Document Owner**: Product Management | **Last Updated**: Feb 10, 2026
