# Workflow Diagrams
## Employee Self-Service Portal & HR Request Workflow System

**Date**: February 10, 2026 | **Version**: 1.0

---

## 1. REQUEST SUBMISSION & APPROVAL WORKFLOW

### Process Flow Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                    REQUEST LIFECYCLE FLOW                        │
└─────────────────────────────────────────────────────────────────┘

EMPLOYEE TIER
┌────────────────────────────────────────────────────────────────┐
│                                                                  │
│  ┌──────────┐    ┌──────────┐    ┌──────────┐                  │
│  │  CREATE  │───▶│  DRAFT   │───▶│ VALIDATE │                  │
│  │  REQUEST │    │ REQUEST  │    │   FORM   │                  │
│  └──────────┘    └──────────┘    └──────────┘                  │
│                                         │                        │
│                        ┌────────────────┴─────────────┐          │
│                        │                              │          │
│                    NO ERROR                       ERROR          │
│                        │                              │          │
│                        ▼                              ▼          │
│                   ┌──────────┐               ┌──────────────┐   │
│                   │ SUBMIT   │               │ SHOW ERROR   │   │
│                   │ REQUEST  │               │ MESSAGES     │   │
│                   └──────────┘               │ (Edit Form)  │   │
│                        │                     └──────────────┘   │
└────────────────────────┼─────────────────────────────────────────┘
                         │
                    SUBMITTED
                         │
MANAGER TIER             ▼
┌────────────────────────────────────────────────────────────────┐
│                                                                  │
│  ┌──────────────────────────────────────────────────────┐      │
│  │   MANAGER APPROVAL (Level 1)                         │      │
│  │                                                       │      │
│  │  ┌────────────────────────────────────────────────┐  │      │
│  │  │ Review Request Details & Attachments           │  │      │
│  │  └────────────────────────────────────────────────┘  │      │
│  │                                                       │      │
│  │  ┌────────────────────────────────────────────────┐  │      │
│  │  │ Add Comments (Optional)                        │  │      │
│  │  └────────────────────────────────────────────────┘  │      │
│  │                    │                                 │      │
│  │    ┌───────────────┼───────────────┐                │      │
│  │    │               │               │                │      │
│  │    ▼               ▼               ▼                │      │
│  │  APPROVE      REJECT         RETURN FOR              │      │
│  │  REQUEST      REQUEST        REVISION               │      │
│  │    │               │               │                │      │
│  └────┼───────────────┼───────────────┼────────────────┘      │
└───────┼───────────────┼───────────────┼──────────────────────────┘
        │               │               │
        │ APPROVED      │ REJECTED      │ NEEDS REVISION
        │               │               │
        │               │               └──────┐
        │               │                      │
        │               │              EMPLOYEE EDIT
        │               │              (Back to Draft)
        │               │                      │
        ▼               ▼                      │
    ┌─────────┐     ┌────────────┐            │
    │ PENDING │     │ REJECTED   │            │
    │ HR      │     │ (END)      │            │
    │ APPROVAL│     └────────────┘            │
    └─────────┘                               │
        │                                    ▼
        │                            ┌──────────────┐
        │                            │ RESUBMIT AND │
        │                            │ RETURN TO    │
        │                            │ MANAGER      │
        │                            └──────────────┘
        │
HR ADMIN TIER
┌───────┼─────────────────────────────────────────────────────────┐
│       │                                                           │
│       │  ┌──────────────────────────────────────────────────┐   │
│       │  │   HR FINAL APPROVAL (Level 2 - Optional)        │   │
│       │  │                                                  │   │
│       │  │  May override if needed (escalated cases)       │   │
│       │  └──────────────────────────────────────────────────┘   │
│       │                                                           │
│       └──────┐                                                   │
│              │                                                   │
│              ▼                                                   │
│       ┌─────────────┐                                           │
│       │ APPROVED    │                                           │
│       │ (Final)     │                                           │
│       └─────────────┘                                           │
│              │                                                   │
└──────────────┼───────────────────────────────────────────────────┘
               │
