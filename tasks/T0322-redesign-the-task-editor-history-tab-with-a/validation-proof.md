## Walkthrough & Validation

Red phase: `npx vitest run tests/unit/task-editor.test.js -t 'shows changed lifecycle rule values'` (exit 1).

```text

 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0322-redesign-the-task-editor-history-tab-with-a

 ❯ tests/unit/task-editor.test.js (136 tests | 1 failed | 135 skipped) 1099ms
   ❯ redesigned task history (5)
     × shows changed lifecycle rule values in event details 1096ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/unit/task-editor.test.js > redesigned task history > shows changed lifecycle rule values in event details
AssertionError: expected 'Changed the rulesYouYesterday' to contain 'goal target: 1 → 3'

Expected: "goal target: 1 → 3"
Received: "Changed the rulesYouYesterday"

 ❯ tests/unit/task-editor.test.js:1998:67
    1996|     await show([occurrence(1)], [{ ...event(1, 'edit-lifecycle-rules')…
    1997|     set('event-type', 'edit');
    1998|     await vi.waitFor(() => expect(items('events')[0].textContent).toCo…
       |                                                                   ^
    1999|   });
    2000|   it('pages matching occurrences and events and resets paging when a f…

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯


 Test Files  1 failed (1)
      Tests  1 failed | 135 skipped (136)
   Start at  03:16:31
   Duration  2.16s (tests 56%, environment 34%, import 5%, transform 5%)
```

Red phase: `npx playwright test tests/e2e/task-editor.spec.js -g 'filters the redesigned History lists' --workers=1` (exit 1).

[... 12 lines omitted ...]
```text
  1) [chromium] › tests\e2e\task-editor.spec.js:79:1 › filters the redesigned History lists ────────

    Error: expect(locator).toContainText(expected) failed

    Locator: locator('[data-editor-slot] .editor-panel').locator('[data-history="summary"]')
    Expected substring: "Occurrences"
    Timeout: 5000ms
    Error: element(s) not found

    Call log:
      - Expect "toContainText" locator('[data-editor-slot] .editor-panel').locator('[data-history="summary"]') with timeout 5000ms
      - waiting for locator('[data-editor-slot] .editor-panel').locator('[data-history="summary"]')
```
[... 25 lines omitted ...]

## Visual Verification

History captures:

- Light 390: [before](history-before-light-390.png), [after](history-after-light-390.png).
- Dark 390: [before](history-before-dark-390.png), [after](history-after-dark-390.png).
- Light 1280: [before](history-before-light-1280.png), [after](history-after-light-1280.png).
- Dark 1280: [before](history-before-dark-1280.png), [after](history-after-dark-1280.png).

Gallery captures:

- Light 390: [before](gallery-before-light-390.png), [after](gallery-after-light-390.png).
- Dark 390: [before](gallery-before-dark-390.png), [after](gallery-after-dark-390.png).
- Light 1280: [before](gallery-before-light-1280.png), [after](gallery-after-light-1280.png).
- Dark 1280: [before](gallery-before-dark-1280.png), [after](gallery-after-dark-1280.png).
- Light 1440: [before](gallery-before-light-1440.png), [after](gallery-after-light-1440.png).
- Dark 1440: [before](gallery-before-dark-1440.png), [after](gallery-after-dark-1440.png).

Browser verification: `npx playwright test tests/e2e/task-editor.spec.js tests/e2e/wireframes.spec.js --workers=2` (exit 0).

