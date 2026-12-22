# actions - Design
Status: implemented (S4) | Slice: S4

## Responsibilities
- Owns `action_items`: create, update, list per incident, list "mine".
- Pure domain `action-status.ts`: `checkActionStatusChange`, `isFinished`, `isActionOverdue`, `checkDueDate`.

## Rules
- Flow open -> in_progress -> done. Dropped needs a reason. Done/dropped can only go back to open.
- Owner must be an active non-viewer. Owner updates their action; commander/admin can reassign and edit any.
- Due date not in the past on create (client sends an ISO datetime at local end of day).
- Optimistic concurrency via `version` (409 on stale edit).
- Timeline events: `action_created`, `action_updated`, `action_completed`, `action_dropped` (new enum value `action_updated`), each with `payload.message`.

## API
GET/POST `/api/incidents/:key/actions`, PATCH `/api/actions/:actionId`, GET `/api/me/actions`.

## UI
`ActionsPanel` on the incident page, `ActionDue` badge, "My actions" page (`/actions`).

Depends on: incidents, timeline, identity. Used by: postmortem (follow-ups), dashboard.
