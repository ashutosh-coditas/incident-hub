---
name: new-module
description: Scaffold a new IncidentHub feature module (folders, 5 doc files from templates, module-index row). Use when adding or starting a module under src/modules.
---

# new-module

Create `src/modules/<name>/` for IncidentHub following `docs/architecture.md` and `docs/conventions.md`.

## Steps
1. Confirm the module name (kebab-case), its 3-letter requirement prefix, and its slice. If the module is already listed in `docs/module-index.md`, use those values.
2. Create ONLY the subfolders the module needs from: `domain/`, `service/`, `schemas/`, `components/`, `hooks/`, `tests/`. No empty folders, no placeholder files.
3. Create `src/modules/<name>/index.ts` exporting the module's public API (start with an empty export if nothing exists yet).
4. Create `src/modules/<name>/docs/` with `spec.md`, `design.md`, `plan.md`, `tasks.md`, `test-cases.md` copied from `docs/templates/module/`, replacing `<module>`, `XXX`, and `S?`. Skip any that already exist.
5. Add or update the module's row in `docs/module-index.md`.
6. Respect dependency rules: import other modules only via `@/modules/<other>`; no circular dependencies.
7. Report what was created. Do not commit.

## Naming reminders
kebab-case files and folders, PascalCase components, `.service.ts` / `.schema.ts` / `.test.ts` suffixes, requirement IDs `<PREFIX>-REQ-nn`, tasks `<PREFIX>-Tnn`, test cases `<PREFIX>-TCnn`.