[... 25 lines omitted ...]
```text
  ✓  12 [chromium] › tests\e2e\task-editor.spec.js:377:3 › the description stays above the tabs while a long history scrolls and loads more, on a wide screen (2.2s)
  ✓  15 [chromium] › tests\e2e\task-editor.spec.js:489:1 › ticks a target-3 task to 3/3 and edits its deadline through the lifecycle rules in local mode (3.5s)
  ✓  14 [chromium] › tests\e2e\task-editor.spec.js:440:1 › every field saves on change without a Save button, and the changes survive a reload (TSK-1 to TSK-7) (3.9s)
  ✓  17 [chromium] › tests\e2e\task-editor.spec.js:583:1 › logs kcal past an at-most limit, sees the orange box, undoes the entry, and sees it clear (TSK-21, TSK-22) (3.2s)
  ✓  16 [chromium] › tests\e2e\task-editor.spec.js:542:1 › the stepper steps a target-3 task up to 2 and back to 0 with undos, and Mark started toggles the start (4.3s)
  ✓  18 [chromium] › tests\e2e\task-editor.spec.js:633:1 › typing a due date by keyboard saves nothing until focus leaves the due fields (2.2s)
  ✓  19 [chromium] › tests\e2e\task-editor.spec.js:661:1 › the Add to list box adds the task to an existing list or a new one, and chips remove it (TSK-8) (2.5s)
  ✓  20 [chromium] › tests\e2e\task-editor.spec.js:687:1 › a new note appears at the top, editing marks it edited, and deleting asks in place (NOT-1 to NOT-5) (2.9s)
  ✓  21 [chromium] › tests\e2e\task-editor.spec.js:721:1 › Delete task moves it to the recycle bin with an Undo toast, and a deleted task opens read-only (TSK-11, BIN-6) (2.3s)
  ✓  23 [chromium] › tests\e2e\task-editor.spec.js:800:1 › Cancel task cancels the task and Uncancel reopens it, from the Danger zone of Configuration (1.6s)
  ✓  22 [chromium] › tests\e2e\task-editor.spec.js:753:1 › a weekly at-most kcal goal with a start time saves as lifecycle rules and survives a reload (TSK-15, TSK-16, TSK-20) (2.7s)
  ✓  24 [chromium] › tests\e2e\task-editor.spec.js:821:3 › recurring tasks in local mode › a weekly task ticked this week comes back as ready next week, and its history shows the roll-over (2.3s)
  ✓  26 [chromium] › tests\e2e\wireframes.spec.js:91:3 › first-launch draws every state on a phone and a desktop, in light and dark (920ms)
  ✓  25 [chromium] › tests\e2e\task-editor.spec.js:858:3 › note links in local mode › a note on a daily task shows on its occurrence in the history, and can be made global (3.4s)
  ✓  27 [chromium] › tests\e2e\wireframes.spec.js:91:3 › all-tasks draws every state on a phone and a desktop, in light and dark (1.6s)
  ✓  28 [chromium] › tests\e2e\wireframes.spec.js:91:3 › user-menu draws every state on a phone and a desktop, in light and dark (1.7s)
  ✓  29 [chromium] › tests\e2e\wireframes.spec.js:91:3 › list draws every state on a phone and a desktop, in light and dark (1.5s)
  ✓  30 [chromium] › tests\e2e\wireframes.spec.js:91:3 › view-options draws every state on a phone and a desktop, in light and dark (1.3s)
  ✓  31 [chromium] › tests\e2e\wireframes.spec.js:91:3 › lists draws every state on a phone and a desktop, in light and dark (1.2s)
  ✓  32 [chromium] › tests\e2e\wireframes.spec.js:91:3 › lists-many draws every state on a phone and a desktop, in light and dark (895ms)
  ✓  33 [chromium] › tests\e2e\wireframes.spec.js:91:3 › lists-find draws every state on a phone and a desktop, in light and dark (1.3s)
  ✓  34 [chromium] › tests\e2e\wireframes.spec.js:91:3 › task-editor draws every state on a phone and a desktop, in light and dark (1.5s)
  ✓  36 [chromium] › tests\e2e\wireframes.spec.js:91:3 › task-editor-configuration draws every state on a phone and a desktop, in light and dark (1.0s)
  ✓  35 [chromium] › tests\e2e\wireframes.spec.js:91:3 › task-editor-notes draws every state on a phone and a desktop, in light and dark (1.4s)
  ✓  37 [chromium] › tests\e2e\wireframes.spec.js:91:3 › task-editor-history draws every state on a phone and a desktop, in light and dark (1.5s)
  ✓  38 [chromium] › tests\e2e\wireframes.spec.js:91:3 › quick-log draws every state on a phone and a desktop, in light and dark (1.6s)
  ✓  39 [chromium] › tests\e2e\wireframes.spec.js:91:3 › foods draws every state on a phone and a desktop, in light and dark (1.4s)
  ✓  40 [chromium] › tests\e2e\wireframes.spec.js:91:3 › list-editor draws every state on a phone and a desktop, in light and dark (1.6s)
  ✓  41 [chromium] › tests\e2e\wireframes.spec.js:91:3 › recycle-bin draws every state on a phone and a desktop, in light and dark (1.5s)
  ✓  42 [chromium] › tests\e2e\wireframes.spec.js:91:3 › settings draws every state on a phone and a desktop, in light and dark (1.2s)
  ✓  43 [chromium] › tests\e2e\wireframes.spec.js:91:3 › help draws every state on a phone and a desktop, in light and dark (912ms)
  ✓  44 [chromium] › tests\e2e\wireframes.spec.js:91:3 › sync-log draws every state on a phone and a desktop, in light and dark (1.6s)
  ✓  45 [chromium] › tests\e2e\wireframes.spec.js:91:3 › connect draws every state on a phone and a desktop, in light and dark (1.2s)
  ✓  46 [chromium] › tests\e2e\wireframes.spec.js:91:3 › import draws every state on a phone and a desktop, in light and dark (1.2s)
  ✓  47 [chromium] › tests\e2e\wireframes.spec.js:91:3 › nav-rail draws every state on a phone and a desktop, in light and dark (1.2s)
  ✓  48 [chromium] › tests\e2e\wireframes.spec.js:122:1 › the page itself fits a phone and a desktop, and its size switch shows one preview (810ms)
  ✓  49 [chromium] › tests\e2e\wireframes.spec.js:139:1 › a link to a screen shows the top of the page on a desktop, and the screen itself on a phone (898ms)
  ✓  50 [chromium] › tests\e2e\wireframes.spec.js:155:1 › links and tabs inside a preview move between the screens, like the app (1.0s)

  50 passed (50.2s)
```

