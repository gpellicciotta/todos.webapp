## Walkthrough & Validation

The browser red run used the unchanged primary checkout as its served baseline.

Command: `npx vitest run tests/unit/quick-log.test.js tests/unit/task-editor.test.js -t 'shows close and comment|checks with values|defers removal'` (exit 1)

```text

 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0341-close-the-quick-log-with-an-x-add

 ❯ tests/unit/quick-log.test.js (26 tests | 4 failed | 22 skipped) 85ms
   ❯ createQuickLog (22)
     × shows close and comment for time goals 30ms
     × shows close and comment for amount goals 6ms
     × shows close and comment for reading goals 5ms
     × checks with values or alone, and keeps close available during confirmation 41ms
 ❯ tests/unit/task-editor.test.js (140 tests | 2 failed | 138 skipped) 224ms
   ❯ mountTaskEditor status tab (TSK-21, TSK-22) (38)
     ❯ Log form (10)
       × checks with values or alone using Check & Log 142ms
     ❯ entries (6)
       × defers removal until toast dismissal and restores on Undo 79ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 6 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/unit/quick-log.test.js > createQuickLog > shows close and comment for time goals
 FAIL  tests/unit/quick-log.test.js > createQuickLog > shows close and comment for amount goals
 FAIL  tests/unit/quick-log.test.js > createQuickLog > shows close and comment for reading goals
AssertionError: expected null not to be null
 ❯ tests/unit/quick-log.test.js:63:83
     61|   it.each(['time', 'amount', 'reading'])('shows close and comment for …
     62|     const quick = open({ measure });
     63|     expect(quick.element.querySelector('[aria-label="Close the quick l…
       |                                                                                   ^
     64|     expect(field(quick, 'label').closest('[hidden]')).toBeNull();
     65|     expect(quick.element.textContent).not.toMatch(/Cancel|\+ More/);

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/6]⎯

 FAIL  tests/unit/quick-log.test.js > createQuickLog > checks with values or alone, and keeps close available during confirmation
TypeError: Cannot read properties of null (reading 'click')
 ❯ click tests/unit/quick-log.test.js:51:92
     49|
     50|   const field = (quick, name) => quick.element.querySelector(`[name="$…
     51|   const click = (quick, action) => quick.element.querySelector(`[data-…
       |                                                                                            ^
     52|
```

```text
     53|   beforeEach(() => {
 ❯ tests/unit/quick-log.test.js:71:5

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/6]⎯

 FAIL  tests/unit/task-editor.test.js > mountTaskEditor status tab (TSK-21, TSK-22) > Log form > checks with values or alone using Check & Log
TypeError: Cannot read properties of null (reading 'click')
 ❯ click tests/unit/task-editor.test.js:1519:13
    1517|    */
    1518|   async function click(control) {
    1519|     control.click();
       |             ^
    1520|     await tick();
    1521|     await tick();
 ❯ tests/unit/task-editor.test.js:1742:13

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/6]⎯

 FAIL  tests/unit/task-editor.test.js > mountTaskEditor status tab (TSK-21, TSK-22) > entries > defers removal until toast dismissal and restores on Undo
AssertionError: expected false to be true // Object.is equality

- Expected
+ Received

- true
+ false

 ❯ tests/unit/task-editor.test.js:1867:90
    1865|       await open(cake(), { events: EVENTS, toaster });
    1866|       const originalTime = items()[0].querySelector('time').textConten…
    1867|       expect(items()[0].lastElementChild.classList.contains('task-edit…
       |                                                                                          ^
    1868|       await click(items()[0].querySelector('[data-action="remove-entry…
    1869|       expect(items()).toHaveLength(1);

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[4/6]⎯


 Test Files  2 failed (2)
      Tests  6 failed | 160 skipped (166)
```

```text
   Start at  10:31:17
   Duration  2.53s (environment 71%, transform 16%, tests 8%, import 4%, setup 1%, worker 1%)

```

Command: `npx vitest run tests/unit/task-editor.test.js -t 'previous carried reading'` (exit 1)

```text

 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0341-close-the-quick-log-with-an-x-add

 ❯ tests/unit/task-editor.test.js (142 tests | 1 failed | 141 skipped) 157ms
   ❯ mountTaskEditor status tab (TSK-21, TSK-22) (40)
     ❯ entries (8)
       × shows the previous carried reading while the latest reading is removed 154ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/unit/task-editor.test.js > mountTaskEditor status tab (TSK-21, TSK-22) > entries > shows the previous carried reading while the latest reading is removed
AssertionError: expected '– / 100 kg' to contain '70'

Expected: "70"
Received: "– / 100 kg"

 ❯ tests/unit/task-editor.test.js:1898:55
    1896|       await open(goalTask({ measure: 'reading', target: 100, unit: 'kg…
    1897|       await click(items()[0].querySelector('[data-action="remove-entry…
    1898|       expect(q('[data-part="progress"]').textContent).toContain('70');
       |                                                       ^
    1899|     });
    1900|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯


 Test Files  1 failed (1)
      Tests  1 failed | 141 skipped (142)
   Start at  10:42:13
   Duration  1.43s (environment 63%, transform 14%, tests 13%, import 8%, setup 1%, worker 1%)

```

Command: `npx playwright test tests/e2e/task-editor.spec.js tests/e2e/list.spec.js --config playwright.t0341.config.js -g 'quick log fills|logs kcal past'` (exit 1)

```text
[WebServer] (node:33188) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
[WebServer] (Use `node --trace-warnings ...` to show where the warning was created)

Running 2 tests using 2 workers

(node:25360) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:34568) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:25360) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:34568) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✘  2 [chromium] › tests\e2e\task-editor.spec.js:587:1 › logs kcal past an at-most limit, sees the orange box, undoes the entry, and sees it clear (TSK-21, TSK-22) (8.4s)
  ✘  1 [chromium] › tests\e2e\list.spec.js:554:1 › the quick log fills only Log and Log anyway, and keeps its question buttons apart under the question (TSK-21) (30.3s)


  1) [chromium] › tests\e2e\list.spec.js:554:1 › the quick log fills only Log and Log anyway, and keeps its question buttons apart under the question (TSK-21) 

    Test timeout of 30000ms exceeded.

    Error: locator.evaluate: Test timeout of 30000ms exceeded.
    Call log:
      - waiting for locator('.list-view .task-row').filter({ hasText: 'Sport' }).locator('.quick-log').getByRole('button', { name: 'Check & Log', exact: true })


      564 |   const row = page.locator('.list-view .task-row', { hasText: 'Sport' });
      565 |   const quick = row.locator('.quick-log');
    > 566 |   const fill = (locator) => locator.evaluate((node) => getComputedStyle(node).backgroundColor);
          |                                     ^
      567 |   for (const viewport of [{ width: 390, height: 740 }, { width: 1280, height: 800 }]) {
      568 |     await page.setViewportSize(viewport);
      569 |     await row.getByRole('button', { name: /^Log time for Sport/ }).click();
        at fill (C:\Dev-Projects\todos.webapp\.plan\work\T0341-close-the-quick-log-with-an-x-add\tests\e2e\list.spec.js:566:37)
        at C:\Dev-Projects\todos.webapp\.plan\work\T0341-close-the-quick-log-with-an-x-add\tests\e2e\list.spec.js:572:20

    Error Context: test-results\list-the-quick-log-fills-o-3041d--under-the-question-TSK-21--chromium\error-context.md

    attachment #2: trace (application/zip) ─────────────────────────────────────────────────────────
    test-results\list-the-quick-log-fills-o-3041d--under-the-question-TSK-21--chromium\trace.zip
```

```text
    Usage:

        npx playwright show-trace test-results\list-the-quick-log-fills-o-3041d--under-the-question-TSK-21--chromium\trace.zip

    ────────────────────────────────────────────────────────────────────────────────────────────────

  2) [chromium] › tests\e2e\task-editor.spec.js:587:1 › logs kcal past an at-most limit, sees the orange box, undoes the entry, and sees it clear (TSK-21, TSK-22) 

    Error: expect(locator).toHaveText(expected) failed

    Locator: locator('[data-editor-slot] .editor-panel').locator('[data-part="entries"] > li')
    Timeout: 5000ms
    - Expected  - 2
    + Received  + 3

      Array [
    -   /220 kcal[\s\S]*Pizza/,
    -   /1,500 kcal[\s\S]*Lunch[\s\S]*Second line/,
    +   "TodayPizza220 kcalUndo",
    +   "TodayLunch
    + Second line with a longer comment with a longer comment with a longer comment with a longer comment with a longer comment1,500 kcalUndo",
      ]

    Call log:
      - Expect "toHaveText" locator('[data-editor-slot] .editor-panel').locator('[data-part="entries"] > li') with timeout 5000ms
      - waiting for locator('[data-editor-slot] .editor-panel').locator('[data-part="entries"] > li')
        14 × locator resolved to 2 elements


      648 |   await expect(box).toContainText('120 kcal over the limit');
      649 |   await expect(panel.locator('.task-editor__heading-status')).toHaveText('In progress, not on track');
    > 650 |   await expect(panel.locator('[data-part="entries"] > li')).toHaveText([/220 kcal[\s\S]*Pizza/, /1,500 kcal[\s\S]*Lunch[\s\S]*Second line/]);
          |                                                             ^
      651 |   await expect(panel.locator('[data-part="entries-total"]')).toContainText('1,720 kcal');
      652 |
      653 |   const pizza = panel.locator('[data-part="entries"] > li', { hasText: 'Pizza' });
        at C:\Dev-Projects\todos.webapp\.plan\work\T0341-close-the-quick-log-with-an-x-add\tests\e2e\task-editor.spec.js:650:61

    Error Context: test-results\task-editor-logs-kcal-past-0ca72-ees-it-clear-TSK-21-TSK-22--chromium\error-context.md

```

```text
    attachment #2: trace (application/zip) ─────────────────────────────────────────────────────────
    test-results\task-editor-logs-kcal-past-0ca72-ees-it-clear-TSK-21-TSK-22--chromium\trace.zip
    Usage:

        npx playwright show-trace test-results\task-editor-logs-kcal-past-0ca72-ees-it-clear-TSK-21-TSK-22--chromium\trace.zip

    ────────────────────────────────────────────────────────────────────────────────────────────────

  2 failed
    [chromium] › tests\e2e\list.spec.js:554:1 › the quick log fills only Log and Log anyway, and keeps its question buttons apart under the question (TSK-21) 
    [chromium] › tests\e2e\task-editor.spec.js:587:1 › logs kcal past an at-most limit, sees the orange box, undoes the entry, and sees it clear (TSK-21, TSK-22) 
```

Command: `npx vitest run tests/unit/quick-log.test.js tests/unit/task-editor.test.js` (exit 0)

```text

 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0341-close-the-quick-log-with-an-x-add


 Test Files  2 passed (2)
      Tests  168 passed (168)
   Start at  10:43:51
   Duration  42.78s (tests 94%, environment 5%, transform 1%)

```

Command: `npx playwright test tests/e2e/task-editor.spec.js tests/e2e/list.spec.js tests/e2e/wireframes.spec.js` (exit 0)

```text
[... 56 lines omitted ...]
  ✓  36 [chromium] › tests\e2e\task-editor.spec.js:444:1 › every field saves on change without a Save button, and the changes survive a reload (TSK-1 to TSK-7) (4.6s)
  ✓  38 [chromium] › tests\e2e\task-editor.spec.js:546:1 › the stepper steps a target-3 task up to 2 and back to 0 with undos, and Mark started toggles the start (4.1s)
  ✓  37 [chromium] › tests\e2e\task-editor.spec.js:493:1 › ticks a target-3 task to 3/3 and edits its deadline through the lifecycle rules in local mode (7.5s)
  ✓  40 [chromium] › tests\e2e\task-editor.spec.js:675:1 › typing a due date by keyboard saves nothing until focus leaves the due fields (4.7s)
  ✓  41 [chromium] › tests\e2e\task-editor.spec.js:703:1 › the Add to list box adds the task to an existing list or a new one, and chips remove it (TSK-8) (4.2s)
  ✓  39 [chromium] › tests\e2e\task-editor.spec.js:587:1 › logs kcal past an at-most limit, sees the orange box, undoes the entry, and sees it clear (TSK-21, TSK-22) (8.0s)
  ✓  42 [chromium] › tests\e2e\task-editor.spec.js:729:1 › a new note appears at the top, editing marks it edited, and deleting asks in place (NOT-1 to NOT-5) (5.1s)
  ✓  44 [chromium] › tests\e2e\task-editor.spec.js:795:1 › a weekly at-most kcal goal with a start time saves as lifecycle rules and survives a reload (TSK-15, TSK-16, TSK-20) (4.3s)
  ✓  43 [chromium] › tests\e2e\task-editor.spec.js:763:1 › Delete task moves it to the recycle bin with an Undo toast, and a deleted task opens read-only (TSK-11, BIN-6) (6.5s)
  ✓  45 [chromium] › tests\e2e\task-editor.spec.js:842:1 › Cancel task cancels the task and Uncancel reopens it, from the Danger zone of Configuration (3.9s)
  ✓  48 [chromium] › tests\e2e\wireframes.spec.js:91:3 › first-launch draws every state on a phone and a desktop, in light and dark (1.6s)
  ✓  46 [chromium] › tests\e2e\task-editor.spec.js:863:3 › recurring tasks in local mode › a weekly task ticked this week comes back as ready next week, and its history shows the roll-over (5.6s)
  ✓  49 [chromium] › tests\e2e\wireframes.spec.js:91:3 › all-tasks draws every state on a phone and a desktop, in light and dark (3.2s)
  ✓  47 [chromium] › tests\e2e\task-editor.spec.js:900:3 › note links in local mode › a note on a daily task shows on its occurrence in the history, and can be made global (5.0s)
  ✓  50 [chromium] › tests\e2e\wireframes.spec.js:91:3 › user-menu draws every state on a phone and a desktop, in light and dark (3.6s)
  ✓  52 [chromium] › tests\e2e\wireframes.spec.js:91:3 › view-options draws every state on a phone and a desktop, in light and dark (2.9s)
  ✓  51 [chromium] › tests\e2e\wireframes.spec.js:91:3 › list draws every state on a phone and a desktop, in light and dark (3.8s)
  ✓  54 [chromium] › tests\e2e\wireframes.spec.js:91:3 › lists-many draws every state on a phone and a desktop, in light and dark (1.4s)
  ✓  53 [chromium] › tests\e2e\wireframes.spec.js:91:3 › lists draws every state on a phone and a desktop, in light and dark (2.8s)
  ✓  55 [chromium] › tests\e2e\wireframes.spec.js:91:3 › lists-find draws every state on a phone and a desktop, in light and dark (2.1s)
  ✓  58 [chromium] › tests\e2e\wireframes.spec.js:91:3 › task-editor-configuration draws every state on a phone and a desktop, in light and dark (1.4s)
  ✓  57 [chromium] › tests\e2e\wireframes.spec.js:91:3 › task-editor-notes draws every state on a phone and a desktop, in light and dark (2.7s)
  ✓  59 [chromium] › tests\e2e\wireframes.spec.js:91:3 › task-editor-history draws every state on a phone and a desktop, in light and dark (2.3s)
  ✓  56 [chromium] › tests\e2e\wireframes.spec.js:91:3 › task-editor draws every state on a phone and a desktop, in light and dark (4.0s)
  ✓  60 [chromium] › tests\e2e\wireframes.spec.js:91:3 › quick-log draws every state on a phone and a desktop, in light and dark (2.7s)
  ✓  61 [chromium] › tests\e2e\wireframes.spec.js:91:3 › foods draws every state on a phone and a desktop, in light and dark (2.8s)
  ✓  62 [chromium] › tests\e2e\wireframes.spec.js:91:3 › list-editor draws every state on a phone and a desktop, in light and dark (2.8s)
  ✓  65 [chromium] › tests\e2e\wireframes.spec.js:91:3 › help draws every state on a phone and a desktop, in light and dark (1.3s)
  ✓  63 [chromium] › tests\e2e\wireframes.spec.js:91:3 › recycle-bin draws every state on a phone and a desktop, in light and dark (2.9s)
  ✓  64 [chromium] › tests\e2e\wireframes.spec.js:91:3 › settings draws every state on a phone and a desktop, in light and dark (1.8s)
  ✓  67 [chromium] › tests\e2e\wireframes.spec.js:91:3 › connect draws every state on a phone and a desktop, in light and dark (1.8s)
  ✓  66 [chromium] › tests\e2e\wireframes.spec.js:91:3 › sync-log draws every state on a phone and a desktop, in light and dark (2.3s)
  ✓  68 [chromium] › tests\e2e\wireframes.spec.js:91:3 › import draws every state on a phone and a desktop, in light and dark (2.3s)
  ✓  69 [chromium] › tests\e2e\wireframes.spec.js:91:3 › nav-rail draws every state on a phone and a desktop, in light and dark (2.7s)
  ✓  70 [chromium] › tests\e2e\wireframes.spec.js:122:1 › the page itself fits a phone and a desktop, and its size switch shows one preview (1.3s)
  ✓  71 [chromium] › tests\e2e\wireframes.spec.js:139:1 › a link to a screen shows the top of the page on a desktop, and the screen itself on a phone (1.5s)
  ✓  72 [chromium] › tests\e2e\wireframes.spec.js:155:1 › links and tabs inside a preview move between the screens, like the app (1.8s)

  1 skipped
```

```text
  71 passed (1.4m)
```

Command: `npm run lint` (exit 0)

```text

> todos-webapp@0.7.3-pre lint
> eslint .

```

Command: `npm run check:sw` (exit 0)

```text

> todos-webapp@0.7.3-pre check:sw
> node scripts/check-sw-version.mjs

OK: 171 precached files match VERSION 2026-12-01.15.
```

Visual captures: [before](before/) and [after](after/), at 390 and 1280 pixels in light and dark.
