# dashboard - Test cases
Types: U = unit (Vitest), M = manual. Status: todo | pass | fail.

| ID | Req | Scenario | Steps | Expected | Type | Status |
|---|---|---|---|---|---|---|
| DSH-TC-01 | DSH-REQ-01 | Sort order | Seed mixed severities/ages | SEV1 first, then older first | U | todo |
| DSH-TC-02 | DSH-REQ-01 | Resolve moves incident | Resolve an active incident | Leaves active, appears in recent | M | todo |
| DSH-TC-03 | DSH-REQ-02 | My actions | Log in as responder | Only own open actions, overdue highlighted | M | todo |
| DSH-TC-04 | DSH-REQ-04 | Counters match | Compare counters and lists | Equal | M | todo |
| DSH-TC-05 | DSH-REQ-05 | Search/filter | Search key, filter severity/status | Results correct; no results state | M | todo |
| DSH-TC-06 | DSH-REQ-05 | Injection in search | `' OR 1=1 --`, `<script>` | No effect | M | todo |
| DSH-TC-07 | DSH-REQ-06 | Auto refresh | Declare in another tab | Appears within interval | M | todo |
| DSH-TC-08 | DSH-REQ-01 | Empty state | Fresh DB, no incidents | Helpful empty state | M | todo |