COMPLETION     ▼
┌──────────────┼───────────────────────────────────────────────────┐
│              │                                                    │
│       ┌──────────────────┐                                       │
│       │  PROCESS REQUEST │                                       │
│       │  - Generate docs │                                       │
│       │  - Update files  │                                       │
│       │  - Complete      │                                       │
│       └──────────────────┘                                       │
│              │                                                    │
│              ▼                                                    │
│       ┌──────────────────┐                                       │
│       │  COMPLETED       │                                       │
│       │  (END - SUCCESS) │                                       │
│       └──────────────────┘                                       │
│                                                                   │
└───────────────────────────────────────────────────────────────────┘
```

---

## 2. REQUEST STATUS STATE MACHINE

```
┌─────────────────────────────────────────────────────────────┐
│                   REQUEST STATUS STATES                     │
└─────────────────────────────────────────────────────────────┘

                        ┌───────────┐
                        │  DRAFT    │◀──── Initial state
                        └─────┬─────┘      (Can edit/delete)
                              │
                        Submit Request
                              │
                        ┌─────▼──────┐
                        │ SUBMITTED  │──── Locked from editing
                        └─────┬──────┘
                              │
                    Manager Review
                    (Approval Level 1)
                              │
        ┌─────────────────────┼─────────────────────┐
        │                     │                     │
    REJECT            RETURN FOR REVISION        APPROVE
        │                     │                     │
        ▼                     ▼                     ▼
    ┌────────┐         ┌──────────────┐        ┌─────────┐
    │REJECTED│         │  RETURNED    │        │ PENDING │
    │ (END)  │         │ (Can re-edit)│        │ (HR)    │
    └────────┘         └──────┬───────┘        └────┬────┘
                               │                     │
                          Resubmit            HR Review
                               │            (Approval Level 2)
                               │                     │
                               │         ┌───────────┤
                               │         │           │
                          Go back to   REJECT    APPROVE
                          SUBMITTED     │           │
                               │        ▼           ▼
                               └──────▶┌──────────────────┐
                                       │  APPROVED        │
                                       │  (Final Approval)│
                                       └────────┬─────────┘
                                                 │
                                           Process
                                           (Generate docs,
                                            update records)
                                                 │
                                                 ▼
                                         ┌──────────────┐
                                         │  COMPLETED   │
                                         │  (END)       │
                                         └──────────────┘

STATUS DEFINITIONS:
─────────────────
• DRAFT          : Created but not submitted; editable
• SUBMITTED      : Acknowledged by system; awaiting approval
• PENDING        : Waiting for approval at current level
• APPROVED       : Approved at all required levels
• REJECTED       : Denied; no further action
• RETURNED       : Sent back for corrections
• COMPLETED      : Fully processed; archived
```

---

## 3. MULTI-LEVEL APPROVAL WORKFLOW

### Approval Chain Configuration

```
REQUEST TYPE: Leave Request > 5 Days
───────────────────────────────────────

Sequential Approval Model:

LEVEL 1: DIRECT MANAGER
┌─────────────────────────────────────────────┐
│ Required: Manager of employee               │
│ Timeframe: 2 business days                  │
│ Actions: Approve / Reject / Return          │
└─────────────────────────────────────────────┘
            │
            ├─ APPROVED → Continue to Level 2
            ├─ REJECTED → END
            └─ RETURNED → Employee edits & resubmits

LEVEL 2: HR ADMIN (If required)
┌─────────────────────────────────────────────┐
│ Required: HR Admin                          │
│ Timeframe: 1 business day                   │
│ Actions: Approve / Reject / Return          │
│ Note: Can override Level 1 if escalated     │
└─────────────────────────────────────────────┘
            │
            ├─ APPROVED → Final approval
            ├─ REJECTED → END
            └─ RETURNED → Employee edits & resubmits


REQUEST TYPE: Document Request
───────────────────────────────

Single-Level Approval Model:

LEVEL 1: Manager OR HR Admin
┌──────────────────────────────────────────┐
│ Required: Manager or HR Admin             │
│ Timeframe: 1 business day                 │
│ Actions: Approve / Reject                 │
└──────────────────────────────────────────┘
            │
            ├─ APPROVED → Completed
            └─ REJECTED → END


REQUEST TYPE: Profile Update
───────────────────────────────

Auto-Approval Model (No Manager Review):

System Auto-Approval
┌──────────────────────────────────────────┐
│ Direct to completion for non-sensitive    │
│ fields (address, phone)                   │
│                                           │
│ Manager approval required for:            │
│ • Position change                         │
│ • Department transfer                     │
│ • Classification changes                  │
└──────────────────────────────────────────┘
            │
            ├─ Auto-approved → Completed
            └─ Escalated → Manager approval required
