# Conventions

## Naming
- Folders, modules, non-component files: kebab-case (`incident-state-machine.ts`).
- React components: PascalCase.tsx. Hooks: `use-<name>.ts`.
- Role suffixes: `.service.ts`, `.schema.ts`, `.test.ts`.
- Functions/variables camelCase; types PascalCase; constants and env vars UPPER_SNAKE_CASE.
- DB tables/columns snake_case, plural tables; Prisma models PascalCase singular.
- API paths kebab-case, plural nouns (`/api/incidents/:id/timeline`).
- Incident keys `INC-001`.
- Module docs: `spec.md design.md plan.md tasks.md test-cases.md`.
- Requirement IDs `<PREFIX>-REQ-nn`, tasks `<PREFIX>-Tnn`, test cases `<PREFIX>-TCnn`.
  Prefixes: IDN identity, SVC services, INC incidents, TML timeline, COO coordination, ACT actions, PMT postmortem, DSH dashboard, AIA ai-assist, STK stakeholder.

## Code
- TypeScript strict; no `any` in `domain/`.
- Validate input with Zod at the route boundary; share schemas with the client.
- Errors: `{ error: { code, message, fields? } }`.
- Timestamps UTC from the server; display relative/local in the UI.

## Git
- Branches `feat/sN-name`, `fix/`, `chore/`, `docs/`; Conventional Commits; squash-merge PRs.
- Always get explicit confirmation before commit, push, or PR.
