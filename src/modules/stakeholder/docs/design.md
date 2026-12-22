# stakeholder - Design
Status: stub (fill at S7 start) | Slice: S7

UX: single read-only page at /stakeholder/<incidentKey>: large latest update, severity/status badges, impacted services, next update time, commander. Phone-first.
Data: reads incidents + timeline status updates only. API: GET /stakeholder/:incidentKey.
Depends on: incidents, timeline (public APIs).
