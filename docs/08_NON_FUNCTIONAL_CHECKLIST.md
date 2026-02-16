# Non-Functional Requirements Checklist
## Employee Self-Service Portal & HR Request Workflow System

**Date**: February 10, 2026 | **Version**: 1.0

---

## 1. SECURITY REQUIREMENTS CHECKLIST

### Authentication & Access Control

| # | Requirement | Status | Notes | Test By |
|---|---|---|---|---|
| S-AUTH-001 | All passwords must be at least 8 characters with uppercase, lowercase, number, symbol | ☐ | Bcrypt hashing (Laravel Fortify) | QA Team |
| S-AUTH-002 | Session timeout after 30 minutes inactivity | ☐ | Config: config/session.php | QA Team |
| S-AUTH-003 | Prevent password reuse (last 5 passwords) | ☐ | Implement in password change logic | QA Team |
| S-AUTH-004 | Force password change on first login | ☐ | Redirect to password change screen | QA Team |
| S-AUTH-005 | Implement account lockout after 5 failed login attempts | ☐ | Throttle middleware for /login route | QA Team |
| S-AUTH-006 | Log all authentication attempts (success & failure) | ☐ | audit_log table | QA Team |
| S-AUTH-007 | Two-factor authentication (2FA) optional for sensitive users | ☐ | Fortify::twoFactorAuthentication() | Phase 2 |
| S-AUTH-008 | Email verification required before account activation | ☐ | Fortify email verification | QA Team |

### Data Encryption

| # | Requirement | Status | Notes | Test By |
|---|---|---|---|---|
| S-ENC-001 | All data transmitted over HTTPS/TLS 1.2+ | ☐ | Force HTTPS in config/app.php | DevOps |
| S-ENC-002 | Passwords hashed with bcrypt (Laravel default) | ☐ | Hash::make() | Code Review |
| S-ENC-003 | Sensitive PII encrypted at rest (AES-256) | ☐ | Laravel Encrypt facade for sensitive fields | Architect |
| S-ENC-004 | Database backups encrypted | ☐ | Backup script configuration | DevOps |
| S-ENC-005 | File uploads scanned for malware | ☐ | VirusTotal API integration (Phase 2) | Phase 2 |

### Authorization & Access

| # | Requirement | Status | Notes | Test By |
|---|---|---|---|---|
| S-AUTHZ-001 | Role-Based Access Control (RBAC) enforced | ☐ | Policies, middleware, gate checks | QA Team |
| S-AUTHZ-002 | No user can approve own requests | ☐ | Validation in ApprovalService | QA Team |
| S-AUTHZ-003 | Managers can only approve team members' requests | ☐ | Manager hierarchy validation | QA Team |
| S-AUTHZ-004 | HR Admins cannot modify system settings (System Admin only) | ☐ | Authorization checks in admin routes | QA Team |
| S-AUTHZ-005 | Prevent horizontal privilege escalation | ☐ | User ownership validation on all endpoints | QA Team |
| S-AUTHZ-006 | Prevent vertical privilege escalation | ☐ | Role validation on all sensitive operations | QA Team |
| S-AUTHZ-007 | Implement principle of least privilege | ☐ | Granular permissions + deny by default | Architecture Review |

### Input Validation & Output Encoding

| # | Requirement | Status | Notes | Test By |
|---|---|---|---|---|
| S-INPUT-001 | All user input validated server-side | ☐ | Laravel validation rules | Code Review |
| S-INPUT-002 | Protect against SQL Injection (use parameterized queries) | ☐ | Eloquent ORM prevents SQL injection | Code Review |
| S-INPUT-003 | Protect against XSS (output encoding) | ☐ | Laravel templating auto-escapes | QA Team |
| S-INPUT-004 | Protect against CSRF (CSRF tokens on all forms) | ☐ | Laravel middleware | Code Review |
| S-INPUT-005 | File upload whitelist (PDF, DOC, JPG, PNG only) | ☐ | Validate MIME types & extensions | QA Team |
| S-INPUT-006 | File upload max size: 10MB per file | ☐ | Validate file_size in controller | QA Team |
| S-INPUT-007 | Prevent path traversal in file operations | ☐ | Use Laravel Storage facade | Code Review |

