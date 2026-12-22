# postmortem - Spec
Status: implemented | Slice: S5 | Prefix: PMT

## Purpose
Turn the timeline into a blameless postmortem: resolution summary, editable sections, and Markdown export.

## User stories
- As a commander, after resolving I open a postmortem pre-filled from the timeline.
- As a participant, I edit the sections and export Markdown to share.

## Requirements
| ID | Requirement | Priority |
|---|---|---|
| PMT-REQ-01 | Postmortem can be created/edited only after Resolved; sections: summary, impact, root cause, what went well, what went badly, follow-ups | Must |
| PMT-REQ-02 | Pre-fill impact/timeline from timeline events and resolution summary | Must |
| PMT-REQ-03 | Export Markdown containing all sections and the event timeline | Must |
| PMT-REQ-04 | Provide the data incidents needs to enforce "close needs postmortem or skip reason" | Must |
| PMT-REQ-05 | Rendered Markdown is sanitized | Must |
| PMT-REQ-06 | Blameless wording in labels/templates (systems and process, not people) | Should |

## Business rules
- Edits write postmortem events to the timeline; AI-generated text is flagged `ai_generated` until edited and saved.
- One postmortem per incident.

## Acceptance criteria
- [x] Postmortem unavailable before Resolved (PMT-REQ-01)
- [x] Exported file contains every section and the timeline (PMT-REQ-03)

## Out of scope
Review/sign-off workflow, publishing, PDF export.
