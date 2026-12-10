## Walkthrough & Validation

Every rule field now syncs; the service holds each goal and schedule edit.

### Before the fix
`npx vitest run tests/unit/rule-sync.test.js tests/unit/store-db.test.js`, exit code 1:

```text
 ❯ tests/unit/store-db.test.js (25 tests | 3 failed) 554ms
 ❯ tests/unit/rule-sync.test.js (18 tests | 10 failed) 258ms
     × queues an edit of goal-measure, and a pull keeps it while queued 7ms
     × sends fail for the former overdue handling cancel 17ms
     × restores occurrence 1 when a start time edit rolls back 6ms
[... 8 lines omitted ...]
 Test Files  2 failed (2)
      Tests  13 failed | 30 passed (43)
```

`npm run test:contract` with `TODOS_SERVER_DIR` set to a copy of the server build, exit code 1:

```text
     × lists and cancels an owner invitation through the service 752ms
     × keeps every goal and schedule edit on the server and after a fresh download 242ms
 Test Files  1 failed (1)
      Tests  2 failed | 28 passed (30)
```

### After the fix
`npx vitest run`, exit code 0:

```text
 Test Files  93 passed (93)
      Tests  2672 passed (2672)
   Duration  132.32s (tests 52%, environment 37%, import 7%, worker 2%, transform 2%)
```

`npx eslint .` then `echo "eslint exit $LASTEXITCODE"`:

```text
eslint exit 0
```

`node scripts/check-sw-version.mjs`, exit code 0:

```text
OK: 183 precached files match VERSION 2026-12-10.2.
```

`npm run test:contract`, exit code 1:

```text
     × lists and cancels an owner invitation through the service 738ms
 Test Files  1 failed (1)
      Tests  1 failed | 29 passed (30)
```

The new goal and schedule case passes. The invitation case also fails on unchanged `main`:

`vitest run --config vitest.contract.config.js -t "owner invitation"` on `main`, exit code 1:

```text
     81|     const requests = await (await owner.raw('GET', `/api/lists/${list.…
 Test Files  1 failed (1)
      Tests  1 failed | 28 skipped (29)
```
