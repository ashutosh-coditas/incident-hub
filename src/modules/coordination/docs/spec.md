# coordination - Spec
Status: implemented | Slice: S4 | Prefix: COO

## Purpose
Who is involved in an incident and in what role, with exactly one clear commander at all times.

## User stories
- As a commander, I add responders and a comms lead and hand over command when I am off shift.
- As a member, I join an incident as responder or observer.
- As anyone, I see who is involved and in which role.

## Requirements
| ID | Requirement | Priority |
|---|---|---|
| COO-REQ-01 | Exactly one active commander per incident (DB partial unique index + service rule) | Must |
| COO-REQ-02 | Add/remove participants with roles comms / responder / observer | Must |
| COO-REQ-03 | Handover commander; a non-participant is auto-added; event logged | Must |
| COO-REQ-04 | The only commander cannot be removed without a handover | Must |
| COO-REQ-05 | People panel lists participants with roles | Must |
| COO-REQ-06 | Members can self-join as responder/observer | Should |

## Business rules
- Declarer is commander by default. Commander/admin manage participants.
- Every change writes a role_change timeline event.

## Acceptance criteria
- [x] After any sequence of handovers there is exactly one active commander (COO-REQ-01)
- [x] Handover to a non-participant succeeds and adds them (COO-REQ-03)

## Out of scope
On-call schedules, paging, escalation policies.
