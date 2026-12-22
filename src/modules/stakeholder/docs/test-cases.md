# stakeholder - Test cases
Types: U = unit (Vitest), M = manual. Status: todo | pass | fail.

| ID | Req | Scenario | Steps | Expected | Type | Status |
|---|---|---|---|---|---|---|
| STK-TC-01 | STK-REQ-01 | Content | Open page for active incident | All listed fields visible, latest update prominent | M | todo |
| STK-TC-02 | STK-REQ-01 | Read-only | Inspect page and API | No write controls; writes via this route impossible | M | pass |
| STK-TC-03 | STK-REQ-01 | Internal data hidden | Add note/action, reload page | Not shown | M | pass |
| STK-TC-04 | STK-REQ-03 | Auth | Open while logged out | Redirect to login | M | pass |
| STK-TC-05 | STK-REQ-03 | Viewer access | Log in as viewer | Page loads | M | pass |
| STK-TC-06 | STK-REQ-02 | Phone width | 360px | Readable, no horizontal scroll | M | todo |
| STK-TC-07 | STK-REQ-04 | Refresh | Post update elsewhere | Page updates within interval | M | todo |
| STK-TC-08 | STK-REQ-01 | Unknown key | /stakeholder/INC-999 | 404 page | M | pass |
