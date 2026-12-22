# IncidentHub

An incident command center for engineering teams: when production goes down, coordinate people, understand what's broken, communicate updates, track actions, and document what happened.

> Status: planning and playground setup complete; scaffold and build slices next.

## Problem
When a production system goes down, engineering teams need to coordinate people, understand what's broken, communicate updates, track actions, and document what happened.

## MVP scope
**Must:** auth + roles, declare incident (SEV1-4), lifecycle (Investigating -> Identified -> Monitoring -> Resolved -> Closed), commander/responder roles and handover, status updates with overdue indicator, action items, append-only timeline, resolve + postmortem draft with Markdown export, dashboard, service list.
**Should:** AI summary/postmortem draft (optional, with fallback), stakeholder read-only view, search/filter, update templates, reopen.
**Out of scope:** integrations, paging, SSO, multi-tenant, public status page, websockets, postmortem sign-off.

## Stack
Next.js + TypeScript, Tailwind + shadcn/ui, PostgreSQL + Prisma, Zod, TanStack Query, Vitest. Dark theme by default (indigo primary).

## Getting started
Not scaffolded yet. Planned: `mise install`, copy `.env.example` to `.env`, start Postgres with Docker Compose, then `pnpm install`, `pnpm db:migrate`, `pnpm db:seed`, `pnpm dev`.

## Project docs
- `AGENTS.md`: conventions and process for developers and agents.
- `.cursor/rules/`: scoped coding rules.
- `conversations/`: phase-by-phase record of the analysis and decisions (BA, developer and QA views).
