# dashboard - Spec
Status: implemented | Slice: S6 | Prefix: DSH

## Purpose
One screen that answers "what is on fire, and what is on me?".

## User stories
- As a commander, I see active incidents sorted by severity and age.
- As a responder, I see my open actions.
- As anyone, I find past incidents with search and filters.

## Requirements
| ID | Requirement | Priority |
|---|---|---|
| DSH-REQ-01 | Active incidents as cards sorted by severity then age, with status, commander, next update due | Must |
| DSH-REQ-02 | "My open actions" widget (overdue highlighted) | Must |
| DSH-REQ-03 | Recently resolved incidents | Must |
| DSH-REQ-04 | Counters (active by severity, overdue updates) match the lists | Must |
| DSH-REQ-05 | Search by title/key and filter by status, severity, service | Should |
| DSH-REQ-06 | Auto-refresh by polling | Should |

## Business rules
- Read-only module; uses incidents and actions through their public APIs.
- Empty states explain the next step.

## Acceptance criteria
- [x] Counters equal list lengths for the same data (DSH-REQ-04)
- [x] Resolved incidents leave the active section (DSH-REQ-01)

## Out of scope
MTTA/MTTR charts, exports.
