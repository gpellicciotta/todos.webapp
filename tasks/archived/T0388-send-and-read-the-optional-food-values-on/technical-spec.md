## Technical Specifications

### Format
- A `log` takes an optional `food`: `{ "name": "Potatoes", "unit": "100g baked", "unit-kcal": 122, "quantity": 1.5 }`.
- The server's rules apply locally too: all four or none, `name` 1 to 100 and `unit` 1 to 50 characters, trimmed.
  `unit-kcal` and `quantity` take at most 3 decimals; `quantity` is above 0; a `log` with `food` needs an `amount`.
  A bad `food` throws a `validation` StoreError.
- The store does not check that `amount` equals `unit-kcal × quantity`.
- Read the exact rules from todos.server `docs/specs/rest-api-spec.md`, read-only, and follow them where this differs.

### Server Support
- `server-info.js` capabilities gain `foodValues`: true in local mode and for a server release of 5.1.2 or later.
  The server reports its release, such as `5.1.2-pre`, not its schema version; accept a `-pre` suffix of 5.1.2 or later.
- Push sends `food` only when `foodValues` is true; otherwise it drops `food` and keeps `amount` and `label`.
- Pull and adoption keep `food` when the server sends it.

### Backup
- Export writes `food` on logs that carry it; import accepts it and validates it like the store.
- A backup without `food` imports as before.

### Declared Files
- src/js/store/tasks.js
- src/js/sync/server-info.js
- src/js/sync/queue.js
- src/js/sync/push.js
- src/js/sync/adopt.js
- src/js/core/backup.js
- tests/unit/store-tasks.test.js
- tests/unit/server-info.test.js
- tests/unit/push.test.js
- tests/unit/adopt.test.js
- tests/unit/pull.test.js
- tests/unit/backup.test.js
- docs/specs/local-store.md
- docs/specs/backup-format.md
- src/service-worker.js

Mechanical command: node scripts/check-sw-version.mjs --update
Mechanical files: scripts/sw-precache-hashes.json

### Tests
- Unit: the store keeps a log with all four values and refuses a partial `food` and a `food` without `amount`.
- Unit: push sends `food` to a 5.1.2 server and leaves it out for a 5.1.1 server, keeping `amount` and `label`.
- Unit: a backup export and import round trip keeps `food`; an old backup without it still imports.
- Integration test: none (no UI; T0379 and T0382 drive these values end to end).

Completion check: `npx vitest run tests/unit/store-tasks.test.js tests/unit/backup.test.js` and the sync push tests pass.
