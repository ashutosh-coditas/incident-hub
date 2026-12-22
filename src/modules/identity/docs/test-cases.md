# identity - Test cases
Types: U = unit (Vitest), M = manual. Status: todo | pass | fail.

| ID | Req | Scenario | Steps | Expected | Type | Status |
|---|---|---|---|---|---|---|
| IDN-TC-01 | IDN-REQ-01 | Valid login | Submit seeded member credentials | Redirect to dashboard, session cookie set | M | todo |
| IDN-TC-02 | IDN-REQ-01 | Wrong password vs unknown email | Submit each | Same generic error message | M | todo |
| IDN-TC-03 | IDN-REQ-02 | Cookie flags | Inspect cookie after login | HTTP-only, SameSite set; logout clears | M | todo |
| IDN-TC-04 | IDN-REQ-03 | Permissions matrix | Table-driven role x action | Matches `docs/permissions.md` | U | todo |
| IDN-TC-05 | IDN-REQ-03 | Unauthenticated API call | Call any endpoint without session | 401 | M | todo |
| IDN-TC-06 | IDN-REQ-03 | Viewer writes via API | POST as viewer | 403 | M | todo |
| IDN-TC-07 | IDN-REQ-04 | Member opens admin API/page | Call /users as member | 403 | M | todo |
| IDN-TC-08 | IDN-REQ-04 | Deactivated user login | Deactivate then login | Rejected; history still shows name | M | todo |
| IDN-TC-09 | IDN-REQ-06 | Brute force | 10 bad logins quickly | Rate limited | M | todo |
| IDN-TC-10 | IDN-REQ-01 | Password hash exposure | Inspect all user responses | No `password_hash` field | M | todo |
