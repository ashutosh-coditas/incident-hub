# timeline - Spec
Status: drafted | Slice: S3 | Prefix: TML

## Purpose
The append-only record of everything that happens on an incident, plus status updates, notes, update-overdue tracking and live polling. It is the source of truth for the postmortem.

## User stories
- As a responder, I post what I found and it appears for everyone within seconds.
- As a commander, I see when the next update is due and when it is overdue.
- As anyone, I trust the timeline because it cannot be edited.

## Requirements
| ID | Requirement | Priority |
|---|---|---|
| TML-REQ-01 | Append-only events for every state change; server UTC timestamps; no edit/delete path | Must |
| TML-REQ-02 | Post a status update (status + message); updates last_update_at and next_update_due_at | Must |
| TML-REQ-03 | Add a manual note | Must |
| TML-REQ-04 | Overdue indicator by severity: SEV1 15 min, SEV2 30, SEV3 60, SEV4 none; shown with text + colour | Must |
| TML-REQ-05 | Cursor-based polling (`after=<cursor>`), refresh every 5-10 s, no duplicates after reconnect | Must |
| TML-REQ-06 | Stable ordering for events with equal timestamps | Must |
| TML-REQ-07 | Composer warns against pasting secrets | Must |
| TML-REQ-08 | Update templates (what we know / impact / next step / next update time) | Should |

## Business rules
- Other modules record events only through this module's service, inside their own transaction.
- Event types: status_change, update, note, role_change, severity_change, action_created, action_completed, resolved, closed, reopened, postmortem_event.

## Acceptance criteria
- [ ] No API or UI path edits or deletes an event (TML-REQ-01)
- [ ] A second browser sees a new update within one polling interval, without duplicates (TML-REQ-05)
- [ ] Overdue flag flips exactly at the due time (TML-REQ-04)

## Out of scope
Websockets, event editing, attachments.
