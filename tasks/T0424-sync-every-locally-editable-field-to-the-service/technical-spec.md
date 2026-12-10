## Technical Specifications

### Audit
Each row was read in the queue, push, adopt, import, and merge code.

| Data                          | Result                                                                                   |
| :---------------------------- | :--------------------------------------------------------------------------------------- |
| `goal-direction`              | Never synced.                                                                            |
| `goal-measure`                | Never synced.                                                                            |
| `goal-unit`                   | Never synced.                                                                            |
| `start-time`                  | Never synced.                                                                            |
| `overdue-handling` `cancel`   | Sent as stored; the service refuses it with `400`, so the app rolls the change back.     |
| Other rule fields             | Synced.                                                                                  |
| List name and description     | Synced.                                                                                  |
| Task description              | Synced.                                                                                  |
| Note text and occurrence      | Synced.                                                                                  |
| Memberships and positions     | Synced.                                                                                  |
| Log entry fields              | Synced.                                                                                  |
| Synced settings               | Synced; every `writePreference` records the edit.                                        |
| Length limits                 | The app and service limits match, so no accepted value is refused for length.            |
| `recurrence-end-count`        | The service caps it at 32,767 and the app did not; the app now does.                     |
| Other numeric limits          | The app and service limits match.                                                        |

### Design
- `RULE_FIELDS` is the keys of `DEFAULT_RULES`, so a new rule field syncs by default.
- Format 2 backups keep their own fixed field list, which `RULE_FIELDS` no longer drives.
- `rulesToWire` sends `fail` for `cancel`; backup imports and older stores can still hold `cancel`.
- `applyRuleEdit` moves open occurrence 1 on a `start-time` edit, so rollbacks and conflicts restore it.
- Database version 9 requests a resync, so devices drop values that never reached the service.
- **[Decided]** No backfill of unsynced local values: they could overwrite newer service values.

### Declared Files
- src/js/core/occurrences.js
- src/js/core/backup.js
- src/js/store/tasks.js
- src/js/store/db.js
- src/js/sync/push.js
- docs/specs/local-store.md
- docs/implementor-faq.md
- tests/unit/store-db.test.js
- tests/unit/store-notes.test.js
- tests/unit/backup.test.js
- src/js/sync/queue.js
- src/service-worker.js
- scripts/sw-precache-hashes.json
- tests/contract/sync.contract.test.js

### Tests
- Unit: edit each `DEFAULT_RULES` field; the queue holds it, and a pull keeps it while queued.
- Unit: created, adopted, and imported tasks send every rule field, with `fail` for `cancel`.
- Unit: rolling back a `start-time` edit restores occurrence 1.
- Unit: upgrading a synced version 8 store requests a resync.
- Integration: against a real todos server, each rule edit survives a push and a fresh download.

Completion check: `npm test` and `TODOS_SERVER_DIR={{todos-server}} npm run test:contract`

Size estimate: 14 files, 210 lines

Size note: one concern; the files over the typical line are mostly one-line expectation, version, and label changes.
