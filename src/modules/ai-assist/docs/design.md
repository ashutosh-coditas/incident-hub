# ai-assist - Design
Status: implemented (S7) | Slice: S7

## Responsibilities
- `generateSummary(user, key)` and `generatePostmortemDraft(user, key)`. Both only generate text; nothing is saved until the user saves it.
- Provider interface `AiProvider { summarize, draftPostmortem }`. `selectProvider(config, factories)` picks the provider named by `AI_PROVIDER` (supported: `openai`, any OpenAI-compatible endpoint through `AI_BASE_URL`; model via `AI_MODEL`). No key, unknown provider, timeout (15 s), error or unusable output all lead to the deterministic fallback (`withFallback`).
- Fallbacks: stakeholder summary from facts (`fallback.ts`); postmortem draft = the postmortem module's fact-based draft. When the AI succeeds, empty AI sections are filled from that draft.

## Safety
- The key stays on the server (never in responses, pages or bundles). Provider errors are mapped to a generic note, never echoed.
- The prompt contains only incident facts and timeline text of declared/status/severity/update/note/resolved/closed events: no people, no role changes, no actions. Emails are removed; anything that looks like a secret (timeline `detectSecrets`) is replaced; entries are capped (60 newest, 500 chars). The system prompt tells the model to treat timeline text as data and to stay blameless.
- Permissions: summary needs `timeline.post`, postmortem draft needs `postmortem.edit` on the incident. 10 requests per minute per user (429 afterwards).

## API and UI
POST `/api/incidents/:key/summary`, POST `/api/incidents/:key/postmortem/ai`. `SummaryCard` on the incident page (editable text, copy button, labelled "AI draft" or "Template draft"). "Generate AI draft" button in the postmortem editor, which calls the URL only (no import of this module, so there is no module cycle). Saving unchanged AI text sets `ai_generated = true`; any edit clears it.

Depends on: identity, incidents, timeline, postmortem.
