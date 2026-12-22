# actions - Spec
Status: implemented | Slice: S4 | Prefix: ACT

## Purpose
Track what needs to be done, by whom, and by when: immediate mitigations and later follow-ups.

## User stories
- As a commander/responder, I create an action with an owner and optional due date.
- As an owner, I move my action to in progress and done.
- As a member, I see all my open actions across incidents.

## Requirements
| ID | Requirement | Priority |
|---|---|---|
| ACT-REQ-01 | Create action: title, owner (required), due date (optional), kind mitigation / follow-up | Must |
| ACT-REQ-02 | Status Open -> In progress -> Done; Dropped requires a reason | Must |
| ACT-REQ-03 | "My actions" lists my open items; overdue highlighted | Must |
| ACT-REQ-04 | Action created/completed/dropped events appear in the timeline | Must |
| ACT-REQ-05 | Due date cannot be in the past on create | Should |
| ACT-REQ-06 | Version check for concurrent edits | Should |

## Business rules
- Every action has exactly one owner.
- Only participants (and commander/admin) create actions; the owner updates their own.

## Acceptance criteria
- [x] Action without owner is rejected (ACT-REQ-01)
- [x] Dropped without reason is rejected (ACT-REQ-02)

## Out of scope
Subtasks, reminders, assignment to teams.
