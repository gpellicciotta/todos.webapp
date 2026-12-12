## Walkthrough & Validation

After implementation, a temporary browser test loaded the committed baseline picker to confirm the missing control. This did not precede implementation.

`npx playwright test tests/e2e/t0444-baseline.spec.js` (exit 1):

[... 9 lines omitted ...]
```text
  ✘  1 [chromium] › tests\e2e\t0444-baseline.spec.js:4:1 › baseline lacks Cancel in the due picker (2.2s)


  1) [chromium] › tests\e2e\t0444-baseline.spec.js:4:1 › baseline lacks Cancel in the due picker ───

    Error: expect(locator).toBeVisible() failed

    Locator: getByRole('group', { name: 'Due date and time' }).getByRole('button', { name: 'Cancel' })
    Expected: visible
    Timeout: 1000ms
    Error: element(s) not found

    Call log:
      - Expect "toBeVisible" getByRole('group', { name: 'Due date and time' }).getByRole('button', { name: 'Cancel' }) with timeout 1000ms
      - waiting for getByRole('group', { name: 'Due date and time' }).getByRole('button', { name: 'Cancel' })


       7 |   await page.goto('/#/tasks');
       8 |   await page.locator('.add-bar input').first().fill('Pay [due: ');
    >  9 |   await expect(page.getByRole('group', { name: 'Due date and time' }).getByRole('button', { name: 'Cancel' })).toBeVisible({ timeout: 1000 });
         |                                                                                                                ^
      10 | });
      11 |
        at C:\Dev-Projects\todos.webapp\.plan\work\T0444-add-cancel-to-add-entry-and-due-picker\tests\e2e\t0444-baseline.spec.js:9:112

    Error Context: test-results\t0444-baseline-baseline-lacks-Cancel-in-the-due-picker-chromium\error-context.md

    attachment #2: trace (application/zip) ─────────────────────────────────────────────────────────
    test-results\t0444-baseline-baseline-lacks-Cancel-in-the-due-picker-chromium\trace.zip
    Usage:

        npx playwright show-trace test-results\t0444-baseline-baseline-lacks-Cancel-in-the-due-picker-chromium\trace.zip

    ────────────────────────────────────────────────────────────────────────────────────────────────

  1 failed
    [chromium] › tests\e2e\t0444-baseline.spec.js:4:1 › baseline lacks Cancel in the due picker ────
```

`npx vitest run tests/unit/quick-log.test.js tests/unit/due-picker.test.js tests/unit/task-editor.test.js` (exit 0):

```text

 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0444-add-cancel-to-add-entry-and-due-picker


 Test Files  3 passed (3)
      Tests  261 passed (261)
   Start at  15:47:01
   Duration  15.86s (tests 80%, environment 13%, import 3%, transform 2%)
```

`npx playwright test tests/e2e/quick-log-food.spec.js tests/e2e/add-bar-lists.spec.js` (exit 0):

