# coordination - Design
Status: stub (fill at S4 start) | Slice: S4

UX: "People" panel in the incident right rail; add-participant dialog; handover dialog.
Data: `participants` (partial unique index: one active commander). API: POST/DELETE /incidents/:id/participants, POST /incidents/:id/handover.
Domain: `commander-rules.ts` (handover, remove-only-commander).
Depends on: incidents, timeline, identity.
