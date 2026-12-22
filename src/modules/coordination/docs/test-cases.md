# coordination - Test cases
Types: U = unit (Vitest), M = manual. Status: todo | pass | fail.

| ID | Req | Scenario | Steps | Expected | Type | Status |
|---|---|---|---|---|---|---|
| COO-TC-01 | COO-REQ-01 | One commander invariant | Table of handover/remove sequences | Always exactly one active commander | U | todo |
| COO-TC-02 | COO-REQ-01 | Simultaneous handovers | Two users hand over at once | Still one commander (DB constraint) | M | todo |
| COO-TC-03 | COO-REQ-02 | Add responder/comms | Commander adds users | Shown in people panel with role | M | todo |
| COO-TC-04 | COO-REQ-02 | Non-commander adds | Member (not commander) adds | 403 | M | todo |
| COO-TC-05 | COO-REQ-03 | Handover to participant | Hand over | Roles swap, event logged | U | todo |
| COO-TC-06 | COO-REQ-03 | Handover to non-participant | Hand over to outsider | Auto-added, becomes commander | U | todo |
| COO-TC-07 | COO-REQ-04 | Remove only commander | Remove commander | Blocked with message | U | todo |
| COO-TC-08 | COO-REQ-06 | Self-join | Member joins as responder | Added | M | todo |
| COO-TC-09 | COO-REQ-02 | Viewer joins | Viewer tries to join | 403 | M | todo |
