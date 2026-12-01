## Walkthrough & Validation

Command: `npx vitest run tests/unit/task-editor.test.js -t 'shows every log field with the goal measure first'`
Exit code: 1

```text

 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0321-show-every-log-field-with-compact-hours-and

 ❯ tests/unit/task-editor.test.js (130 tests | 1 failed | 129 skipped) 142ms
   ❯ mountTaskEditor status tab (TSK-21, TSK-22) (34)
     ❯ Log form (7)
       × shows every log field with the goal measure first 140ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/unit/task-editor.test.js > mountTaskEditor status tab (TSK-21, TSK-22) > Log form > shows every log field with the goal measure first
AssertionError: expected false to be true // Object.is equality

- Expected
+ Received

- true
+ false

 ❯ tests/unit/task-editor.test.js:1719:43
    1717|       expect(form.querySelector('label[for="' + field('log-amount').id…
    1718|       expect(field('log-label')).not.toBeNull();
    1719|       expect(visible(field('log-hours'))).toBe(true);
       |                                           ^
    1720|       expect(visible(field('log-checked'))).toBe(true);
    1721|       expect(form.querySelector('[data-action="add-time"]')).toBeNull(…


⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯

 Test Files  1 failed (1)
      Tests  1 failed | 129 skipped (130)
   Start at  02:32:56
   Duration  1.28s (environment 67%, tests 13%, import 10%, transform 8%, setup 1%, worker 1%)


```

Command: `npx vitest run tests/unit/task-editor.test.js -t 'shows every log field|offers Check, At least|offers Never, Day|keeps a typed note draft|builds each list chip'`
Exit code: 1

```text

 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0321-show-every-log-field-with-compact-hours-and

 ❯ tests/unit/task-editor.test.js (130 tests | 5 failed | 125 skipped) 293ms
   ❯ mountTaskEditor (68)
     ❯ status actions and lifecycle rules (28)
       ❯ goal (12)
         × offers Check, At least, and At most, opens on Check, and hides measure, target, and unit then 128ms
       ❯ recurrence (5)
         × offers Never, Day, Week, Month, and Year, and hides the recurrence details until a unit is chosen 39ms
     × keeps a typed note draft when the editor closes, and shows it again on reopening 44ms
   ❯ mountTaskEditor by role (SHR-4, SHR-5) (8)
     × builds each list chip from the package skeleton, with a .chip__remove button 38ms
   ❯ mountTaskEditor status tab (TSK-21, TSK-22) (34)
     ❯ Log form (7)
       × shows every log field with the goal measure first 36ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 5 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/unit/task-editor.test.js > mountTaskEditor > status actions and lifecycle rules > goal > offers Check, At least, and At most, opens on Check, and hides measure, target, and unit then
AssertionError: expected 'Measure' to be 'Goal' // Object.is equality

Expected: "Goal"
Received: "Measure"

 ❯ tests/unit/task-editor.test.js:352:36
    350|       it('offers Check, At least, and At most, opens on Check, and hid…
    351|         const legend = document.querySelector('[data-section="goal"] .…
    352|         expect(legend.textContent).toBe('Goal');
       |                                    ^
    353|         expect([...document.querySelectorAll('select[name="goal-mode"]…
    354|         expect(checked('goal-mode')).toBe('check');

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/5]⎯

 FAIL  tests/unit/task-editor.test.js > mountTaskEditor > status actions and lifecycle rules > recurrence > offers Never, Day, Week, Month, and Year, and hides the recurrence details until a unit is chosen
AssertionError: expected 'Every' to be 'Recurrence' // Object.is equality

Expected: "Recurrence"
Received: "Every"
```

