## Walkthrough & Validation

Merge verification: `$env:E2E_PORT='18754'; npx playwright test tests/e2e/all-tasks.spec.js tests/e2e/list.spec.js tests/e2e/focus.spec.js tests/e2e/shell.spec.js` (exit 0; final output):

```text
  ✓   98 [chromium] › tests\e2e\shell.spec.js:639:1 › every route renders its title and its view, and the sidebar follows the lists (5.3s)
  ✓  101 [chromium] › tests\e2e\shell.spec.js:722:1 › Escape closes an open editor route (1.9s)
  ✓  100 [chromium] › tests\e2e\shell.spec.js:701:1 › the n and / shortcuts focus the add bar and search once a view has them (2.9s)
  ✓   66 [chromium] › tests\e2e\list.spec.js:490:3 › List screen › a list of 300 tasks renders the rows in view, and moves and drags reach rows past them (TEC-16) (42.6s)
  ✓  103 [chromium] › tests\e2e\shell.spec.js:745:1 › a newer app version in another tab shows a lasting banner with Reload (2.4s)
  ✓  102 [chromium] › tests\e2e\shell.spec.js:729:1 › the theme follows the system by default and a stored preference pins it (3.6s)
  ✓  104 [chromium] › tests\e2e\shell.spec.js:769:1 › a start-up failure shows an error banner instead of a broken page (3.1s)
  ✓  105 [chromium] › tests\e2e\shell.spec.js:786:3 › the wide layout places the add bar, editor, and floating button in shell areas (2.5s)
  ✓  106 [chromium] › tests\e2e\shell.spec.js:786:3 › the compact layout places the add bar, editor, and floating button in shell areas (2.5s)

  106 passed (2.0m)
```

Merge verification: `npx vitest run tests/unit/query.test.js tests/unit/view-controls.test.js tests/unit/layout.test.js tests/unit/precache.test.js` (exit 0):

```text
 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0364-add-the-show-ended-view-option-off-by


 Test Files  4 passed (4)
      Tests  177 passed (177)
   Start at  08:04:53
   Duration  3.66s (tests 50%, environment 34%, transform 8%, import 7%, setup 1%, worker 1%)
```

Merge verification: `npm run lint` (exit 0):

```text
> todos-webapp@1.2.0-pre lint
> eslint .
```

Merge verification: `npm run check:sw` (exit 0):

```text
> todos-webapp@1.2.0-pre check:sw
> node scripts/check-sw-version.mjs

OK: 178 precached files match VERSION 2026-12-04.2.
```

`npx vitest run tests/unit/query.test.js tests/unit/view-controls.test.js` (red phase, exit 1):

```text
 ❯ tests/unit/query.test.js (70 tests | 1 failed) 143ms
   ❯ filterTasks (21)
     × hides ended recurring series unless Show ended is on 19ms
 ❯ tests/unit/view-controls.test.js (57 tests | 2 failed) 1739ms
   ❯ mountViewOptions (VO-5, VO-6, VO-13) (24)
     × offers Finished today only after the four statuses, and sets and clears it (TV-14) 70ms
     × offers Show ended in list views and Reset clears it 4ms
[... failure details omitted ...]
 Test Files  2 failed (2)
      Tests  3 failed | 124 passed (127)
   Start at  00:30:24
   Duration  2.91s (tests 57%, environment 22%, transform 13%, import 6%, setup 1%)
```

`npx vitest run tests/unit/query.test.js tests/unit/view-controls.test.js` (exit 0):

```text
 Test Files  2 passed (2)
      Tests  128 passed (128)
   Start at  00:39:14
   Duration  4.23s (tests 64%, environment 24%, import 6%, transform 5%, setup 1%)
```

`npx playwright test tests/e2e/all-tasks.spec.js tests/e2e/list.spec.js` (exit 0):

```text
[... 62 lines omitted ...]
  ✓  59 [chromium] › tests\e2e\list.spec.js:490:3 › List screen › a list of 300 tasks renders the rows in view, and moves and drags reach rows past them (TEC-16) (17.7s)

  63 passed (1.2m)
```

`npx playwright test tests/e2e/all-tasks.spec.js -g 'Show ended reveals'` (exit 0):

```text
[... 15 lines omitted ...]
  ✓  1 [chromium] › tests\e2e\all-tasks.spec.js:133:3 › Show ended reveals a finished recurring series at 390 px (2.6s)
  ✓  2 [chromium] › tests\e2e\all-tasks.spec.js:133:3 › Show ended reveals a finished recurring series at 1280 px (2.8s)

  2 passed (4.9s)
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

OK: 178 precached files match VERSION 2026-12-03.23.
```

`npm test` (exit 1):

```text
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

 Test Files  1 failed | 86 passed (87)
      Tests  1 failed | 2394 passed (2395)
   Start at  00:34:20
   Duration  24.17s (tests 49%, environment 36%, import 8%, transform 5%, worker 1%, setup 1%)
```
