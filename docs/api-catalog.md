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
| identity | GET /people | people picker (active users, no emails) |
| coordination | POST /incidents/:key/participants, DELETE /incidents/:key/participants/:userId | add / remove / leave |
| coordination | POST /incidents/:key/join, POST /incidents/:key/handover | self-join, hand over command |
| actions | GET/POST /incidents/:key/actions, PATCH /actions/:actionId, GET /me/actions | actions |
| postmortem | GET/PUT /incidents/:key/postmortem, GET /incidents/:key/postmortem/export | postmortem, Markdown download |
| ai-assist | POST /incidents/:key/summary, POST /incidents/:key/postmortem/ai | AI drafts (generate only, never saved; fallback without a key) |
| dashboard | GET /dashboard | counters, active, recently resolved, my actions |
| stakeholder | GET /stakeholder/:key | read-only view (status updates only; no write methods) |
| shared | GET /health | health check |

Error shape: `{ "error": { "code", "message", "fields?" } }`. Status codes: 401, 403, 404, 409, 422.
