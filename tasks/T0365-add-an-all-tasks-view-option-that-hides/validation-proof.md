## Walkthrough & Validation

`npx vitest run tests/unit/query.test.js tests/unit/view-controls.test.js` (exit 1, before implementation):

```text
 FAIL  tests/unit/query.test.js > groupTasks (VO-9 to VO-12) > hides list groups without open tasks using the unfiltered tasks
AssertionError: expected [ [ …(2) ], [ …(2) ], …(1) ] to deeply equal []
 FAIL  tests/unit/view-controls.test.js > mountViewOptions (VO-5, VO-6, VO-13) > persists and resets the list visibility option, showing it only for List grouping
TypeError: Cannot read properties of null (reading 'checked')
 Test Files  2 failed (2)
      Tests  2 failed | 125 passed (127)
```

`npx vitest run tests/unit/query.test.js tests/unit/view-controls.test.js` (exit 0):

```text
 Test Files  2 passed (2)
      Tests  127 passed (127)
   Start at  00:20:48
   Duration  2.93s (tests 63%, environment 25%, import 7%, transform 4%, setup 1%)
```

`npx playwright test tests/e2e/all-tasks.spec.js` (exit 0):

```text
[... 39 test lines omitted ...]
  39 passed (49.2s)
```

`npm run lint` (exit 0):

```text
> todos-webapp@1.2.0-pre lint
> eslint .
```

`npm run check:sw` (exit 0):

```text
> todos-webapp@1.2.0-pre check:sw
> node scripts/check-sw-version.mjs

OK: 178 precached files match VERSION 2026-12-03.22.
```

`npm test` (exit 1; concurrent with browser and lint runs):

```text
 FAIL  tests/unit/query.test.js > performance > filters and sorts 5000 tasks in under 50 ms
AssertionError: took 106.7 ms: expected 106.6835000000001 to be less than 50
 FAIL  tests/unit/store-notes.test.js > schema upgrade > upgrades version 1 with the notes store and positions, without losing lists, tasks, or memberships
AssertionError: expected 8 to be 7 // Object.is equality
 Test Files  2 failed | 85 passed (87)
      Tests  2 failed | 2392 passed (2394)
```

The baseline already exports database version 8 while the unrelated test expects 7.

Screenshots: [off, 390 px](off-390.png), [on, 390 px](on-390.png), [off, 1280 px](off-1280.png), [on, 1280 px](on-1280.png).
