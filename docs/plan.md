# Development plan (approved 2026-12-22)

Slices S0-S8 from `AGENTS.md` grouped into phases. One branch + one PR per phase/slice; confirm before commit/push/PR.

| Phase | Slice | Modules | Goal | Exit criteria | Est. |
|---|---|---|---|---|---|
| 0 | - | - | Finish playground: fix hook exec bit, git init, test hook, mise trust, gh auth, GitHub remote, first commit | Hook verified, git ready | 15 min |
| 1 | S0 | shared | Boilerplate: Next.js + TS, Tailwind, shadcn/ui, Prettier, Vitest, Zod/RHF/TanStack Query, Prisma + Docker Postgres, env validation, theme (dark default), tokens, `/api/health`, scripts | `pnpm dev` runs; DB connects; lint/typecheck/test green | ~1 h |
| 2 | S1 | identity | Full Prisma schema + migration, base seed, auth, guard, permissions (unit tested), login, admin users, app shell | Each role logs in; 401/403 correct; matrix tests pass | ~2 h |
| 3 | S2+S3 | services, incidents, timeline | Service catalog; declare/list/detail + state machine; timeline events, updates, notes, overdue, polling, composer | Declare, post updates, live feed + overdue flag | 3-4 h |
| 4 | S4+S5 | coordination, actions, postmortem | Participants + handover; actions + My actions; resolve/close/reopen; postmortem + Markdown export | Full lifecycle works with correct permissions | 3-4 h |
| 5 | S6+S7 | dashboard, stakeholder, ai-assist | Dashboard + filters; stakeholder read-only page; AI provider + fallback | Counters match; no writes on stakeholder page; AI works with/without key | 2-3 h |
| 6 | S8 | all | Finish unit tests; QA checklist + demo script from fresh seed; security/validation pass; polish; demo seed; README; optional deploy | Release checklist ticked | ~2 h |

## Status
- Phase 0: done. Phase 1: done (PR #1). Phase 2: done (PR #2). Phase 3: done (PR #3). Phase 4: done (PR #4). Phase 5: done (PR #5). Phase 6: done (PR #6). All planned phases merged; deployment is still undecided.

## Per-phase routine
1. Fill the module's `design.md`, `plan.md`, `tasks.md` (use the `new-module` skill if the module folder is missing).
2. Build UI + API + DB end to end; write unit tests for domain rules first.
3. Run `pnpm lint && pnpm typecheck && pnpm test`; manual checks from `test-cases.md`.
4. Tick tasks and test-case statuses; update `module-index.md`.
5. Draft commit/PR text, wait for confirmation; save the conversation dump.

## Scope-cut order (if a phase runs 50% over)
AI assist -> stakeholder view -> filters/search -> update templates -> reopen.
