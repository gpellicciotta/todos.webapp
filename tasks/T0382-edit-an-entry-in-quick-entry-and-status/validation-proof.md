## Walkthrough & Validation

### Summary of Changes
- Parsed stored or comment-derived food entries (`parseFoodEntry`) in `src/js/views/food-picker.js`, keeping removed catalogue items editable from their stored unit kcal with an alert note and falling back to plain kcal + Comment for legacy/unparsable entries.
- Enabled food parts in edit mode, live verdict-change warnings (`verdictWarning`), hidden Status field preservation on quick entry edits, and IME-safe Enter / popover-safe Escape in `src/js/views/entry-form.js`.
- Wired inline Edit and Save (posting new `log` at original creation time then `undo-log` of the old entry, plus Undo toast) in `src/js/views/quick-log.js` and `src/js/views/task-list.js`.
- Added inline Edit, live verdict-change warnings across closed periods, duplicate-free save/undo transitions, and Undo toasts in `src/js/views/task-editor.js`, plus semantic-token styles for `.entry-edit__verdict` and `.qe-line` in `src/css/app-components.css`.
- Updated `docs/specs/ui-design.md`, `CHANGELOG.md`, `src/service-worker.js` (`VERSION = '2026-12-07.3'`), and `scripts/sw-precache-hashes.json`.

### Screenshots (Before & After at 390 px and 1280 px, Light and Dark)
- Status before: [before-status-390-light.png](before-status-390-light.png), [before-status-390-dark.png](before-status-390-dark.png), [before-status-1280-light.png](before-status-1280-light.png), [before-status-1280-dark.png](before-status-1280-dark.png)
- Status after: [after-status-390-light.png](after-status-390-light.png), [after-status-390-dark.png](after-status-390-dark.png), [after-status-1280-light.png](after-status-1280-light.png), [after-status-1280-dark.png](after-status-1280-dark.png)
- Quick entry before: [before-quick-entry-390-light.png](before-quick-entry-390-light.png), [before-quick-entry-390-dark.png](before-quick-entry-390-dark.png), [before-quick-entry-1280-light.png](before-quick-entry-1280-light.png), [before-quick-entry-1280-dark.png](before-quick-entry-1280-dark.png)
- Quick entry after: [after-quick-entry-390-light.png](after-quick-entry-390-light.png), [after-quick-entry-390-dark.png](after-quick-entry-390-dark.png), [after-quick-entry-1280-light.png](after-quick-entry-1280-light.png), [after-quick-entry-1280-dark.png](after-quick-entry-1280-dark.png)

### Verification Output

Command: `npm.cmd run lint` (exit code: 0)
```text
> todos-webapp@1.2.0-pre lint
> eslint .
```

Command: `npm.cmd run check:sw` (exit code: 0)
```text
> todos-webapp@1.2.0-pre check:sw
> node scripts/check-sw-version.mjs

OK: 179 precached files match VERSION 2026-12-07.3.
```

Command: `npx.cmd vitest run tests/unit/task-editor.test.js tests/unit/quick-log.test.js` (exit code: 0)
```text
 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0382-edit-an-entry-in-quick-entry-and-status


 Test Files  2 passed (2)
      Tests  207 passed (207)
   Start at  10:31:24
   Duration  24.39s (tests 92%, environment 6%, transform 1%, import 1%)
```

Command: `npx.cmd vitest run` (exit code: 0)
```text
 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0382-edit-an-entry-in-quick-entry-and-status


 Test Files  88 passed (88)
      Tests  2494 passed (2494)
   Start at  10:28:49
   Duration  52.14s (environment 47%, tests 38%, import 10%, worker 2%, transform 2%, setup 1%)

    Isolate  88 workers spawned · ~2.60s startup each (spawn + environment, per file)
             at least ~30.06s faster with isolate: false — reuses workers across files instead of one per file
```

Command: `$env:NO_PROXY='127.0.0.1,localhost'; $env:no_proxy='127.0.0.1,localhost'; npx.cmd playwright test tests/e2e/task-editor.spec.js tests/e2e/quick-log-food.spec.js tests/e2e/sharing.spec.js` (exit code: 0)
```text
Running 73 tests using 4 workers

[... 67 lines omitted ...]
  ok 68 [chromium] › tests\e2e\task-editor.spec.js:1715:3 › renders clickable plain-text links in entry comments and the task editor header at 1280 px (TSK-19, TSK-21, TSK-23) (2.8s)
  ok 69 [chromium] › tests\e2e\task-editor.spec.js:1803:3 › tabbing through four links in a truncated task editor header reveals each link and restores unscrolled ellipsis at 1280 px (2.3s)
  ok 70 [chromium] › tests\e2e\task-editor.spec.js:1884:5 › History Edit entries (TSK-17, TSK-25) › opens Status at a past period from History Edit entries by pointer and keyboard at 390 px (3.9s)
  ok 72 [chromium] › tests\e2e\task-editor.spec.js:2007:5 › Entry editing in quick entry and Status (TSK-24, TSK-26) › edits a run in quick entry and a past food entry with verdict warning and Undo in Status at 390 px (4.8s)
  ok 73 [chromium] › tests\e2e\task-editor.spec.js:2007:5 › Entry editing in quick entry and Status (TSK-24, TSK-26) › edits a run in quick entry and a past food entry with verdict warning and Undo in Status at 1280 px (4.7s)
  ok 71 [chromium] › tests\e2e\task-editor.spec.js:1884:5 › History Edit entries (TSK-17, TSK-25) › opens Status at a past period from History Edit entries by pointer and keyboard at 1280 px (5.1s)

  73 passed (1.4m)
```