```

---

## 4. ANNOUNCEMENT PUBLISHING WORKFLOW

```
┌──────────────────────────────────────────────────────────────┐
│              ANNOUNCEMENT PUBLICATION FLOW                   │
└──────────────────────────────────────────────────────────────┘

HR ADMIN CREATES ANNOUNCEMENT
        │
        ▼
┌──────────────────────────────────┐
│ Fill in Announcement Details:    │
│ • Title                          │
│ • Content (Rich text)            │
│ • Target Audience:               │
│   - All employees                │
│   - Specific department          │
│   - Specific groups              │
│ • Attachments (optional)         │
│ • Visibility (Public/Internal)   │
└──────────────────────────────────┘
            │
            ▼
┌──────────────────────────────────┐
│ Select Publication Method:       │
└──────────────────────────────────┘
            │
    ┌───────┴────────┐
    │                │
IMMEDIATE        SCHEDULED
    │                │
    │         ┌──────▼────────┐
    │         │ Select Date   │
    │         │ & Time        │
    │         └──────┬────────┘
    │                │
    ▼                ▼
┌──────────────────────────────────┐
│ REVIEW & CONFIRM                 │
│ • Preview announcement           │
│ • Verify target audience         │
│ • Check attachments              │
└──────────────────────────────────┘
            │
            ▼
┌──────────────────────────────────┐
│ PUBLISH ANNOUNCEMENT             │
│ Save to database with            │
│ • Status: PUBLISHED              │
│ • Published date/time            │
│ • Author info                    │
└──────────────────────────────────┘
            │
            ▼
┌──────────────────────────────────┐
│ NOTIFY RECIPIENTS                │
│ • In-app notifications           │
│ • Email notifications            │
│ • Dashboard widget update        │
└──────────────────────────────────┘
            │
            ▼
┌──────────────────────────────────┐
│ EMPLOYEES VIEW ANNOUNCEMENT      │
│ • See in dashboard               │
│ • Read full content              │
│ • Download attachments           │
│ • Archive if needed              │
└──────────────────────────────────┘
            │
            ▼
┌──────────────────────────────────┐
│ ARCHIVE AFTER EXPIRY             │
│ (Auto or manual)                 │
│ • Remove from active             │
│ • Keep in archive                │
│ • Maintain for compliance        │
└──────────────────────────────────┘
```

---

## 5. NOTIFICATION SYSTEM FLOW

```
┌────────────────────────────────────────────────────────────────┐
│                    NOTIFICATION TRIGGERING                     │
└────────────────────────────────────────────────────────────────┘

System Events that Trigger Notifications:
──────────────────────────────────────────

1. REQUEST STATUS CHANGE
   │
   ├─ Employee: Request submitted
   │  └─▶ Notify Manager: New request to approve
   │
   ├─ Manager: Request approved/rejected
   │  └─▶ Notify Employee: Request status update
   │
   ├─ Manager: Request returned for revision
   │  └─▶ Notify Employee: Revision required with feedback
   │
   ├─ HR Admin: Request completed
   │  └─▶ Notify Employee: Request completed, documents ready
   │
   └─ HR Admin: Request rejected (final)
      └─▶ Notify Employee: Request rejected with reason

2. OVERDUE APPROVALS
   │
   ├─ Daily check: Compare approval date + SLA
   │
   ├─ If overdue > 1 day
   │  └─▶ Notify Manager: Approve pending request
   │
   └─ If overdue > 3 days
      └─▶ Notify Manager + HR Admin: Escalate/reassign


3. ANNOUNCEMENTS
   │
   ├─ New announcement published
   │  └─▶ Notify target audience: New announcement available
   │
   └─ Announcement expires
      └─▶ Archive & notify (optional)


4. PROFILE UPDATES
   │
   ├─ Employee updates profile
   │  └─▶ Notify Manager: Team member profile updated
   │
   └─ Manager updates subordinate profile
      └─▶ Notify Employee: Your information was updated


NOTIFICATION CHANNELS:
─────────────────────

┌───────────────────────────────────────┐
│   IN-APP NOTIFICATION (Priority: 1)   │
│                                       │
│ • Toast notification (5 sec auto-hide)│
│ • Bell icon badge with count          │
│ • Notification center history         │
│ • Real-time via WebSocket/polling     │
└───────────────────────────────────────┘

