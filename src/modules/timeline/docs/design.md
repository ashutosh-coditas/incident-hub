# timeline - Design
Status: stub (fill at S3 start) | Slice: S3

UX: update composer (templates, secrets warning) + live feed on the incident page; overdue badge in the header.
Data: `timeline_events`, `status_updates`. API: GET /incidents/:id/timeline?after=cursor, POST updates/notes.
Domain: `overdue.ts` (cadence per severity), `event-types.ts`. Service exposes `recordEvent(tx, ...)` for other modules.
Client: TanStack Query with cursor polling (5-10 s).
Depends on: shared only. Used by: all incident modules.
