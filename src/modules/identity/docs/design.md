# identity - Design
Status: stub (fill at S1 start) | Slice: S1

## UX / screens
Login, user menu (logout), Admin > Users.

## Data
`users` (see `docs/data-model.md`).

## API
POST /auth/login, POST /auth/logout, GET /me, GET/POST/PATCH /users.

## Notes
- `domain/permissions.ts` is the single source for the matrix in `docs/permissions.md`.
- `service/session.service.ts` signs/reads the cookie; `guard` wraps route handlers.
- Depends on: shared only.
