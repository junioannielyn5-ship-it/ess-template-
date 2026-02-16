# Screen Wireframes
## Employee Self-Service Portal & HR Request Workflow System

**Date**: February 10, 2026 | **Version**: 1.0 | **Note**: ASCII wireframes showing layout and key elements

---

## 1. DASHBOARD - EMPLOYEE VIEW

```
┌────────────────────────────────────────────────────────────────────────┐
│                         LOGO    Employee Self-Service Portal          │
├────────────────────────────────────────────────────────────────────────┤
│ ☰ MENU  │ 🏠Dashboard │ 📝Requests │ 👤Profile │ 📢Announcements │ ⚙ │
├────────────────────────────────────────────────────────────────────────┤
│                                                                        │
│ Welcome back, John Doe!                          👤 John Doe 🔔 (2)  │
│ Engineering Department                                       🚪 Logout │
│                                                                        │
├──────────────────────────┬──────────────────────────────────────────────┤
│                          │                                              │
│  QUICK STATS             │                                              │
│  ┌────────────────────┐  │  QUICK ACTIONS                              │
│  │ Pending   Active   │  │  ┌─────────────────────────┐                │
│  │    1        2      │  │  │ ➕ Submit New Request   │                │
│  ├────────────────────┤  │  └─────────────────────────┘                │
│  │ Approved  Rejected │  │  ┌─────────────────────────┐                │
│  │    5        0      │  │  │ 📋 View All Requests    │                │
│  └────────────────────┘  │  └─────────────────────────┘                │
│                          │  ┌─────────────────────────┐                │
│  RECENT REQUESTS         │  │ 👤 Update Profile       │                │
│  ┌─────────────────────┐ │  └─────────────────────────┘                │
│  │#REQ-2024-001        │ │                                              │
│  │Leave Request        │ │  ANNOUNCEMENTS                              │
│  │Status: Pending      │ │  ┌────────────────────────────────┐         │
│  │Submitted: 2 days ago│ │  │ 📢 Office Closure: Feb 14      │         │
│  ├─────────────────────┤ │  │ The office will be closed...   │         │
│  │#REQ-2024-002        │ │  └────────────────────────────────┘         │
│  │Document Request     │ │  ┌────────────────────────────────┐         │
│  │Status: Approved     │ │  │ 📢 New Training Program        │         │
│  │Submitted: 5 days ago│ │  │ Starting next month...         │         │
│  └─────────────────────┘ │  └────────────────────────────────┘         │
│                          │                                              │
│                          │                                              │
└──────────────────────────┴──────────────────────────────────────────────┘
│ © 2026 HR Department  │ Privacy | Terms | Help | Contact Support       │
└──────────────────────────────────────────────────────────────────────────┘
```

---

## 2. REQUEST SUBMISSION FORM

