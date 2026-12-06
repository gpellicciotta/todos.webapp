## Walkthrough & Validation

### Summary of Changes
- Added optional `food` validation and normalization (`name`, `unit`, `unit-kcal`, `quantity`) to `logEntry` in `src/js/store/tasks.js`.
- Extended `src/js/sync/server-info.js` to store the server release version from `/api/status` and report `foodValues` (true in local mode and for server releases `>= 5.1.2`, accepting `-pre`).
- Added `food` to `LOG_FIELDS` in `src/js/sync/queue.js` and `src/js/sync/adopt.js`, and gated sending `food` on `foodValues` in `src/js/sync/push.js` and `src/js/sync/adopt.js`.
- Added `food` export and import validation to `src/js/core/backup.js`.
- Bumped `src/service-worker.js` `VERSION` to `2026-12-06.2` and regenerated `scripts/sw-precache-hashes.json`.
- Updated `docs/specs/local-store.md`, `docs/specs/backup-format.md`, and `CHANGELOG.md`.

### Red-Phase Test Run
Command: `npx vitest run tests/unit/store-tasks.test.js tests/unit/server-info.test.js tests/unit/push.test.js tests/unit/adopt.test.js tests/unit/pull.test.js tests/unit/backup.test.js`
Exit code: 1

```text
 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0388-send-and-read-the-optional-food-values-on

 ❯ tests/unit/server-info.test.js (16 tests | 15 failed) 38ms
   ❯ server capabilities (16)
     × reads schema 0.21.0 17ms
[... 14 lines omitted ...]
 ❯ tests/unit/pull.test.js (23 tests | 1 failed) 219ms
   ❯ downloading the change feed (9)
     × keeps food values on pulled log entries and on queued food logs during merge 22ms
 ❯ tests/unit/adopt.test.js (21 tests | 1 failed) 419ms
   ❯ adopting local data on first connect (14)
     × sends food values during adoption only when the server supports them 21ms
 ❯ tests/unit/push.test.js (47 tests | 1 failed) 1581ms
   ❯ uploading the queue (7)
     × sends food values on a queued log only when the server supports them 25ms
 ❯ tests/unit/store-tasks.test.js (73 tests | 1 failed) 2169ms
   ❯ log entries (21)
     × keeps optional food values on a log and validates them 14ms
 ❯ tests/unit/backup.test.js (139 tests | 1 failed) 1856ms
   ❯ log entries in a backup (9)
     × round-trips food values on log entries and validates them on import 24ms
[... 140 lines omitted ...]
 Test Files  6 failed (6)
      Tests  20 failed | 299 passed (319)
   Start at  14:52:01
   Duration  3.27s (tests 64%, transform 24%, import 10%, setup 1%, worker 1%)
```

### Green-Phase Unit Suite
Command: `npm test`
Exit code: 0

```text
> todos-webapp@1.2.0-pre test
> vitest run


 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0388-send-and-read-the-optional-food-values-on


 Test Files  87 passed (87)
      Tests  2444 passed (2444)
   Start at  14:54:39
   Duration  27.58s (tests 50%, environment 36%, import 8%, transform 4%, worker 1%, setup 1%)

    Isolate  87 workers spawned · ~1.01s startup each (spawn + environment, per file)
             at least ~11.57s faster with isolate: false — reuses workers across files instead of one per file
```

### Linter
Command: `npm run lint`
Exit code: 0

```text
> todos-webapp@1.2.0-pre lint
> eslint .
```

### Service Worker Check
Command: `npm run check:sw`
Exit code: 0

```text
> todos-webapp@1.2.0-pre check:sw
> node scripts/check-sw-version.mjs

OK: 178 precached files match VERSION 2026-12-06.2.
```