```text

 ❯ tests/unit/task-editor.test.js:569:97
    567|
    568|       it('offers Never, Day, Week, Month, and Year, and hides the recu…
    569|         expect(document.querySelector('[data-section="recurrence"] .fi…
       |                                                                                                 ^
    570|         expect([...document.querySelectorAll('select[name="recurrence-…
    571|           ['', 'Never'], ['day', 'Day'], ['week', 'Week'], ['month', '…

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/5]⎯

 FAIL  tests/unit/task-editor.test.js > mountTaskEditor > keeps a typed note draft when the editor closes, and shows it again on reopening
AssertionError: expected 'Add note' to be 'Add or search notes' // Object.is equality

Expected: "Add or search notes"
Received: "Add note"

 ❯ tests/unit/task-editor.test.js:836:31
    834|     const note = document.querySelector('textarea[name="new-note"]');
    835|     const label = document.querySelector(`label[for="${note.id}"]`);
    836|     expect(label.textContent).toBe('Add or search notes');
       |                               ^
    837|     expect(label.classList.contains('field__label--hidden')).toBe(true…
    838|     note.value = 'Ask about the primer';

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/5]⎯

 FAIL  tests/unit/task-editor.test.js > mountTaskEditor by role (SHR-4, SHR-5) > builds each list chip from the package skeleton, with a .chip__remove button
AssertionError: expected +0 to be truthy

- Expected:
true

+ Received:
0

 ❯ tests/unit/task-editor.test.js:1378:86
    1376|     expect(button.getAttribute('aria-label')).toBe('Remove from Home');
    1377|     const input = document.querySelector('input[name="add-to-list"]');
    1378|     expect(input.compareDocumentPosition(button) & Node.DOCUMENT_POSIT…
```

```text
       |                                                                                      ^
    1379|     expect(button.closest('.field')).toBe(input.closest('.field'));
    1380|   });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[4/5]⎯

 FAIL  tests/unit/task-editor.test.js > mountTaskEditor status tab (TSK-21, TSK-22) > Log form > shows every log field with the goal measure first
AssertionError: expected false to be true // Object.is equality

- Expected
+ Received

- true
+ false

 ❯ tests/unit/task-editor.test.js:1728:43
    1726|       expect(form.querySelector('label[for="' + field('log-amount').id…
    1727|       expect(field('log-label')).not.toBeNull();
    1728|       expect(visible(field('log-hours'))).toBe(true);
       |                                           ^
    1729|       expect(visible(field('log-checked'))).toBe(true);
    1730|       expect(form.querySelector('[data-action="add-time"]')).toBeNull(…

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[5/5]⎯


 Test Files  1 failed (1)
      Tests  5 failed | 125 skipped (130)
   Start at  02:48:11
   Duration  1.45s (environment 55%, tests 23%, transform 13%, import 8%, setup 1%, worker 1%)

```


Command: `npx playwright test tests/e2e/task-editor.spec.js -g 'the editor shows labels' --workers=3`
Exit code: 1

```text
[WebServer] (node:30408) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
[WebServer] (Use `node --trace-warnings ...` to show where the warning was created)

Running 3 tests using 3 workers

(node:5604) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:13376) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:14504) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:14504) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:13376) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:5604) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✘  1 [chromium] › tests\e2e\task-editor.spec.js:310:3 › the editor shows labels on the left and fields and buttons in a right-hand column, compact (30.3s)
  ✘  3 [chromium] › tests\e2e\task-editor.spec.js:310:3 › the editor shows labels on the left and fields and buttons in a right-hand column, narrowest wide panel (30.3s)
  ✘  2 [chromium] › tests\e2e\task-editor.spec.js:310:3 › the editor shows labels on the left and fields and buttons in a right-hand column, wide (30.3s)


  1) [chromium] › tests\e2e\task-editor.spec.js:310:3 › the editor shows labels on the left and fields and buttons in a right-hand column, compact 

    Test timeout of 30000ms exceeded.

    Error Context: test-results\task-editor-the-editor-sho-9d6bc-a-right-hand-column-compact-chromium\error-context.md

    attachment #2: trace (application/zip) ─────────────────────────────────────────────────────────
    test-results\task-editor-the-editor-sho-9d6bc-a-right-hand-column-compact-chromium\trace.zip
    Usage:

        npx playwright show-trace test-results\task-editor-the-editor-sho-9d6bc-a-right-hand-column-compact-chromium\trace.zip

    ────────────────────────────────────────────────────────────────────────────────────────────────

  2) [chromium] › tests\e2e\task-editor.spec.js:310:3 › the editor shows labels on the left and fields and buttons in a right-hand column, wide 

    Test timeout of 30000ms exceeded.

```

