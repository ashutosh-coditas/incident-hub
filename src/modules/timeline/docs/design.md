# timeline - Design
Status: implemented (S3)

## Responsibilities
- Owns `timeline_events`: `recordEvent(tx, ...)` (called by other modules inside their own transaction) and `listEvents(incidentId, after)`.
- Pure domain: `overdue.ts` (cadence 15/30/60/none, overdue flips at `now >= due`), `secrets.ts`, `event-types.ts`, `describe-event.ts`.
- UI: `TimelineFeed` (polls every 7 s with a cursor, merges by id so nothing duplicates, refreshes the page when new events arrive), `UpdateComposer` (update or note, template, secrets warning), `UpdateDue` badge.

## Why status updates and notes are posted through `incidents`
Posting an update also changes the incident (last_update_at, next_update_due_at) and needs the participant check. Because `timeline` may depend on shared only, the `postUpdate` / `postNote` services live in `incidents` and call `recordEvent`. The routes are `POST /api/incidents/:key/updates` and `/notes`. The Zod `messageSchema` lives here.

## Cursor
`seq` is a bigserial: unique and strictly increasing, so events with equal timestamps keep a stable order. API: `GET /api/incidents/:key/timeline?after=<seq>` returns `{ events, cursor }`; `seq` is serialised as a string.

## Safety
Messages are stored as plain text and rendered as text (React escapes them). Max 2000 characters.
- Also exposes `listStatusUpdates(incidentId, limit)` (newest-first, status updates only) for the stakeholder view.
