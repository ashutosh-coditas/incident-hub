# incidents - Tasks
Status: S2 done, resolve/close/reopen service + API done early (UI shipped too); postmortem editor comes in Phase 4
Legend: [ ] todo, [~] doing, [x] done. Reference requirement IDs from `spec.md`.

- [x] INC-T01 (INC-REQ-01) Declare: schema, service (one transaction: incident + commander + event), form, key `INC-nnn`
- [x] INC-T02 (INC-REQ-02) State machine in `domain/` (unit tested) + PATCH route + controls
- [x] INC-T03 (INC-REQ-03) Resolve with required summary
- [x] INC-T04 (INC-REQ-04) Close needs a postmortem or a skip reason (stored as a postmortem row with `skipped_reason`)
- [x] INC-T05 (INC-REQ-05) Reopen: commander for Resolved, admin only for Closed; returns to Investigating
- [x] INC-T06 (INC-REQ-06) Severity change recomputes next update due
- [x] INC-T07 (INC-REQ-07) Header: severity, stepper, commander, elapsed, overdue badge
- [x] INC-T08 (INC-REQ-08) List with filters (status, severity, service, title search) and sort
- [x] INC-T09 (INC-REQ-09) Optimistic `version` check on every change (409 on conflict)