```
┌────────────────────────────────────────────────────────────────────────┐
│                 SUBMIT NEW REQUEST                                     │
├────────────────────────────────────────────────────────────────────────┤
│                            ✕ Close                                      │
│                                                                        │
│ STEP 1: Select Request Type (3 steps)                                 │
│                                                                        │
│ What type of request do you want to submit?                           │
│                                                                        │
│ ┌──────────────────┐ ┌──────────────────┐ ┌──────────────────┐       │
│ │ 🌴 Leave Request │ │ 📄 Document Req  │ │ 👤 Profile Upd.  │       │
│ │ (7 sec read)     │ │ (3 options)      │ │ (4 options)      │       │
│ └──────────────────┘ └──────────────────┘ └──────────────────┘       │
│                                                                        │
│                          ┌──────────────────┐                         │
│                          │ 💬 General Issue │                         │
│                          │ (Free text)      │                         │
│                          └──────────────────┘                         │
│                                                                        │
├────────────────────────────────────────────────────────────────────────┤
│                          [Continue] [Cancel]                           │
└────────────────────────────────────────────────────────────────────────┘

─────────────────────────────────────────────────────────────────────────

STEP 2: LEAVE REQUEST FORM
┌────────────────────────────────────────────────────────────────────────┐
│                 LEAVE REQUEST                                          │
├────────────────────────────────────────────────────────────────────────┤
│ Step 2/3                                             ████░░░░░░        │
│                                                                        │
│ Employee: John Doe (Read-only)                                        │
│                                                                        │
│ Type of Leave: *                                                      │
│ ┌─────────────────────────────────┐                                   │
│ │ Annual Leave                  ▼ │                                   │
│ └─────────────────────────────────┘                                   │
│                                                                        │
│ Start Date: *  ┌──────────────────┐     End Date: *  ┌──────────────┐ │
│                │ [Date Picker]    │                  │ [Date Picker]│ │
│                └──────────────────┘                  └──────────────┘ │
│                                                                        │
│ Number of Days: 5 (Auto-calculated)                                  │
│                                                                        │
│ Reason for Leave: *                                                   │
│ ┌────────────────────────────────────────────────────────────────────┐ │
│ │ Family vacation                                                    │ │
│ │                                                                    │ │
│ │                                                                    │ │
│ └────────────────────────────────────────────────────────────────────┘ │
│                                                                        │
│ Supporting Documents (Optional)                                       │
│ ┌────────────────────────────────────────────────────────────────────┐ │
│ │ 📎 [Choose File]     or Drag & drop file here                      │ │
│ │ Max 10MB, Supported: PDF, DOC, JPG                                 │ │
│ └────────────────────────────────────────────────────────────────────┘ │
│                                                                        │
├────────────────────────────────────────────────────────────────────────┤
│                   [Back] [Save as Draft] [Continue]                    │
└────────────────────────────────────────────────────────────────────────┘

─────────────────────────────────────────────────────────────────────────

STEP 3: REVIEW & SUBMIT
┌────────────────────────────────────────────────────────────────────────┐
│                 REVIEW REQUEST                                         │
├────────────────────────────────────────────────────────────────────────┤
│ Step 3/3                                             ██████████        │
│                                                                        │
│ REQUEST SUMMARY                                                       │
│ ┌────────────────────────────────────────────────────────────────────┐ │
│ │ Type: Annual Leave                                                 │ │
│ │ From: 2026-02-17 | To: 2026-02-21                                  │ │
│ │ Days: 5                                                            │ │
│ │ Reason: Family vacation                                           │ │
│ │ Attachments: None                                                 │ │
│ │                                                  [Edit]             │ │
│ └────────────────────────────────────────────────────────────────────┘ │
│                                                                        │
│ APPROVAL WORKFLOW                                                     │
│ ┌────────────────────────────────────────────────────────────────────┐ │
│ │ This request will be routed to:                                    │ │
│ │  1. Your Manager: Jane Smith                                       │ │
│ │  2. HR Admin (if required)                                         │ │
│ │                                                                    │ │
│ │ Typical approval time: 2-3 business days                           │ │
│ └────────────────────────────────────────────────────────────────────┘ │
│                                                                        │
│ ☑ I confirm this information is accurate                              │
│                                                                        │
├────────────────────────────────────────────────────────────────────────┤
│ ✓ By submitting, I agree to company leave policies                    │
│                   [Back] [Cancel] [Submit Request]                    │
└────────────────────────────────────────────────────────────────────────┘

─────────────────────────────────────────────────────────────────────────

SUBMISSION SUCCESS
┌────────────────────────────────────────────────────────────────────────┐
│                                                                        │
│                        ✅ REQUEST SUBMITTED!                           │
│                                                                        │
│                     Your Request ID: #REQ-2026-0345                    │
│                                                                        │
│                  You will receive email confirmation with:             │
│                    • Request details                                   │
│                    • Tracking link                                     │
│                    • Next steps                                        │
│                                                                        │
│              📧 Confirmation sent to: john.doe@company.com             │
│                                                                        │
│               [View Request] [Back to Dashboard] [Done]                │
│                                                                        │
└────────────────────────────────────────────────────────────────────────┘
```

