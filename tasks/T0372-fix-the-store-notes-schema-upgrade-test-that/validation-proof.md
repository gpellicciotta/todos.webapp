## Walkthrough & Validation
`src/js/store/db.js` sets `DB_VERSION = 8` since commit 96551ae.
The store-notes upgrade test still expected 7; it now expects 8, matching `tests/unit/store-db.test.js`.

### Failure before the fix
Command: `npx vitest run tests/unit/store-notes.test.js` (exit code 1)

```text
 FAIL  tests/unit/store-notes.test.js > schema upgrade > upgrades version 1 with the notes store and positions, without losing lists, tasks, or memberships
AssertionError: expected 8 to be 7 // Object.is equality

- Expected
+ Received

- 7
+ 8

 ❯ tests/unit/store-notes.test.js:205:26
 Test Files  1 failed (1)
      Tests  1 failed | 30 passed (31)
```

### Pass after the fix
Command: `npx vitest run tests/unit/store-notes.test.js` (exit code 0)

```text
 Test Files  1 passed (1)
      Tests  31 passed (31)
   Start at  09:26:13
   Duration  484ms (tests 37%, import 31%, transform 25%, setup 4%, worker 2%)
```

### Full unit suite
Command: `npx vitest run` (exit code 0)

```text
 Test Files  87 passed (87)
      Tests  2403 passed (2403)
   Start at  09:26:15
   Duration  28.01s (tests 49%, environment 37%, import 8%, transform 5%, worker 1%, setup 1%)
```
