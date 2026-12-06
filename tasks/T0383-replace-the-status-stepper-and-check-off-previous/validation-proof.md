## Walkthrough & Validation

Replaced the Status tab checks stepper and `Check off previous period` button with `Log one` and `Mark not done` in `src/js/views/task-editor.js`, keeping `graceOccurrence` / `GRACE_MS` / `postForPrevious` in `src/js/core/occurrences.js` and `src/js/store/tasks.js` because `store.postEvent(id, type, { occurrence })` still uses them across 5 unit test suites and `docs/specs/local-store.md`.

### Red-Phase Proof

Command: `npx vitest run tests/unit/task-editor.test.js` (exit code 1)

```text
 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0383-replace-the-status-stepper-and-check-off-previous

 ❯ tests/unit/task-editor.test.js (155 tests | 9 failed) 33032ms
   ❯ mountTaskEditor status tab (TSK-21, TSK-22) (48)
     × makes Check off the main action of a Check goal, logging a check 146ms
     × shows Mark not done on a done "at least 1" task, undoing its check with an Undo toast 63ms
     × shows Mark not done on a done recurring "at least 1" period and falls back to uncomplete without a live entry 56ms
     × hides Check off, Mark not done, and Log one on cancelled or upcoming tasks 75ms
     × shows Log one and no stepper on an "at least N" Times task, logging one check on click 73ms
     × keeps Log one available above target on a recurring "at least N" task, and hides it when cancelled or failed 70ms
     × offers Reopen on a closed recurring series, which opens a fresh period 97ms
     × finds no Check off previous period button in a new period (TSK-16, TSK-25) 113ms
     ❯ focus (1)
       × passes the focus of a control that hides to the status line 1131ms

[... 152 lines omitted ...]

 Test Files  1 failed (1)
      Tests  9 failed | 146 passed (155)
   Start at  22:25:16
   Duration  40.67s (tests 83%, environment 12%, transform 4%, import 1%)
```

Command: `$env:NO_PROXY='127.0.0.1,localhost'; $env:no_proxy='127.0.0.1,localhost'; npx playwright test tests/e2e/task-editor.spec.js -g "Status actions log one"` (exit code 1)

```text
Running 2 tests using 2 workers

  x  1 [chromium] › tests\e2e\task-editor.spec.js:861:3 › Status actions log one on a 3-a-week task and mark a done to-do not done by pointer and keyboard at 1280 px (10.1s)
  x  2 [chromium] › tests\e2e\task-editor.spec.js:861:3 › Status actions log one on a 3-a-week task and mark a done to-do not done by pointer and keyboard at 390 px (9.4s)

    Error: expect(locator).toBeVisible() failed

    Locator: locator('[data-editor-slot] .editor-panel').getByRole('button', { name: 'Log one', exact: true })
    Expected: visible
    Timeout: 5000ms
    Error: element(s) not found

[... 42 lines omitted ...]

  2 failed
    [chromium] › tests\e2e\task-editor.spec.js:861:3 › Status actions log one on a 3-a-week task and mark a done to-do not done by pointer and keyboard at 390 px 
    [chromium] › tests\e2e\task-editor.spec.js:861:3 › Status actions log one on a 3-a-week task and mark a done to-do not done by pointer and keyboard at 1280 px 
```

### Green-Phase Verification

Command: `npm test` (exit code 0)

```text
> todos-webapp@1.2.0-pre test
> vitest run


 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0383-replace-the-status-stepper-and-check-off-previous


 Test Files  88 passed (88)
      Tests  2480 passed (2480)
   Start at  22:29:59
   Duration  75.83s (tests 47%, environment 39%, import 8%, transform 4%, worker 2%, setup 1%)

    Isolate  88 workers spawned · ~2.56s startup each (spawn + environment, per file)
             at least ~29.65s faster with isolate: false — reuses workers across files instead of one per file
```

Command: `$env:NO_PROXY='127.0.0.1,localhost'; $env:no_proxy='127.0.0.1,localhost'; npx playwright test tests/e2e/task-editor.spec.js` (exit code 0)

```text
Running 45 tests using 4 workers

[... 38 lines omitted ...]

  ok 26 [chromium] › tests\e2e\task-editor.spec.js:825:1 › Log one increments a target-3 task without a stepper, Remove undoes entries, and Mark started toggles the start (5.2s)
  ok 27 [chromium] › tests\e2e\task-editor.spec.js:861:3 › Status actions log one on a 3-a-week task and mark a done to-do not done by pointer and keyboard at 390 px (5.0s)
  ok 28 [chromium] › tests\e2e\task-editor.spec.js:861:3 › Status actions log one on a 3-a-week task and mark a done to-do not done by pointer and keyboard at 1280 px (3.4s)
  ok 42 [chromium] › tests\e2e\task-editor.spec.js:1586:3 › renders clickable plain-text links in entry comments and the task editor header at 390 px (TSK-19, TSK-21, TSK-23) (2.6s)
  ok 44 [chromium] › tests\e2e\task-editor.spec.js:1586:3 › renders clickable plain-text links in entry comments and the task editor header at 1280 px (TSK-19, TSK-21, TSK-23) (3.4s)
  ok 45 [chromium] › tests\e2e\task-editor.spec.js:1674:3 › tabbing through four links in a truncated task editor header reveals each link and restores unscrolled ellipsis at 1280 px (1.8s)
  ok 40 [chromium] › tests\e2e\task-editor.spec.js:1431:5 › Status period navigation and Select (TSK-25) › navigates to yesterday, removes an entry and selected entries with Undo, and sees the verdict change at 390 px (8.9s)

  45 passed (1.0m)
```

Command: `npm run check:sw ; npm run lint` (exit code 0)

```text
> todos-webapp@1.2.0-pre check:sw
> node scripts/check-sw-version.mjs

OK: 179 precached files match VERSION 2026-12-06.12.

> todos-webapp@1.2.0-pre lint
> eslint .
```

### Visual Verification Screenshots

Captured against the local server (HTTP 200, zero console/page/network errors) at 390 and 1280 px in light and dark themes:

- Times at least N (`Run 3 times a week`):
  - Before: [before-times-n-390-light.png](before-times-n-390-light.png), [before-times-n-390-dark.png](before-times-n-390-dark.png), [before-times-n-1280-light.png](before-times-n-1280-light.png), [before-times-n-1280-dark.png](before-times-n-1280-dark.png)
  - After: [after-times-n-390-light.png](after-times-n-390-light.png), [after-times-n-390-dark.png](after-times-n-390-dark.png), [after-times-n-1280-light.png](after-times-n-1280-light.png), [after-times-n-1280-dark.png](after-times-n-1280-dark.png)
- Done "at least 1" Times task (`Water the plants`):
  - Before: [before-done-todo-390-light.png](before-done-todo-390-light.png), [before-done-todo-390-dark.png](before-done-todo-390-dark.png), [before-done-todo-1280-light.png](before-done-todo-1280-light.png), [before-done-todo-1280-dark.png](before-done-todo-1280-dark.png)
  - After: [after-done-todo-390-light.png](after-done-todo-390-light.png), [after-done-todo-390-dark.png](after-done-todo-390-dark.png), [after-done-todo-1280-light.png](after-done-todo-1280-light.png), [after-done-todo-1280-dark.png](after-done-todo-1280-dark.png)
