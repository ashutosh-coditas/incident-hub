# postmortem - Design
Status: stub (fill at S5 start) | Slice: S5

UX: Resolve dialog (summary), Postmortem tab/page with section editors, "Generate AI draft" (S7), Export Markdown, Skip-with-reason on close.
Data: `postmortems`. API: GET/PUT /incidents/:id/postmortem, GET .../export.md.
Domain: `postmortem-builder.ts` (timeline -> sections), `markdown-export.ts`.
Depends on: incidents, timeline. Used by: ai-assist.
