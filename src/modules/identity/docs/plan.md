# identity - Plan
Status: done (S1, Phase 2)

1. Schema + migration (all tables, partial unique index for one active commander, severity check).
2. Domain: permissions matrix and session token (unit tested).
3. Services: password, users, login with rate limit, current-user guards.
4. API routes and shared `apiRoute` wrapper.
5. UI: login, app shell, admin users.
6. Seed demo users and services; verify 401/403, cookie flags, rate limit manually.
