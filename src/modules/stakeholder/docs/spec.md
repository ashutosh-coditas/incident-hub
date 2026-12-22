# stakeholder - Spec
Status: implemented | Slice: S7 | Prefix: STK

## Purpose
A clean, read-only, plain-language incident page for non-engineers (support, management).

## User stories
- As a support lead, I open one page and learn what is broken, how bad, who is on it, and when the next update is.

## Requirements
| ID | Requirement | Priority |
|---|---|---|
| STK-REQ-01 | Read-only page: title, severity, status, impacted services, latest update (large), next update time, commander | Should |
| STK-REQ-02 | Plain language, no controls or internal jargon | Should |
| STK-REQ-03 | Requires login; any role including viewer | Should |
| STK-REQ-04 | Auto-refresh by polling | Could |

## Business rules
- Shows only the latest status updates (not internal notes or actions).
- Uses incidents and timeline public APIs only.

## Acceptance criteria
- [x] No write controls are rendered or callable (STK-REQ-01)
- [x] Internal notes never appear (STK-REQ-01)

## Out of scope
Public (unauthenticated) status page, subscriptions, email notifications.
