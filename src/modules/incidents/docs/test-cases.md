# incidents - Test cases
Types: U = unit (Vitest), M = manual. Status: todo | pass | fail.

| ID | Req | Scenario | Steps | Expected | Type | Status |
|---|---|---|---|---|---|---|
| INC-TC-01 | INC-REQ-01 | Declare minimal | Title + severity + 1 service | Created, INC key, declarer is commander, timeline event | M | pass |
| INC-TC-02 | INC-REQ-01 | Declare invalid | Empty title / no service / bad severity | Validation errors | U | pass |
| INC-TC-03 | INC-REQ-02 | Allowed transitions | Table: skip forward, back one step | Accepted | U | pass |
| INC-TC-04 | INC-REQ-02 | Blocked transitions | Back two steps, from Closed, same status | Rejected (422) | U | pass |
| INC-TC-05 | INC-REQ-03 | Resolve without summary | Resolve with empty summary | Rejected | U | pass |
| INC-TC-06 | INC-REQ-03 | Resolve twice | Resolve a Resolved incident | Rejected | U | pass |
| INC-TC-07 | INC-REQ-04 | Close rules | Close without postmortem/skip reason; with skip reason | Rejected; accepted | U | pass |
| INC-TC-08 | INC-REQ-05 | Reopen rules | Commander reopens Resolved; commander reopens Closed; admin reopens Closed | Allowed; 403; allowed | U | pass |
| INC-TC-09 | INC-REQ-06 | Severity change | SEV2 -> SEV1 | next_update_due recomputed, event logged | U | pass |
| INC-TC-10 | INC-REQ-06 | Non-commander changes severity | Member (not commander) PATCH | 403 | M | pass |
| INC-TC-11 | INC-REQ-07 | Header at a glance | Open incident on phone width | All header fields visible, no horizontal scroll | M | todo |
| INC-TC-12 | INC-REQ-09 | Concurrent resolve | Two users resolve at once | One succeeds, one gets 409 | M | pass |
| INC-TC-13 | INC-REQ-01 | Double-click declare | Click twice quickly | One incident only | M | todo |
| INC-TC-14 | INC-REQ-08 | Filters | Filter by severity/status/service | List matches | M | pass |
| INC-TC-15 | INC-REQ-01 | Unknown incident id | GET /incidents/<bad> | 404 | M | pass |
