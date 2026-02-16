# AI Role-Based Access Control

## Overview

The ESS Portal integrates an AI assistant with role-based access control, ensuring that AI interactions are limited to the user's authorized scope. The AI provides guidance, summaries, and drafting assistance but does not perform autonomous approvals or system modifications.

---

## What is Role-Based AI?

**Role-Based AI** means the AI assistant is **not all-access**. It has limitations depending on the role of the user interacting with the system.

Key principles:
- AI is an **assistant only**, not a decision-maker
- AI responses are **context-limited** to the user's role
- AI can only access **data already authorized** to the user
- No AI action directly writes to database without human confirmation
- All AI-triggered suggestions are logged for audit purposes

---

## AI Capabilities per Role

### 1. Employee Role

**AI Role:** *Personal Assistant*

**Allowed Actions:**
- Answer FAQs (leave policy, request status, company policies)
- Guide through request creation process
  > "What request type do I need?"
- Summarize own requests and their status
- Explain rejection reasons (based on remarks)
- Provide self-service help and navigation

**Restricted Actions:**
- Cannot approve/reject any requests
- Cannot view other employees' data
- Cannot edit master data or configurations

---

### 2. Manager / Approver Role

**AI Role:** *Decision Support Assistant*

**Allowed Actions:**
- Summarize request details for assigned team members
- Highlight missing information or schedule conflicts
- Suggest approval notes (optional, editable by manager)
- Show pending approvals overview for their team
- Identify SLA-approaching requests

**Restricted Actions:**
- Cannot auto-approve or auto-reject
- Cannot bypass workflow rules
- Cannot view non-assigned employee data
- Cannot modify approval decisions after submission

---

### 3. HR Admin Role

**AI Role:** *Operational Assistant*

**Allowed Actions:**
- Draft announcements with suggested content
- Generate report summaries and insights
- Detect request bottlenecks and SLA delays
- Suggest announcement titles and formatting
- Analyze leave patterns and trends
- Help with bulk operations guidance

**Restricted Actions:**
- Cannot change system roles or permissions
- Cannot override approval history
- Cannot access system configuration
- Cannot delete audit records

---

### 4. System Admin Role

**AI Role:** *Technical Assistant*

**Allowed Actions:**
- Explain system logs and error messages
- Suggest configuration fixes
- Help with role/permission mapping
- Generate test cases for system validation
- Provide troubleshooting guidance
- Analyze audit log patterns

**Restricted Actions:**
- Cannot auto-change production data
- Cannot bypass security policies
- Cannot delete system logs
- Cannot modify authentication settings without confirmation

---

## AI Role Matrix

| Role         | AI Capability Category    | Data Access Scope          |
|--------------|---------------------------|----------------------------|
| Employee     | FAQ, Request Guidance     | Own data only              |
| Manager      | Request Summary, Insights | Assigned team members      |
| HR Admin     | Drafting, Reporting       | All HR-visible data        |
| System Admin | Diagnostics, Config Help  | System configuration only  |

---

## AI Security Rules

### 1. Context Limitation
- AI responses are scoped to the user's authenticated role
- Context includes only data the user is authorized to view
- Cross-role data access is strictly prohibited

### 2. Data Access Control
- AI queries are filtered through the same authorization layer as UI
- No direct database access - all through authorized API endpoints
- Sensitive fields (passwords, tokens) are never exposed to AI

### 3. Action Restrictions
- AI suggestions require human confirmation before execution
- No autonomous writes to database
- All AI-assisted actions are logged with audit trail

### 4. Logging & Audit
- Every AI interaction is logged with:
  - User ID and role
  - Query/prompt content
  - AI response summary
  - Timestamp
  - Any actions taken

---

## AI Features by Module

### Dashboard
- **Employee:** Show personalized tips, request status summary
- **Manager:** Highlight pending approvals, team availability
- **HR Admin:** Show system health metrics, bottleneck alerts
- **System Admin:** Display system diagnostics summary

