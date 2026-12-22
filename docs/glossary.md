# Glossary

- **Incident**: a production problem being managed (key INC-001).
- **Severity (SEV1-4)**: impact level; SEV1 critical (update every 15 min), SEV2 30 min, SEV3 60 min, SEV4 none.
- **Status**: Investigating, Identified, Monitoring, Resolved, Closed.
- **Incident Commander**: the one person leading the incident; exactly one active.
- **Comms lead / Responder / Observer**: other per-incident roles.
- **Status update**: a message posted with the current status; resets the "next update due" time.
- **Timeline**: append-only record of every event on an incident; source of truth.
- **Action item**: owned task; kind is mitigation (now) or follow-up (later).
- **Postmortem**: after-the-fact write-up built from the timeline; exportable as Markdown.
- **Stakeholder view**: read-only, plain-language incident page.
- **Slice (S0-S8)**: one end-to-end build increment (one branch, one PR).
