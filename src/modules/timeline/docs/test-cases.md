# timeline - Test cases
Types: U = unit (Vitest), M = manual. Status: todo | pass | fail.

| ID | Req | Scenario | Steps | Expected | Type | Status |
|---|---|---|---|---|---|---|
| TML-TC-01 | TML-REQ-01 | No edit/delete paths | Try PATCH/DELETE on events | 404/405; no UI control | M | todo |
| TML-TC-02 | TML-REQ-01 | Atomicity | Force failure after change, before event | Neither saved | M | todo |
| TML-TC-03 | TML-REQ-02 | Post update | Post status + message | Event added, last_update_at set, due reset | M | todo |
| TML-TC-04 | TML-REQ-02 | Update on closed incident | Post to Closed | Rejected | U | todo |
| TML-TC-05 | TML-REQ-03 | Note validation | Empty / oversized / script tag | Rejected / sanitized | U | todo |
| TML-TC-06 | TML-REQ-04 | Overdue cadence | Table by severity incl. SEV4 | 15/30/60/none | U | todo |
| TML-TC-07 | TML-REQ-04 | Overdue boundaries | Exactly at due; 1 s before/after | Flips at due time | U | todo |
| TML-TC-08 | TML-REQ-05 | Live feed | Post in tab A | Appears in tab B within interval | M | todo |
| TML-TC-09 | TML-REQ-05 | Offline recovery | Go offline, back online | Catches up, no duplicates | M | todo |
| TML-TC-10 | TML-REQ-06 | Equal timestamps | Two events same ms | Stable, consistent order | U | todo |
| TML-TC-11 | TML-REQ-07 | Secrets warning | Open composer | Warning visible | M | todo |
| TML-TC-12 | TML-REQ-02 | Double submit | Double-click post | One event | M | todo |
| TML-TC-13 | TML-REQ-01 | XSS in update | `<img onerror>` in message | Rendered inert | M | todo |
