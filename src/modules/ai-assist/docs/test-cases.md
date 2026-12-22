# ai-assist - Test cases
Types: U = unit (Vitest), M = manual. Status: todo | pass | fail.

| ID | Req | Scenario | Steps | Expected | Type | Status |
|---|---|---|---|---|---|---|
| AIA-TC-01 | AIA-REQ-02 | Fallback formatter | Run fallback on sample timeline | Deterministic summary | U | todo |
| AIA-TC-02 | AIA-REQ-02 | No key | Unset key, click generate | Fallback draft, labelled | M | todo |
| AIA-TC-03 | AIA-REQ-02 | Timeout/error | Mock slow and failing provider | Fallback, no crash | U | todo |
| AIA-TC-04 | AIA-REQ-02 | Empty timeline | Generate on minimal incident | Graceful output | U | todo |
| AIA-TC-05 | AIA-REQ-03 | Editable draft | Generate then edit and save | Saved text equals edited text | M | todo |
| AIA-TC-06 | AIA-REQ-04 | Key exposure | Inspect network + bundle | No key | M | todo |
| AIA-TC-07 | AIA-REQ-04 | Prompt content | Inspect built prompt | Only timeline text, no secrets/emails | U | todo |
| AIA-TC-08 | AIA-REQ-01 | Provider selection | Set provider env | Correct provider used (mocked) | U | todo |