---

## 3. REQUESTS LIST & DETAIL VIEW

```
REQUESTS LIST:
┌────────────────────────────────────────────────────────────────────────┐
│                         MY REQUESTS                                    │
├────────────────────────────────────────────────────────────────────────┤
│ 🔍 Search... │ Filter: Status ▼ │ Date Range ▼ │ Type ▼ │ 📥 Export   │
├────────────────────────────────────────────────────────────────────────┤
│                                                                        │
│ ┌─────────┬────────────┬──────────┬─────────┬───────────────────────┐ │
│ │ ID      │ Type       │ Subject  │ Status  │ Submitted Date        │ │
├─────────┼────────────┼──────────┼─────────┼───────────────────────┤ │
│ │#REQ-001 │Leave Req   │Annual    │Pending  │2026-02-10 9:30 AM    │ │ Select
│ │#REQ-002 │Document    │Salary    │Approved │2026-02-09 2:15 PM    │ │
│ │#REQ-003 │Profile     │Address   │Approved │2026-02-08 11:00 AM   │ │
│ │#REQ-004 │Leave Req   │Sick      │Rejected │2026-02-07 3:45 PM    │ │
│ └─────────┴────────────┴──────────┴─────────┴───────────────────────┘ │
│                    Page 1 of 3, 12 results shown                       │
│                                                                        │
└────────────────────────────────────────────────────────────────────────┘

─────────────────────────────────────────────────────────────────────────

REQUEST DETAIL VIEW:
┌────────────────────────────────────────────────────────────────────────┐
│        REQUEST #REQ-2026-0001                              ◄ Back      │
├────────────────────────────────────────────────────────────────────────┤
│                                                                        │
│ STATUS: 🟡 PENDING APPROVAL                                            │
│                                                                        │
│ REQUEST INFORMATION                                                   │
│ ┌──────────────────────────────────────────────────────────────────┐  │
│ │ Type:        Leave Request (Annual)                             │  │
│ │ Subject:     Annual Vacation                                    │  │
│ │ Employee:    John Doe (Eng Division)                            │  │
│ │ Submitted:   2026-02-10, 9:30 AM                                │  │
│ │ Updated:     2026-02-10, 10:15 AM                               │  │
│ │                                                                  │  │
│ │ Details:                                                         │  │
│ │   From Date:    2026-02-17                                      │  │
│ │   To Date:      2026-02-21                                      │  │
│ │   Days:         5                                               │  │
│ │   Reason:       Family vacation                                 │  │
│ └──────────────────────────────────────────────────────────────────┘  │
│                                                                        │
│ ATTACHMENTS                                                           │
│ ┌──────────────────────────────────────────────────────────────────┐  │
│ │ No attachments uploaded                                          │  │
│ └──────────────────────────────────────────────────────────────────┘  │
│                                                                        │
│ APPROVAL HISTORY                                                      │
│ ┌──────────────────────────────────────────────────────────────────┐  │
│ │                                                                  │  │
│ │ ⊙ Current Approval Level 1/1                                    │  │
│ │   Awaiting Approval from: Jane Smith (Manager)                  │  │
│ │   Requested: 2026-02-10, 9:30 AM                                │  │
│ │   Status: Pending (No action yet)                               │  │
│ │   [View Manager]                                                │  │
│ │                                                                  │  │
│ │   (No comments yet)                                             │  │
│ │                                                                  │  │
│ └──────────────────────────────────────────────────────────────────┘  │
│                                                                        │
│ NEXT STEPS                                                            │
│ ┌──────────────────────────────────────────────────────────────────┐  │
│ │ Your manager Jane Smith will review your request                │  │
│ │ within 2 business days. You'll receive email notification       │  │
│ │ when approved or if any additional information is needed.       │  │
│ │                                                                  │  │
│ │ 💡 Tip: You can still edit this request if it hasn't been       │  │
│ │    approved yet. [Edit]                                         │  │
│ └──────────────────────────────────────────────────────────────────┘  │
│                                                                        │
│                          [Edit] [Print] [Share]                       │
│                                                                        │
└────────────────────────────────────────────────────────────────────────┘
```