`npx vitest run tests/unit/task-editor.test.js` (exit 0).

```text

 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0322-redesign-the-task-editor-history-tab-with-a


 Test Files  1 passed (1)
      Tests  136 passed (136)
   Start at  03:22:58
   Duration  12.83s (tests 93%, environment 5%, transform 1%, import 1%)
```

`npx eslint src/js/views/task-history.js src/js/views/task-editor.js tests/unit/task-editor.test.js tests/e2e/task-editor.spec.js` (exit 0).

```text

```

`lint-markdown check CHANGELOG.md docs/specs/ui-design.md docs/specs/visual-style-guide.md` (exit 1).

```text
CHANGELOG.md:4:38: MD018 [valid-external-links] External link 'https://github.com/gpellicciotta/dev-guidelines/blob/main/guidelines/change-management-guidelines.md' failed validation: HTTP 404
CHANGELOG.md:59:62: MD019 [file-references-as-links] Bare file path 'core/progress.js' names no existing file; format it as a code span
CHANGELOG.md:73:83: MD019 [file-references-as-links] Repository file reference 'playwright.browsers.config.js' in prose must be formatted as markdown link [filename](path)
CHANGELOG.md:105:73: MD019 [file-references-as-links] Repository file reference 'src/js/ui/dom.js' in prose must be formatted as markdown link [filename](path)
CHANGELOG.md:114:335: MD019 [file-references-as-links] Repository file reference 'NOTICE.md' in prose must be formatted as markdown link [filename](path)
docs\specs\visual-style-guide.md:9:72: MD014 [valid-relative-links] Relative link '../../../support.webapp/README.md' does not resolve to an existing file on disk
docs\specs\visual-style-guide.md:121:159: MD010 [no-tabs] Line contains hard tab character; indent with spaces
**[WARN]**  Found 7 lint issues across 3 files.
**[ERROR]** Finished lint-markdown check in 0.5s with status: failed
```

`npx playwright test tests/e2e/gallery.spec.js --workers=2` (exit 0).

