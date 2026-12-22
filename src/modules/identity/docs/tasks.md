# identity - Tasks
Status: done | Slice: S1
Legend: [ ] todo, [~] doing, [x] done. Reference requirement IDs from `spec.md`.

- [x] IDN-T01 (IDN-REQ-01) Login service + route + form, generic error, bcrypt with dummy-hash timing equalisation
- [x] IDN-T02 (IDN-REQ-02) Session cookie (jose HS256), logout clears it
- [x] IDN-T03 (IDN-REQ-03) `can()` matrix (unit tested), `requireUser` / `requireCan`, `apiRoute` wrapper
- [x] IDN-T04 (IDN-REQ-04) Admin users API + page (create, role, activate/deactivate, self-protection)
- [x] IDN-T05 (IDN-REQ-05) Seed demo users (`pnpm db:seed`)
- [x] IDN-T06 (IDN-REQ-06) In-memory login rate limiter