---

## 4. APPROVAL QUEUE - MANAGER VIEW

```
┌────────────────────────────────────────────────────────────────────────┐
│                    APPROVAL QUEUE                                      │
├────────────────────────────────────────────────────────────────────────┤
│ Filter: Priority ▼ │ Type ▼ │ Days Waiting ▼ │ 🔔 3 Overdue             │
│                                                                        │
├────────────────────────────────────────────────────────────────────────┤
│                                                                        │
│ PENDING APPROVALS (3)                                                 │
│                                                                        │
│ ┌────────────────────────────────────────────────────────────────────┐ │
│ │ 🟠 OVERDUE - Request #REQ-2026-0298 [HIGH]                        │ │
│ │                                                                    │ │
│ │ Employee: Sarah Johnson                                           │ │
│ │ Type: Leave Request (Annual)                                     │ │
│ │ Submitted: 2026-02-06 (4 days ago)                                │ │
│ │ From: 2026-02-17 | To: 2026-02-21                                 │ │
│ │                                                                    │ │
│ │ [View Details] [Approve] [Reject] [Return for Revision]          │ │
│ └────────────────────────────────────────────────────────────────────┘ │
│                                                                        │
│ ┌────────────────────────────────────────────────────────────────────┐ │
│ │ Request #REQ-2026-0301                                            │ │
│ │                                                                    │ │
│ │ Employee: Mike Chen                                               │ │
│ │ Type: Document Request (Salary Certificate)                      │ │
│ │ Submitted: 2026-02-10 at 2:15 PM (Today)                          │ │
│ │                                                                    │ │
│ │ [View Details] [Approve] [Reject] [Return for Revision]          │ │
│ └────────────────────────────────────────────────────────────────────┘ │
│                                                                        │
│ ┌────────────────────────────────────────────────────────────────────┐ │
│ │ Request #REQ-2026-0305                                            │ │
│ │                                                                    │ │
│ │ Employee: Lisa Park                                               │ │
│ │ Type: Profile Update (Address Change)                            │ │
│ │ Submitted: 2026-02-10 at 11:30 AM (Today)                         │ │
│ │                                                                    │ │
│ │ [View Details] [Approve] [Reject] [Return for Revision]          │ │
│ └────────────────────────────────────────────────────────────────────┘ │
│                                                                        │
└────────────────────────────────────────────────────────────────────────┘

─────────────────────────────────────────────────────────────────────────

APPROVAL ACTION MODAL:
┌────────────────────────────────────────────────────────────────────────┐
│                    APPROVE REQUEST                          ✕          │
├────────────────────────────────────────────────────────────────────────┤
│                                                                        │
│ REQUEST: #REQ-2026-0298                                               │
│ EMPLOYEE: Sarah Johnson                                               │
│ TYPE: Leave Request (Annual)                                          │
│                                                                        │
│ ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ │
│                                                                        │
│ APPROVE                           [●] [○] Reject      [○] Return     │
│                                                                        │
│ Comments (Optional):                                                  │
│ ┌────────────────────────────────────────────────────────────────────┐ │
│ │ Approved. All dates work well with team schedule.                 │ │
│ │                                                                    │ │
│ │                                                                    │ │
│ └────────────────────────────────────────────────────────────────────┘ │
│                                                                        │
│ ┌─ Additional Actions ──────────────────────────────────────────────┐  │
│ │ ☑ Email notification sent to employee                             │  │
│ │ ☑ Add appointment to team calendar                                │  │
│ └────────────────────────────────────────────────────────────────────┘  │
│                                                                        │
│              [Cancel] [Save as Draft] [Submit Approval]               │
│                                                                        │
└────────────────────────────────────────────────────────────────────────┘
```