┌───────────────────────────────────────┐
│   EMAIL NOTIFICATION (Priority: 2)    │
│                                       │
│ • Subject: [ESS] Request #123 Updated │
│ • Include action link                 │
│ • Send within 5 minutes               │
│ • Respects user notification prefs    │
└───────────────────────────────────────┘

┌───────────────────────────────────────┐
│   DASHBOARD WIDGET (Priority: 3)      │
│                                       │
│ • Update dashboard stats              │
│ • Show recent activity                │
│ • Highlight pending items             │
└───────────────────────────────────────┘


NOTIFICATION PREFERENCES:
────────────────────────

Employee can control:
✓ In-app notifications
✓ Email notifications
✓ Notification frequency
✓ Quiet hours
✓ Notification types to receive
```

---

## 6. DATA FLOW DIAGRAM

```
┌────────────────────────────────────────────────────────────────┐
│                SYSTEM DATA FLOW                                │
└────────────────────────────────────────────────────────────────┘

FRONTEND (React + TypeScript)
┌─────────────────────────────────────────────────────┐
│                                                     │
│  ┌──────────────────────────────────────────────┐  │
│  │  Components                                  │  │
│  │  • Dashboard                                 │  │
│  │  • Request Form                              │  │
│  │  • Request List                              │  │
│  │  • Approval Queue                            │  │
│  │  • Profile Manager                           │  │
│  └────────────────────┬─────────────────────────┘  │
│                       │                             │
│               HTTP/JSON API Calls                   │
│                       │                             │
└───────────────────────┼─────────────────────────────┘
                        │
API GATEWAY (Inertia.js + Laravel Routes)
├─ /api/requests
├─ /api/approvals
├─ /api/employees
├─ /api/announcements
└─ /api/dashboard
                        │
BACKEND (Laravel 11)
┌───────────────────────┼──────────────────────────────┐
│                       │                              │
│  ┌──────────────────────────────────────────────┐   │
│  │ Controllers                                  │   │
│  │ • RequestController                          │   │
│  │ • ApprovalController                         │   │
│  │ • AnnouncementController                     │   │
│  │ • EmployeeController                         │   │
│  │ • NotificationController                     │   │
│  └────────────────────┬─────────────────────────┘   │
│                       │                              │
│              Business Logic & Validation             │
│                       │                              │
│  ┌──────────────────────────────────────────────┐   │
│  │ Services                                     │   │
│  │ • RequestService                             │   │
│  │ • ApprovalService                            │   │
│  │ • NotificationService                        │   │
│  │ • AuditService                               │   │
│  └────────────────────┬─────────────────────────┘   │
│                       │                              │
└───────────────────────┼──────────────────────────────┘
                        │
DATABASE (SQLite)
┌───────────────────────┼──────────────────────────────┐
│                       │                              │
│  ┌──────────────────────────────────────────────┐   │
│  │ Core Tables                                  │   │
│  │ • users                                      │   │
│  │ • employees                                  │   │
│  │ • requests                                   │   │
│  │ • request_details                            │   │
│  │ • approval_workflow                          │   │
│  │ • announcements                              │   │
│  │ • notifications                              │   │
│  │ • audit_log                                  │   │
│  │ • attachments                                │   │
│  └──────────────────────────────────────────────┘   │
│                                                      │
└──────────────────────────────────────────────────────┘
```

---

## 7. Integration Points & External Systems

```
┌────────────────────────────────────────────────────────────────┐
│           SYSTEM INTEGRATION ARCHITECTURE                      │
└────────────────────────────────────────────────────────────────┘

ESS SYSTEM (Core)
        │
        ├─ Email Integration (Gmail/SMTP)
        │  └─ Send notifications, confirmations, documents
        │
        ├─ File Storage (Local/Cloud)
        │  └─ Attachment storage, backups
        │
        ├─ Authentication (LDAP/AD - Future)
        │  └─ Company directory sync
        │
        ├─ Reporting Engine (Crystal Reports - Future)
        │  └─ Generate official documents & reports
        │
        ├─ Mobile App (React Native - Phase 3)
        │  └─ Mobile access to core features
        │
        └─ Analytics (Future)
           └─ Usage analytics, dashboard metrics
```

---

## Change Log

| Version | Date | Changes |
|---------|------|---------|
| 1.0 | Feb 10, 2026 | Initial workflow documentation |

---

**Document Owner**: System Architecture Team | **Review Date**: Q2 2026
