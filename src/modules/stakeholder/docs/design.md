# stakeholder - Design
Status: implemented (S7) | Slice: S7

## Responsibilities
- `getStakeholderView(user, key)`: a read-only projection of one incident. Exposes status updates only (via `listStatusUpdates` from `timeline`): no internal notes, actions, participants (except the commander), emails or description.
- Pure domain `plain-language.ts`: friendly wording per status and severity.

## API and UI
- GET `/api/stakeholder/:key` (no write methods exist: POST/PUT/PATCH/DELETE return 405). Page `/stakeholder/:key`, phone-first, contains no forms or buttons in the content area.
- Requires login, any role (viewer included). `AutoRefresh` re-renders the page every 15 s while the tab is visible. Times show UTC plus relative text after hydration.
- Linked from the incident page ("Open stakeholder view").

Depends on: incidents, timeline (public APIs only).
