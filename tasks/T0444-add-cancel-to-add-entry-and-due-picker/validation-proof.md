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
