# services - Test cases
Types: U = unit (Vitest), M = manual. Status: todo | pass | fail.

| ID | Req | Scenario | Steps | Expected | Type | Status |
|---|---|---|---|---|---|---|
| SVC-TC-01 | SVC-REQ-01 | Admin creates service | Fill name + team | Appears in list | M | todo |
| SVC-TC-02 | SVC-REQ-01 | Duplicate name | Create same name in different case | Rejected, field error | U | todo |
| SVC-TC-03 | SVC-REQ-01 | Empty/oversized name | Submit invalid | Validation error | U | todo |
| SVC-TC-04 | SVC-REQ-01 | Member writes | POST /services as member | 403 | M | todo |
| SVC-TC-05 | SVC-REQ-02 | Viewer lists | GET /services | 200 with list | M | todo |
| SVC-TC-06 | SVC-REQ-04 | Archive used service | Archive service linked to incident | Hidden from picker, history intact | M | todo |
