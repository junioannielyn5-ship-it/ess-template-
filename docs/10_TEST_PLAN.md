# Test Plan with Manual Test Cases & Edge Cases
## Employee Self-Service Portal & HR Request Workflow System

**Date**: February 10, 2026 | **Version**: 1.0 | **Test Environment**: Staging

---

## 1. TEST STRATEGY

### Testing Levels

```
Unit Tests (80% coverage)
├─ Model tests
├─ Service tests
├─ Validation tests
└─ Helper function tests

Integration Tests (60% coverage)
├─ API endpoint tests
├─ Database interaction tests
├─ Authentication flow tests
└─ Workflow tests

Feature Tests
├─ User journey tests
├─ End-to-end workflows
├─ UI/UX flows
└─ Approval processes

Exploratory Testing
├─ Usability testing
├─ Browser compatibility
├─ Load/stress testing
└─ Security testing
```

### Test Phases

| Phase | Duration | Scope | Owner |
|-------|----------|-------|-------|
| Unit Testing | Ongoing | Individual components | Dev Team |
| Integration Testing | Week 1 | Module integration | Dev Team |
| System Testing | Week 2-3 | End-to-end flows | QA Team |
| UAT | Week 4 | Business validation | Business Users |
| Load Testing | Week 3 | Performance under load | QA Team |

---

## 2. AUTHENTICATION & AUTHORIZATION TEST CASES

### TC-AUTH-001: Valid User Login

**Objective**: Verify user can login with correct credentials

**Preconditions**:
- User account exists: john.doe@company.com / Password123!
- Account is active and verified

**Steps**:
1. Navigate to login page
2. Enter email: john.doe@company.com
3. Enter password: Password123!
4. Click "Login" button
5. Wait for redirect

**Expected Result**:
- Login successful
- User redirected to dashboard
- Session is created
- Welcome message displays with user name
- Role-based dashboard appears (Employee view)

**Test Data**:
```
Email: john.doe@company.com
Password: Password123!
Role: Employee
```

---

### TC-AUTH-002: Invalid Email Format

**Objective**: Prevent login with invalid email format

**Steps**:
1. Enter email: invalidemail (missing @)
2. Enter password: Password123!
3. Click Login
4. Check error message

**Expected Result**:
- Error: "Invalid email format"
- Login button disabled
- User not authenticated

---

### TC-AUTH-003: Weak Password Validation

**Objective**: Enforce strong password requirements

**Steps**:
1. Navigate to register or change password
2. Enter password: password123 (no uppercase, no symbol)
3. System validates in real-time

**Expected Result**:
- Error: "Password must contain uppercase letter"
- Error: "Password must contain special character"
- Submit button disabled
- Red indicator on password field

---

### TC-AUTH-004: Account Lockout After 5 Failed Attempts

**Objective**: Prevent brute force attacks

**Steps**:
1. Enter email: john.doe@company.com
2. Enter wrong password 5 times
3. On 6th attempt, try correct password

**Expected Result**:
- After 3 failed attempts: warning message
- After 5 failed attempts: account locked message
- On 6th attempt: "Account temporarily locked. Try again in 15 minutes"
- Correct password rejected while account is locked

---

### TC-AUTH-005: Session Timeout After 30 Minutes Inactivity

**Objective**: Automatically logout inactive users

**Steps**:
1. User logs in successfully
2. Wait 30 minutes without any activity
3. Attempt to navigate to another page

**Expected Result**:
- Session expires
- Redirect to login page with message: "Your session expired. Please login again."
- All cached data cleared
- New login required

---

### TC-AUTH-006: Prevent Vertical Privilege Escalation

**Objective**: Verify user cannot access higher-privilege resources

**Steps**:
1. Login as Employee (role_id = 1)
2. Try to access /admin/users (System Admin only)
3. Check URL directly: /admin/system-settings

**Expected Result**:
- Access denied
- Redirect to 403 Forbidden page
- Error: "You are not authorized to access this resource"
- Attempt logged in audit trail

---

### TC-AUTH-007: Role-Based Dashboard Routing

**Objective**: Verify user sees correct dashboard based on role

**Steps**:
1. Login as Employee
2. Check dashboard content
3. Logout and login as Manager
4. Check dashboard content
5. Logout and login as HR Admin