### Audit & Compliance

| # | Requirement | Status | Notes | Test By |
|---|---|---|---|---|
| S-AUDIT-001 | All actions logged with timestamp, user, resource, IP address | ☐ | AuditLog middleware | QA Team |
| S-AUDIT-002 | Audit logs immutable (no deletion/modification) | ☐ | Read-only from application, DB constraints | DevOps |
| S-AUDIT-003 | Audit log retention: 10 years minimum | ☐ | Archive policy | Compliance |
| S-AUDIT-004 | Log file access & downloads | ☐ | AuditLog on attachment downloads | QA Team |
| S-AUDIT-005 | GDPR compliance: Right to be forgotten | ☐ | Data deletion procedures for deactivated users | Legal |
| S-AUDIT-006 | GDPR compliance: Data export capability | ☐ | Employee can export personal data | Phase 2 |
| S-AUDIT-007 | Privacy policy & terms of service displayed | ☐ | Footer links + acceptance on first login | Legal |

### Data Protection

| # | Requirement | Status | Notes | Test By |
|---|---|---|---|---|
| S-DATA-001 | Backup database daily | ☐ | Automated backup script | DevOps |
| S-DATA-002 | Backups tested monthly for restore capability | ☐ | DR testing procedure | DevOps |
| S-DATA-003 | Sensitive data masked in logs/error messages | ☐ | Do not log passwords, tokens, PII | Code Review |
| S-DATA-004 | Implement secure session handling (HttpOnly, Secure, SameSite) | ☐ | config/session.php | Code Review |
| S-DATA-005 | Prevent information disclosure in error messages | ☐ | Generic error messages to users, detailed logs for admins | QA Team |

---

## 2. PERFORMANCE REQUIREMENTS CHECKLIST

### Response Time

| # | Requirement | Status | Notes | Test By |
|---|---|---|---|---|
| P-PERF-001 | Dashboard load time < 3 seconds (first paint) | ☐ | Load testing with 100+ users | Performance Team |
| P-PERF-002 | Request list load time < 2 seconds | ☐ | Paginated results (20 per page) | Performance Team |
| P-PERF-003 | Form submission response < 1 second | ☐ | Optimize validation & DB operations | Performance Team |
| P-PERF-004 | Approval action response < 1 second | ☐ | Async notification sending | Performance Team |
| P-PERF-005 | Search results < 2 seconds (up to 5000 records) | ☐ | Full-text search with indexes | Performance Team |

### Scalability

| # | Requirement | Status | Notes | Test By |
|---|---|---|---|---|
| P-SCALE-001 | Support 500 concurrent users without degradation | ☐ | Load test with JMeter/LoadRunner | Performance Team |
| P-SCALE-002 | Database connection pooling implemented | ☐ | DB connection pool config | DevOps |
| P-SCALE-003 | Stateless application architecture (horizontal scaling) | ☐ | No file-based sessions | Architecture Review |
| P-SCALE-004 | CDN for static assets (CSS, JS, images) | ☐ | Optional configuration | Phase 2 |

### Caching

| # | Requirement | Status | Notes | Test By |
|---|---|---|---|---|
| P-CACHE-001 | Cache announcement list (1 hour TTL) | ☐ | Laravel Cache facade | Code Review |
| P-CACHE-002 | Cache employee directory (15 min TTL) | ☐ | Invalidate on employee updates | Code Review |
| P-CACHE-003 | Browser caching for static assets (expires header) | ☐ | .htaccess or web server config | DevOps |
| P-CACHE-004 | Query optimization with N+1 prevention (eager loading) | ☐ | Code review of all queries | Code Review |
| P-CACHE-005 | Database indexes on frequently queried columns | ☐ | Indexes created in migrations | DBA |

### Database Optimization