```text
    Error: locator.selectOption: Test timeout of 30000ms exceeded.
    Call log:
      - waiting for locator('[data-editor-slot] .editor-panel').locator('[data-section="goal"] select').first()
        - locator resolved to <select id="field-6" name="goal-measure" class="field__control">…</select>
      - attempting select option action
        2 × waiting for element to be visible and enabled
          - element is not visible
        - retrying select option action
        - waiting 20ms
        2 × waiting for element to be visible and enabled
          - element is not visible
        - retrying select option action
          - waiting 100ms
        54 × waiting for element to be visible and enabled
           - element is not visible
         - retrying select option action
           - waiting 500ms
        - waiting for element to be visible and enabled


      92 | async function pick(panel, name) {
      93 |   const section = ['Check', 'At least', 'At most'].includes(name) ? 'goal' : 'recurrence';
    > 94 |   await panel.locator(`[data-section="${section}"] select`).first().selectOption({ label: name });
         |                                                                     ^
      95 | }
      96 | /**
      97 |  * Set the goal to at least a number of checks on Configuration, which also shows the Target field.
        at pick (C:\Dev-Projects\todos.webapp\.plan\work\T0321-show-every-log-field-with-compact-hours-and\tests\e2e\task-editor.spec.js:94:69)
        at C:\Dev-Projects\todos.webapp\.plan\work\T0321-show-every-log-field-with-compact-hours-and\tests\e2e\task-editor.spec.js:320:11

    Error Context: test-results\task-editor-the-editor-sho-2e3c8-in-a-right-hand-column-wide-chromium\error-context.md

    attachment #2: trace (application/zip) ─────────────────────────────────────────────────────────
    test-results\task-editor-the-editor-sho-2e3c8-in-a-right-hand-column-wide-chromium\trace.zip
    Usage:

        npx playwright show-trace test-results\task-editor-the-editor-sho-2e3c8-in-a-right-hand-column-wide-chromium\trace.zip

    ────────────────────────────────────────────────────────────────────────────────────────────────

```

```text
  3) [chromium] › tests\e2e\task-editor.spec.js:310:3 › the editor shows labels on the left and fields and buttons in a right-hand column, narrowest wide panel 

    Test timeout of 30000ms exceeded.

    Error Context: test-results\task-editor-the-editor-sho-08830-column-narrowest-wide-panel-chromium\error-context.md

    attachment #2: trace (application/zip) ─────────────────────────────────────────────────────────
    test-results\task-editor-the-editor-sho-08830-column-narrowest-wide-panel-chromium\trace.zip
    Usage:

        npx playwright show-trace test-results\task-editor-the-editor-sho-08830-column-narrowest-wide-panel-chromium\trace.zip

    ────────────────────────────────────────────────────────────────────────────────────────────────

  3 failed
    [chromium] › tests\e2e\task-editor.spec.js:310:3 › the editor shows labels on the left and fields and buttons in a right-hand column, compact 
    [chromium] › tests\e2e\task-editor.spec.js:310:3 › the editor shows labels on the left and fields and buttons in a right-hand column, wide 
    [chromium] › tests\e2e\task-editor.spec.js:310:3 › the editor shows labels on the left and fields and buttons in a right-hand column, narrowest wide panel 
```


Command: `npm test`
Exit code: 0

```text

> todos-webapp@0.7.3-pre test
> vitest run


 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0321-show-every-log-field-with-compact-hours-and


 Test Files  80 passed (80)
      Tests  2244 passed (2244)
   Start at  02:46:05
   Duration  23.21s (tests 52%, environment 36%, import 8%, transform 3%, worker 1%, setup 1%)

    Isolate  80 workers spawned · ~897ms startup each (spawn + environment, per file)
             at least ~9.36s faster with isolate: false — reuses workers across files instead of one per file

```


Command: `npx vitest run tests/unit/task-editor.test.js`
Exit code: 0

