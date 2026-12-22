# ai-assist - Design
Status: stub (fill at S7 start) | Slice: S7

UX: "Generate summary" (stakeholder/incident page) and "Generate AI draft" (postmortem editor); results labelled "AI draft" and editable.
Domain/service: `ai-provider.ts` interface, `fallback.provider.ts` (deterministic), one real provider chosen by env; timeout + fallback wrapper.
API: POST /incidents/:id/summary, POST /incidents/:id/postmortem/ai.
Depends on: timeline, postmortem.