---

## 5. PROFILE PAGE

```
┌────────────────────────────────────────────────────────────────────────┐
│                         MY PROFILE                                     │
├────────────────────────────────────────────────────────────────────────┤
│ 👤 Personal │ 📞 Contact │ 💼 Employment │ 📄 Documents │ 🔐 Security  │
├────────────────────────────────────────────────────────────────────────┤
│                                                                        │
│ PERSONAL INFORMATION                                  [Edit] [Cancel]  │
│ ┌──────────────────────────────────────────────────────────────────┐  │
│ │                                                                  │  │
│ │ Profile Photo:     [👤 Upload Photo]                            │  │
│ │                                                                  │  │
│ │ First Name: *     ┌──────────────────┐                          │  │
│ │                   │ John             │                          │  │
│ │                   └──────────────────┘                          │  │
│ │                                                                  │  │
│ │ Last Name: *      ┌──────────────────┐                          │  │
│ │                   │ Doe              │                          │  │
│ │                   └──────────────────┘                          │  │
│ │                                                                  │  │
│ │ Date of Birth:    ┌──────────────────┐                          │  │
│ │                   │ 1990-05-15       │ (Read-only)              │  │
│ │                   └──────────────────┘                          │  │
│ │                                                                  │  │
│ └──────────────────────────────────────────────────────────────────┘  │
│                                                                        │
│ CONTACT INFORMATION                                   [Edit] [Cancel]  │
│ ┌──────────────────────────────────────────────────────────────────┐  │
│ │                                                                  │  │
│ │ Email (Work): *   ┌──────────────────────────────┐              │  │
│ │                   │ john.doe@company.com         │              │  │
│ │                   └──────────────────────────────┘ (Read-only)  │  │
│ │                                                                  │  │
│ │ Phone (Work): *   ┌──────────────────────────────┐              │  │
│ │                   │ +1-555-0123                  │              │  │
│ │                   └──────────────────────────────┘              │  │
│ │                                                                  │  │
│ │ Mobile:           ┌──────────────────────────────┐              │  │
│ │                   │ +1-555-9876                  │              │  │
│ │                   └──────────────────────────────┘              │  │
│ │                                                                  │  │
│ │ Street Address: * ┌──────────────────────────────┐              │  │
│ │                   │ 123 Main Street              │              │  │
│ │                   └──────────────────────────────┘              │  │
│ │                                                                  │  │
│ │ City: *           ┌──────────────┐  State/Province:            │  │
│ │                   │ San Francisco │  ┌────────┐                │  │
│ │                   └──────────────┘  │ CA     │                │  │
│ │                                      └────────┘                │  │
│ │                                                                  │  │
│ │ Postal Code: *    ┌──────────────┐  Country: *                 │  │
│ │                   │ 94102         │  ┌──────────┐              │  │
│ │                   └──────────────┘  │ USA      │              │  │
│ │                                      └──────────┘              │  │
│ │                                                                  │  │
│ │ Emergency Contact:                                              │  │
│ │ Name:     ┌──────────────────────┐ Phone: ┌──────────────────┐ │  │
│ │           │ Jane Doe             │        │ +1-555-0111      │ │  │
│ │           └──────────────────────┘        └──────────────────┘ │  │
│ │                                                                  │  │
│ └──────────────────────────────────────────────────────────────────┘  │
│                                                                        │
│                            [Save Changes]                             │
│                                                                        │
└────────────────────────────────────────────────────────────────────────┘

─────────────────────────────────────────────────────────────────────────

DOCUMENTS TAB:
┌────────────────────────────────────────────────────────────────────────┐
│                    MY DOCUMENTS                                        │
├────────────────────────────────────────────────────────────────────────┤
│                                                                        │
│ [📎 Upload Document]   Filter: All ▼                                  │
│                                                                        │
│ ┌──────────────────────────────────────────────────────────────────┐  │
│ │ Document                    Type    Uploaded       Actions       │  │
├──────────────────────────────────────────────────────────────────┤  │
│ │ ID_Card_Scan.pdf           PDF     2026-01-15    [👁] [⬇] [✕]  │  │
│ │ Passport_Scan.pdf          PDF     2026-01-15    [👁] [⬇] [✕]  │  │
│ │ Degree_Certificate.pdf     PDF     2025-12-10    [👁] [⬇] [✕]  │  │
│ └──────────────────────────────────────────────────────────────────┘  │
│                                                                        │
└────────────────────────────────────────────────────────────────────────┘

─────────────────────────────────────────────────────────────────────────

SECURITY TAB:
┌────────────────────────────────────────────────────────────────────────┐
│                    SECURITY SETTINGS                                   │
├────────────────────────────────────────────────────────────────────────┤
│                                                                        │
│ CHANGE PASSWORD                                                       │
│ ┌──────────────────────────────────────────────────────────────────┐  │
│ │                                                                  │  │
│ │ Current Password: *  ┌──────────────────────┐                   │  │
│ │                      │ ••••••••••          │                   │  │
│ │                      └──────────────────────┘                   │  │
│ │                                                                  │  │
│ │ New Password: *      ┌──────────────────────┐                   │  │
│ │                      │ ••••••••••           │                   │  │
│ │                      └──────────────────────┘                   │  │
│ │                      Password strength: Strong ███░░            │  │
│ │                                                                  │  │
│ │ Confirm Password: *  ┌──────────────────────┐                   │  │
│ │                      │ ••••••••••           │                   │  │
│ │                      └──────────────────────┘                   │  │
│ │                                                                  │  │
│ │ Requirements:                                                   │  │
│ │ ☑ At least 8 characters                                         │  │
│ │ ☑ Uppercase letter                                              │  │
│ │ ☑ Number                                                        │  │
│ │ ☑ Special character                                             │  │
│ │                                                                  │  │
│ │                          [Cancel] [Change Password]             │  │
│ │                                                                  │  │
│ │ Last Password Change: 2026-01-15                                │  │
│ │                                                                  │  │
│ └──────────────────────────────────────────────────────────────────┘  │
│                                                                        │
│ ACTIVE SESSIONS                                                       │
│ ┌──────────────────────────────────────────────────────────────────┐  │
│ │ This Device (Current)                                           │  │
│ │ Chrome on Windows 10 | Last activity: 2 minutes ago             │  │
│ │                                                                  │  │
│ │ Other Sessions:                                                 │  │
│ │ Safari on iPhone | Last activity: 1 hour ago [Sign Out]        │  │
│ │                                                                  │  │
│ └──────────────────────────────────────────────────────────────────┘  │
│                                                                        │
└────────────────────────────────────────────────────────────────────────┘
```

