# dashboard - Design
Status: implemented (S6) | Slice: S6

## Responsibilities
- Read-only overview for the signed-in user. `getDashboard(user)` returns active incidents, recently resolved (5), the user's open actions and counters.
- Pure domain `dashboard.ts`: `sortActive` (SEV1 first, then the longest-running first), `sortRecentlyResolved`, `buildCounters`. Counters are derived from the very list that is displayed, so they cannot disagree. The overdue rule is injected from `timeline` (`getUpdateState`) to keep `domain/` pure.

## API and UI
- GET `/api/dashboard`. Page `/dashboard` renders server-side, then `DashboardView` polls every 10 s (TanStack Query with `initialData`).
- Search box posts to `/incidents?q=...&status=all`. Filters (status, severity, service, sort) live on `/incidents` and `GET /api/incidents`.
- Search matches the title (case-insensitive, `%` and `_` treated literally) or the key (`INC-007`, `inc7`, `7`). Prisma parameterises the text, so injection strings simply match nothing.
- Empty states: no active incidents, no actions, no resolved incidents.

Depends on: incidents, actions, timeline (public APIs only).
