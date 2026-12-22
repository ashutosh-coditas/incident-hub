# postmortem - Design
Status: implemented (S5) | Slice: S5

## Responsibilities
- Owns `postmortems`: get, save (upsert), Markdown export.
- Pure domain: `postmortem-builder.ts` (`buildPostmortemDraft`, `isPostmortemAvailable`, `EMPTY_SECTIONS`) and `markdown-export.ts` (`renderPostmortemMarkdown`, `escapeHtml`).

## Rules
- Available once the incident is Resolved or Closed. Summary required (min 10 chars); sections: impact, rootCause, wentWell, wentBadly, followUps.
- Draft is built from facts (service, declared time, severity, timeline, follow-up actions); blameless; human sections left empty.
- Saving clears `skippedReason`, stores `aiGenerated` as sent by the editor (true only for unedited AI text) and writes a `postmortem_event`.
- Export neutralises `<` and `&` in user text; served as `text/markdown` attachment with `nosniff`.
- Close gate (in `incidents`): a postmortem row (content or skip reason) must exist. A skip reason creates a row with `skippedReason`.

## API
GET/PUT `/api/incidents/:key/postmortem`, GET `/api/incidents/:key/postmortem/export`. Page `/incidents/:key/postmortem`.

Depends on: incidents, timeline, actions. Used by: ai-assist.
