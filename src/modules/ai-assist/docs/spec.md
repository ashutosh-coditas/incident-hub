# ai-assist - Spec
Status: implemented | Slice: S7 | Prefix: AIA

## Purpose
Optional AI help: a plain-language timeline summary for stakeholders and a postmortem draft. The product works fully without it.

## User stories
- As a commander, I generate a stakeholder summary from the timeline.
- As a commander, I generate a postmortem draft and edit it before saving.

## Requirements
| ID | Requirement | Priority |
|---|---|---|
| AIA-REQ-01 | Provider interface (`summarize`, `draftPostmortem`) selected by env config | Must |
| AIA-REQ-02 | Deterministic template-based fallback when no key, timeout, or error | Must |
| AIA-REQ-03 | Output labelled "AI draft" and editable before saving | Must |
| AIA-REQ-04 | API key stays server-side; prompt contains only timeline text | Must |
| AIA-REQ-05 | Timeline summary for stakeholders | Should |
| AIA-REQ-06 | Postmortem draft from timeline | Should |

## Business rules
- Timeouts (~15 s) fall back automatically; failures never block the user flow.
- AI output is never saved without the user pressing save.

## Acceptance criteria
- [x] With no key configured, both actions still return a useful draft (AIA-REQ-02)
- [x] Key never appears in client bundles or responses (AIA-REQ-04)

## Out of scope
Chat assistant, automatic updates, root cause prediction.
