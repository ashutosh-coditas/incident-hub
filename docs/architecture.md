# Architecture

Modular monolith: one Next.js app, one PostgreSQL database, one deploy. Code is split into feature modules; `src/app` is routing only.

## Layers
`src/app` (routes) -> `src/modules/*` -> `src/shared` (ui, lib, config, types).
Inside a module: UI / API -> `service/` -> `domain/` (pure).

## Rules
- Modules expose a public API only via `index.ts`; import other modules as `@/modules/<name>`, never their internals.
- `domain/` is pure: no Prisma, HTTP or clock; unit tested.
- `service/` owns transactions; every mutation writes its timeline event (timeline module) in the SAME transaction.
- No circular dependencies. Allowed direction:
  - incidents -> services, identity, timeline
  - coordination, actions, postmortem, stakeholder -> incidents, timeline
  - postmortem -> actions (follow-ups in the draft)
  - dashboard -> incidents, actions, timeline
  - ai-assist -> identity, incidents, timeline, postmortem
  - stakeholder -> incidents, timeline (no actions, no notes)
  - timeline, identity, services -> shared only
- `shared/` contains only cross-cutting code.

## Module layout
```
src/modules/<name>/
  docs/        spec.md design.md plan.md tasks.md test-cases.md
  domain/ service/ schemas/ components/ hooks/   (only what is needed; tests are co-located as *.test.ts)
  index.ts
```

## Request flow
Route handler: guard -> Zod parse -> service (transaction: change + timeline event) -> JSON.
Client: TanStack Query polls the timeline cursor every 5-10 s.

## Stack
Next.js + TypeScript (strict), Tailwind + shadcn/ui, Prisma + PostgreSQL, Zod, TanStack Query, Vitest, pnpm. See `decisions.md`.
