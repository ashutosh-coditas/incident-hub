# postmortem - Test cases
Types: U = unit (Vitest), M = manual. Status: todo | pass | fail.

| ID | Req | Scenario | Steps | Expected | Type | Status |
|---|---|---|---|---|---|---|
| PMT-TC-01 | PMT-REQ-01 | Before resolved | Open postmortem on active incident | Blocked | U | todo |
| PMT-TC-02 | PMT-REQ-02 | Builder from sample timeline | Run builder on fixture | Sections pre-filled correctly | U | todo |
| PMT-TC-03 | PMT-REQ-02 | Empty timeline | Run builder on minimal incident | No crash, sensible defaults | U | todo |
| PMT-TC-04 | PMT-REQ-03 | Export | Export after edits | File has all sections + timeline, matches stored content | M | todo |
| PMT-TC-05 | PMT-REQ-04 | Close gate | Close with none / with content / with skip reason | Rejected / accepted / accepted | U | todo |
| PMT-TC-06 | PMT-REQ-05 | Markdown XSS | Script/HTML in sections | Rendered inert | M | todo |
| PMT-TC-07 | PMT-REQ-01 | Non-participant edits | Unrelated member edits | 403 | M | todo |
| PMT-TC-08 | PMT-REQ-01 | One per incident | Create twice | Second returns the existing one | U | todo |
