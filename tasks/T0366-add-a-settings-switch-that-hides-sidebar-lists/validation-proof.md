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

### Verification after merging current main

`npx playwright test tests/e2e/t0366-visual.spec.js tests/e2e/sidebar-find.spec.js (E2E_PORT=8766)` — exit 0.

```text
ok  4 [chromium] › tests\e2e\sidebar-find.spec.js:74:1 › l focuses the find field, and a message names the matches (3.1s)
  ok  3 [chromium] › tests\e2e\sidebar-find.spec.js:57:1 › Down moves into the rows, which are one tab stop, and Escape clears the field (3.9s)
  ok  1 [chromium] › tests\e2e\sidebar-find.spec.js:7:1 › the sidebar setting hides empty lists while Lists retains them (3.9s)
  ok  5 [chromium] › tests\e2e\sidebar-find.spec.js:84:1 › no find field shows below 12 lists, and l opens Lists (1.9s)
  ok  6 [chromium] › tests\e2e\sidebar-find.spec.js:93:1 › on a compact layout l opens Lists even with 20 lists (2.2s)
  ok  2 [chromium] › tests\e2e\sidebar-find.spec.js:43:1 › the find field filters the sidebar lists, counts matches, and opens the first one on Enter (7.1s)
  ok  7 [chromium] › tests\e2e\t0366-visual.spec.js:6:5 › sidebar setting geometry at 390px in light (3.7s)
  ok  8 [chromium] › tests\e2e\t0366-visual.spec.js:6:5 › sidebar setting geometry at 390px in dark (2.1s)
  ok  9 [chromium] › tests\e2e\t0366-visual.spec.js:6:5 › sidebar setting geometry at 1280px in light (2.7s)
  ok 10 [chromium] › tests\e2e\t0366-visual.spec.js:6:5 › sidebar setting geometry at 1280px in dark (2.1s)

  10 passed (11.9s)
```

`npm test -- --no-color` — exit 1.

```text
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/unit/store-notes.test.js > schema upgrade > upgrades version 1 with the notes store and positions, without losing lists, tasks, or memberships
AssertionError: expected 8 to be 7 // Object.is equality

- Expected
+ Received

- 7
+ 8

 ❯ tests/unit/store-notes.test.js:205:26
    203|     });
    204|     try {
    205|       expect(DB_VERSION).toBe(7);
       |                          ^
    206|       expect(await upgraded.listLists()).toMatchObject([{ id: 'list-1'…
    207|       expect(await upgraded.listTasks()).toMatchObject([{ id: 'task-1'…

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯


 Test Files  1 failed | 86 passed (87)
      Tests  1 failed | 2399 passed (2400)
   Start at  08:21:40
   Duration  32.27s (tests 48%, environment 40%, import 8%, transform 2%, worker 1%, setup 1%)

    Isolate  87 workers spawned · ~1.34s startup each (spawn + environment, per file)
             at least ~15.36s faster with isolate: false — reuses workers across files instead of one per file
```

`npx vitest run tests/unit/store-notes.test.js tests/unit/query.test.js --no-color (main checkout)` — exit 1.

```text
RUN  v5.1.0 C:/Dev-Projects/todos.webapp

stdout | tests/unit/store-notes.test.js > schema upgrade > upgrades version 1 with the notes store and positions, without losing lists, tasks, or memberships
Store upgrade to version 6: 1 occurrences refolded, 0 events converted, 0 uncompletes dropped, 0 occurrences refolded differently.

 ❯ tests/unit/store-notes.test.js (31 tests | 1 failed) 158ms
   ❯ schema upgrade (1)
     × upgrades version 1 with the notes store and positions, without losing lists, tasks, or memberships 17ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/unit/store-notes.test.js > schema upgrade > upgrades version 1 with the notes store and positions, without losing lists, tasks, or memberships
AssertionError: expected 8 to be 7 // Object.is equality

- Expected
+ Received

- 7
+ 8

 ❯ tests/unit/store-notes.test.js:205:26
    203|     });
    204|     try {
    205|       expect(DB_VERSION).toBe(7);
       |                          ^
    206|       expect(await upgraded.listLists()).toMatchObject([{ id: 'list-1'…
    207|       expect(await upgraded.listTasks()).toMatchObject([{ id: 'task-1'…

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯


 Test Files  1 failed | 1 passed (2)
      Tests  1 failed | 100 passed (101)
   Start at  08:22:16
   Duration  667ms (transform 33%, tests 31%, import 31%, setup 3%, worker 2%)
```

`npx vitest run tests/unit/layout.test.js tests/unit/settings.test.js tests/unit/preferences.test.js tests/unit/backup-settings.test.js --no-color` — exit 0.

```text
RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0366-add-a-settings-switch-that-hides-sidebar-lists


 Test Files  4 passed (4)
      Tests  134 passed (134)
   Start at  08:22:17
   Duration  2.67s (environment 44%, tests 43%, import 7%, transform 5%, setup 1%, worker 1%)
```

`npm run check:sw` — exit 0.

```text
> todos-webapp@1.2.0-pre check:sw
> node scripts/check-sw-version.mjs

OK: 178 precached files match VERSION 2026-12-04.3.
```

`lint-markdown check CHANGELOG.md docs/specs/ui-design.md` — exit 1.

```text
CHANGELOG.md:4:38: MD018 [valid-external-links] External link 'https://github.com/gpellicciotta/dev-guidelines/blob/main/guidelines/change-management-guidelines.md' failed validation: <urlopen error [WinError 10013] An attempt was made to access a socket in a way forbidden by its access permissions>
CHANGELOG.md:105:62: MD019 [file-references-as-links] Bare file path 'core/progress.js' names no existing file; format it as a code span
CHANGELOG.md:119:83: MD019 [file-references-as-links] Repository file reference 'playwright.browsers.config.js' in prose must be formatted as markdown link [filename](path)
CHANGELOG.md:151:73: MD019 [file-references-as-links] Repository file reference 'src/js/ui/dom.js' in prose must be formatted as markdown link [filename](path)
CHANGELOG.md:160:335: MD019 [file-references-as-links] Repository file reference 'NOTICE.md' in prose must be formatted as markdown link [filename](path)
**[WARN]**  Found 5 lint issues across 2 files.
**[ERROR]** Finished lint-markdown check in 0.1s with status: failed
```


The visual harness is preserved as visual-check.spec.js. Copy it to tests/e2e/t0366-visual.spec.js within the task worktree to reproduce the captures.

`npm run lint` — exit 0.

```text
> todos-webapp@1.2.0-pre lint
> eslint .
```
