# coordination - Design
Status: implemented (S4) | Slice: S4

## Responsibilities
- Owns participant changes: add, self-join, remove/leave, handover. Reads incident context via `getIncidentContext` from `incidents`.
- Pure domain `commander-rules.ts`: `checkAdd`, `checkSelfJoin`, `checkRemove`, `checkHandover`, `applyHandover`, `commanderOf` (unit tested with a table of sequences).

## Rules
- Exactly one active commander: DB partial unique index + service rule. Handover demotes the old commander to responder, then promotes or creates the new one.
- Concurrency: `lockIncident` bumps the incident `version` to serialise role changes; a unique violation (P2002) maps to 409. Proven with two parallel handovers (409 + 200, one commander).
- Viewers cannot take part. The commander cannot be removed (hand over first). Members self-join as responder/observer. Anyone can leave; commander/admin remove others.
- Every change writes a `role_change` timeline event in the same transaction.

## API
POST `/api/incidents/:key/participants`, DELETE `/api/incidents/:key/participants/:userId`, POST `/api/incidents/:key/join`, POST `/api/incidents/:key/handover`. People picker: GET `/api/people` (identity).

## UI
`PeoplePanel` in the incident right rail (list, add, join, remove/leave, handover).

Depends on: incidents, timeline, identity.
