## Walkthrough & Validation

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