---

## 6. ANNOUNCEMENTS PAGE

```
┌────────────────────────────────────────────────────────────────────────┐
│                      ANNOUNCEMENTS                                     │
├────────────────────────────────────────────────────────────────────────┤
│ 🔍 Search...  │ Filter: Date ▼ │ Department ▼ │ 📌 Latest First       │
├────────────────────────────────────────────────────────────────────────┤
│                                                                        │
│ ┌────────────────────────────────────────────────────────────────────┐ │
│ │ 📢 Office Closure – Valentine's Day (Feb 14)                      │ │
│ │                                                                    │ │
│ │ Posted: 2026-02-10 at 10:00 AM | By: HR Department              │ │
│ │ For: All Employees                                                │ │
│ │                                                                    │ │
│ │ The office will be closed on February 14, 2026 in observance of │ │
│ │ Valentine's Day. All work arrangements should be made prior...   │ │
│ │                                                                    │ │
│ │ [Read More]                          [Attachments: 1]            │ │
│ └────────────────────────────────────────────────────────────────────┘ │
│                                                                        │
│ ┌────────────────────────────────────────────────────────────────────┐ │
│ │ 📢 New Training Program – Professional Development Series          │ │
│ │                                                                    │ │
│ │ Posted: 2026-02-08 at 2:30 PM | By: Learning & Development       │ │
│ │ For: Engineering Department                                        │ │
│ │                                                                    │ │
│ │ We're excited to announce a new professional development program │ │
│ │ starting March 2026. Leadership, Communication, and Technical...  │ │
│ │                                                                    │ │
│ │ [Read More]                          [Attachments: 3]            │ │
│ └────────────────────────────────────────────────────────────────────┘ │
│                                                                        │
│ ┌────────────────────────────────────────────────────────────────────┐ │
│ │ 📢 Updated Leave Policy – Effective March 1, 2026                  │ │
│ │                                                                    │ │
│ │ Posted: 2026-02-05 at 9:15 AM | By: HR Department               │ │
│ │ For: All Employees                                                │ │
│ │                                                                    │ │
│ │ We have updated our leave policy to offer more flexibility...     │ │
│ │                                                                    │ │
│ │ [Read More]                          [Attachments: 2]            │ │
│ └────────────────────────────────────────────────────────────────────┘ │
│                                                                        │
│                     [Older Announcements] (Page 1 of 5)               │
│                                                                        │
└────────────────────────────────────────────────────────────────────────┘

─────────────────────────────────────────────────────────────────────────

ANNOUNCEMENT DETAIL:
┌────────────────────────────────────────────────────────────────────────┐
│    Office Closure – Valentine's Day (Feb 14)                      ◄    │
├────────────────────────────────────────────────────────────────────────┤
│                                                                        │
│ 📢 Posted by: HR Department | 2026-02-10 at 10:00 AM                 │
│ 👥 For: All Employees                                                 │
│                                                                        │
│ ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ │
│                                                                        │
│ The office will be closed on Friday, February 14, 2026, in            │
│ observance of Valentine's Day. This includes:                         │
│                                                                        │
│ • Main headquarters (San Francisco)                                   │
│ • All regional offices                                                │
│ • Work from home team members should be available if emergencies     │
│   arise                                                                │
│                                                                        │
│ All meetings scheduled for that day have been automatically           │
│ rescheduled. If you have any conflicts or concerns, please notify    │
│ your manager immediately.                                             │
│                                                                        │
│ Thank you,                                                             │
│ HR Department                                                          │
│                                                                        │
│ ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ │
│                                                                        │
│ ATTACHMENTS:                                                          │
│ ┌──────────────────────────────────────────────────────────────────┐  │
│ │ 📄 Holiday_Calendar_2026.pdf                    [⬇ Download]    │  │
│ └──────────────────────────────────────────────────────────────────┘  │
│                                                                        │
│ [Share Announcement] [Print]                                          │
│                                                                        │
└────────────────────────────────────────────────────────────────────────┘
```

---

## 7. RESPONSIVE LAYOUT NOTES

### Mobile View (360px width)
- Single column layout
- Hamburger menu navigation
- Stacked form fields
- Touch-friendly buttons (min 44px height)
- Collapsed sections with expand/collapse

### Tablet View (768px width)
- Two-column layout for some sections
- Side navigation panel
- Optimized spacing
- Larger touch targets

### Desktop View (1920px width)
- Full multi-column layouts
- Sidebar navigation
- Wide tables with full information
- Optimized information density

---

## 8. Color Scheme & Visual Indicators

### Status Colors
- 🟢 Approved: Green (#10B981)
- 🟡 Pending: Amber (#F59E0B)
- 🔴 Rejected: Red (#EF4444)
- 🟠 Overdue: Orange (#F97316)
- ⚪ Draft: Gray (#9CA3AF)

### Interactive Elements
- Buttons: Primary blue (#3B82F6), Secondary gray (#6B7280)
- Links: Underlined, hover color change
- Form fields: Light gray border, focus blue outline
- Icons: 18px-24px size, consistent styling

---

**Document Owner**: UX/UI Design Team | **Last Updated**: Feb 10, 2026
