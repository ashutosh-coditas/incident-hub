# timeline - Tasks
Status: done (S3) | Slice: S3
Legend: [ ] todo, [~] doing, [x] done. Reference requirement IDs from `spec.md`.

- [x] TML-T01 (TML-REQ-01) `recordEvent(tx, ...)`; no update/delete path (PATCH/DELETE return 405)
- [x] TML-T02 (TML-REQ-02) Status update: stored, resets last_update_at / next_update_due_at (service lives in `incidents`, see design)
- [x] TML-T03 (TML-REQ-03) Notes
- [x] TML-T04 (TML-REQ-04) `domain/overdue.ts` + `UpdateDue` badge (text + icon + colour)
- [x] TML-T05 (TML-REQ-05) Cursor polling endpoint + `TimelineFeed` (TanStack Query, 7 s)
- [x] TML-T06 (TML-REQ-06) Order by unique `seq`
- [x] TML-T07 (TML-REQ-07) Composer warning + `detectSecrets` heuristics
- [x] TML-T08 (TML-REQ-08) "Use template" button in the composer