```text
[WebServer] (node:7032) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
[WebServer] (Use `node --trace-warnings ...` to show where the warning was created)

Running 5 tests using 2 workers

(node:24520) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:6716) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:24520) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:6716) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✓  2 [chromium] › tests\e2e\gallery.spec.js:62:5 › gallery renders cleanly at 390 px in the dark theme (1.3s)
  ✓  1 [chromium] › tests\e2e\gallery.spec.js:62:5 › gallery renders cleanly at 390 px in the light theme (1.3s)
  ✓  3 [chromium] › tests\e2e\gallery.spec.js:62:5 › gallery renders cleanly at 1440 px in the light theme (1.1s)
  ✓  4 [chromium] › tests\e2e\gallery.spec.js:62:5 › gallery renders cleanly at 1440 px in the dark theme (1.2s)
  ✓  5 [chromium] › tests\e2e\gallery.spec.js:106:1 › gallery follows the system theme when System is selected (811ms)

  5 passed (4.8s)
```

Final: `npx vitest run tests/unit/task-editor.test.js` (exit 0).

```text

 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0322-redesign-the-task-editor-history-tab-with-a


 Test Files  1 passed (1)
      Tests  136 passed (136)
   Start at  03:24:46
   Duration  26.09s (tests 95%, environment 4%, transform 1%)
```

Final: `npx playwright test tests/e2e/task-editor.spec.js tests/e2e/wireframes.spec.js --workers=2` (exit 0).