| # | Requirement | Status | Notes | Test By |
|---|---|---|---|---|
| P-DB-001 | All foreign keys indexed | ☐ | Database migration review | DBA |
| P-DB-002 | Queries optimized with EXPLAIN PLAN analysis | ☐ | Slow query log analysis | DBA |
| P-DB-003 | Pagination implemented for large result sets | ☐ | Default 20-50 items per page | Code Review |
| P-DB-004 | Archive old completed requests (> 7 years) | ☐ | Scheduled job for archiving | DevOps |

### Asset Optimization

| # | Requirement | Status | Notes | Test By |
|---|---|---|---|---|
| P-ASSET-001 | JavaScript minified & bundled (Vite) | ☐ | npm run build | Build Process |
| P-ASSET-002 | CSS minified & purged (Tailwind) | ☐ | Vite config | Build Process |
| P-ASSET-003 | Images optimized & compressed | ☐ | ImageOptim or TinyPNG | Code Review |
| P-ASSET-004 | Lazy loading for off-screen images | ☐ | Loading="lazy" attribute | Code Review |

---

## 3. RELIABILITY & AVAILABILITY CHECKLIST

### Availability

| # | Requirement | Status | Notes | Test By |
|---|---|---|---|---|
| A-AVAIL-001 | System uptime SLA: 99.5% (< 4 hours downtime/month) | ☐ | Monitoring & alerting setup | Operations |
| A-AVAIL-002 | Graceful degradation (non-critical features fail gracefully) | ☐ | Notification service failure doesn't block requests | QA Team |
| A-AVAIL-003 | Health check endpoint for monitoring | ☐ | GET /health-check | Operations |
| A-AVAIL-004 | Multi-region failover (future) | ☐ | Phase 3 requirement | Phase 3 |

### Error Handling

| # | Requirement | Status | Notes | Test By |
|---|---|---|---|---|
| A-ERROR-001 | All exceptions logged with stack trace | ☐ | Laravel exception handler | Code Review |
| A-ERROR-002 | User-friendly error messages (no stack traces exposed) | ☐ | Generic messages to users | QA Team |
| A-ERROR-003 | Error pages customized (404, 500, etc.) | ☐ | resources/views/errors directory | Code Review |
| A-ERROR-004 | Graceful timeout handling (> 30 sec operations) | ☐ | Connection timeout errors handled | QA Team |

### Monitoring & Alerting

| # | Requirement | Status | Notes | Test By |
|---|---|---|---|---|
| A-MONITOR-001 | Error rate monitoring (alert if > 1% errors) | ☐ | Sentry or New Relic integration | Operations |
| A-MONITOR-002 | Performance metrics collection (response times) | ☐ | Application Performance Monitoring tool | Operations |
| A-MONITOR-003 | Database query performance monitoring | ☐ | Slow query alerts | Operations |
| A-MONITOR-004 | Disk space monitoring (alert at 80%) | ☐ | Server monitoring tool | Operations |
| A-MONITOR-005 | Email delivery monitoring | ☐ | Track send/bounce rates | Operations |

---

## 4. USABILITY & ACCESSIBILITY CHECKLIST

### User Experience

| # | Requirement | Status | Notes | Test By |
|---|---|---|---|---|
| UX-001 | Consistent UI across all pages (design system) | ☐ | Shadcn/ui components | Design Review |
| UX-002 | Clear navigation breadcrumbs on all pages | ☐ | Breadcrumb component | QA Team |
| UX-003 | Form validation messages clear & actionable | ☐ | Real-time validation with helpful text | QA Team |
| UX-004 | Load indicators for long operations (> 1 second) | ☐ | Loading spinners & progress bars | QA Team |
| UX-005 | Confirmation dialogs for destructive actions | ☐ | Delete request requires confirmation | QA Team |
| UX-006 | Undo capability for reversible actions | ☐ | Draft recovery within 24 hours | Phase 2 |

### Accessibility (WCAG 2.1 Level AA)