**Expected Results**:

Employee:
- Shows personal request summary
- Quick stats of own requests
- My announcements section
- My profile option

Manager:
- Shows pending approvals count
- Team request summary
- Overdue approvals highlighted
- Team metrics

HR Admin:
- Shows all requests across organization
- System control panel
- Employee management
- Announcement management
- Reporting tools

---

## 3. REQUEST SUBMISSION TEST CASES

### TC-REQ-001: Submit Leave Request Successfully

**Objective**: Employee can successfully submit a leave request

**Steps**:
1. Login as Employee
2. Click "Submit New Request"
3. Select "Leave Request"
4. Fill form:
   - Leave Type: Annual Leave
   - From Date: 2026-02-17
   - To Date: 2026-02-21
   - Reason: Family vacation
5. Click "Submit"

**Expected Result**:
- Request saved with status "submitted"
- Request ID generated (e.g., REQ-2026-0001)
- Confirmation page shown with request number
- Email confirmation sent to employee
- Email notification sent to manager
- Request appears in "My Requests" list
- Approval workflow initiated

**Database Verification**:
```sql
SELECT * FROM requests WHERE employee_id = 1 AND status = 'submitted';
-- Should show new request with current timestamp
```

---

### TC-REQ-002: Save Request as Draft

**Objective**: Employee can save incomplete request and edit later

**Steps**:
1. Click "Submit New Request"
2. Select "Leave Request"
3. Fill only required fields (Type, From Date)
4. Leave "To Date" empty
5. Click "Save as Draft"

**Expected Result**:
- Request saved with status "draft"
- User redirected to request list
- Draft request appears with "Draft" badge
- User can click "Edit" to continue
- Request not yet in manager's approval queue

---

### TC-REQ-003: Form Validation - Required Fields

**Objective**: Prevent submission with missing required fields

**Steps**:
1. Open request form
2. Leave "Leave Type" field empty
3. Try to click "Submit"

**Expected Result**:
- Submit button disabled or shows validation error
- Red border on empty field
- Error message: "Leave Type is required"
- Form not submitted

---

### TC-REQ-004: Document Upload Validation

**Objective**: Validate file size and type restrictions

**Test Cases**:

**TC-REQ-004a: File too large (> 10MB)**
- Upload file: large_video.mp4 (15MB)
- Expected: Error "File size exceeds 10MB limit"

**TC-REQ-004b: Invalid file type**
- Upload file: malware.exe
- Expected: Error "File type not allowed. Supported: PDF, DOC, JPG, PNG"

**TC-REQ-004c: Valid file**
- Upload file: certificate.pdf (2MB)
- Expected: File accepted, filename displayed

---

### TC-REQ-005: Auto-Calculate Leave Days

**Objective**: System calculates leave days automatically

**Steps**:
1. Select From Date: 2026-02-17 (Monday)
2. Select To Date: 2026-02-21 (Friday)
3. Check "Number of Days" field

**Expected Result**:
- Automatically calculates: 5 days
- Excludes weekends if applicable
- Updates in real-time as dates change

**Edge Case**: Holiday exclusion
- From: 2026-02-17 through 2026-02-20 (Valentine Day on 2/14 is before range)
- Expected: 4 days (Feb 17-20, excluding weekend)

---

### TC-REQ-006: Duplicate Request Prevention

**Objective**: Prevent accidental duplicate submissions

**Steps**:
1. Submit leave request (From: 2/17, To: 2/21)
2. Immediately submit identical request again

**Expected Result**:
- Second request rejected
- Error: "You have a pending request for these dates. Please wait for approval or cancel the existing request."
- First request remains active

---

## 4. APPROVAL WORKFLOW TEST CASES

### TC-APPR-001: Manager Approves Request

**Objective**: Manager can approve employee request

**Preconditions**:
- Leave request submitted (status: submitted)
- Manager login has pending approvals

**Steps**:
1. Login as Manager (jane.smith@company.com)
2. Navigate to "Approval Queue"
3. Find request from John Doe
4. Click "View" → "Approve"
5. Optional: Add comment "Approved. All dates work well."
6. Click "Submit Approval"