```text

 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0321-show-every-log-field-with-compact-hours-and


 Test Files  1 passed (1)
      Tests  130 passed (130)
   Start at  02:49:02
   Duration  10.16s (tests 91%, environment 7%, import 1%, transform 1%)

```


Command: `npx playwright test tests/e2e/task-editor.spec.js tests/e2e/wireframes.spec.js --workers=4`
Exit code: 0

```text
[WebServer] (node:14688) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
[WebServer] (Use `node --trace-warnings ...` to show where the warning was created)

Running 49 tests using 4 workers

(node:25016) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:11768) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:30308) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:22880) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:25016) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:11768) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:30308) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:22880) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✓   1 [chromium] › tests\e2e\task-editor.spec.js:111:1 › keeps History selected and focused when the first task read finishes (3.4s)
  ✓   4 [chromium] › tests\e2e\task-editor.spec.js:63:1 › shows status in the heading and pins the tab band (3.4s)
  ✓   5 [chromium] › tests\e2e\task-editor.spec.js:225:3 › the editor opens from a row on Status with focus on its tab, and Escape returns to the row at 390 px (2.0s)
  ✓   2 [chromium] › tests\e2e\task-editor.spec.js:138:3 › the editor splits into Status, Notes, Configuration, and History tabs, edits a field on each, and deletes from Configuration at 390 px (5.7s)
  ✓   6 [chromium] › tests\e2e\task-editor.spec.js:225:3 › the editor opens from a row on Status with focus on its tab, and Escape returns to the row at 1440 px (2.4s)
  ✓   3 [chromium] › tests\e2e\task-editor.spec.js:138:3 › the editor splits into Status, Notes, Configuration, and History tabs, edits a field on each, and deletes from Configuration at 1440 px (7.0s)
  ✓   8 [chromium] › tests\e2e\task-editor.spec.js:310:3 › the editor shows labels on the left and fields and buttons in a right-hand column, wide (4.6s)
  ✓   7 [chromium] › tests\e2e\task-editor.spec.js:310:3 › the editor shows labels on the left and fields and buttons in a right-hand column, compact (6.8s)
  ✓  10 [chromium] › tests\e2e\task-editor.spec.js:364:3 › the description stays above the tabs while a long history scrolls and loads more, on a narrow phone (5.3s)
  ✓   9 [chromium] › tests\e2e\task-editor.spec.js:310:3 › the editor shows labels on the left and fields and buttons in a right-hand column, narrowest wide panel (6.5s)
  ✓  11 [chromium] › tests\e2e\task-editor.spec.js:364:3 › the description stays above the tabs while a long history scrolls and loads more, on a wide screen (3.2s)
  ✓  12 [chromium] › tests\e2e\task-editor.spec.js:415:1 › a click on the row of the open task closes the editor, and another row switches it (3.1s)
  ✓  15 [chromium] › tests\e2e\task-editor.spec.js:530:1 › the stepper steps a target-3 task up to 2 and back to 0 with undos, and Mark started toggles the start (3.8s)
  ✓  14 [chromium] › tests\e2e\task-editor.spec.js:477:1 › ticks a target-3 task to 3/3 and edits its deadline through the lifecycle rules in local mode (5.5s)
  ✓  13 [chromium] › tests\e2e\task-editor.spec.js:428:1 › every field saves on change without a Save button, and the changes survive a reload (TSK-1 to TSK-7) (6.1s)
  ✓  16 [chromium] › tests\e2e\task-editor.spec.js:571:1 › logs kcal past an at-most limit, sees the orange box, undoes the entry, and sees it clear (TSK-21, TSK-22) (5.1s)
  ✓  17 [chromium] › tests\e2e\task-editor.spec.js:628:1 › typing a due date by keyboard saves nothing until focus leaves the due fields (3.6s)
  ✓  18 [chromium] › tests\e2e\task-editor.spec.js:656:1 › the Add to list box adds the task to an existing list or a new one, and chips remove it (TSK-8) (5.2s)
  ✓  19 [chromium] › tests\e2e\task-editor.spec.js:682:1 › a new note appears at the top, editing marks it edited, and deleting asks in place (NOT-1 to NOT-5) (5.2s)
```

