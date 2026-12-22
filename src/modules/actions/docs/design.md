# actions - Design
Status: stub (fill at S4 start) | Slice: S4

UX: Actions tab in the incident right rail (create, status chips, owner, due); "My actions" page.
Data: `action_items`. API: GET/POST /incidents/:id/actions, PATCH /actions/:id, GET /me/actions.
Domain: `action-status.ts` (allowed status changes, drop reason rule).
Depends on: incidents, timeline, identity. Used by: dashboard.
