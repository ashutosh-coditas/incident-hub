# IncidentHub: agent instructions

IncidentHub is an incident command center for one engineering org: declare an
incident, coordinate people, track status, post updates, track actions, and
document what happened (timeline + postmortem). MVP only; the dev window is very
short. Details of the decisions live in `conversations/` (phases 5-9).

## Stack (decided)
Next.js (App Router) + TypeScript (strict), Tailwind + shadcn/ui, TanStack Query
(polling 5-10 s), React Hook Form + Zod, PostgreSQL + Prisma (Docker Compose
locally), email+password auth with signed HTTP-only session cookie, Vitest.
Hosting is undecided (local for now). Package manager: pnpm. Tools pinned in
`mise.toml`.

## Commands
`pnpm dev` | `pnpm build` | `pnpm lint` | `pnpm typecheck` | `pnpm test` | `pnpm format` |
`pnpm db:up` / `db:down` (Docker Postgres on host port 5433) | `pnpm db:generate` | `pnpm db:migrate` | `pnpm db:seed`.
Versions: Next.js 16, React 19, Tailwind 4, Prisma 7 (driver adapter `@prisma/adapter-pg`; client generated to `src/generated/prisma`, gitignored), Vitest 5.

## Architecture and layout (modular monolith; details in `docs/architecture.md`)
- `src/app/`: routes only (thin): guard -> Zod parse -> module service -> JSON.
- `src/modules/<name>/`: feature modules: `docs/ domain/ service/ schemas/ components/ hooks/ index.ts` (only what is needed); tests are co-located (`*.test.ts` next to the code).
  Modules: identity, services, incidents, timeline, coordination, actions, postmortem, dashboard, ai-assist, stakeholder (see `docs/module-index.md`).
- `src/shared/`: `ui/ lib/ config/ types/` (cross-cutting only).  `prisma/`: schema, migrations, seed.  `infra/`: docker compose.
- Rules: import other modules only via `@/modules/<name>`; no circular deps; `domain/` is pure and unit tested; each mutation + its timeline event in ONE transaction.
- Each module has `docs/{spec,design,plan,tasks,test-cases}.md`; requirement IDs `<PREFIX>-REQ-nn` link spec, tasks (`-Tnn`) and test cases (`-TCnn`). Keep them in sync with the code. Use the `new-module` skill to scaffold a module.
- Project docs in `docs/`: architecture, conventions, data-model, api-catalog, permissions, glossary, module-index, demo-script, decisions.

## Naming (details in `docs/conventions.md`)
kebab-case folders and non-component files; PascalCase `.tsx` components; `use-*.ts` hooks; `.service.ts` / `.schema.ts` / `.test.ts` suffixes; camelCase code, PascalCase types, UPPER_SNAKE constants/env; DB snake_case plural tables, Prisma PascalCase singular models; API paths kebab-case plural nouns.

## Product rules (final)
- Roles: account = admin | member | viewer; per incident = commander | comms | responder | observer.
- Severity SEV1-4; update due every 15 / 30 / 60 min / none. Status: Investigating -> Identified -> Monitoring -> Resolved -> Closed.
- Commander may skip forward or go back one step; commander reopens Resolved, only admin reopens Closed.
- Exactly one active commander; handover auto-adds a non-participant.
- Resolve needs a summary; Close needs a postmortem or a skip reason.
- Timeline is append-only with server UTC timestamps. No edit or delete paths.
- AI (timeline summary, postmortem draft) is optional, editable, has a no-key fallback.
- Out of scope: integrations, paging, SSO, multi-tenant, public status page, websockets, postmortem sign-off.
- Should-have (after core): stakeholder read-only view, search/filter, update templates, reopen.

## Build slices (one branch + one PR each; finish end to end before the next)
S0 setup/scaffold -> S1 auth, roles, shell, seed -> S2 services + declare + list/detail
-> S3 timeline, updates, overdue, polling -> S4 roles/handover + actions
-> S5 resolve/close + postmortem + Markdown export -> S6 dashboard + filters + my actions
-> S7 AI assist + stakeholder view -> S8 tests, polish, README, demo script.
Cut S7/S8 extras first if time runs short.

## Definition of done (per slice)
UI + API + DB work end to end; inputs validated server-side; permissions enforced
server-side; timeline event for every state change; unit tests for new rules pass;
lint + typecheck pass; checked at phone width in dark and light; seed still loads.
Before finishing a slice run `pnpm lint && pnpm typecheck && pnpm test`.

## Git and process
- Trunk-based: `main` is always runnable; short-lived branches `feat/sN-name`, `fix/`, `chore/`, `docs/`; squash-merge PRs; self-review the diff first.
- Conventional Commits for commits and PR titles (`feat(incidents): ...`).
- NEVER commit, push, or open a PR without showing the title/body/PR text and getting explicit confirmation (user's commit-confirm-workflow skill). No Cursor/AI attribution or `Co-authored-by` trailer; check `git log -1 --format=%B` after each commit.
- Never commit secrets or `.env`; `.env.example` is the template. The secret-guard hook backs this up.
- Do not add features outside the MVP scope without asking. If a task exceeds its estimate by ~50%, simplify or cut scope.
- After each phase of work, save the conversation dump to `conversations/<number>_<title>.txt`.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