| # | Requirement | Status | Notes | Test By |
|---|---|---|---|---|
| A11Y-001 | All images have alt text | ☐ | Axe accessibility audit | Accessibility Audit |
| A11Y-002 | Color not sole means of conveying information | ☐ | Icons + text for status | Design Review |
| A11Y-003 | Sufficient color contrast (4.5:1 for text) | ☐ | WCAG AA compliance check | Accessibility Audit |
| A11Y-004 | Keyboard navigation (Tab, Space, Enter) | ☐ | Keyboard-only navigation testing | QA Team |
| A11Y-005 | Form labels properly associated with inputs | ☐ | <label for="..."> on all form fields | Code Review |
| A11Y-006 | Proper heading hierarchy (H1 → H2 → H3) | ☐ | Semantic HTML validation | Code Review |
| A11Y-007 | Screen reader compatibility (ARIA labels) | ☐ | NVDA/JAWS testing | Accessibility Audit |
| A11Y-008 | Focus indicators visible (tabindex management) | ☐ | Outline-based focus styles | Design Review |

---

## 5. MAINTAINABILITY & SUPPORTABILITY CHECKLIST

### Code Quality

| # | Requirement | Status | Notes | Test By |
|---|---|---|---|---|
| M-CODE-001 | PSR-12 coding standards compliance | ☐ | Laravel Pint linter | Code Review |
| M-CODE-002 | Code comments for complex logic | ☐ | PHPDoc blocks on classes & methods | Code Review |
| M-CODE-003 | DRY principle (don't repeat yourself) | ☐ | Extract reusable methods & components | Code Review |
| M-CODE-004 | Unit test coverage > 80% | ☐ | PHP Unit tests | QA Team |
| M-CODE-005 | Integration test coverage > 60% | ☐ | Feature/API tests with Pest | QA Team |

### Documentation

| # | Requirement | Status | Notes | Test By |
|---|---|---|---|---|
| M-DOC-001 | API documentation (OpenAPI/Swagger) | ☐ | Auto-generated from code | Tech Docs |
| M-DOC-002 | Database schema documentation | ☐ | ERD diagram in docs | Tech Docs |
| M-DOC-003 | Deployment guide | ☐ | Step-by-step instructions | Deployment |
| M-DOC-004 | Admin manual for system configuration | ☐ | Configuration guide for System Admins | Tech Docs |
| M-DOC-005 | User guides for each user role | ☐ | Video tutorials + written guides | Tech Docs |

### Logging & Debugging

| # | Requirement | Status | Notes | Test By |
|---|---|---|---|---|
| M-LOG-001 | Structured logging (JSON format) | ☐ | Monolog configuration | Code Review |
| M-LOG-002 | Log levels: Debug, Info, Warning, Error, Critical | ☐ | Appropriate level usage | Code Review |
| M-LOG-003 | Debug bar available in development (Laravel Debugbar) | ☐ | Only in APP_DEBUG=true | Code Review |
| M-LOG-004 | No sensitive data in logs | ☐ | Sanitize passwords, tokens, PII | Code Review |

---

## 6. COMPLIANCE & REGULATORY CHECKLIST

### Data Privacy (GDPR, CCPA, Local Laws)

| # | Requirement | Status | Notes | Test By |
|---|---|---|---|---|
| C-PRIVACY-001 | Privacy policy available & accepted on signup | ☐ | Footer link + acceptance checkbox | Legal |
| C-PRIVACY-002 | Data processing agreement with vendors | ☐ | DPA signed with cloud providers | Legal |
| C-PRIVACY-003 | Right to access personal data | ☐ | Export functionality | Legal |
| C-PRIVACY-004 | Right to deletion (right to be forgotten) | ☐ | Data deletion procedure | Legal |
| C-PRIVACY-005 | Data breach notification plan | ☐ | Incident response procedure | Legal |
| C-PRIVACY-006 | Consent gathering for marketing emails | ☐ | Opt-in for notifications | Legal |

### Employment Law Compliance

| # | Requirement | Status | Notes | Test By |
|---|---|---|---|---|
| C-EMPLOY-001 | Audit trail for all approvals (compliance) | ☐ | Complete approval history with timestamps | Compliance Officer |
| C-EMPLOY-002 | Leave calculations comply with labor law | ☐ | Statutory leave entitlements per country | Compliance Officer |
| C-EMPLOY-003 | Record retention per employment law | ☐ | 7-year retention minimum | Compliance Officer |
| C-EMPLOY-004 | Transparent approval process | ☐ | Employees see approval timeline | Compliance Officer |

### Financial & Audit

| # | Requirement | Status | Notes | Test By |
|---|---|---|---|---|
| C-FIN-001 | Segregation of duties (SoD) | ☐ | No user can approve own requests | Audit |
| C-FIN-002 | Approval hierarchy enforced | ☐ | Cannot skip approval levels | Audit |
| C-FIN-003 | Monthly audit report generation | ☐ | Automated audit log exports | Compliance |
| C-FIN-004 | Internal control testing | ☐ | Quarterly control assessments | Audit |

---

## 7. INFRASTRUCTURE & DEPLOYMENT CHECKLIST

### Development Environment

| # | Requirement | Status | Notes | Test By |
|---|---|---|---|---|
| I-DEV-001 | Docker containerization (optional) | ☐ | Dockerfile for consistent environment | DevOps |
| I-DEV-002 | .env configuration for secrets | ☐ | Never commit credentials to git | DevOps |
| I-DEV-003 | Git workflow (main, develop branching) | ☐ | Pull request review process | DevOps |
| I-DEV-004 | CI/CD pipeline (GitHub Actions) | ☐ | Auto-test on push, auto-deploy to staging | DevOps |

### Production Deployment

| # | Requirement | Status | Notes | Test By |
|---|---|────────────────────────────────────────────────────────────| Test By |
| I-PROD-001 | Zero-downtime deployment capability | ☐ | Blue-green or canary deployment | DevOps |
| I-PROD-002 | Automatic database migration on deployment | ☐ | Migration script in deploy process | DevOps |
| I-PROD-003 | Rollback capability for failed deployments | ☐ | Automated rollback procedure | DevOps |
| I-PROD-004 | Environment parity (dev ≈ prod) | ☐ | Same versions of dependencies | DevOps |
| I-PROD-005 | HTTPS enforced with valid SSL certificate | ☐ | Let's Encrypt automatic renewal | DevOps |

### Disaster Recovery

| # | Requirement | Status | Notes | Test By |
|---|---|---|---|---|
| I-DR-001 | Backup frequency: Daily | ☐ | Automated nightly backups | DevOps |
| I-DR-002 | Backup retention: 30 days | ☐ | Automated retention policy | DevOps |
| I-DR-003 | Backup encryption | ☐ | Encrypted backup files | DevOps |
| I-DR-004 | Recovery time objective (RTO): 4 hours | ☐ | Restore capability within 4 hours | DevOps |
| I-DR-005 | Recovery point objective (RPO): 1 hour | ☐ | Hourly backups or replication | DevOps |
| I-DR-006 | Monthly backup restore testing | ☐ | Test recovery procedure | DevOps |

---

## 8. SIGN-OFF SECTION

### Testing Team Sign-Off

| Category | Tested By | Date | Status | Notes |
|---|---|---|---|---|
| Security | ___________ | __/__/__ | ☐ Pass ☐ Fail | _________________________ |
| Performance | ___________ | __/__/__ | ☐ Pass ☐ Fail | _________________________ |
| Accessibility | ___________ | __/__/__ | ☐ Pass ☐ Fail | _________________________ |
| Compliance | ___________ | __/__/__ | ☐ Pass ☐ Fail | _________________________ |

### Management Approval

| Role | Name | Signature | Date |
|---|---|---|---|
| Project Manager | _______________ | _____________ | ___/___/___ |
| CTO/Technical Lead | _______________ | _____________ | ___/___/___ |
| Compliance Officer | _______________ | _____________ | ___/___/___ |
| Security Officer | _______________ | _____________ | ___/___/___ |

---

**Document Owner**: Quality Assurance & Compliance Team | **Last Updated**: Feb 10, 2026
