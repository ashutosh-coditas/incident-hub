# Release checklist (QA + security)

Run before a demo or release. "Auto" items are covered by commands; "Manual" items need a person with a browser.

## 1. Automated gates
| Check | How | Last result |
|---|---|---|
| Lint, types, unit tests | `pnpm lint && pnpm typecheck && pnpm test` | pass (244 tests) |
| Production build | `pnpm build` | pass |
| Fresh DB + seed | `pnpm db:reset` (drops the local DB, migrates, seeds) | pass (on a scratch DB) |
| Seed is idempotent | `pnpm db:seed` twice | pass (second run leaves incidents untouched) |
| End-to-end API smoke test | `pnpm build && pnpm start` in one terminal, `BASE_URL=http://localhost:3000 pnpm smoke` in another | pass (92/92 checks) |
| Dependency audit | `pnpm audit --prod` | no known vulnerabilities |

The smoke test covers: security headers, session cookie flags, generic login errors, cross-origin POST blocked, every API endpoint rejecting anonymous callers, role checks, one-commander invariant under concurrent handovers, optimistic concurrency, status machine, actions, timeline append-only (405), resolve/close/reopen rules, postmortem + Markdown export (HTML neutralised), stakeholder view (read-only, no internal notes), dashboard counters, search injection, AI fallback.

## 2. Security review (against `.cursor/rules/security.mdc`)
| Rule | Status | Evidence |
|---|---|---|
| No secrets committed; config from env only | OK | `.env` ignored; `.env.example` only; secret-guard hook |
| Zod validation of every input on the server | OK | `parseJson(schema)` on all bodies; query strings parsed by `listIncidentsQuerySchema`; URL ids validated (`parseUuid`, incident keys parsed) |
| Permissions enforced on the server per endpoint | OK | `requireUser`/`requireCan`/service checks; smoke test checks all endpoints anonymous (401) and role boundaries (403) |
| bcrypt, no hashes returned | OK | `identity` service; smoke test checks `/api/users` |
| HTTP-only + SameSite cookie | OK | smoke test reads `Set-Cookie` |
| User text sanitised, no raw HTML | OK | no `dangerouslySetInnerHTML`; React escapes text; Markdown export neutralises `<` and `&` |
| No secrets or personal data in logs; AI key server-side | OK | only `console.error("Unhandled error", error)` for unexpected errors; AI errors are mapped to generic notes; key absent from responses, HTML and bundles (checked) |

Hardening added in Phase 6: security headers (`nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, CSP with `frame-ancestors 'none'`, `base-uri`, `form-action`, `object-src`), `X-Powered-By` removed, non-UUID ids return 404 instead of a database error, permission checked before validation on `POST /api/incidents`.

Known limits (accepted for the MVP):
- CSP has no `script-src` (Next.js inline scripts would need a nonce proxy). Framing, plugins and form hijacking are blocked.
- Rate limits (login, AI) are in memory: per server instance, reset on restart.
- On incident-scoped endpoints a caller without permission can still receive a validation error (422) before the 403, because the incident context is loaded after the body is parsed. No data is exposed.
- Session tokens are not revocable before expiry (7 days); deactivating a user blocks them immediately because the user is reloaded from the DB on every request.

## 3. Manual UI checks (phone width 390 px, dark and light)
Tick after looking at each page in a browser. Phase 6 verified the dark theme at 390 px for login, dashboard and the incident detail page (screenshots reviewed); everything else below still needs a person.

- [ ] Login, dashboard (counters, lists, empty states), incidents list and filters
- [ ] Declare form (double click creates one incident), incident detail, status stepper, commander controls
- [ ] People panel (add, join, remove, handover), actions panel (create, complete, drop with reason)
- [ ] Timeline live update in a second tab (about 7 s), "update overdue" turns red exactly at the due time
- [ ] Resolve, postmortem editor (AI draft button, export), close, admin reopen
- [ ] Stakeholder view (readable at 360 px, no horizontal scroll, auto refresh)
- [ ] Light theme on every page above; keyboard focus visible; contrast acceptable
- [ ] Hostile text (`<script>`, `<img onerror>`) in titles, updates and postmortem renders as plain text

## 4. Optional: deployment
Hosting is undecided and deployment was cut from the MVP. To deploy later: a Node 24 host plus managed PostgreSQL, set `DATABASE_URL`, `SESSION_SECRET` (and optionally the AI variables), run `pnpm exec prisma migrate deploy`, `pnpm build`, `pnpm start`. Do not run the demo seed against production data.
