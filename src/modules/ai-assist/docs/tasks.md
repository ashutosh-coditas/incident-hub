# ai-assist - Tasks
Status: done (S7) | Slice: S7
Legend: [ ] todo, [~] doing, [x] done. Reference requirement IDs from `spec.md`.

- [x] AIA-T01 (AIA-REQ-01) `AiProvider` interface, `selectProvider`, env `AI_PROVIDER`, `AI_API_KEY`, `AI_MODEL`, `AI_BASE_URL`
- [x] AIA-T02 (AIA-REQ-02) `fallback.ts`, `with-fallback.ts` (15 s timeout), postmortem fallback = fact-based draft
- [x] AIA-T03 (AIA-REQ-04) `prompt.ts` redaction (emails, secrets), caps, prompt-injection guard
- [x] AIA-T04 (AIA-REQ-05, 06) `openai.provider.ts`, `parse-output.ts`
- [x] AIA-T05 (AIA-REQ-03, 04) Service, permissions, rate limit; routes `/summary` and `/postmortem/ai`
- [x] AIA-T06 (AIA-REQ-03) `SummaryCard`; "Generate AI draft" in the postmortem editor; `ai_generated` flag on save
