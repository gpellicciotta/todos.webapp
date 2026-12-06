## Walkthrough & Validation

### Key Changes
- Added period navigation (`‹`, one-line period title, `›`, and `Today` away from current) to the Status tab on recurring tasks (`src/js/views/task-editor.js`, `src/js/views/records.js`, `src/css/views.css`).
- Loaded past occurrences and events lazily from `/api/tasks/{{task-id}}/occurrences` and `/events` while connected and from local stores in local mode; kept viewers and deleted tasks able to navigate periods without modification controls.
- Rendered past-period progress, `Failed`/`Cancelled` suffix, and verdict lines (`Completed: reached on ...`, `Completed: stayed within the limit.`, `Ended ... over the limit.`, missed/partly done), refolding immediately on removal and Undo.
- Removed the `Total:` line under Status entries and added `Select` bulk removal (`Remove {{n}} entries` and `Done`) with one Undo toast.
- Updated `docs/specs/ui-design.md`, `CHANGELOG.md`, `src/service-worker.js` (`2026-12-06.5`), and `scripts/sw-precache-hashes.json`.

### Verification Evidence

#### Red-phase unit tests (before implementation)
Command: `npx vitest run tests/unit/task-editor.test.js -t "period navigation and Select"` (exit code: 1)

```text
 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0380-add-period-navigation-to-the-status-tab-showing

 ❯ tests/unit/task-editor.test.js (158 tests | 6 failed | 152 skipped) 374ms
   ❯ mountTaskEditor status tab (TSK-21, TSK-22) (51)
     ❯ period navigation and Select (TSK-25) (6)
       × moves back two periods and forward again, showing Today only away from the current one 147ms
       × reads past periods from the service while connected and keeps initial open free of server calls 55ms
       × shows a past period verdict and entries without a Total line, and updates verdict on Remove with Undo 50ms
       × shows a past completed at-least period verdict with the day it reached target 48ms
       × removes two selected entries at once with Undo through Select 33ms
       × lets a viewer navigate past periods while hiding Select and Remove 39ms

 Test Files  1 failed (1)
      Tests  6 failed | 152 skipped (158)
```

#### Red-phase E2E tests (before implementation)
Command: `$env:NO_PROXY='127.0.0.1,localhost'; $env:http_proxy=''; $env:https_proxy=''; npx playwright test tests/e2e/task-editor.spec.js -g "Status period navigation and Select"` (exit code: 1)

```text
Running 2 tests using 2 workers

  x  1 [chromium] › tests\e2e\task-editor.spec.js:1334:5 › Status period navigation and Select (TSK-25) › navigates to yesterday, removes an entry and selected entries with Undo, and sees the verdict change at 390 px (6.8s)
  x  2 [chromium] › tests\e2e\task-editor.spec.js:1334:5 › Status period navigation and Select (TSK-25) › navigates to yesterday, removes an entry and selected entries with Undo, and sees the verdict change at 1280 px (7.1s)

  1) [chromium] › tests\e2e\task-editor.spec.js:1334:5 › Status period navigation and Select (TSK-25) › navigates to yesterday, removes an entry and selected entries with Undo, and sees the verdict change at 390 px 

    Error: expect(locator).toBeVisible() failed

    Locator: locator('[data-editor-slot] .editor-panel').locator('[data-part="period-nav"]')
    Expected: visible
    Timeout: 5000ms
    Error: element(s) not found
[... 42 lines omitted ...]
  2 failed
```

#### Unit tests (green phase)
Command: `npx vitest run tests/unit/task-editor.test.js tests/unit/precache.test.js` (exit code: 0)

```text
 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0380-add-period-navigation-to-the-status-tab-showing


 Test Files  2 passed (2)
      Tests  163 passed (163)
   Start at  19:46:13
   Duration  12.21s (tests 92%, environment 5%, transform 2%, import 1%)
```

Command: `npx vitest run tests/unit/task-editor.test.js tests/unit/tokens.test.js` (exit code: 0)

```text
 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0380-add-period-navigation-to-the-status-tab-showing


 Test Files  2 passed (2)
      Tests  378 passed (378)
   Start at  19:45:01
   Duration  18.00s (tests 93%, environment 4%, transform 2%, import 1%)
```

#### End-to-end and geometry checks at 390 and 1280 px
Command: `$env:NO_PROXY='127.0.0.1,localhost'; $env:http_proxy=''; $env:https_proxy=''; npx playwright test tests/e2e/task-editor.spec.js` (exit code: 0)

```text
Running 38 tests using 4 workers
[... 36 lines omitted ...]
  ok 37 [chromium] › tests\e2e\task-editor.spec.js:1335:5 › Status period navigation and Select (TSK-25) › navigates to yesterday, removes an entry and selected entries with Undo, and sees the verdict change at 390 px (5.0s)
  ok 38 [chromium] › tests\e2e\task-editor.spec.js:1335:5 › Status period navigation and Select (TSK-25) › navigates to yesterday, removes an entry and selected entries with Undo, and sees the verdict change at 1280 px (4.2s)

  38 passed (43.4s)
```

#### Lint and service-worker verification
Command: `npm run lint` (exit code: 0)

```text
> todos-webapp@1.2.0-pre lint
> eslint .
```

Command: `npm run check:sw` (exit code: 0)

```text
> todos-webapp@1.2.0-pre check:sw
> node scripts/check-sw-version.mjs

OK: 178 precached files match VERSION 2026-12-06.5.
```

### Visual Verification (390 px and 1280 px, Light and Dark)
- Before:
  - [before-status-today-390-light.png](before-status-today-390-light.png)
  - [before-status-today-390-dark.png](before-status-today-390-dark.png)
  - [before-status-today-1280-light.png](before-status-today-1280-light.png)
  - [before-status-today-1280-dark.png](before-status-today-1280-dark.png)
- After:
  - [after-status-today-390-light.png](after-status-today-390-light.png)
  - [after-status-today-390-dark.png](after-status-today-390-dark.png)
  - [after-status-today-1280-light.png](after-status-today-1280-light.png)
  - [after-status-today-1280-dark.png](after-status-today-1280-dark.png)
  - [after-status-yesterday-390-light.png](after-status-yesterday-390-light.png)
  - [after-status-yesterday-390-dark.png](after-status-yesterday-390-dark.png)
  - [after-status-yesterday-1280-light.png](after-status-yesterday-1280-light.png)
  - [after-status-yesterday-1280-dark.png](after-status-yesterday-1280-dark.png)
  - [after-status-select-390-light.png](after-status-select-390-light.png)
  - [after-status-select-390-dark.png](after-status-select-390-dark.png)
  - [after-status-select-1280-light.png](after-status-select-1280-light.png)
  - [after-status-select-1280-dark.png](after-status-select-1280-dark.png)
