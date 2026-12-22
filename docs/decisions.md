# Decisions log (2026-12-22)

| # | Decision | Notes |
|---|---|---|
| 1 | Product: IncidentHub, single-tenant incident command center | candidates for later: integrations |
| 2 | Stack: Next.js + TypeScript monolith, Tailwind + shadcn/ui | |
| 3 | DB: PostgreSQL + Prisma, Docker Compose locally | hosting undecided (local for now) |
| 4 | Auth: email + password, signed HTTP-only session cookie, seeded demo users | no SSO |
| 5 | Live updates: polling 5-10 s with cursor | no websockets |
| 6 | AI: optional timeline summary + postmortem draft, no-key fallback | provider behind an interface |
| 7 | Severity cadence: 15 / 30 / 60 min / none | |
| 8 | Status flow: skip forward, back one step; commander reopens Resolved, admin reopens Closed | |
| 9 | Handover auto-adds a non-participant | |
| 10 | Postmortem: draft, edit, export Markdown (no sign-off) | |
| 11 | Theme: dark default + light toggle; indigo primary | |
| 12 | Tests: Vitest unit tests for business rules only; manual checklists otherwise | |
| 13 | Git: trunk-based, Conventional Commits, squash-merge PRs, confirm before commit | |
| 14 | Automation: one hook (secret guard), one skill (new-module) | |
| 15 | Architecture: modular monolith, 10 modules, docs co-located per module | |
| 16 | Security hardening: response headers, UUID path validation, permission before validation on declare | Phase 6; CSP has no script-src (needs nonce proxy) |
| 17 | Regression safety net: `pnpm smoke` (end-to-end API checks) on top of unit tests | Phase 6; no browser test framework in the MVP |
| 18 | Demo seed: three incidents inserted only into an empty incidents table; `pnpm db:reset` for a clean demo | Phase 6 |
| 19 | Deployment cut from the MVP; `docs/release-checklist.md` lists the steps | Hosting undecided |
