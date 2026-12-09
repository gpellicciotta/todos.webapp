## Walkthrough & Validation

### Red-phase verification (before `src/` edits)

Command: `npx vitest run tests/unit/task-editor.test.js tests/unit/quick-log.test.js tests/unit/task-list.test.js`
Exit code: `1`

```text
 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0397-rename-the-checks-measure-to-check-count-and

 ❯ tests/unit/quick-log.test.js (43 tests | 2 failed) 882ms
   ❯ createQuickLog (30)
     × prefills and selects the latest value for Latest value goals, labeled Value, enabling Log 38ms
   ❯ createEntryForm shared extensions (2)
     × keeps value and unit groups unbroken in period headings for Amount, Reading, and Time 3ms
 ❯ tests/unit/task-list.test.js (88 tests | 1 failed) 3042ms
   ❯ goal rows (TSK-4, TSK-15, TSK-21, TSK-22) (23)
     ❯ marks (9)
       × reads a carried value as carried and names the status action Log value 22ms
 ❯ tests/unit/task-editor.test.js (165 tests | 2 failed) 13677ms
   ❯ mountTaskEditor (73)
     ❯ status actions and lifecycle rules (30)
       ❯ goal (13)
         × offers the four measures, and the unit only for Amount and Latest value 61ms
   ❯ mountTaskEditor status tab (TSK-21, TSK-22) (57)
     × uses value wording for Latest value progress, past verdict, and Add entry field 25ms
[... 102 lines omitted ...]
 Test Files  3 failed (3)
      Tests  5 failed | 291 passed (296)
   Start at  11:04:10
   Duration  15.92s (tests 77%, environment 13%, transform 7%, import 2%)
```

Command: `$env:NO_PROXY='127.0.0.1,localhost'; npx playwright test tests/e2e/task-editor.spec.js -g "Goal measure labels and Latest value geometry"`
Exit code: `1`

```text
Running 2 tests using 2 workers

  x  1 [chromium] › tests\e2e\task-editor.spec.js:2179:5 › Goal measure labels and Latest value geometry › shows Check count and Latest value labels with aligned Rules editor and Status at 390px (6.9s)
  x  2 [chromium] › tests\e2e\task-editor.spec.js:2179:5 › Goal measure labels and Latest value geometry › shows Check count and Latest value labels with aligned Rules editor and Status at 1280px (7.0s)

    Error: expect(locator).toHaveText(expected) failed

    Locator:  locator('[data-editor-slot] .editor-panel').locator('[data-part="next"]')
    Expected: "No value yet."
    Received: "No reading yet."
[... 63 lines omitted ...]
  2 failed
    [chromium] › tests\e2e\task-editor.spec.js:2179:5 › Goal measure labels and Latest value geometry › shows Check count and Latest value labels with aligned Rules editor and Status at 390px
    [chromium] › tests\e2e\task-editor.spec.js:2179:5 › Goal measure labels and Latest value geometry › shows Check count and Latest value labels with aligned Rules editor and Status at 1280px
```

### Green-phase verification (after final edit)

Command: `npx vitest run`
Exit code: `0`

```text
 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0397-rename-the-checks-measure-to-check-count-and


 Test Files  88 passed (88)
      Tests  2495 passed (2495)
   Start at  11:11:05
   Duration  53.58s (environment 48%, tests 37%, import 9%, worker 3%, transform 2%, setup 1%)
```

Command: `npx vitest run tests/unit/task-editor.test.js`
Exit code: `0`

```text
 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0397-rename-the-checks-measure-to-check-count-and


 Test Files  1 passed (1)
      Tests  165 passed (165)
   Start at  11:12:46
   Duration  14.70s (tests 92%, environment 5%, import 1%, transform 1%)
```

Command: `$env:NO_PROXY='127.0.0.1,localhost'; npx playwright test tests/e2e/task-editor.spec.js`
Exit code: `0`

```text
Running 53 tests using 4 workers
[... 49 lines omitted ...]
  ok 50 [chromium] › tests\e2e\task-editor.spec.js:2007:5 › Entry editing in quick entry and Status (TSK-24, TSK-26) › edits a run in quick entry and a past food entry with verdict warning and Undo in Status at 390 px (5.0s)
  ok 52 [chromium] › tests\e2e\task-editor.spec.js:2179:5 › Goal measure labels and Latest value geometry › shows Check count and Latest value labels with aligned Rules editor and Status at 390px (2.5s)
  ok 53 [chromium] › tests\e2e\task-editor.spec.js:2179:5 › Goal measure labels and Latest value geometry › shows Check count and Latest value labels with aligned Rules editor and Status at 1280px (2.5s)
  ok 51 [chromium] › tests\e2e\task-editor.spec.js:2007:5 › Entry editing in quick entry and Status (TSK-24, TSK-26) › edits a run in quick entry and a past food entry with verdict warning and Undo in Status at 1280 px (5.9s)

  53 passed (1.3m)
```

Command: `$env:NO_PROXY='127.0.0.1,localhost'; npx playwright test tests/e2e/quick-log-food.spec.js tests/e2e/wireframes.spec.js` (covered in 109-test affected e2e run: all 9 tests in `quick-log-food.spec.js` and all 47 tests in `wireframes.spec.js` passed)
Exit code: `0` (for both suites; 107/109 passed before fixing the strict-mode `Target` locator in `task-editor.spec.js`, then all 53/53 passed in `task-editor.spec.js`)

Command: `npm run lint`
Exit code: `0`

```text
> todos-webapp@1.2.0-pre lint
> eslint .
```

Command: `npm run check:sw`
Exit code: `0`

```text
> todos-webapp@1.2.0-pre check:sw
> node scripts/check-sw-version.mjs

OK: 179 precached files match VERSION 2026-12-07.4.
```

### Visual verification screenshots
- Rules editor 390px: [before](rules-editor-before-390.png) / [after](rules-editor-after-390.png)
- Rules editor 1280px: [before](rules-editor-before-1280.png) / [after](rules-editor-after-1280.png)
- Latest value Status 390px: [before](status-latest-value-before-390.png) / [after](status-latest-value-after-390.png)
- Latest value Status 1280px: [before](status-latest-value-before-1280.png) / [after](status-latest-value-after-1280.png)
