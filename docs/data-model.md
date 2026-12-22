# Data model (PostgreSQL via Prisma)

- `users` (id, name, email unique, password_hash, role admin|member|viewer, created_at)
- `services` (id, name unique, owning_team, description)
- `incidents` (id, number (autoincrement, key "INC-001" is derived from it), title, description, severity 1-4, status investigating|identified|monitoring|resolved|closed, declared_by, declared_at, resolved_at, closed_at, resolution_summary, last_update_at, next_update_due_at, version)
- `incident_services` (incident_id, service_id) PK both
- `participants` (id, incident_id, user_id, role commander|comms|responder|observer, joined_at, left_at) - partial unique index: one active commander per incident
- `timeline_events` (id, seq (bigserial, used as polling cursor), incident_id, type, actor_id, payload jsonb, created_at) - append-only; index (incident_id, created_at)
- `status_updates` (id, incident_id, author_id, status, message, created_at)
- `action_items` (id, incident_id, title, owner_id, due_at, status open|in_progress|done|dropped, kind mitigation|follow_up, drop_reason, created_at, completed_at, version)
- `postmortems` (id, incident_id unique, summary, impact, root_cause, went_well, went_badly, follow_ups, ai_generated, skipped_reason, updated_at)

Indexes: incidents(status, severity), action_items(owner_id, status), timeline_events(incident_id, created_at).
Rules: no update/delete path for timeline_events; every mutation + its event in one transaction; UTC timestamps set by the server.
