## Walkthrough & Validation

`npx vitest run tests/unit/layout.test.js tests/unit/settings.test.js` — exit 1, before implementation:

```text
 ❯ tests/unit/layout.test.js (44 tests | 1 failed) 909ms
   ❯ renderShell navigation (9)
     × hides empty lists while preserving the current list and search access 108ms
 ❯ tests/unit/settings.test.js (64 tests | 1 failed) 1306ms
   ❯ Adding tasks in Settings (7)
     × offers an account-synced sidebar visibility switch, off by default 7ms

 Test Files  2 failed (2)
      Tests  2 failed | 106 passed (108)
```

`npx vitest run tests/unit/layout.test.js tests/unit/settings.test.js tests/unit/preferences.test.js tests/unit/backup-settings.test.js` — exit 0:

```text
 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0366-add-a-settings-switch-that-hides-sidebar-lists


 Test Files  4 passed (4)
      Tests  133 passed (133)
   Start at  00:12:38
   Duration  3.30s (environment 48%, tests 37%, transform 7%, import 7%, setup 1%, worker 1%)
```

`npx playwright test tests/e2e/sidebar-find.spec.js` — exit 0:

```text
  ✓  1 [chromium] › tests\e2e\sidebar-find.spec.js:74:1 › l focuses the find field, and a message names the matches (3.3s)
  ✓  3 [chromium] › tests\e2e\sidebar-find.spec.js:7:1 › the sidebar setting hides empty lists while Lists retains them (4.9s)
  ✓  2 [chromium] › tests\e2e\sidebar-find.spec.js:57:1 › Down moves into the rows, which are one tab stop, and Escape clears the field (5.0s)
  ✓  4 [chromium] › tests\e2e\sidebar-find.spec.js:43:1 › the find field filters the sidebar lists, counts matches, and opens the first one on Enter (6.7s)
  ✓  5 [chromium] › tests\e2e\sidebar-find.spec.js:84:1 › no find field shows below 12 lists, and l opens Lists (4.6s)
  ✓  6 [chromium] › tests\e2e\sidebar-find.spec.js:93:1 › on a compact layout l opens Lists even with 20 lists (3.2s)

  6 passed (16.0s)
```

`npm run lint` — exit 0:

```text
> todos-webapp@1.2.0-pre lint
> eslint .
```

`npm run check:sw` — exit 0:

```text
> todos-webapp@1.2.0-pre check:sw
> node scripts/check-sw-version.mjs

OK: 178 precached files match VERSION 2026-12-04.1.
```

`npm test` — exit 1:

```text
 FAIL  tests/unit/query.test.js > performance > filters and sorts 5000 tasks in under 50 ms
AssertionError: took 52.4 ms: expected 52.39539999999988 to be less than 50
 ❯ tests/unit/query.test.js:489:54

 FAIL  tests/unit/store-notes.test.js > schema upgrade > upgrades version 1 with the notes store and positions, without losing lists, tasks, or memberships
AssertionError: expected 8 to be 7 // Object.is equality
 ❯ tests/unit/store-notes.test.js:205:26

 Test Files  2 failed | 85 passed (87)
      Tests  2 failed | 2392 passed (2394)
   Start at  00:11:32
   Duration  36.95s (tests 47%, environment 39%, import 8%, transform 5%, worker 1%, setup 1%)
```
