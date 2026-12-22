# API catalog (JSON under /api; updated as built)

| Module | Endpoint | Purpose |
|---|---|---|
| identity | POST /auth/login, POST /auth/logout, GET /me | session |
| identity | GET/POST/PATCH /users | admin user management |
| services | GET/POST/PATCH /services | catalog |
| incidents | GET/POST /incidents, GET /incidents/:key | list (filters), declare, detail (`:key` is e.g. INC-001) |
| incidents | PATCH /incidents/:key | severity/status change |
| incidents | POST /incidents/:key/resolve, /close, /reopen | lifecycle |
| timeline | GET /incidents/:key/timeline?after=cursor | polling |
| incidents | POST /incidents/:key/updates, /notes | status update, note (logged via timeline) |
| coordination | POST/DELETE /incidents/:id/participants, POST /incidents/:id/handover | roles |
| actions | GET/POST /incidents/:id/actions, PATCH /actions/:id, GET /me/actions | actions |
| postmortem | GET/PUT /incidents/:id/postmortem, GET .../export.md | postmortem |
| ai-assist | POST /incidents/:id/summary, POST /incidents/:id/postmortem/ai | AI drafts |
| dashboard | GET /dashboard | counts and lists |
| stakeholder | GET /stakeholder/:incidentKey | read-only view |
| shared | GET /health | health check |

Error shape: `{ "error": { "code", "message", "fields?" } }`. Status codes: 401, 403, 404, 409, 422.