### Request Management
- **Employee:** Help choose request type, explain policies
- **Manager:** Summarize requests, suggest responses
- **HR Admin:** Identify patterns, suggest process improvements
- **System Admin:** N/A

### Announcements
- **Employee:** Summarize relevant announcements
- **Manager:** Same as employee
- **HR Admin:** Draft and suggest announcement content
- **System Admin:** N/A

### Reports
- **Employee:** Explain own report data
- **Manager:** Summarize team metrics
- **HR Admin:** Generate insights, identify trends
- **System Admin:** Explain system reports

---

## Implementation Guidelines

### Frontend Integration
```typescript
// AI assistant is context-aware
const AIAssistant = ({ userRole, context }) => {
  // Filter capabilities based on role
  const capabilities = getCapabilitiesForRole(userRole);
  
  // Scope data access
  const allowedData = filterDataByRole(context, userRole);
  
  return <ChatInterface 
    capabilities={capabilities}
    context={allowedData}
  />;
};
```

### Backend Validation
```php
// Every AI request validates role permissions
public function processAIQuery(Request $request)
{
    $user = $request->user();
    $role = $user->role->role_name;
    
    // Validate query is within role scope
    $this->validateRoleScope($role, $request->query);
    
    // Filter response data by authorization
    $response = $this->aiService->process($request->query);
    $filteredResponse = $this->filterByAuthorization($response, $user);
    
    // Log interaction
    $this->logAIInteraction($user, $request->query, $filteredResponse);
    
    return $filteredResponse;
}
```

---

## Sample Prompts by Role

### Employee Prompts
- "What is the leave policy?"
- "How do I submit a vacation request?"
- "Why was my request rejected?"
- "How many leave days do I have left?"

### Manager Prompts
- "Summarize pending requests for my team"
- "Any schedule conflicts for this leave request?"
- "Show me my team's leave calendar"
- "Draft an approval note for this request"

### HR Admin Prompts
- "Draft an announcement for the holiday schedule"
- "Which departments have the most pending requests?"
- "Generate a summary of this month's leave requests"
- "What's causing the SLA delays?"

### System Admin Prompts
- "Explain this error log entry"
- "What permissions does the Manager role have?"
- "Generate test cases for the leave request flow"
- "Show system configuration issues"

---

## Compliance & Privacy

1. **GDPR/Data Privacy Compliance**
   - AI does not store conversation history beyond session
   - Personal data is processed only as needed
   - Users can request conversation deletion

2. **Audit Trail**
   - All AI interactions are logged
   - Logs are retained per company policy
   - Available for compliance review

3. **Human Oversight**
   - AI suggestions always require human action
   - Critical decisions cannot be automated
   - Override mechanisms available for admins

---

## Future Enhancements

1. **Phase 2 Features**
   - Natural language request submission
   - Predictive leave planning
   - Automated FAQ updates from user queries

2. **Phase 3 Features**
   - Multi-language support
   - Voice interface integration
   - Advanced analytics and predictions

---

## Technical Architecture

```
┌─────────────────────────────────────────────────────────┐
│                      Frontend                            │
│  ┌─────────────────────────────────────────────────┐    │
│  │              AI Chat Component                   │    │
│  │  • Role-aware UI                                │    │
│  │  • Capability filtering                         │    │
│  │  • Context injection                            │    │
│  └─────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────┐
│                    API Layer                             │
│  ┌─────────────────────────────────────────────────┐    │
│  │            AIController                          │    │
│  │  • Role validation                              │    │
│  │  • Scope enforcement                            │    │
│  │  • Audit logging                                │    │
│  └─────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────┐
│                   AI Service                             │
│  ┌─────────────────────────────────────────────────┐    │
│  │            AIAssistantService                    │    │
│  │  • Query processing                             │    │
│  │  • Response generation                          │    │
│  │  • Context management                           │    │
│  └─────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────┘
```

---

*Document Version: 1.0*
*Last Updated: February 2026*