**Expected Result**:
- Request status changes to "approved"
- Approval record created in approval_workflow table
- Employee notified via email & in-app
- Request disappears from manager's pending list
- Appears in manager's "Completed Approvals" list

---

### TC-APPR-002: Manager Rejects Request

**Objective**: Manager can reject employee request

**Steps**:
1. Click "Reject" on pending request
2. Select reject reason: "Conflict with team schedule"
3. Add required comment: "Project deadline conflicts with requested dates"
4. Click "Submit"

**Expected Result**:
- Request status changes to "rejected"
- Employee receives email with reason and comment
- Request marked as final (cannot be resubmitted)
- Audit log records rejection with timestamp

---

### TC-APPR-003: Manager Returns Request for Revision

**Objective**: Manager requests employee to modify and resubmit

**Steps**:
1. Click "Return for Revision"
2. Check required revision items:
   - ☑ Provide department head approval
   - ☑ Adjust dates to avoid team vacation
3. Add feedback: "Need confirmation from dept head before I can approve"
4. System auto-sets due date: 3 business days

**Expected Result**:
- Request status changes to "returned"
- Employee gets notification with revision feedback
- Employee can edit and resubmit
- Due date for revision displayed (3 days)
- After resubmission, request goes back to manager

---

### TC-APPR-004: Multi-Level Approval Workflow

**Objective**: Request routes through multiple approval levels

**Scenario**: Leave Request > 5 Days
- Level 1: Manager
- Level 2: HR Admin (if escalated)

**Steps**:
1. Employee submits 7-day leave request
2. Manager approves it
3. System automatically escalates to HR Admin
4. HR Admin receives approval request

**Expected Result**:
- After Level 1 approval, status: "pending"
- Request routed to HR Admin
- HR Admin can approve/reject/return
- Final approval updates request to "approved"
- Multiple approval records in approval_workflow table

---

### TC-APPR-005: Overdue Approval Escalation

**Objective**: System escalates overdue approvals

**Setup**:
- Request submitted 4 days ago (still pending with manager)

**Expected Result**:
- Manager receives daily reminder notification
- System marks as "overdue" display
- HR Admin can see escalated requests
- HR Admin can take over approval if needed

---

### TC-APPR-006: Prevent Self-Approval

**Objective**: Manager cannot approve own requests

**Steps**:
1. Manager logs in and submits leave request
2. Check pending approvals for self

**Expected Result**:
- Manager's request goes to their manager, not themselves
- Self-approval prevented by authorization policy
- Audit log shows attempted self-approval attempt (if tried via API)

---

## 5. NOTIFICATION TEST CASES

### TC-NOTIF-001: In-App Notification on Request Submission

**Objective**: Manager receives in-app notification when employee submits request

**Steps**:
1. Employee submits request
2. Manager has system open in another tab/window

**Expected Result**:
- Bell icon badge updates with unread count
- Toast notification appears: "New request from John Doe requires your approval"
- Notification center shows new entry
- Manager can mark as read/unread

---

### TC-NOTIF-002: Email Notification Delivery

**Objective**: Email notification sent on request status change

**Setup**:
- Employee has email: john.doe@company.com
- Employee notification preference: Email enabled

**Steps**:
1. Manager approves request
2. Check email inbox

**Expected Result**:
- Email arrives within 5 minutes
- Subject: "[ESS] Your request #REQ-001 has been approved"
- Email contains:
  - Request details
  - Approval status
  - Next steps
  - Link to view details
- Email is properly formatted (no broken links)

---

### TC-NOTIF-003: Manage Notification Preferences

**Objective**: User can control notification channels

**Steps**:
1. Login as Employee
2. Go to Profile → Settings
3. Uncheck "Email Notifications"
4. Save preferences

**Expected Result**:
- Setting saved to notification_preferences table
- Future notifications not sent via email
- In-app notifications still sent
- Preferences persist across sessions

---

### TC-NOTIF-004: Quiet Hours

**Objective**: System respects quiet hours for notifications

**Setup**:
- User quiet hours: 8 PM - 8 AM

**Steps**:
1. Request approved at 9 PM
2. Check notification timing

