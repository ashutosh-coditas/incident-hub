# services - Design
Status: implemented (S2)

- `GET|POST /api/services`, `PATCH /api/services/:serviceId` (write = admin only).
- Names are unique case-insensitively (checked in the service layer; the DB has a case-sensitive unique index as a backstop).
- Archived services stay linked to old incidents but are hidden from pickers; `findActiveServiceIds` rejects archived ids when declaring.
- UI: `ServiceAdminPanel` on `/admin/services`.
- Depends on: shared only. Used by: incidents.
