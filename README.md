# IncidentHub

An incident command center for engineering teams: when production goes down, coordinate people, understand what's broken, communicate updates, track actions, and document what happened.

> Status: playground and scaffold (Phase 1) complete; building module by module (see `docs/plan.md`).

## Problem
When a production system goes down, engineering teams need to coordinate people, understand what's broken, communicate updates, track actions, and document what happened.

## MVP scope
**Must:** auth + roles, declare incident (SEV1-4), lifecycle (Investigating -> Identified -> Monitoring -> Resolved -> Closed), commander/responder roles and handover, status updates with overdue indicator, action items, append-only timeline, resolve + postmortem draft with Markdown export, dashboard, service list.
**Should:** AI summary/postmortem draft (optional, with fallback), stakeholder read-only view, search/filter, update templates, reopen.
**Out of scope:** integrations, paging, SSO, multi-tenant, public status page, websockets, postmortem sign-off.

## Stack
Next.js + TypeScript, Tailwind + shadcn/ui, PostgreSQL + Prisma, Zod, TanStack Query, Vitest. Dark theme by default (indigo primary).

## Getting started
Requires Docker (e.g. OrbStack) and [mise](https://mise.jdx.dev).

```bash
mise install                      # node + pnpm (versions pinned in mise.toml)
cp .env.example .env              # then set SESSION_SECRET (openssl rand -base64 32)
pnpm install                      # also generates the Prisma client
pnpm db:up                        # Postgres on localhost:5433 via Docker Compose
pnpm dev                          # http://localhost:3000  (health: /api/health)
```

Other scripts: `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm format`, `pnpm db:migrate`, `pnpm db:seed`, `pnpm db:down`.

## Project docs
- `AGENTS.md`: conventions and process for developers and agents.
- `.cursor/rules/`: scoped coding rules.
- `conversations/`: phase-by-phase record of the analysis and decisions (BA, developer and QA views).