**Expected Result**:
- Notification queued but not sent until 8 AM
- Sent in morning batch
- In-app notification still shows immediately
- Email delayed until quiet hours end

---

## 6. PROFILE MANAGEMENT TEST CASES

### TC-PROF-001: View Own Profile

**Objective**: Employee can view their complete profile

**Steps**:
1. Login as Employee
2. Click Profile menu
3. View all tabs: Personal, Contact, Employment, Documents, Security

**Expected Result**:
- All personal information displayed correctly
- E Mail, name, phone formatted properly
- Documents list shows uploaded files
- No errors on page load

---

### TC-PROF-002: Update Allowed Profile Fields

**Objective**: Employee can update permitted fields

**Steps**:
1. Click "Edit" on Contact Information tab
2. Change Address from "123 Main St" to "456 Oak Ave"
3. Change Phone from "+1-555-0123" to "+1-555-9999"
4. Click "Save Changes"

**Expected Result**:
- Changes saved successfully
- Confirmation message: "Profile updated successfully"
- Fields reflect new values
- Audit log records change with old/new values

---

### TC-PROF-003: Prevent Edit of Read-Only Fields

**Objective**: Restricted fields cannot be edited

**Steps**:
1. Open Employee ID field (read-only)
2. Try to click/edit field
3. Try to modify via browser dev tools

**Expected Result**:
- Field appears grayed out with lock icon
- Message: "This field is read-only"
- Cannot modify via API either (server-side validation)

---

### TC-PROF-004: Upload Profile Document

**Objective**: Employee can upload ID/certificates

**Steps**:
1. Go to Profile → Documents tab
2. Click "Upload Document"
3. Select file: ID_Card_Scan.pdf (2MB)
4. Click "Upload"

**Expected Result**:
- File uploaded successfully
- Document appears in list with upload date
- Can download by clicking document
- Can delete by clicking X icon
- File stored securely in storage

---

## 7. ANNOUNCEMENT TEST CASES

### TC-ANN-001: HR Admin Publishes Announcement

**Objective**: HR Admin can create and publish announcements

**Steps**:
1. Login as HR Admin
2. Go to Announcements → Create New
3. Fill form:
   - Title: "Office Closure – Valentine's Day"
   - Content: "The office will be closed on Feb 14 due to..."
   - Audience: All Employees
   - Attachment: Holiday_Calendar_2026.pdf
4. Click "Publish Immediately"

**Expected Result**:
- Announcement published
- Appears on all employees' dashboards
- Appears in Announcements page
- Attachment downloadable
- Timestamp shows publication date

---

### TC-ANN-002: Schedule Announcement Publication

**Objective**: HR Admin can schedule announcement for future date

**Steps**:
1. Create announcement as above
2. Select "Schedule for later"
3. Set date/time: 2026-03-01 at 8:00 AM
4. Click "Schedule"

**Expected Result**:
- Announcement saved with status "scheduled"
- Not visible to employees yet
- Automatically published on scheduled date/time
- Employees receive notification on publish date
- Audit log shows scheduled publication

---

### TC-ANN-003: Archive Announcement

**Objective**: HR Admin can archive old announcements

**Steps**:
1. View old announcement (published 6 months ago)
2. Click "Archive"
3. Confirm archive

**Expected Result**:
- Announcement removed from active list
- Still accessible in "Archive" view
- Not counted in active announcement count
- Data preserved in database

---

## 8. EDGE CASES & BOUNDARY CONDITIONS

### EC-001: Leap Year Date Calculation

**Objective**: Correctly handle February 29 in leap years

**Test Data**:
- Request from 2026-02-27 to 2026-03-02 (across leap day in 2028)
- System should calculate correctly for leap years