```text
[WebServer] (node:13416) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
[WebServer] (Use `node --trace-warnings ...` to show where the warning was created)

Running 23 tests using 2 workers

(node:27372) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:13356) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:27372) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:13356) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✓   2 [chromium] › tests\e2e\add-bar-lists.spec.js:5:3 › completes list names at 390px (2.3s)
  ✓   1 [chromium] › tests\e2e\add-bar-lists.spec.js:5:3 › completes list names at 1280px (2.4s)
  ✓   3 [chromium] › tests\e2e\add-bar-lists.spec.js:86:3 › adds recurring and due tasks from bracket tags at 390px (1.6s)
  ✓   4 [chromium] › tests\e2e\add-bar-lists.spec.js:86:3 › adds recurring and due tasks from bracket tags at 1280px (2.4s)
  ✓   5 [chromium] › tests\e2e\add-bar-lists.spec.js:153:3 › suggests the due and repeat keywords and values at 390px (1.8s)
  ✓   6 [chromium] › tests\e2e\add-bar-lists.spec.js:153:3 › suggests the due and repeat keywords and values at 1280px (2.1s)
  ✓   7 [chromium] › tests\e2e\add-bar-lists.spec.js:272:3 › opens a date and time picker in a due tag and writes the tag at 390px (2.1s)
  ✓   8 [chromium] › tests\e2e\add-bar-lists.spec.js:333:3 › offers the picker for a partly typed and a complete due tag at 390px (2.1s)
  ✓  10 [chromium] › tests\e2e\add-bar-lists.spec.js:272:3 › opens a date and time picker in a due tag and writes the tag at 1280px (2.2s)
  ✓   9 [chromium] › tests\e2e\add-bar-lists.spec.js:371:3 › opens a date picker for the date of a repeat rule at 390px (3.5s)
  ✓  11 [chromium] › tests\e2e\add-bar-lists.spec.js:333:3 › offers the picker for a partly typed and a complete due tag at 1280px (2.7s)
  ✓  12 [chromium] › tests\e2e\add-bar-lists.spec.js:371:3 › opens a date picker for the date of a repeat rule at 1280px (3.9s)
  ✓  13 [chromium] › tests\e2e\quick-log-food.spec.js:7:5 › Food suggestion pointer behavior › closes quick log food suggestions after a tap at 390px (2.6s)
  ✓  14 [chromium] › tests\e2e\quick-log-food.spec.js:7:5 › Food suggestion pointer behavior › closes quick log food suggestions after a tap at 1280px (2.6s)
  ✓  16 [chromium] › tests\e2e\quick-log-food.spec.js:252:1 › shows the food parts of a synced kcal goal whose occurrence has no unit (2.3s)
  ✓  15 [chromium] › tests\e2e\quick-log-food.spec.js:99:1 › picks a food by click and by keyboard, logs it, logs a plain number, and aligns at 390px and 1280px (4.3s)
  ✓  17 [chromium] › tests\e2e\quick-log-food.spec.js:320:5 › Times row clicks, Details toast, and long-press quick entry › logs a run with Details, unchecks a done to-do with Undo, and long-presses a to-do at 390px (2.9s)
  ✓  18 [chromium] › tests\e2e\quick-log-food.spec.js:320:5 › Times row clicks, Details toast, and long-press quick entry › logs a run with Details, unchecks a done to-do with Undo, and long-presses a to-do at 1280px (3.0s)
  ✓  19 [chromium] › tests\e2e\quick-log-food.spec.js:437:5 › Shared entry form quick entry for Time, Amount, and Reading › logs time and amount, lists period entries with Edit and Remove, and aligns at 390px (2.8s)
  ✓  20 [chromium] › tests\e2e\quick-log-food.spec.js:437:5 › Shared entry form quick entry for Time, Amount, and Reading › logs time and amount, lists period entries with Edit and Remove, and aligns at 1280px (2.9s)
  ✓  21 [chromium] › tests\e2e\quick-log-food.spec.js:580:1 › keeps entry values unbroken on one line with a 20-character unit and full-width comments at 360px and 1280px (2.5s)
  ✓  22 [chromium] › tests\e2e\quick-log-food.spec.js:753:3 › starts a chosen or edited food on Quantity and closes the edit with its button at 390px (2.2s)
  ✓  23 [chromium] › tests\e2e\quick-log-food.spec.js:753:3 › starts a chosen or edited food on Quantity and closes the edit with its button at 1280px (1.7s)

  23 passed (31.6s)
```

`npx playwright test tests/e2e/task-editor.spec.js -g 'closes editor food suggestions'` (exit 0):

```text
[WebServer] (node:20724) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
[WebServer] (Use `node --trace-warnings ...` to show where the warning was created)

Running 2 tests using 2 workers

(node:33208) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:34292) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:33208) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:34292) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✓  1 [chromium] › tests\e2e\task-editor.spec.js:13:5 › Food suggestion pointer behavior › closes editor food suggestions after a tap at 390px (2.8s)
  ✓  2 [chromium] › tests\e2e\task-editor.spec.js:13:5 › Food suggestion pointer behavior › closes editor food suggestions after a tap at 1280px (2.7s)

  2 passed (4.2s)
```

`npx eslint src/js/views/due-picker.js src/js/views/entry-form.js src/js/views/task-editor.js tests/unit/due-picker.test.js tests/unit/quick-log.test.js tests/unit/task-editor.test.js tests/e2e/add-bar-lists.spec.js tests/e2e/quick-log-food.spec.js tests/e2e/task-editor.spec.js` (exit 0): no output.

Before and after captures cover entry and due picker at 390 and 1280 pixels in light and dark themes. Status captures show the changed form. Playwright checked HTTP status, console errors, exceptions, and failed requests. Markdown lint reported five pre-existing changelog issues.


