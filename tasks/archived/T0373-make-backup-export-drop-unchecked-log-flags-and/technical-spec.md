## Technical Specifications

### Cause
- The user's export of 2026-12-04 held 85 `log` events with `checked: false`, all from the service (`owner-id` 2).
  - Each also held an `amount`, so each was a valid log without its check.
  - Import stopped at the first one: `Invalid backup: events[263].checked must be true when present.`
- The service stores `checked` as a primitive boolean, so its feed sends `checked: false` on unchecked logs.
  - See `rs.getBoolean("checked")` in the todos.server repository's `MysqlTodosRepository`.
- The pull stores the event as received, so the local store keeps `checked: false`.
  - The folds test `checked === true`, so the stored value is harmless there.
- `exportEvent` in [backup.js](../../../../src/js/core/backup.js) writes every log field that is not null or undefined.
  - It therefore writes `checked: false`.
- `checkLogFields` in the same file rejects any `checked` other than true.
- Local entries never hit this: `logEntry` in store/tasks.js keeps `checked` only when true.

### Behavior
- Export: `exportEvent` writes `checked` only when it is `true`; `false` leaves the field out.
  - The other log fields keep their current rule: written when not null or undefined.
- Import: `checkLogFields` treats `checked: false` like an absent `checked`.
  - Any other non-true value, such as `"yes"` or `1`, still fails with the current message.
  - The message becomes "must be true or false when present"; a log still needs a check, time, or amount.
  - A `log` holding only `checked: false` fails with "a log needs a check, a time spent, or an amount".
- The imported event never stores `checked: false`, so a connected import never queues it.
- Format version stays 4: files written before the fix stay valid, and new files are a subset of them.
- **[Decided]** The pull keeps storing what the service sends; normalizing it there is out of scope.
  It is a different subsystem (sync), and the export fix already keeps the flag out of files.

### Declared Files
- src/js/core/backup.js
- tests/unit/backup.test.js
- tests/e2e/backup.spec.js
- docs/specs/backup-format.md
- src/service-worker.js
- scripts/sw-precache-hashes.json

### Tests
- Unit: in tests/unit/backup.test.js, a stored `log` with `checked: false` and an `amount` exports without `checked`.
- Unit: a format 4 file whose `log` holds `checked: false` and an `amount` validates and imports without `checked`.
- Unit: a `log` holding only `checked: false` fails as "a log needs a check, a time spent, or an amount".
- Unit: `checked: "yes"` still fails with the path `events[0].checked`.
- Integration: tests/e2e/backup.spec.js imports a file with a `checked: false` amount log through Settings, without an error.

Completion check: `npx vitest run tests/unit/backup.test.js` and `npx playwright test tests/e2e/backup.spec.js` pass.

Size estimate: 4 files, 100 lines

Mechanical command: node scripts/check-sw-version.mjs --update
Mechanical files: scripts/sw-precache-hashes.json