**Expected**: 4 days (Feb 27-28, Mar 1-2, excluding Feb 29 if it's a weekend)

---

### EC-002: Boundary Values

**Test Case**: Leave request exactly 5 days
- From: 2026-02-17
- To: 2026-02-21
- Expected: Exactly 5 days, Manager approval only

**Test Case**: Leave request 6 days
- From: 2026-02-17
- To: 2026-02-22
- Expected: 6 days, escalates to HR Admin

---

### EC-003: Maximum Allowed Requests

**Objective**: Handle system limits gracefully

**Test**: Employee provides 50 character reason field
- Limit: 255 characters
- Expected: Accept without truncation

---

### EC-004: Concurrent Approvals

**Objective**: Handle race condition when multiple managers approve simultaneously

**Setup**: Two managers need to approve same request in parallel

**Test**:
1. Manager A clicks "Approve"
2. Manager B clicks "Approve" at same time
3. Check final state

**Expected**: Only one approval processed, second receives error

---

### EC-005: Timezone Handling

**Objective**: Dates/times correctly handled across timezones

**Test**: 
- Employee in Tokyo timezone (UTC+9)
- Manager in San Francisco (UTC-8)
- Request submitted at "2026-02-10 9:00 PM" Tokyo time

**Expected**: Correctly stored as UTC and displayed in each person's timezone

---

### EC-006: Special Characters in Text Fields

**Objective**: Handle special characters without injection

**Test**: Request reason: "I'm on vacation & need <break> for REST"
- Expected: Text stored and displayed correctly without XSS risk
- Special HTML characters escaped in display

---

### EC-007: Database Connection Loss

**Objective**: Handle gracefully when database is unavailable

**Simulate**: Stop database server during transaction

**Expected**:
- Error message: "System temporarily unavailable"
- No partial data saved
- User can retry
- Error logged for investigation

---

### EC-008: Email Server Failure

**Objective**: Email failure doesn't block request processing

**Simulate**: Email server returns error during notification

**Expected**:
- Request still completes successfully
- Email delivery logged as failed
- Retry scheduled for failed email
- Admin notified of email delivery issue

---

## 9. SECURITY TEST CASES

### SEC-001: SQL Injection Prevention

**Test**:
1. Request reason field: `' OR '1'='1`
2. Search field: `'; DROP TABLE requests; --`

**Expected**: 
- No SQL injection possible (parameterized queries used)
- Input treated as literal string
- No data loss

---

### SEC-002: XSS Prevention

**Test**: Request title: `<script>alert('XSS')</script>`

**Expected**:
- Script tag displayed as text, not executed
- HTML special characters escaped
- No JavaScript execution

---

### SEC-003: CSRF Protection

**Test**: Form submission without CSRF token

**Expected**:
- Request rejected with 419 error
- Token validation enforced
- Attack logged

---

### SEC-004: Authorization Bypass

**Test**: Modify request ID in URL to access other user's request
1. View request #123 (own request)
2. Change URL to #456 (another user's request)

**Expected**:
- Access denied with 403 Forbidden
- Attempt logged in audit trail

---

## 10. PERFORMANCE TEST CASES

### PERF-001: Dashboard Load Time

**Test**: Measure dashboard load time with various user counts

**Scenario**:
- 10 users: < 1 second
- 100 users: < 2 seconds
- 500 users: < 3 seconds

**Tool**: Google Lighthouse / LoadRunner

---

### PERF-002: Request List Pagination

**Test**: Load request list with 1000+ requests

**Setup**: Paginate 20 per page

**Expected**:
- First page loads < 1 second
- Query uses indexes efficiently
- No N+1 queries

**Verification**: Check EXPLAIN PLAN

---

### PERF-003: Search Performance

**Test**: Search across 10,000 requests

**Example**: Search for "leave" in request subjects

**Expected**: Results return < 2 seconds with full-text index

---

## 11. TEST EXECUTION REPORT TEMPLATE

```
TEST EXECUTION REPORT
Date: ___________
Tester: ___________
Test Environment: Staging
Build Version: ___________

SUMMARY:
Total Test Cases: 85
Passed: ___
Failed: ___
Blocked: ___
Pass Rate: ___%

FAILURES:
1. TC-REQ-005: Auto-calculate leave days
   Severity: Medium
   Description: System calculates 4 days instead of 5 days for 2/17-2/21
   Root Cause: Date calculation not including end date
   Status: Open

RISKS/CONCERNS:
- Performance degradation with 500+ concurrent users
- Email delivery delays in high-load scenarios

RECOMMENDATION:
1. Fix date calculation logic
2. Implement load balancing
3. Proceed to UAT

Sign-off: ___________
```

---

**Document Owner**: QA & Testing Team | **Review Cycle**: Monthly