```text
  ✓  20 [chromium] › tests\e2e\task-editor.spec.js:716:1 › Delete task moves it to the recycle bin with an Undo toast, and a deleted task opens read-only (TSK-11, BIN-6) (3.7s)
  ✓  21 [chromium] › tests\e2e\task-editor.spec.js:748:1 › a weekly at-most kcal goal with a start time saves as lifecycle rules and survives a reload (TSK-15, TSK-16, TSK-20) (4.0s)
  ✓  22 [chromium] › tests\e2e\task-editor.spec.js:795:1 › Cancel task cancels the task and Uncancel reopens it, from the Danger zone of Configuration (3.2s)
  ✓  25 [chromium] › tests\e2e\wireframes.spec.js:91:3 › first-launch draws every state on a phone and a desktop, in light and dark (1.6s)
  ✓  23 [chromium] › tests\e2e\task-editor.spec.js:816:3 › recurring tasks in local mode › a weekly task ticked this week comes back as ready next week, and its history shows the roll-over (4.0s)
  ✓  26 [chromium] › tests\e2e\wireframes.spec.js:91:3 › all-tasks draws every state on a phone and a desktop, in light and dark (2.5s)
  ✓  24 [chromium] › tests\e2e\task-editor.spec.js:852:3 › note links in local mode › a note on a daily task shows on its occurrence in the history, and can be made global (5.9s)
  ✓  27 [chromium] › tests\e2e\wireframes.spec.js:91:3 › user-menu draws every state on a phone and a desktop, in light and dark (2.4s)
  ✓  28 [chromium] › tests\e2e\wireframes.spec.js:91:3 › list draws every state on a phone and a desktop, in light and dark (2.4s)
  ✓  30 [chromium] › tests\e2e\wireframes.spec.js:91:3 › lists-many draws every state on a phone and a desktop, in light and dark (1.3s)
  ✓  29 [chromium] › tests\e2e\wireframes.spec.js:91:3 › view-options draws every state on a phone and a desktop, in light and dark (2.0s)
  ✓  31 [chromium] › tests\e2e\wireframes.spec.js:91:3 › lists draws every state on a phone and a desktop, in light and dark (1.8s)
  ✓  32 [chromium] › tests\e2e\wireframes.spec.js:91:3 › lists-find draws every state on a phone and a desktop, in light and dark (1.8s)
  ✓  34 [chromium] › tests\e2e\wireframes.spec.js:91:3 › task-editor-notes draws every state on a phone and a desktop, in light and dark (1.9s)
  ✓  35 [chromium] › tests\e2e\wireframes.spec.js:91:3 › task-editor-configuration draws every state on a phone and a desktop, in light and dark (1.4s)
  ✓  33 [chromium] › tests\e2e\wireframes.spec.js:91:3 › task-editor draws every state on a phone and a desktop, in light and dark (2.5s)
  ✓  36 [chromium] › tests\e2e\wireframes.spec.js:91:3 › task-editor-history draws every state on a phone and a desktop, in light and dark (2.1s)
  ✓  38 [chromium] › tests\e2e\wireframes.spec.js:91:3 › foods draws every state on a phone and a desktop, in light and dark (2.2s)
  ✓  37 [chromium] › tests\e2e\wireframes.spec.js:91:3 › quick-log draws every state on a phone and a desktop, in light and dark (2.4s)
  ✓  39 [chromium] › tests\e2e\wireframes.spec.js:91:3 › list-editor draws every state on a phone and a desktop, in light and dark (2.3s)
  ✓  40 [chromium] › tests\e2e\wireframes.spec.js:91:3 › recycle-bin draws every state on a phone and a desktop, in light and dark (2.2s)
  ✓  42 [chromium] › tests\e2e\wireframes.spec.js:91:3 › help draws every state on a phone and a desktop, in light and dark (1.3s)
  ✓  41 [chromium] › tests\e2e\wireframes.spec.js:91:3 › settings draws every state on a phone and a desktop, in light and dark (1.9s)
  ✓  43 [chromium] › tests\e2e\wireframes.spec.js:91:3 › sync-log draws every state on a phone and a desktop, in light and dark (2.1s)
  ✓  44 [chromium] › tests\e2e\wireframes.spec.js:91:3 › connect draws every state on a phone and a desktop, in light and dark (1.8s)
  ✓  45 [chromium] › tests\e2e\wireframes.spec.js:91:3 › import draws every state on a phone and a desktop, in light and dark (1.9s)
  ✓  46 [chromium] › tests\e2e\wireframes.spec.js:91:3 › nav-rail draws every state on a phone and a desktop, in light and dark (1.8s)
  ✓  47 [chromium] › tests\e2e\wireframes.spec.js:122:1 › the page itself fits a phone and a desktop, and its size switch shows one preview (1.2s)
  ✓  48 [chromium] › tests\e2e\wireframes.spec.js:139:1 › a link to a screen shows the top of the page on a desktop, and the screen itself on a phone (1.3s)
  ✓  49 [chromium] › tests\e2e\wireframes.spec.js:155:1 › links and tabs inside a preview move between the screens, like the app (1.6s)

  49 passed (42.9s)
```


