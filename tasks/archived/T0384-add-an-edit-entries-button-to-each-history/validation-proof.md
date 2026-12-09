## Walkthrough & Validation

### Red-Phase Verification

Command: `npx.cmd vitest run tests/unit/task-editor.test.js -t "Edit entries"` (exit code: 1)

```text
 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0384-add-an-edit-entries-button-to-each-history

 ❯ tests/unit/task-editor.test.js (159 tests | 3 failed | 155 skipped) 1441ms
   ❯ mountTaskEditor status tab (TSK-21, TSK-22) (51)
     ❯ period navigation and Select (TSK-25) (9)
       × opens Status at occurrence #2's period from History Edit entries and focuses the period title (TSK-17, TSK-25) 184ms
       × opens Status from History Edit entries while connected when the past occurrence came from the server 1043ms
   ❯ task history of occurrences (TSK-17) (9)
     × places Edit entries beside the first group title, or alone when an occurrence has no groups, and hides it when read-only 28ms
[... 32 lines omitted ...]
 Test Files  1 failed (1)
      Tests  3 failed | 1 passed | 155 skipped (159)
   Start at  22:44:03
   Duration  2.61s (tests 60%, environment 27%, transform 8%, import 5%)
```

Command: `$env:NO_PROXY='127.0.0.1,localhost'; $env:no_proxy='127.0.0.1,localhost'; npx.cmd playwright test tests/e2e/task-editor.spec.js -g "History Edit entries"` (exit code: 1)

```text
Running 2 tests using 2 workers

  x  2 [chromium] › tests\e2e\task-editor.spec.js:1755:5 › History Edit entries (TSK-17, TSK-25) › opens Status at a past period from History Edit entries by pointer and keyboard at 390 px (7.0s)
  x  1 [chromium] › tests\e2e\task-editor.spec.js:1755:5 › History Edit entries (TSK-17, TSK-25) › opens Status at a past period from History Edit entries by pointer and keyboard at 1280 px (7.1s)

  1) [chromium] › tests\e2e\task-editor.spec.js:1755:5 › History Edit entries (TSK-17, TSK-25) › opens Status at a past period from History Edit entries by pointer and keyboard at 390 px

    Error: expect(locator).toBeVisible() failed

    Locator: locator('[data-editor-slot] .editor-panel').locator('[data-history="occurrences"] [data-occurrence="4"]').locator('button[data-action="edit-entries"]')
    Expected: visible
    Timeout: 5000ms
    Error: element(s) not found
[... 42 lines omitted ...]
  2 failed
    [chromium] › tests\e2e\task-editor.spec.js:1755:5 › History Edit entries (TSK-17, TSK-25) › opens Status at a past period from History Edit entries by pointer and keyboard at 390 px
    [chromium] › tests\e2e\task-editor.spec.js:1755:5 › History Edit entries (TSK-17, TSK-25) › opens Status at a past period from History Edit entries by pointer and keyboard at 1280 px
```

### Green-Phase Verification

Command: `npx.cmd vitest run tests/unit/task-editor.test.js` (exit code: 0)

```text
 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0384-add-an-edit-entries-button-to-each-history


 Test Files  1 passed (1)
      Tests  159 passed (159)
   Start at  22:47:10
   Duration  17.95s (tests 95%, environment 4%, import 1%, transform 1%)
```

Command: `npm.cmd test` (exit code: 0)

```text
> todos-webapp@1.2.0-pre test
> vitest run


 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0384-add-an-edit-entries-button-to-each-history


 Test Files  88 passed (88)
      Tests  2484 passed (2484)
   Start at  22:48:03
   Duration  42.34s (tests 47%, environment 36%, transform 9%, import 7%, worker 1%, setup 1%)

    Isolate  88 workers spawned · ~1.56s startup each (spawn + environment, per file)
             at least ~18.00s faster with isolate: false — reuses workers across files instead of one per file
```

Command: `$env:NO_PROXY='127.0.0.1,localhost'; $env:no_proxy='127.0.0.1,localhost'; npx.cmd playwright test tests/e2e/task-editor.spec.js` (exit code: 0)

```text
Running 47 tests using 4 workers
[... 40 lines omitted ...]
  ok 44 [chromium] › tests\e2e\task-editor.spec.js:1586:3 › renders clickable plain-text links in entry comments and the task editor header at 1280 px (TSK-19, TSK-21, TSK-23) (2.3s)
  ok 40 [chromium] › tests\e2e\task-editor.spec.js:1431:5 › Status period navigation and Select (TSK-25) › navigates to yesterday, removes an entry and selected entries with Undo, and sees the verdict change at 390 px (7.2s)
  ok 45 [chromium] › tests\e2e\task-editor.spec.js:1674:3 › tabbing through four links in a truncated task editor header reveals each link and restores unscrolled ellipsis at 1280 px (2.7s)
  ok 41 [chromium] › tests\e2e\task-editor.spec.js:1431:5 › Status period navigation and Select (TSK-25) › navigates to yesterday, removes an entry and selected entries with Undo, and sees the verdict change at 1280 px (7.5s)
  ok 46 [chromium] › tests\e2e\task-editor.spec.js:1755:5 › History Edit entries (TSK-17, TSK-25) › opens Status at a past period from History Edit entries by pointer and keyboard at 390 px (3.4s)
  ok 47 [chromium] › tests\e2e\task-editor.spec.js:1755:5 › History Edit entries (TSK-17, TSK-25) › opens Status at a past period from History Edit entries by pointer and keyboard at 1280 px (3.1s)

  47 passed (52.5s)
```

Command: `npm.cmd run lint` (exit code: 0)

```text
> todos-webapp@1.2.0-pre lint
> eslint .
```

Command: `npm.cmd run check:sw` (exit code: 0)

```text
> todos-webapp@1.2.0-pre check:sw
> node scripts/check-sw-version.mjs

OK: 179 precached files match VERSION 2026-12-06.13.
```

### Visual Verification Screenshots
- Before (390 px): [before-history-390-light.png](before-history-390-light.png), [before-history-390-dark.png](before-history-390-dark.png)
- Before (1280 px): [before-history-1280-light.png](before-history-1280-light.png), [before-history-1280-dark.png](before-history-1280-dark.png)
- After History (390 px): [after-history-390-light.png](after-history-390-light.png), [after-history-390-dark.png](after-history-390-dark.png)
- After History (1280 px): [after-history-1280-light.png](after-history-1280-light.png), [after-history-1280-dark.png](after-history-1280-dark.png)
- After Status from History (390 px): [after-status-from-history-390-light.png](after-status-from-history-390-light.png), [after-status-from-history-390-dark.png](after-status-from-history-390-dark.png)
- After Status from History (1280 px): [after-status-from-history-1280-light.png](after-status-from-history-1280-light.png), [after-status-from-history-1280-dark.png](after-status-from-history-1280-dark.png)