`$env:AFTER_SCREENSHOTS='C:/Dev-Projects/todos.webapp/.plan/tasks/T0444-add-cancel-to-add-entry-and-due-picker'; npx playwright test tests/e2e/task-editor.spec.js` (exit 0):

[... 45 lines omitted ...]
```text
  ✓  33 [chromium] › tests\e2e\task-editor.spec.js:1035:1 › Log one increments a target-3 task without a stepper, Remove undoes entries, and Mark started toggles the start (2.8s)
  ✓  34 [chromium] › tests\e2e\task-editor.spec.js:1071:3 › Status actions log one on a 3-a-week task and mark a done to-do not done by pointer and keyboard at 390 px (2.5s)
  ✓  35 [chromium] › tests\e2e\task-editor.spec.js:1071:3 › Status actions log one on a 3-a-week task and mark a done to-do not done by pointer and keyboard at 1280 px (2.4s)
  ✓  37 [chromium] › tests\e2e\task-editor.spec.js:1248:1 › typing a due date by keyboard saves nothing until focus leaves the due fields (2.1s)
  ✓  36 [chromium] › tests\e2e\task-editor.spec.js:1151:1 › logs kcal past an at-most limit, sees the orange box, undoes the entry, and sees it clear (TSK-21, TSK-22) (4.6s)
  ✓  38 [chromium] › tests\e2e\task-editor.spec.js:1276:1 › the Add to list box adds the task to an existing list or a new one, and chips remove it (TSK-8) (2.4s)
  ✓  39 [chromium] › tests\e2e\task-editor.spec.js:1302:1 › a new note appears at the top, editing marks it edited, and deleting asks in place (NOT-1 to NOT-5) (3.1s)
  ✓  40 [chromium] › tests\e2e\task-editor.spec.js:1337:3 › a note edit commits with Save, cancels with Cancel or Escape, and asks before a dirty close (Rule 2) at 390px (4.7s)
  ✓  41 [chromium] › tests\e2e\task-editor.spec.js:1337:3 › a note edit commits with Save, cancels with Cancel or Escape, and asks before a dirty close (Rule 2) at 1280px (5.3s)
  ✓  42 [chromium] › tests\e2e\task-editor.spec.js:1417:3 › Escape restores a changed field in the editors and Settings, and closes or asks only from an unchanged one (Rule 1) at 390px (4.5s)
  ✓  44 [chromium] › tests\e2e\task-editor.spec.js:1495:1 › Delete task moves it to the recycle bin with an Undo toast, and a deleted task opens read-only (TSK-11, BIN-6) (2.6s)
  ✓  43 [chromium] › tests\e2e\task-editor.spec.js:1417:3 › Escape restores a changed field in the editors and Settings, and closes or asks only from an unchanged one (Rule 1) at 1280px (4.1s)
  ✓  46 [chromium] › tests\e2e\task-editor.spec.js:1575:1 › Cancel task cancels the task and Uncancel reopens it, from the Danger zone of Configuration (1.7s)
  ✓  45 [chromium] › tests\e2e\task-editor.spec.js:1527:1 › a weekly at-most kcal goal with a start time saves as lifecycle rules and survives a reload (TSK-15, TSK-16, TSK-20) (3.0s)
  ✓  47 [chromium] › tests\e2e\task-editor.spec.js:1610:3 › recurring tasks in local mode › a weekly task ticked this week comes back as ready next week, and its history shows the roll-over (2.9s)
  ✓  48 [chromium] › tests\e2e\task-editor.spec.js:1646:3 › note links in local mode › a note on a daily task shows on its occurrence in the history, and can be made global (4.1s)
  ✓  49 [chromium] › tests\e2e\task-editor.spec.js:1704:3 › renders Markdown notes and clickable links in Notes and History without horizontal scroll at 390 px (NOT-1, NOT-7) (2.7s)
  ✓  50 [chromium] › tests\e2e\task-editor.spec.js:1704:3 › renders Markdown notes and clickable links in Notes and History without horizontal scroll at 1280 px (NOT-1, NOT-7) (2.8s)
  ✓  51 [chromium] › tests\e2e\task-editor.spec.js:1805:5 › Status period navigation and Select (TSK-25) › navigates to yesterday, removes an entry and selected entries with Undo, and sees the verdict change at 390 px (3.6s)
  ✓  52 [chromium] › tests\e2e\task-editor.spec.js:1805:5 › Status period navigation and Select (TSK-25) › navigates to yesterday, removes an entry and selected entries with Undo, and sees the verdict change at 1280 px (3.9s)
  ✓  53 [chromium] › tests\e2e\task-editor.spec.js:1963:5 › Status Add entry box (TSK-24, TSK-25, TSK-26) › adds an entry on last week and logs time-only work with aligned geometry at 390 px (3.9s)
  ✓  55 [chromium] › tests\e2e\task-editor.spec.js:2095:3 › renders clickable plain-text links in entry comments and the task editor header at 390 px (TSK-19, TSK-21, TSK-23) (2.1s)
  ✓  54 [chromium] › tests\e2e\task-editor.spec.js:1963:5 › Status Add entry box (TSK-24, TSK-25, TSK-26) › adds an entry on last week and logs time-only work with aligned geometry at 1280 px (4.2s)
  ✓  56 [chromium] › tests\e2e\task-editor.spec.js:2183:3 › tabbing through four links in a truncated task editor header reveals each link and restores unscrolled ellipsis at 390 px (1.8s)
  ✓  57 [chromium] › tests\e2e\task-editor.spec.js:2095:3 › renders clickable plain-text links in entry comments and the task editor header at 1280 px (TSK-19, TSK-21, TSK-23) (2.5s)
  ✓  58 [chromium] › tests\e2e\task-editor.spec.js:2183:3 › tabbing through four links in a truncated task editor header reveals each link and restores unscrolled ellipsis at 1280 px (1.2s)
  ✓  60 [chromium] › tests\e2e\task-editor.spec.js:2264:5 › History Edit entries (TSK-17, TSK-25) › opens Status at a past period from History Edit entries by pointer and keyboard at 1280 px (2.6s)
  ✓  59 [chromium] › tests\e2e\task-editor.spec.js:2264:5 › History Edit entries (TSK-17, TSK-25) › opens Status at a past period from History Edit entries by pointer and keyboard at 390 px (2.7s)
  ✓  61 [chromium] › tests\e2e\task-editor.spec.js:2387:5 › Entry editing in quick entry and Status (TSK-24, TSK-26) › edits a run in quick entry and a past food entry with verdict warning and Undo in Status at 390 px (3.3s)
  ✓  62 [chromium] › tests\e2e\task-editor.spec.js:2387:5 › Entry editing in quick entry and Status (TSK-24, TSK-26) › edits a run in quick entry and a past food entry with verdict warning and Undo in Status at 1280 px (3.4s)
  ✓  63 [chromium] › tests\e2e\task-editor.spec.js:2559:5 › Goal measure labels and Latest value geometry › shows Check count and Latest value labels with aligned Rules editor and Status at 390px (1.7s)
  ✓  64 [chromium] › tests\e2e\task-editor.spec.js:2559:5 › Goal measure labels and Latest value geometry › shows Check count and Latest value labels with aligned Rules editor and Status at 1280px (1.7s)
  ✓  65 [chromium] › tests\e2e\task-editor.spec.js:2655:5 › History Stats button of a recurring task (STAT-1) › keeps four tabs at --text-base that fit, and sets Stats beside Refresh in History at 390 px (2.0s)
  ✓  66 [chromium] › tests\e2e\task-editor.spec.js:2655:5 › History Stats button of a recurring task (STAT-1) › keeps four tabs at --text-base that fit, and sets Stats beside Refresh in History at 1280 px (2.0s)
  ✓  67 [chromium] › tests\e2e\task-editor.spec.js:2708:3 › History Stats button of a recurring task (STAT-1) › a one-off task shows no Stats button, and Recurrence adds and removes it (1.9s)
  ✓  68 [chromium] › tests\e2e\task-editor.spec.js:2732:3 › History Stats button of a recurring task (STAT-1) › an old Stats route opens Status with four tabs (1.8s)
  ✓  69 [chromium] › tests\e2e\task-editor.spec.js:2783:3 › shows a pulsing skeleton of the task editor until it is complete, at 390px (2.8s)
  ✓  70 [chromium] › tests\e2e\task-editor.spec.js:2783:3 › shows a pulsing skeleton of the task editor until it is complete, at 1280px (3.0s)

  70 passed (1.7m)
```