[... 25 lines omitted ...]
```text
  ✓  12 [chromium] › tests\e2e\task-editor.spec.js:377:3 › the description stays above the tabs while a long history scrolls and loads more, on a wide screen (2.4s)
  ✓  14 [chromium] › tests\e2e\task-editor.spec.js:440:1 › every field saves on change without a Save button, and the changes survive a reload (TSK-1 to TSK-7) (3.1s)
  ✓  15 [chromium] › tests\e2e\task-editor.spec.js:489:1 › ticks a target-3 task to 3/3 and edits its deadline through the lifecycle rules in local mode (3.1s)
  ✓  16 [chromium] › tests\e2e\task-editor.spec.js:542:1 › the stepper steps a target-3 task up to 2 and back to 0 with undos, and Mark started toggles the start (2.8s)
  ✓  17 [chromium] › tests\e2e\task-editor.spec.js:583:1 › logs kcal past an at-most limit, sees the orange box, undoes the entry, and sees it clear (TSK-21, TSK-22) (3.4s)
  ✓  18 [chromium] › tests\e2e\task-editor.spec.js:633:1 › typing a due date by keyboard saves nothing until focus leaves the due fields (1.9s)
  ✓  19 [chromium] › tests\e2e\task-editor.spec.js:661:1 › the Add to list box adds the task to an existing list or a new one, and chips remove it (TSK-8) (2.9s)
  ✓  21 [chromium] › tests\e2e\task-editor.spec.js:721:1 › Delete task moves it to the recycle bin with an Undo toast, and a deleted task opens read-only (TSK-11, BIN-6) (2.6s)
  ✓  20 [chromium] › tests\e2e\task-editor.spec.js:687:1 › a new note appears at the top, editing marks it edited, and deleting asks in place (NOT-1 to NOT-5) (4.3s)
  ✓  23 [chromium] › tests\e2e\task-editor.spec.js:800:1 › Cancel task cancels the task and Uncancel reopens it, from the Danger zone of Configuration (2.2s)
  ✓  22 [chromium] › tests\e2e\task-editor.spec.js:753:1 › a weekly at-most kcal goal with a start time saves as lifecycle rules and survives a reload (TSK-15, TSK-16, TSK-20) (3.2s)
  ✓  24 [chromium] › tests\e2e\task-editor.spec.js:821:3 › recurring tasks in local mode › a weekly task ticked this week comes back as ready next week, and its history shows the roll-over (2.8s)
  ✓  26 [chromium] › tests\e2e\wireframes.spec.js:91:3 › first-launch draws every state on a phone and a desktop, in light and dark (930ms)
  ✓  25 [chromium] › tests\e2e\task-editor.spec.js:858:3 › note links in local mode › a note on a daily task shows on its occurrence in the history, and can be made global (3.7s)
  ✓  27 [chromium] › tests\e2e\wireframes.spec.js:91:3 › all-tasks draws every state on a phone and a desktop, in light and dark (1.7s)
  ✓  28 [chromium] › tests\e2e\wireframes.spec.js:91:3 › user-menu draws every state on a phone and a desktop, in light and dark (1.8s)
  ✓  29 [chromium] › tests\e2e\wireframes.spec.js:91:3 › list draws every state on a phone and a desktop, in light and dark (1.8s)
  ✓  30 [chromium] › tests\e2e\wireframes.spec.js:91:3 › view-options draws every state on a phone and a desktop, in light and dark (1.5s)
  ✓  31 [chromium] › tests\e2e\wireframes.spec.js:91:3 › lists draws every state on a phone and a desktop, in light and dark (1.3s)
  ✓  32 [chromium] › tests\e2e\wireframes.spec.js:91:3 › lists-many draws every state on a phone and a desktop, in light and dark (884ms)
  ✓  33 [chromium] › tests\e2e\wireframes.spec.js:91:3 › lists-find draws every state on a phone and a desktop, in light and dark (1.1s)
  ✓  34 [chromium] › tests\e2e\wireframes.spec.js:91:3 › task-editor draws every state on a phone and a desktop, in light and dark (1.3s)
  ✓  36 [chromium] › tests\e2e\wireframes.spec.js:91:3 › task-editor-configuration draws every state on a phone and a desktop, in light and dark (893ms)
  ✓  35 [chromium] › tests\e2e\wireframes.spec.js:91:3 › task-editor-notes draws every state on a phone and a desktop, in light and dark (1.3s)
  ✓  37 [chromium] › tests\e2e\wireframes.spec.js:91:3 › task-editor-history draws every state on a phone and a desktop, in light and dark (1.4s)
  ✓  38 [chromium] › tests\e2e\wireframes.spec.js:91:3 › quick-log draws every state on a phone and a desktop, in light and dark (1.6s)
  ✓  39 [chromium] › tests\e2e\wireframes.spec.js:91:3 › foods draws every state on a phone and a desktop, in light and dark (1.4s)
  ✓  40 [chromium] › tests\e2e\wireframes.spec.js:91:3 › list-editor draws every state on a phone and a desktop, in light and dark (1.6s)
  ✓  41 [chromium] › tests\e2e\wireframes.spec.js:91:3 › recycle-bin draws every state on a phone and a desktop, in light and dark (1.5s)
  ✓  42 [chromium] › tests\e2e\wireframes.spec.js:91:3 › settings draws every state on a phone and a desktop, in light and dark (1.1s)
  ✓  43 [chromium] › tests\e2e\wireframes.spec.js:91:3 › help draws every state on a phone and a desktop, in light and dark (872ms)
  ✓  44 [chromium] › tests\e2e\wireframes.spec.js:91:3 › sync-log draws every state on a phone and a desktop, in light and dark (1.5s)
  ✓  45 [chromium] › tests\e2e\wireframes.spec.js:91:3 › connect draws every state on a phone and a desktop, in light and dark (1.2s)
  ✓  46 [chromium] › tests\e2e\wireframes.spec.js:91:3 › import draws every state on a phone and a desktop, in light and dark (1.2s)
  ✓  47 [chromium] › tests\e2e\wireframes.spec.js:91:3 › nav-rail draws every state on a phone and a desktop, in light and dark (1.3s)
  ✓  48 [chromium] › tests\e2e\wireframes.spec.js:122:1 › the page itself fits a phone and a desktop, and its size switch shows one preview (754ms)
  ✓  49 [chromium] › tests\e2e\wireframes.spec.js:139:1 › a link to a screen shows the top of the page on a desktop, and the screen itself on a phone (919ms)
  ✓  50 [chromium] › tests\e2e\wireframes.spec.js:155:1 › links and tabs inside a preview move between the screens, like the app (1.1s)

  50 passed (52.8s)
```

Final: `npx eslint src/js/views/task-history.js src/js/views/task-editor.js tests/unit/task-editor.test.js tests/e2e/task-editor.spec.js` (exit 0).

```text

```

Final: `git diff --check` (exit 0).

```text
warning: in the working copy of 'src/js/views/task-history.js', LF will be replaced by CRLF the next time Git touches it
warning: in the working copy of 'tests/unit/task-editor.test.js', LF will be replaced by CRLF the next time Git touches it
```
