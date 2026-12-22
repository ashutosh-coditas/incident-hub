# incidents - Design
Status: implemented (S2; lifecycle commands pulled forward from S5)

## Screens
`/incidents` (filters by GET form, server rendered), `/incidents/new` (title, severity chips, service chips), `/incidents/:key` (header, commander controls, composer, live timeline, services, people, details).

## API
`GET|POST /api/incidents`, `GET|PATCH /api/incidents/:key`, `POST /api/incidents/:key/{resolve,close,reopen,updates,notes}`, `GET /api/incidents/:key/timeline`. URLs use the human key (`INC-001`), not the uuid.

## Rules
- Every command runs in ONE transaction with its timeline event.
- Optimistic concurrency: updates use `updateMany where version = <read version>` and bump `version`; a lost race returns 409 (proved with two parallel resolves).
- Status change (PATCH) only moves among Investigating / Identified / Monitoring: skip forward or back one step. Resolved/Closed go through resolve/close/reopen.
- Reopen returns the incident to Investigating and restarts the update clock.
- Closing without a postmortem stores the skip reason on a postmortem row (the postmortem editor can replace it with a full postmortem).
- `permissions` are returned with the incident so the UI shows only allowed controls; the server re-checks every call.

## Domain files
`incident-state-machine.ts`, `incident-key.ts` (both unit tested). Depends on: services, identity, timeline.
- List search (`q`) matches the title (case-insensitive, `%`/`_` literal) or the key (`INC-007`, `inc7`, `7`); `IncidentSummary` now includes `resolvedAt` for the dashboard.
