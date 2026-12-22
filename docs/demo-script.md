# Demo script (about 5 minutes, from a fresh seed)

Prepare: `pnpm db:up && pnpm db:reset && pnpm dev` (open http://localhost:3000). Demo accounts and their roles are in the README; password `Demo1234!`.
The seed contains: **INC-001** active SEV2 "Checkout payments failing" (update overdue, two open actions, one overdue), **INC-002** resolved SEV3 "Search results loading slowly" (no postmortem yet), **INC-003** closed SEV1 "Login outage after auth deploy" (with postmortem).

1. **Dashboard** as `commander@example.com`: counters, INC-001 with the red "Update overdue" badge, my actions, recently resolved. Toggle dark/light.
2. **Declare** a new SEV1 (title, severity, service): under 30 seconds. It appears first on the dashboard.
3. **Coordinate** on the new incident: add `responder@example.com` as responder, add `admin@example.com` as comms, hand over command to the responder (roles swap, exactly one commander). Show the role changes in the timeline.
4. **Update and act**: post a status update (clock resets, overdue clears), create an action with an owner and due date, complete it. Open a second tab as `responder@example.com` and watch the timeline update within about 7 seconds (phone width: use the browser device toolbar).
5. **Resolve** INC-002 with a summary. Open its postmortem: pre-filled draft, **Generate AI draft** (template fallback without a key), edit, **Export Markdown**, then **Close**.
6. **Stakeholder view** (`/stakeholder/INC-001`) as `viewer@example.com`: plain language, no controls; try to post as viewer: blocked.
7. **Admin**: reopen the closed INC-003 (only admin can) and show `/admin/services` and `/admin/users`.

Reset between runs with `pnpm db:reset`.
