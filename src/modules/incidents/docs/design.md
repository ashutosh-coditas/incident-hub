# incidents - Design
Status: stub (fill at S2 start) | Slice: S2 (+S5)

UX: Declare form (title, severity chips, services multi-select); incident list; incident detail with sticky header (severity badge, status stepper, commander, elapsed, next update due) and right rail (people, services, actions, postmortem).
Data: `incidents`, `incident_services`. API: see `docs/api-catalog.md` (incidents).
Domain: `incident-state-machine.ts` (transitions, reopen rules), `incident-key.ts`.
Depends on: services, identity, timeline. Used by: coordination, actions, postmortem, dashboard, stakeholder.
