# identity - Design
Status: implemented (S1)

## UX / screens
- `/login`: email + password form (generic error). Signed-in users are redirected away.
- App shell (`(app)` layout): sidebar on desktop, bottom nav on mobile, theme toggle, user menu with logout.
- `/admin/users` (admin only): list, create, change role, activate/deactivate.

## Data
`users` (see `docs/data-model.md`). `password_hash` never leaves the service layer (`toPublicUser`).

## API
`POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/me`, `GET|POST /api/users`, `PATCH /api/users/:userId` (admin only).
Error shape: `{ error: { code, message, fields? } }`. Mutating routes are wrapped by `apiRoute` (same-origin check).

## Security decisions
- bcrypt (cost 10) with a dummy-hash comparison for unknown emails (timing equalisation); one generic error for all login failures.
- Session: HS256 JWT in the `ih_session` cookie (HTTP-only, SameSite=lax, Secure in production, 7 days). The user is reloaded from the DB on every request, so deactivation takes effect immediately.
- Login rate limit: 10 attempts per 5 minutes per ip+email (in-memory; fine for a single instance).
- An admin cannot deactivate themselves or remove their own admin role.

## Structure
- `domain/permissions.ts`: single source for the matrix in `docs/permissions.md` (`can(role, action, ctx)`); `domain/session-token.ts`: sign/verify.
- `service/`: `password`, `user.service`, `auth.service`, `current-user` (cookie helpers, `requireUser`, `requireCan`).
- Public surface: `index.ts`. Depends on: shared only.
