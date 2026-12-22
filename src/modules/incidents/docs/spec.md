# incidents - Spec
Status: drafted | Slice: S2 (+S5 resolve/close) | Prefix: INC

## Purpose
The core entity: declare an incident, move it through its lifecycle, and show its current state at a glance.

## User stories
- As a member, I declare an incident in under 30 seconds.
- As a commander, I change status and severity, resolve, and close.
- As anyone, I see severity, status, commander, latest update and next update due at a glance.

## Requirements
| ID | Requirement | Priority |
|---|---|---|
| INC-REQ-01 | Declare: title, severity (SEV1-4), at least one service required; description optional; declarer becomes commander; key `INC-nnn`; first timeline event | Must |
| INC-REQ-02 | State machine Investigating -> Identified -> Monitoring -> Resolved -> Closed; commander may skip forward or go back one step | Must |
| INC-REQ-03 | Resolve requires a resolution summary; sets resolved_at | Must |
| INC-REQ-04 | Close requires a postmortem or an explicit skip reason | Must |
| INC-REQ-05 | Reopen: commander for Resolved, admin only for Closed | Must |
| INC-REQ-06 | Change severity (commander/admin); recompute next update due | Must |
| INC-REQ-07 | Detail header: severity badge, status stepper, commander, elapsed time, next update due (red when overdue) | Must |
| INC-REQ-08 | List with sort by severity/age; filters by status, severity, service | Should |
| INC-REQ-09 | Optimistic version check on edits (409 on conflict) | Should |

## Business rules
- Only commander/admin change severity/status or resolve; closed incidents accept no updates.
- Every change writes a timeline event in the same transaction.
- Times are UTC from the server.

## Acceptance criteria
- [ ] Declare with only title + severity + service succeeds (INC-REQ-01)
- [ ] Invalid transitions are rejected with 422; allowed ones succeed (INC-REQ-02)
- [ ] Resolve without summary is rejected (INC-REQ-03)

## Out of scope
Merging incidents, parent/child incidents, templates per service.
