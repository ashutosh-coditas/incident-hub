<div align="center">

# 🚨 IncidentHub

**One place to run an incident, from "something is down" to "here is what we learned".**

Coordinate people · Understand impact · Communicate updates · Track actions · Document what happened

![Status](https://img.shields.io/badge/status-in%20development-orange)
![Next.js](https://img.shields.io/badge/Next.js-16-black)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-17-336791)
![Tests](https://img.shields.io/badge/tests-Vitest-6e9f18)

[The idea](#-the-idea) · [Features](#-features) · [How it works](#-how-it-works) · [Roadmap](#-roadmap-and-status) · [Quick start](#-quick-start) · [Architecture](#-architecture) · [Docs](#-documentation-map)

</div>

---

## 💡 The idea

When a production system goes down, engineering teams scramble. Who is in charge? What is broken? Who knows what? Has anyone told the stakeholders? What did we decide an hour ago? Later: what actually happened?

Today that lives in chat threads, memory and half-finished documents. **IncidentHub** replaces that with a single, calm command center for one engineering organisation:

| The pain during an outage | What IncidentHub gives you |
|---|---|
| "Who is running this?" | Exactly **one commander** per incident, with a clean handover |
| "What is actually broken?" | Severity (SEV1-4), impacted **services**, a clear **status** |
| "Has anyone posted an update?" | **Status updates** with an *overdue* warning based on severity |
| "Who is doing what?" | **Action items** with owners and a personal "My actions" list |
| "What happened, in what order?" | An **append-only timeline** nobody can edit or delete |
| "Can we learn from this?" | **Resolve** summary, **postmortem** draft and **Markdown export** |

> **Scope:** this is an MVP built in a very short window. It is deliberately compact: the important features done properly, and nothing more.

---

## ✨ Features

### Must have (core)
- 🔐 **Login and roles**: email and password. Account roles: *admin, member, viewer*. Per-incident roles: *commander, comms, responder, observer*.
- 🆘 **Declare an incident** in under 30 seconds: title, severity, impacted service(s).
- 🔄 **Lifecycle**: `Investigating → Identified → Monitoring → Resolved → Closed`.
- 👑 **One active commander** with handover; the new commander is auto-added if needed.
- 📣 **Status updates** with a countdown and an **overdue** flag (SEV1 every 15 min, SEV2 30, SEV3 60, SEV4 none).
- 🧾 **Append-only timeline** with server UTC timestamps, refreshed live by polling.
- ✅ **Action items** with owner, due date and status, plus a *My actions* view.
- 📝 **Resolve and close**: a resolve summary is required; closing needs a postmortem *or* an explicit reason to skip.
- 📚 **Postmortem** editor with **Markdown export**.
- 📊 **Dashboard** and a **service catalog**.

### Should have (after the core)
- 🤖 **AI assist** (optional): timeline summary and postmortem draft, always editable, with a no-key fallback.
- 👀 **Stakeholder view**: a read-only page you can share with non-engineers.
- 🔎 Search and filters, update templates, and reopen.

### Out of scope
Integrations (Slack, PagerDuty), paging, SSO, multi-tenant, public status page, websockets, postmortem sign-off.

---

## 🧭 How it works

### An incident's life

```mermaid
flowchart LR
  A([Declare]) --> B[Investigating]
  B --> C[Identified]
  C --> D[Monitoring]
  D --> E[Resolved]
  E --> F[Closed]
  E -. reopen: commander .-> B
  F -. reopen: admin only .-> B
  B -. skip forward .-> D
  D -. back one step .-> C
```

- The **commander** can skip forward or go back **one** step.
- **Resolve** needs a summary. **Close** needs a postmortem or a skip reason.
- A resolved incident can be reopened by the commander; a **closed** one only by an **admin**.

### Who can do what

| Action | Viewer | Member | Commander (that incident) | Admin |
|---|:--:|:--:|:--:|:--:|
| View incidents and timeline | ✅ | ✅ | ✅ | ✅ |
| Declare an incident | ❌ | ✅ | ✅ | ✅ |
| Post update or note | ❌ | participants | ✅ | ✅ |
| Change severity/status, resolve, close | ❌ | ❌ | ✅ | ✅ |
| Hand over commander, manage participants | ❌ | ❌ | ✅ | ✅ |
| Create / update actions | ❌ | participants / own | ✅ | ✅ |
| Reopen a Resolved incident | ❌ | ❌ | ✅ | ✅ |
| Reopen a Closed incident | ❌ | ❌ | ❌ | ✅ |
| Manage users and services | ❌ | ❌ | ❌ | ✅ |

Every permission is **enforced on the server** for every endpoint; the UI only hides buttons.

### Principles
- **Status first**: severity, status, commander, latest update and "next update due" are visible at a glance (works at phone width).
- **Never trust the client**: every input is validated with Zod on the server.
- **Trustworthy history**: each change and its timeline event are saved in **one database transaction**; the timeline has no edit or delete path.
- **No colour-only signals**: severity and status always carry a text label.
- **Dark by default** (light toggle), indigo accent.

---

## 🗺️ Roadmap and status

Work is split into phases; each phase ships end to end (UI + API + DB + tests + docs) as one pull request.

| Phase | Slice | What gets built | Status |
|:--:|:--:|---|:--:|
| 0 | – | Playground: git, rules, hook, docs, module specs | ✅ Done |
| 1 | S0 | Scaffold: Next.js, Tailwind, Prisma + Docker Postgres, theme, health check | ✅ Done ([#1](https://github.com/ashutosh-coditas/incident-hub/pull/1)) |
| 2 | S1 | **identity**: schema, login, roles, permissions matrix, admin users, app shell, seed | ✅ Done ([#2](https://github.com/ashutosh-coditas/incident-hub/pull/2)) |
| 3 | S2 + S3 | **services, incidents, timeline**: service catalog, declare/list/detail, state machine, updates, notes, overdue, live polling | ✅ Done ([#3](https://github.com/ashutosh-coditas/incident-hub/pull/3)) |
| 4 | S4 + S5 | **coordination, actions, postmortem**: participants and handover, action items, resolve/close/reopen, postmortem and export | ✅ Done ([#4](https://github.com/ashutosh-coditas/incident-hub/pull/4)) |
| 5 | S6 + S7 | **dashboard, stakeholder, ai-assist**: overview and filters, read-only view, AI with fallback | ✅ Done ([#5](https://github.com/ashutosh-coditas/incident-hub/pull/5)) |
| 6 | S8 | **Harden and ship**: remaining tests, QA checklist, security pass, polish, demo seed, optional deploy | ✅ Done ([#6](https://github.com/ashutosh-coditas/incident-hub/pull/6)) |

If time runs short, features are cut in this order: AI assist → stakeholder view → filters/search → update templates → reopen.

---

## 🚀 Quick start

**Requirements:** Docker (for example [OrbStack](https://orbstack.dev)) and [mise](https://mise.jdx.dev).

```bash
mise install                 # Node and pnpm at the pinned versions
cp .env.example .env         # then set SESSION_SECRET (openssl rand -base64 32)
pnpm install                 # also generates the Prisma client
pnpm db:up                   # PostgreSQL on localhost:5433 (Docker Compose)
pnpm db:migrate              # apply migrations
pnpm db:seed                 # demo users and services (safe to re-run)
pnpm dev                     # http://localhost:3000   (health: /api/health)
```

### What the demo seed contains
The seed adds the four demo users, six services and three incidents (only when there are no incidents yet): **INC-001** an active SEV2 with an overdue update and open actions, **INC-002** a resolved SEV3 waiting for its postmortem, and **INC-003** a closed SEV1 with a finished postmortem. The [demo script](docs/demo-script.md) walks through them in five minutes.

### Optional: AI assist
The app works fully without AI. To enable the AI drafts, set these in `.env` (server-side only, never committed):

```bash
AI_PROVIDER="openai"      # supported: openai (any OpenAI-compatible API)
AI_API_KEY="..."          # your key
AI_MODEL=""               # optional, default gpt-4o-mini
AI_BASE_URL=""            # optional, default https://api.openai.com/v1
```

With no key, an error or a timeout (15 s), the "Generate summary" and "Generate AI draft" buttons fall back to a built-in template and say so. Drafts are never saved until you press Save.

### Demo accounts
All use the password `Demo1234!`.

| Email | Account role |
|---|---|
| `admin@example.com` | admin |
| `commander@example.com` | member |
| `responder@example.com` | member |
| `viewer@example.com` | viewer |

### Commands

| Command | What it does |
|---|---|
| `pnpm dev` / `pnpm build` / `pnpm start` | Run in development / build / run the production build |
| `pnpm lint` · `pnpm typecheck` · `pnpm test` | Quality gates (run all three before every PR) |
| `pnpm format` | Prettier |
| `pnpm db:up` / `pnpm db:down` | Start / stop local PostgreSQL |
| `pnpm db:generate` · `db:migrate` · `db:seed` | Prisma client, migrations, demo data |
| `pnpm db:reset` | **Drops the local database**, re-applies migrations and re-seeds (clean demo) |
| `pnpm smoke` | End-to-end API smoke test against a running server (`BASE_URL`, default `http://localhost:3000`) |

---

## 🏗️ Architecture

A **modular monolith**: one Next.js app, one database, one deploy. Code is grouped into feature modules with clear, one-way dependencies.

```mermaid
flowchart TD
  subgraph App["src/app: routes only (guard → validate → service → JSON)"]
    R[Pages and API routes]
  end
  subgraph Modules["src/modules: feature modules"]
    ID[identity]
    SV[services]
    TL[timeline]
    IN[incidents]
    CO[coordination]
    AC[actions]
    PM[postmortem]
    DS[dashboard]
    ST[stakeholder]
    AI[ai-assist]
  end
  SH[src/shared: ui, lib, config]
  R --> Modules --> SH
  IN --> SV & ID & TL
  CO & AC & PM & ST --> IN
  PM --> AC
  DS --> IN & AC & TL
  AI --> ID & IN & TL & PM
```

### Tech stack

| Layer | Choice |
|---|---|
| App | Next.js 16 (App Router) + React 19 + TypeScript (strict) |
| UI | Tailwind 4, shadcn-style components, lucide icons, `next-themes` |
| Data fetching | TanStack Query (polling every 5-10 s) |
| Forms and validation | React Hook Form + Zod |
| Database | PostgreSQL 17 + Prisma 7 (driver adapter `@prisma/adapter-pg`) |
| Auth | bcrypt passwords, signed HTTP-only `SameSite` session cookie (JWT via `jose`) |
| Tests | Vitest (unit tests for business rules) |
| Tooling | pnpm, mise, ESLint, Prettier |

### Folder layout

```
src/
  app/              routes only (pages + /api)
  modules/<name>/   docs/  domain/  service/  schemas/  components/  index.ts
  shared/           ui/  lib/  config/  hooks/
prisma/             schema, migrations, seed
infra/              docker compose (PostgreSQL)
docs/               project-wide documentation
conversations/      phase-by-phase record of analysis and decisions
```

**Rules of the house:** modules talk to each other only through `@/modules/<name>`; `domain/` is pure and unit tested; no circular dependencies; tests sit next to the code (`*.test.ts`).

### Data model (short version)

`users` · `services` · `incidents` ↔ `incident_services` · `participants` · `timeline_events` · `status_updates` · `action_items` · `postmortems`

Two rules live in the database itself: **one active commander per incident** (partial unique index) and **severity must be 1-4** (check constraint).

---

## 🔒 Security

- Passwords hashed with **bcrypt**; hashes never leave the server.
- Session cookie is **HTTP-only** and **SameSite**; secure in production. Users are re-checked on every request, so deactivation is immediate.
- Login uses a generic error, timing equalisation and a **rate limit**.
- Same-origin check on every state-changing request; permissions checked **server-side** on every endpoint.
- User text (updates, notes, postmortems) is rendered as text, never raw HTML; the Markdown export neutralises HTML.
- Every input is validated with **Zod** on the server; ids in URLs are validated too.
- Security headers on every response (`nosniff`, no framing, referrer and permissions policies, CSP for framing and forms).
- AI prompts contain only incident facts and timeline text, with emails and secret-like text removed.
- Secrets live only in environment variables; `.env` is never committed (a commit hook blocks it). The AI key stays server-side.

---

## 🧪 Quality

- **Definition of done** for every slice: UI + API + DB work end to end, inputs validated, permissions enforced, a timeline event for every state change, unit tests for new rules, `lint` + `typecheck` + `test` green, checked at phone width in dark and light, seed still loads.
- **Regression net:** unit tests for every business rule plus `pnpm smoke` (about 90 end-to-end API checks: roles, concurrency, lifecycle, security basics). The full [release checklist](docs/release-checklist.md) lists what is automated and what needs a person in a browser.
- Each module keeps its own **spec, design, plan, tasks and test cases** with linked IDs (for example `IDN-REQ-03` → `IDN-T03` → `IDN-TC-05`).

---

## 📚 Documentation map

| Where | What |
|---|---|
| [`docs/plan.md`](docs/plan.md) | The phase plan with exit criteria |
| [`docs/architecture.md`](docs/architecture.md) | Layers, dependency rules, request flow |
| [`docs/data-model.md`](docs/data-model.md) | Tables and indexes |
| [`docs/api-catalog.md`](docs/api-catalog.md) | Endpoints per module |
| [`docs/permissions.md`](docs/permissions.md) | The role/permission matrix |
| [`docs/decisions.md`](docs/decisions.md) | Decisions log |
| [`docs/conventions.md`](docs/conventions.md) · [`docs/glossary.md`](docs/glossary.md) | Naming rules, terms |
| [`docs/demo-script.md`](docs/demo-script.md) | 5-minute demo walkthrough |
| [`docs/release-checklist.md`](docs/release-checklist.md) | QA and security checklist with the latest results |
| [`docs/module-index.md`](docs/module-index.md) | All 10 modules and their status |
| `src/modules/<name>/docs/` | Per-module spec, design, plan, tasks, test cases |
| [`AGENTS.md`](AGENTS.md) · `.cursor/rules/` | Working agreements for developers and AI agents |
| `conversations/` | The analysis (BA, developer, QA views) and decisions, phase by phase |

---

## 🤝 Working agreements

- **Trunk-based**: `main` is always runnable; short-lived branches (`feat/…`, `fix/…`, `docs/…`); squash-merged PRs.
- **Conventional Commits** for commits and PR titles, e.g. `feat(incidents): add severity change`.
- Nothing is committed, pushed or merged without a review step; no secrets, ever.
