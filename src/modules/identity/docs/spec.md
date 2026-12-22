# identity - Spec
Status: drafted | Slice: S1 | Prefix: IDN

## Purpose
Authenticate users, manage sessions, and enforce account roles (admin / member / viewer) on the server.

## User stories
- As a user, I log in with email and password to reach the app.
- As an admin, I create users and set their role.
- As any role, I only see and do what the permissions matrix (`docs/permissions.md`) allows.

## Requirements
| ID | Requirement | Priority |
|---|---|---|
| IDN-REQ-01 | Login with email + password; failure shows a generic error | Must |
| IDN-REQ-02 | Signed HTTP-only, SameSite session cookie; logout clears it | Must |
| IDN-REQ-03 | Server-side guard on every endpoint: 401 unauthenticated, 403 forbidden; permissions defined once in `domain/` | Must |
| IDN-REQ-04 | Admin manages users (create, change role, deactivate) | Must |
| IDN-REQ-05 | Seeded demo users: admin, commander-type member, responder member, viewer | Must |
| IDN-REQ-06 | Login rate limiting | Should |

## Business rules
- Passwords hashed with bcrypt; hashes never returned by any API.
- Deactivated users cannot log in but remain visible in history.
- Logged-out users are redirected to login.

## Acceptance criteria
- [ ] Valid login opens the dashboard; wrong password gives the same generic error as unknown email (IDN-REQ-01)
- [ ] Viewer write calls return 403 even when called directly (IDN-REQ-03)
- [ ] Admin-only endpoints return 403 for members (IDN-REQ-03, IDN-REQ-04)

## Out of scope
SSO/OAuth, password reset email, MFA.
