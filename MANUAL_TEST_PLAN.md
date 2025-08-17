# Manual Usability Test Plan

Audience: Freelancers, agencies, SMEs using CRM for clients, projects, invoices, payments.

## Scenarios (at least 5)

1. Onboard a new client and first project
2. Set up a recurring invoice template and send first invoice
3. Track payment status and follow up on overdue invoices
4. Upload project assets and share with client
5. Review revenue and pipeline health (dashboards) and adjust pricing

## Scripts, Steps, Success Criteria

### 1) Onboard a new client and first project
- Steps:
  1. Navigate to `Clients`
  2. Create a new client with realistic details
  3. Navigate to `Projects`
  4. Create a new project linked to that client
- Success Criteria:
  - Client appears in list with correct name and contact
  - Project appears with client association

### 2) Set up a recurring invoice template and send first invoice
- Steps:
  1. Go to `Invoices`
  2. Create a new invoice for the project, add two line items
  3. Choose a template and branding profile (if available)
  4. Save and send/share invoice
- Success Criteria:
  - Invoice shows in list with accurate total and due date
  - Share link is generated and opens public view

### 3) Track payment status and follow up on overdue invoices
- Steps:
  1. Open Invoices list and filter by `Overdue`
  2. Open an overdue invoice
  3. Trigger reminder (if available) or note follow-up method
- Success Criteria:
  - Overdue filter shows matching entries
  - Reminder action (or log) recorded

### 4) Upload project assets and share with client
- Steps:
  1. Open a project
  2. Upload one or more files (or simulate)
  3. Tag files and verify they appear in project assets
- Success Criteria:
  - Files listed with correct metadata and preview

### 5) Review revenue and pipeline health and adjust pricing
- Steps:
  1. Visit Dashboard/Reports
  2. Review revenue, outstanding, and pipeline charts
  3. Navigate to Products/Price Rules (if present) and update a rule
- Success Criteria:
  - Metrics render without errors
  - Updated price rule persists during session

## Participant Instructions

- Use your own laptop, Chrome preferred.
- Think aloud. Narrate what you expect and what surprises you.
- Timebox each scenario to ~10 minutes. Total session ~60 minutes.

## Recording & Feedback Tools

- Screen + voice capture: Loom (or Zoom recording)
- Task completion + SUS: Google Forms template
- Notes & issue tracking: Notion database template

## Feedback Template

- Task reference: [Scenario #]
- Outcome: Success / Partial / Failed
- Time to complete: [minutes]
- Confusions / blockers:
- Missing affordances / unclear copy:
- Bugs observed (with steps):
- Severity: P0/P1/P2
- Suggestions:

## Moderator Guide

- Warm-up: goals and prior tools
- Encourage think-aloud, avoid leading
- Probe:
  - What would you expect to happen?
  - What would you look for next?
  - How confident are you you completed the task?

## Data Capture

- Export Google Forms CSV after sessions
- Tag findings by scenario and severity in Notion
- Create GitHub issues for P0/P1 with reproduction steps and video link
