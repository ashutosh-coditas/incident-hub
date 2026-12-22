# actions - Test cases
Types: U = unit (Vitest), M = manual. Status: todo | pass | fail.

| ID | Req | Scenario | Steps | Expected | Type | Status |
|---|---|---|---|---|---|---|
| ACT-TC-01 | ACT-REQ-01 | Create valid action | Title + owner | Created, listed, event logged | M | todo |
| ACT-TC-02 | ACT-REQ-01 | Missing owner/title | Submit | Validation error | U | todo |
| ACT-TC-03 | ACT-REQ-02 | Status flow | Open -> In progress -> Done | Accepted; completed_at set | U | todo |
| ACT-TC-04 | ACT-REQ-02 | Drop rules | Drop with/without reason | Rejected / accepted | U | todo |
| ACT-TC-05 | ACT-REQ-03 | My actions | Open "My actions" | Only my open items; overdue highlighted | M | todo |
| ACT-TC-06 | ACT-REQ-04 | Timeline events | Create, complete | Events present in order | M | todo |
| ACT-TC-07 | ACT-REQ-05 | Past due date | Create with past date | Rejected | U | todo |
| ACT-TC-08 | ACT-REQ-06 | Stale edit | Edit after another user changed it | 409 conflict | M | todo |
| ACT-TC-09 | ACT-REQ-01 | Non-participant creates | Member not in incident posts action | 403 | M | todo |
| ACT-TC-10 | ACT-REQ-02 | Non-owner updates | Other member changes status | 403 (unless commander/admin) | M | todo |
