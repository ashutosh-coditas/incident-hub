# services - Spec
Status: drafted | Slice: S2 | Prefix: SVC

## Purpose
A small catalog of the systems/services that can be impacted by an incident.

## User stories
- As an admin, I add and edit services with an owning team.
- As a member, I pick impacted services when declaring an incident.

## Requirements
| ID | Requirement | Priority |
|---|---|---|
| SVC-REQ-01 | Admin creates/edits services (unique name, owning team, description) | Must |
| SVC-REQ-02 | All logged-in roles can list services (for selection) | Must |
| SVC-REQ-03 | Seed 6 realistic services | Must |
| SVC-REQ-04 | A service used by incidents is archived, not deleted | Should |

## Business rules
- Service names are unique (case-insensitive).
- Only admin can write.

## Acceptance criteria
- [ ] Duplicate name is rejected with a field error (SVC-REQ-01)
- [ ] Member cannot create a service (SVC-REQ-01)

## Out of scope
Dependency maps, health checks, ownership rotation.