Command: `npm test`
Exit code: 0

```text

> todos-webapp@0.7.3-pre test
> vitest run


 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0321-show-every-log-field-with-compact-hours-and


 Test Files  80 passed (80)
      Tests  2245 passed (2245)
   Start at  02:49:56
   Duration  23.16s (tests 52%, environment 37%, import 8%, transform 2%, setup 1%, worker 1%)

    Isolate  80 workers spawned · ~912ms startup each (spawn + environment, per file)
             at least ~9.51s faster with isolate: false — reuses workers across files instead of one per file

```


Command: `npx vitest run tests/unit/task-editor.test.js`
Exit code: 0

```text

 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0321-show-every-log-field-with-compact-hours-and


 Test Files  1 passed (1)
      Tests  131 passed (131)
   Start at  02:51:12
   Duration  10.61s (tests 91%, environment 7%, import 1%, transform 1%)

```


Command: `npx playwright test tests/e2e/task-editor.spec.js tests/e2e/wireframes.spec.js --workers=4`
Exit code: 0

```text
[WebServer] (node:31924) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
[WebServer] (Use `node --trace-warnings ...` to show where the warning was created)

Running 49 tests using 4 workers

(node:25408) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:30140) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:25296) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:19468) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:25408) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:30140) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:25296) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:19468) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✓   4 [chromium] › tests\e2e\task-editor.spec.js:111:1 › keeps History selected and focused when the first task read finishes (3.0s)
  ✓   3 [chromium] › tests\e2e\task-editor.spec.js:63:1 › shows status in the heading and pins the tab band (3.3s)
  ✓   5 [chromium] › tests\e2e\task-editor.spec.js:225:3 › the editor opens from a row on Status with focus on its tab, and Escape returns to the row at 390 px (1.8s)
  ✓   6 [chromium] › tests\e2e\task-editor.spec.js:225:3 › the editor opens from a row on Status with focus on its tab, and Escape returns to the row at 1440 px (2.2s)
  ✓   1 [chromium] › tests\e2e\task-editor.spec.js:138:3 › the editor splits into Status, Notes, Configuration, and History tabs, edits a field on each, and deletes from Configuration at 1440 px (6.5s)
  ✓   2 [chromium] › tests\e2e\task-editor.spec.js:138:3 › the editor splits into Status, Notes, Configuration, and History tabs, edits a field on each, and deletes from Configuration at 390 px (7.3s)
  ✓   7 [chromium] › tests\e2e\task-editor.spec.js:310:3 › the editor shows labels on the left and fields and buttons in a right-hand column, compact (4.4s)
  ✓   8 [chromium] › tests\e2e\task-editor.spec.js:310:3 › the editor shows labels on the left and fields and buttons in a right-hand column, wide (5.0s)
  ✓   9 [chromium] › tests\e2e\task-editor.spec.js:310:3 › the editor shows labels on the left and fields and buttons in a right-hand column, narrowest wide panel (5.4s)
  ✓  10 [chromium] › tests\e2e\task-editor.spec.js:364:3 › the description stays above the tabs while a long history scrolls and loads more, on a narrow phone (4.8s)
  ✓  11 [chromium] › tests\e2e\task-editor.spec.js:364:3 › the description stays above the tabs while a long history scrolls and loads more, on a wide screen (3.6s)
  ✓  12 [chromium] › tests\e2e\task-editor.spec.js:415:1 › a click on the row of the open task closes the editor, and another row switches it (2.5s)
  ✓  15 [chromium] › tests\e2e\task-editor.spec.js:530:1 › the stepper steps a target-3 task up to 2 and back to 0 with undos, and Mark started toggles the start (4.0s)
  ✓  14 [chromium] › tests\e2e\task-editor.spec.js:477:1 › ticks a target-3 task to 3/3 and edits its deadline through the lifecycle rules in local mode (5.2s)
  ✓  13 [chromium] › tests\e2e\task-editor.spec.js:428:1 › every field saves on change without a Save button, and the changes survive a reload (TSK-1 to TSK-7) (6.6s)
  ✓  16 [chromium] › tests\e2e\task-editor.spec.js:571:1 › logs kcal past an at-most limit, sees the orange box, undoes the entry, and sees it clear (TSK-21, TSK-22) (5.3s)
  ✓  17 [chromium] › tests\e2e\task-editor.spec.js:628:1 › typing a due date by keyboard saves nothing until focus leaves the due fields (3.4s)
  ✓  18 [chromium] › tests\e2e\task-editor.spec.js:656:1 › the Add to list box adds the task to an existing list or a new one, and chips remove it (TSK-8) (4.5s)
  ✓  20 [chromium] › tests\e2e\task-editor.spec.js:716:1 › Delete task moves it to the recycle bin with an Undo toast, and a deleted task opens read-only (TSK-11, BIN-6) (4.4s)
```

