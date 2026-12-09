## Walkthrough & Validation

### Summary of Changes
- `src/js/views/task-list.js`: Made clicking or pressing `x` on a completed "at least 1" Times task uncheck it with an Undo toast ("Marked {{description}} not done."); added a `Details` button beside `Undo` on Times log toasts that dismisses the toast and opens quick entry editing that entry without double-counting; added 400 ms long-press, right-click, and `e` shortcuts on clickable Times rows to open quick entry without logging while keeping `ContextMenu` and `Shift+F10` at browser defaults.
- `src/js/views/quick-log.js`: Added Times (`measure: 'checks'`) support showing Time spent and Comment with `checked: true` always applied and `Check & Log` hidden; added `entry` prefill and `Save` label for editing a logged entry via Details.
- `src/service-worker.js` and `scripts/sw-precache-hashes.json`: Bumped `VERSION` to `2026-12-06.4` and regenerated precache hashes.
- `docs/specs/ui-design.md` and `CHANGELOG.md`: Documented the uncheck toast wording, 400 ms / 10 px long-press rule, Details replacement semantics, and release entry.
- `tests/unit/all-tasks.test.js`, `tests/unit/quick-log.test.js`, `tests/unit/task-list.test.js`, `tests/e2e/quick-log-food.spec.js`, and `tests/e2e/list.spec.js`: Added TDD red/green unit and Playwright coverage (including 390 and 1280 px geometry assertions) and updated pre-T0374 expectations.

### Visual Verification Screenshots
- Before (390 px, light/dark): [before-390-light.png](before-390-light.png), [before-390-dark.png](before-390-dark.png)
- Before (1280 px, light/dark): [before-1280-light.png](before-1280-light.png), [before-1280-dark.png](before-1280-dark.png)
- After toast with Details and Undo (390 px, light/dark): [after-390-light.png](after-390-light.png), [after-390-dark.png](after-390-dark.png)
- After toast with Details and Undo (1280 px, light/dark): [after-1280-light.png](after-1280-light.png), [after-1280-dark.png](after-1280-dark.png)
- After Details quick entry open (390 px, light/dark): [after-details-390-light.png](after-details-390-light.png), [after-details-390-dark.png](after-details-390-dark.png)
- After Details quick entry open (1280 px, light/dark): [after-details-1280-light.png](after-details-1280-light.png), [after-details-1280-dark.png](after-details-1280-dark.png)

### Red-Phase Proof (Before Implementation)
Command: `npx vitest run tests/unit/quick-log.test.js tests/unit/all-tasks.test.js` (exit code 1)
```text
 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0377-make-a-click-uncheck-a-done-to-do

 ❯ tests/unit/quick-log.test.js (32 tests | 4 failed) 454ms
   ❯ createQuickLog (25)
     × shows Time spent and Comment for a Times goal, hides Check & Log, and logs checked even when empty 14ms
     × prefills an existing entry for Details editing with a Save button 4ms
   ❯ Times quick entry and Details toast (2)
     × opens quick entry on long-press, right-click, and e without logging 14ms
     × opens quick entry on the logged entry from the toast Details button and saves without double counting 64ms
 ❯ tests/unit/all-tasks.test.js (39 tests | 2 failed) 1833ms
   ❯ mountAllTasks (39)
     ❯ unchecking a done target-1 task (TSK-4) (2)
       × unchecks a done "at least 1" task on click and restores it on Undo 16ms
       × falls back to uncomplete when a completed target-1 task has no embedded entries 1006ms

[... 140 lines omitted ...]

 Test Files  2 failed (2)
      Tests  6 failed | 65 passed (71)
   Start at  17:02:21
   Duration  3.48s (tests 45%, environment 37%, transform 13%, import 4%)
```

### Final Verification (After Final Code Change)

Command: `npm run check:sw` (exit code 0)
```text
> todos-webapp@1.2.0-pre check:sw
> node scripts/check-sw-version.mjs

OK: 178 precached files match VERSION 2026-12-06.4.
```

Command: `npm run lint` (exit code 0)
```text
> todos-webapp@1.2.0-pre lint
> eslint .
```

Command: `npm test` (exit code 0)
```text
> todos-webapp@1.2.0-pre test
> vitest run


 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0377-make-a-click-uncheck-a-done-to-do


 Test Files  88 passed (88)
      Tests  2462 passed (2462)
   Start at  17:10:13
   Duration  55.72s (environment 49%, tests 36%, import 10%, worker 2%, transform 2%, setup 1%)

    Isolate  88 workers spawned · ~2.78s startup each (spawn + environment, per file)
             at least ~32.21s faster with isolate: false — reuses workers across files instead of one per file
```

Command: `$env:NO_PROXY='127.0.0.1,localhost'; $env:no_proxy='127.0.0.1,localhost'; npx playwright test tests/e2e/quick-log-food.spec.js tests/e2e/all-tasks.spec.js tests/e2e/list.spec.js` (exit code 0)
```text
Running 71 tests using 4 workers
[... 54 lines omitted ...]
  ok 56 [chromium] › tests\e2e\list.spec.js:403:3 › List screen › a completed target-1 row unchecks on click with Undo, while a cancelled row stays inert (TSK-4) (2.3s)
  ok 55 [chromium] › tests\e2e\list.spec.js:356:3 › List screen › one click completes a task with an Undo toast, the row opens no status menu, and the editor cancels a task (TSK-4) (4.3s)
  ok 57 [chromium] › tests\e2e\list.spec.js:440:3 › List screen › the More menu holds Edit list, Edit view options, Share list, and Delete list (VO-4) (2.8s)
  ok 58 [chromium] › tests\e2e\list.spec.js:449:3 › List screen › the list view options offer no Lists filter and put Manual order first, and Show N tasks is hidden when wide (VO-6, LV-6) (2.2s)
  ok 59 [chromium] › tests\e2e\list.spec.js:462:3 › List screen › a sorted view hides the move controls and leaves the stored order unchanged (LV-7, LV-8) (3.0s)
  ok 60 [chromium] › tests\e2e\list.spec.js:481:3 › List screen › the status, due, and created filters apply, persist, and Reset restores manual order and every status (TV-12, VO-8) (2.8s)
  ok 62 [chromium] › tests\e2e\list.spec.js:546:1 › the quick log fills only Log and Log anyway, and keeps its question buttons apart under the question (TSK-21) (3.7s)
  ok 63 [chromium] › tests\e2e\list.spec.js:608:1 › aligns quick-log amount and reading units with their controls (3.2s)
  ok 64 [chromium] › tests\e2e\list.spec.js:640:1 › updates a list row while an entry removal is pending and restores it on Undo (3.1s)
  ok 65 [chromium] › tests\e2e\list.spec.js:664:1 › logs from a row past an at-most limit, shows the marks, and undoes the entry from the toast (TSK-4, TSK-21, TSK-22) (2.6s)
  ok 66 [chromium] › tests\e2e\quick-log-food.spec.js:7:5 › Food suggestion pointer behavior › closes quick log food suggestions after a tap at 390px (3.6s)
  ok 67 [chromium] › tests\e2e\quick-log-food.spec.js:7:5 › Food suggestion pointer behavior › closes quick log food suggestions after a tap at 1280px (2.7s)
  ok 69 [chromium] › tests\e2e\quick-log-food.spec.js:208:1 › shows the unit and food pickers of a synced kcal goal whose occurrence has no unit (3.0s)
  ok 68 [chromium] › tests\e2e\quick-log-food.spec.js:77:1 › logs a food snapshot and shows it in history (6.0s)
  ok 70 [chromium] › tests\e2e\quick-log-food.spec.js:282:5 › Times row clicks, Details toast, and long-press quick entry › logs a run with Details, unchecks a done to-do with Undo, and long-presses a to-do at 390px (4.3s)
  ok 71 [chromium] › tests\e2e\quick-log-food.spec.js:282:5 › Times row clicks, Details toast, and long-press quick entry › logs a run with Details, unchecks a done to-do with Undo, and long-presses a to-do at 1280px (2.9s)
  ok 61 [chromium] › tests\e2e\list.spec.js:501:3 › List screen › a list of 300 tasks renders the rows in view, and moves and drags reach rows past them (TEC-16) (23.8s)

  71 passed (1.4m)
```