```text
  ✓  19 [chromium] › tests\e2e\task-editor.spec.js:682:1 › a new note appears at the top, editing marks it edited, and deleting asks in place (NOT-1 to NOT-5) (5.7s)
  ✓  21 [chromium] › tests\e2e\task-editor.spec.js:748:1 › a weekly at-most kcal goal with a start time saves as lifecycle rules and survives a reload (TSK-15, TSK-16, TSK-20) (4.4s)
  ✓  22 [chromium] › tests\e2e\task-editor.spec.js:795:1 › Cancel task cancels the task and Uncancel reopens it, from the Danger zone of Configuration (3.5s)
  ✓  23 [chromium] › tests\e2e\task-editor.spec.js:816:3 › recurring tasks in local mode › a weekly task ticked this week comes back as ready next week, and its history shows the roll-over (4.2s)
  ✓  25 [chromium] › tests\e2e\wireframes.spec.js:91:3 › first-launch draws every state on a phone and a desktop, in light and dark (1.6s)
  ✓  26 [chromium] › tests\e2e\wireframes.spec.js:91:3 › all-tasks draws every state on a phone and a desktop, in light and dark (2.6s)
  ✓  24 [chromium] › tests\e2e\task-editor.spec.js:852:3 › note links in local mode › a note on a daily task shows on its occurrence in the history, and can be made global (5.3s)
  ✓  27 [chromium] › tests\e2e\wireframes.spec.js:91:3 › list draws every state on a phone and a desktop, in light and dark (2.5s)
  ✓  28 [chromium] › tests\e2e\wireframes.spec.js:91:3 › user-menu draws every state on a phone and a desktop, in light and dark (2.8s)
  ✓  29 [chromium] › tests\e2e\wireframes.spec.js:91:3 › view-options draws every state on a phone and a desktop, in light and dark (2.0s)
  ✓  30 [chromium] › tests\e2e\wireframes.spec.js:91:3 › lists-many draws every state on a phone and a desktop, in light and dark (1.2s)
  ✓  31 [chromium] › tests\e2e\wireframes.spec.js:91:3 › lists draws every state on a phone and a desktop, in light and dark (2.0s)
  ✓  32 [chromium] › tests\e2e\wireframes.spec.js:91:3 › lists-find draws every state on a phone and a desktop, in light and dark (1.9s)
  ✓  34 [chromium] › tests\e2e\wireframes.spec.js:91:3 › task-editor-notes draws every state on a phone and a desktop, in light and dark (1.9s)
  ✓  33 [chromium] › tests\e2e\wireframes.spec.js:91:3 › task-editor draws every state on a phone and a desktop, in light and dark (2.7s)
  ✓  35 [chromium] › tests\e2e\wireframes.spec.js:91:3 › task-editor-configuration draws every state on a phone and a desktop, in light and dark (1.4s)
  ✓  36 [chromium] › tests\e2e\wireframes.spec.js:91:3 › task-editor-history draws every state on a phone and a desktop, in light and dark (2.0s)
  ✓  37 [chromium] › tests\e2e\wireframes.spec.js:91:3 › quick-log draws every state on a phone and a desktop, in light and dark (2.3s)
  ✓  38 [chromium] › tests\e2e\wireframes.spec.js:91:3 › foods draws every state on a phone and a desktop, in light and dark (2.2s)
  ✓  39 [chromium] › tests\e2e\wireframes.spec.js:91:3 › list-editor draws every state on a phone and a desktop, in light and dark (2.4s)
  ✓  40 [chromium] › tests\e2e\wireframes.spec.js:91:3 › recycle-bin draws every state on a phone and a desktop, in light and dark (2.3s)
  ✓  41 [chromium] › tests\e2e\wireframes.spec.js:91:3 › settings draws every state on a phone and a desktop, in light and dark (1.7s)
  ✓  42 [chromium] › tests\e2e\wireframes.spec.js:91:3 › help draws every state on a phone and a desktop, in light and dark (1.3s)
  ✓  44 [chromium] › tests\e2e\wireframes.spec.js:91:3 › connect draws every state on a phone and a desktop, in light and dark (1.7s)
  ✓  43 [chromium] › tests\e2e\wireframes.spec.js:91:3 › sync-log draws every state on a phone and a desktop, in light and dark (2.4s)
  ✓  45 [chromium] › tests\e2e\wireframes.spec.js:91:3 › import draws every state on a phone and a desktop, in light and dark (1.7s)
  ✓  46 [chromium] › tests\e2e\wireframes.spec.js:91:3 › nav-rail draws every state on a phone and a desktop, in light and dark (1.8s)
  ✓  47 [chromium] › tests\e2e\wireframes.spec.js:122:1 › the page itself fits a phone and a desktop, and its size switch shows one preview (1.2s)
  ✓  48 [chromium] › tests\e2e\wireframes.spec.js:139:1 › a link to a screen shows the top of the page on a desktop, and the screen itself on a phone (1.2s)
  ✓  49 [chromium] › tests\e2e\wireframes.spec.js:155:1 › links and tabs inside a preview move between the screens, like the app (1.5s)

  49 passed (42.1s)
```


Command: `lint-markdown check CHANGELOG.md docs/specs/ui-design.md`
Exit code: 1

```text
CHANGELOG.md:4:38: MD018 [valid-external-links] External link 'https://github.com/gpellicciotta/dev-guidelines/blob/main/guidelines/change-management-guidelines.md' failed validation: HTTP 404
**[WARN]**  Found 5 lint issues across 2 files.
CHANGELOG.md:59:62: MD019 [file-references-as-links] Bare file path 'core/progress.js' names no existing file; format it as a code span
CHANGELOG.md:73:83: MD019 [file-references-as-links] Repository file reference 'playwright.browsers.config.js' in prose must be formatted as markdown link [filename](path)
CHANGELOG.md:105:73: MD019 [file-references-as-links] Repository file reference 'src/js/ui/dom.js' in prose must be formatted as markdown link [filename](path)
CHANGELOG.md:114:335: MD019 [file-references-as-links] Repository file reference 'NOTICE.md' in prose must be formatted as markdown link [filename](path)
**[ERROR]** Finished lint-markdown check in 0.2s with status: failed
```

