## Walkthrough & Validation

Command: `npx vitest run tests/unit/task-editor.test.js tests/unit/store-tasks.test.js tests/unit/backup.test.js --reporter=dot` (exit 1)

```text

 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0326-let-a-log-entry-comment-hold-up-to

····································································································································stdout | tests/unit/store-tasks.test.js > schema upgrade to version 3 > assigns positions to existing memberships in added-time order
Store upgrade to version 6: 3 occurrences refolded, 0 events converted, 0 uncompletes dropped, 0 occurrences refolded differently.

·····································xx······································································································································x·x··················

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 4 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/unit/backup.test.js > log entries in a backup > accepts a multiline 500-character label and rejects 501
BackupError: Invalid backup: events[1].label must be a text of 1 to 100 characters.
 ❯ fail src/js/core/backup.js:116:9
    114|  */
    115| function fail(path, problem) {
    116|   throw new BackupError('invalid', `Invalid backup: ${path} ${problem}…
       |         ^
    117| }
    118|
 ❯ checkText src/js/core/backup.js:387:5
 ❯ checkLogFields src/js/core/backup.js:223:20
 ❯ src/js/core/backup.js:744:10
 ❯ src/js/core/backup.js:453:20
 ❯ checkRecords src/js/core/backup.js:451:21
 ❯ validateBackup src/js/core/backup.js:736:20
 ❯ parseBackup src/js/core/backup.js:803:10
 ❯ read tests/unit/backup.test.js:1199:24

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/4]⎯

 FAIL  tests/unit/store-tasks.test.js > log entries > keeps a 500-character multiline comment
ValidationError: Not a valid label: it holds at most 100 characters.
 ❯ fail src/js/store/tasks.js:864:11
    862| function checkEntry(input) {
    863|   const fail = (field, rule) => {
    864|     throw new ValidationError(field, 'invalid', `Not a valid ${field}:…
       |           ^
    865|   };
    866|   const given = (field) => input[field] !== undefined && input[field] …
 ❯ checkEntry src/js/store/tasks.js:891:7
```

```text
 ❯ Module.logEntry src/js/store/tasks.js:991:39
 ❯ logEntry src/js/store/db.js:175:45
 ❯ Object.facade.<computed> [as logEntry] src/js/store/db.js:212:28
 ❯ tests/unit/store-tasks.test.js:606:35

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/4]⎯

 FAIL  tests/unit/task-editor.test.js > mountTaskEditor status tab (TSK-21, TSK-22) > Log form > logs an amount with its label, then clears the form
AssertionError: expected 'INPUT' to be 'TEXTAREA' // Object.is equality

Expected: "TEXTAREA"
Received: "INPUT"

 ❯ tests/unit/task-editor.test.js:1744:42
    1742|       await open(goalTask({ direction: 'at-most', measure: 'amount', t…
    1743|       type('log-amount', '320');
    1744|       expect(field('log-label').tagName).toBe('TEXTAREA');
       |                                          ^
    1745|       type('log-label', ' Croissant\nCake ');
    1746|       await click(action('log'));

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/4]⎯

 FAIL  tests/unit/task-editor.test.js > mountTaskEditor status tab (TSK-21, TSK-22) > Log form > rejects an amount of more than 3 decimals, a long label, and an empty entry, without logging
AssertionError: expected 'A comment holds at most 100 character…' to be 'A comment holds at most 500 character…' // Object.is equality

Expected: "A comment holds at most 500 characters."
Received: "A comment holds at most 100 characters."

 ❯ tests/unit/task-editor.test.js:1780:45
    1778|       type('log-label', 'x'.repeat(501));
    1779|       await click(action('log'));
    1780|       expect(errorText(field('log-label'))).toBe('A comment holds at m…
       |                                             ^
    1781|       expect(store.logEntry).not.toHaveBeenCalled();
    1782|     });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[4/4]⎯


```

```text
 Test Files  3 failed (3)
      Tests  4 failed | 322 passed (326)
   Start at  06:28:30
   Duration  10.65s (tests 89%, environment 7%, import 2%, transform 1%)
```

Command: `npx vitest run tests/unit/task-editor.test.js tests/unit/store-tasks.test.js tests/unit/backup.test.js tests/unit/quick-log.test.js --reporter=dot` (exit 0)

```text

 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0326-let-a-log-entry-comment-hold-up-to

·········································································································································stdout | tests/unit/store-tasks.test.js > schema upgrade to version 3 > assigns positions to existing memberships in added-time order
Store upgrade to version 6: 3 occurrences refolded, 0 events converted, 0 uncompletes dropped, 0 occurrences refolded differently.

····················································································································································································································

 Test Files  4 passed (4)
      Tests  349 passed (349)
   Start at  06:31:17
   Duration  10.89s (tests 82%, environment 12%, import 3%, transform 3%)
```

Command: `npm test` (exit 0)

```text

> todos-webapp@0.7.3-pre test
> vitest run


 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0326-let-a-log-entry-comment-hold-up-to


 Test Files  80 passed (80)
      Tests  2248 passed (2248)
   Start at  06:33:12
   Duration  25.33s (tests 49%, environment 37%, import 8%, transform 4%, worker 1%, setup 1%)

    Isolate  80 workers spawned · ~981ms startup each (spawn + environment, per file)
             at least ~10.23s faster with isolate: false — reuses workers across files instead of one per file
```

Command: `npm run lint` (exit 0)

```text

> todos-webapp@0.7.3-pre lint
> eslint .
```

Command: `$env:T0326_CAPTURE='C:/Dev-Projects/todos.webapp/.plan/tasks/T0326-let-a-log-entry-comment-hold-up-to'; npx playwright test tests/e2e/task-editor.spec.js tests/e2e/backup.spec.js --workers=1` (exit 0)

```text
[WebServer] (node:24424) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
[WebServer] (Use `node --trace-warnings ...` to show where the warning was created)

Running 37 tests using 1 worker

(node:31152) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:31152) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✓   1 [chromium] › tests\e2e\backup.spec.js:114:1 › on a compact layout Import backup fills the main view between the bars, and the bars still work (2.2s)
  ✓   2 [chromium] › tests\e2e\backup.spec.js:139:1 › on a compact layout Import backup imports a file, with the bars in view (9.2s)
  ✓   3 [chromium] › tests\e2e\backup.spec.js:153:1 › on a compact layout the covered Settings stay out of reach, and Cancel returns focus to Import backup (970ms)
  ✓   4 [chromium] › tests\e2e\backup.spec.js:174:1 › on a compact layout growing the window to a wide one cancels the in-view import (655ms)
  ✓   5 [chromium] › tests\e2e\backup.spec.js:184:1 › on a wide layout Import backup stays a modal dialog (676ms)
  ✓   6 [chromium] › tests\e2e\backup.spec.js:195:1 › Export backup downloads todos-backup-{{date}}.json holding the stored data, and a toast names it (653ms)
  ✓   7 [chromium] › tests\e2e\backup.spec.js:215:1 › importing an export in Merge mode shows its counts, and Cancel changes nothing (940ms)
  ✓   8 [chromium] › tests\e2e\backup.spec.js:235:1 › Overwrite updates the counts, and Import restores the missing task and bins the extra one (954ms)
  ✓   9 [chromium] › tests\e2e\backup.spec.js:255:1 › a target-3 task with two completions shows 2/3 after an export and an import into an empty app (942ms)
  ✓  10 [chromium] › tests\e2e\backup.spec.js:297:1 › a goal task with entries exports in format 3 and imports into an empty app with its goal, window, and entries (843ms)
  ✓  11 [chromium] › tests\e2e\backup.spec.js:340:1 › progress beyond 10,000 missing checks is named in the dialog, before and after the import, and stays until Done (795ms)
  ✓  12 [chromium] › tests\e2e\backup.spec.js:367:1 › an invalid file shows its reason, keeps Import disabled, and changes nothing (759ms)
  ✓  13 [chromium] › tests\e2e\backup.spec.js:420:1 › connected, a merge import queues its changes, shows Syncing then Synced, and drains the queue (1.1s)
  ✓  14 [chromium] › tests\e2e\task-editor.spec.js:63:1 › shows status in the heading and pins the tab band (894ms)
  ✓  15 [chromium] › tests\e2e\task-editor.spec.js:111:1 › keeps History selected and focused when the first task read finishes (819ms)
  ✓  16 [chromium] › tests\e2e\task-editor.spec.js:138:3 › the editor splits into Status, Notes, Configuration, and History tabs, edits a field on each, and deletes from Configuration at 390 px (2.0s)
  ✓  17 [chromium] › tests\e2e\task-editor.spec.js:138:3 › the editor splits into Status, Notes, Configuration, and History tabs, edits a field on each, and deletes from Configuration at 1440 px (2.1s)
  ✓  18 [chromium] › tests\e2e\task-editor.spec.js:225:3 › the editor opens from a row on Status with focus on its tab, and Escape returns to the row at 390 px (765ms)
  ✓  19 [chromium] › tests\e2e\task-editor.spec.js:225:3 › the editor opens from a row on Status with focus on its tab, and Escape returns to the row at 1440 px (837ms)
  ✓  20 [chromium] › tests\e2e\task-editor.spec.js:310:3 › the editor shows labels on the left and fields and buttons in a right-hand column, compact (1.6s)
  ✓  21 [chromium] › tests\e2e\task-editor.spec.js:310:3 › the editor shows labels on the left and fields and buttons in a right-hand column, wide (1.7s)
  ✓  22 [chromium] › tests\e2e\task-editor.spec.js:310:3 › the editor shows labels on the left and fields and buttons in a right-hand column, narrowest wide panel (1.8s)
  ✓  23 [chromium] › tests\e2e\task-editor.spec.js:364:3 › the description stays above the tabs while a long history scrolls and loads more, on a narrow phone (2.3s)
  ✓  24 [chromium] › tests\e2e\task-editor.spec.js:364:3 › the description stays above the tabs while a long history scrolls and loads more, on a wide screen (2.3s)
  ✓  25 [chromium] › tests\e2e\task-editor.spec.js:415:1 › a click on the row of the open task closes the editor, and another row switches it (809ms)
  ✓  26 [chromium] › tests\e2e\task-editor.spec.js:428:1 › every field saves on change without a Save button, and the changes survive a reload (TSK-1 to TSK-7) (1.8s)
  ✓  27 [chromium] › tests\e2e\task-editor.spec.js:477:1 › ticks a target-3 task to 3/3 and edits its deadline through the lifecycle rules in local mode (1.8s)
  ✓  28 [chromium] › tests\e2e\task-editor.spec.js:530:1 › the stepper steps a target-3 task up to 2 and back to 0 with undos, and Mark started toggles the start (1.5s)
  ✓  29 [chromium] › tests\e2e\task-editor.spec.js:571:1 › logs kcal past an at-most limit, sees the orange box, undoes the entry, and sees it clear (TSK-21, TSK-22) (2.0s)
  ✓  30 [chromium] › tests\e2e\task-editor.spec.js:637:1 › typing a due date by keyboard saves nothing until focus leaves the due fields (1.2s)
  ✓  31 [chromium] › tests\e2e\task-editor.spec.js:665:1 › the Add to list box adds the task to an existing list or a new one, and chips remove it (TSK-8) (1.5s)
```

```text
  ✓  32 [chromium] › tests\e2e\task-editor.spec.js:691:1 › a new note appears at the top, editing marks it edited, and deleting asks in place (NOT-1 to NOT-5) (1.8s)
  ✓  33 [chromium] › tests\e2e\task-editor.spec.js:725:1 › Delete task moves it to the recycle bin with an Undo toast, and a deleted task opens read-only (TSK-11, BIN-6) (1.4s)
  ✓  34 [chromium] › tests\e2e\task-editor.spec.js:757:1 › a weekly at-most kcal goal with a start time saves as lifecycle rules and survives a reload (TSK-15, TSK-16, TSK-20) (1.7s)
  ✓  35 [chromium] › tests\e2e\task-editor.spec.js:804:1 › Cancel task cancels the task and Uncancel reopens it, from the Danger zone of Configuration (1.0s)
  ✓  36 [chromium] › tests\e2e\task-editor.spec.js:825:3 › recurring tasks in local mode › a weekly task ticked this week comes back as ready next week, and its history shows the roll-over (1.5s)
  ✓  37 [chromium] › tests\e2e\task-editor.spec.js:861:3 › note links in local mode › a note on a daily task shows on its occurrence in the history, and can be made global (2.2s)

  37 passed (1.0m)
```

Command: `$env:T0326_CAPTURE='C:/Dev-Projects/todos.webapp/.plan/tasks/T0326-let-a-log-entry-comment-hold-up-to'; npx playwright test tests/e2e/task-editor.spec.js -g 'logs kcal past' --workers=1` (exit 0)

```text
[WebServer] (node:31444) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
[WebServer] (Use `node --trace-warnings ...` to show where the warning was created)

Running 1 test using 1 worker

(node:17024) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:17024) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✓  1 [chromium] › tests\e2e\task-editor.spec.js:571:1 › logs kcal past an at-most limit, sees the orange box, undoes the entry, and sees it clear (TSK-21, TSK-22) (3.2s)

  1 passed (4.9s)
```

Command: `lint-markdown check CHANGELOG.md docs/requirements.md docs/specs/ui-design.md docs/specs/backup-format.md` (exit 1)

```text
CHANGELOG.md:4:38: MD018 [valid-external-links] External link 'https://github.com/gpellicciotta/dev-guidelines/blob/main/guidelines/change-management-guidelines.md' failed validation: HTTP 429
**[WARN]**  Found 7 lint issues across 4 files.
CHANGELOG.md:60:62: MD019 [file-references-as-links] Bare file path 'core/progress.js' names no existing file; format it as a code span
CHANGELOG.md:74:83: MD019 [file-references-as-links] Repository file reference 'playwright.browsers.config.js' in prose must be formatted as markdown link [filename](path)
CHANGELOG.md:106:73: MD019 [file-references-as-links] Repository file reference 'src/js/ui/dom.js' in prose must be formatted as markdown link [filename](path)
CHANGELOG.md:115:335: MD019 [file-references-as-links] Repository file reference 'NOTICE.md' in prose must be formatted as markdown link [filename](path)
docs\requirements.md:4:36: MD018 [valid-external-links] External link 'https://github.com/gpellicciotta/todos/blob/main/docs/specs/rest-api-spec.md' failed validation: HTTP 404
docs\requirements.md:333:74: MD018 [valid-external-links] External link 'https://github.com/gpellicciotta/family-portal' failed validation: HTTP 404
**[ERROR]** Finished lint-markdown check in 0.5s with status: failed
```

The Markdown lint findings predate this change; external link checks returned HTTP 429 and 404.

[Before](before-log.png) and [after](after-log.png) show the Log form and entries.
[Light 390](after-light-390.png), [dark 390](after-dark-390.png), [light 1440](after-light-1440.png), and [dark 1440](after-dark-1440.png) show the updated view.

### Merge verification

Command: `npm test` (exit 1)

```text
[... 2 lines omitted ...]
> vitest run


 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0326-let-a-log-entry-comment-hold-up-to

 ❯ tests/unit/tokens.test.js (220 tests | 1 failed) 405ms
   ❯ stylesheets outside tokens.css (6)
     × scale no token by a bare number in views.css, using size tokens instead 20ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/unit/tokens.test.js > stylesheets outside tokens.css > scale no token by a bare number in views.css, using size tokens instead
AssertionError: expected [ Array(1) ] to deeply equal []

- Expected
+ Received

- []
+ [
+   "inline-size: calc(4ch + var(--space-5) + var(--space-2) * 2);",
+ ]

 ❯ tests/unit/tokens.test.js:383:52
    381|       const lines = existsSync(path) ? stripComments(readFileSync(path…
    382|       const offenders = lines.filter((line) => line === 'missing' || /…
    383|       expect(offenders.map((line) => line.trim())).toEqual([]);
       |                                                    ^
    384|     });
    385|   }

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯


 Test Files  1 failed | 79 passed (80)
      Tests  1 failed | 2253 passed (2254)
   Start at  08:09:46
   Duration  30.55s (tests 48%, environment 40%, import 8%, transform 2%, worker 1%, setup 1%)

    Isolate  80 workers spawned · ~1.30s startup each (spawn + environment, per file)
             at least ~13.56s faster with isolate: false — reuses workers across files instead of one per file
```

Command: `npx playwright test tests/e2e/task-editor.spec.js tests/e2e/backup.spec.js --workers=1` (exit 0)

```text
[... 9 lines omitted ...]
  ✓   1 [chromium] › tests\e2e\backup.spec.js:114:1 › on a compact layout Import backup fills the main view between the bars, and the bars still work (2.3s)
  ✓   2 [chromium] › tests\e2e\backup.spec.js:139:1 › on a compact layout Import backup imports a file, with the bars in view (9.3s)
  ✓   3 [chromium] › tests\e2e\backup.spec.js:153:1 › on a compact layout the covered Settings stay out of reach, and Cancel returns focus to Import backup (945ms)
  ✓   4 [chromium] › tests\e2e\backup.spec.js:174:1 › on a compact layout growing the window to a wide one cancels the in-view import (1.2s)
  ✓   5 [chromium] › tests\e2e\backup.spec.js:184:1 › on a wide layout Import backup stays a modal dialog (1.1s)
  ✓   6 [chromium] › tests\e2e\backup.spec.js:195:1 › Export backup downloads todos-backup-{{date}}.json holding the stored data, and a toast names it (1.2s)
  ✓   7 [chromium] › tests\e2e\backup.spec.js:215:1 › importing an export in Merge mode shows its counts, and Cancel changes nothing (1.2s)
  ✓   8 [chromium] › tests\e2e\backup.spec.js:235:1 › Overwrite updates the counts, and Import restores the missing task and bins the extra one (947ms)
  ✓   9 [chromium] › tests\e2e\backup.spec.js:255:1 › a target-3 task with two completions shows 2/3 after an export and an import into an empty app (971ms)
  ✓  10 [chromium] › tests\e2e\backup.spec.js:297:1 › a goal task with entries exports in format 3 and imports into an empty app with its goal, window, and entries (1.1s)
  ✓  11 [chromium] › tests\e2e\backup.spec.js:340:1 › progress beyond 10,000 missing checks is named in the dialog, before and after the import, and stays until Done (1.0s)
  ✓  12 [chromium] › tests\e2e\backup.spec.js:367:1 › an invalid file shows its reason, keeps Import disabled, and changes nothing (929ms)
  ✓  13 [chromium] › tests\e2e\backup.spec.js:420:1 › connected, a merge import queues its changes, shows Syncing then Synced, and drains the queue (1.2s)
  ✓  14 [chromium] › tests\e2e\task-editor.spec.js:64:1 › filters the redesigned History lists (914ms)
  ✓  15 [chromium] › tests\e2e\task-editor.spec.js:78:1 › shows status in the heading and pins the tab band (983ms)
  ✓  16 [chromium] › tests\e2e\task-editor.spec.js:126:1 › keeps History selected and focused when the first task read finishes (912ms)
  ✓  17 [chromium] › tests\e2e\task-editor.spec.js:153:3 › the editor splits into Status, Notes, Configuration, and History tabs, edits a field on each, and deletes from Configuration at 390 px (2.2s)
  ✓  18 [chromium] › tests\e2e\task-editor.spec.js:153:3 › the editor splits into Status, Notes, Configuration, and History tabs, edits a field on each, and deletes from Configuration at 1440 px (2.3s)
  ✓  19 [chromium] › tests\e2e\task-editor.spec.js:241:3 › the editor opens from a row on Status with focus on its tab, and Escape returns to the row at 390 px (686ms)
  ✓  20 [chromium] › tests\e2e\task-editor.spec.js:241:3 › the editor opens from a row on Status with focus on its tab, and Escape returns to the row at 1440 px (745ms)
  ✓  21 [chromium] › tests\e2e\task-editor.spec.js:326:3 › the editor shows labels on the left and fields and buttons in a right-hand column, compact (1.7s)
  ✓  22 [chromium] › tests\e2e\task-editor.spec.js:326:3 › the editor shows labels on the left and fields and buttons in a right-hand column, wide (2.6s)
  ✓  23 [chromium] › tests\e2e\task-editor.spec.js:326:3 › the editor shows labels on the left and fields and buttons in a right-hand column, narrowest wide panel (2.0s)
  ✓  24 [chromium] › tests\e2e\task-editor.spec.js:381:3 › the description stays above the tabs while a long history scrolls and loads more, on a narrow phone (1.8s)
  ✓  25 [chromium] › tests\e2e\task-editor.spec.js:381:3 › the description stays above the tabs while a long history scrolls and loads more, on a wide screen (1.7s)
  ✓  26 [chromium] › tests\e2e\task-editor.spec.js:431:1 › a click on the row of the open task closes the editor, and another row switches it (837ms)
  ✓  27 [chromium] › tests\e2e\task-editor.spec.js:444:1 › every field saves on change without a Save button, and the changes survive a reload (TSK-1 to TSK-7) (1.8s)
  ✓  28 [chromium] › tests\e2e\task-editor.spec.js:493:1 › ticks a target-3 task to 3/3 and edits its deadline through the lifecycle rules in local mode (2.4s)
  ✓  29 [chromium] › tests\e2e\task-editor.spec.js:546:1 › the stepper steps a target-3 task up to 2 and back to 0 with undos, and Mark started toggles the start (2.5s)
  ✓  30 [chromium] › tests\e2e\task-editor.spec.js:587:1 › logs kcal past an at-most limit, sees the orange box, undoes the entry, and sees it clear (TSK-21, TSK-22) (3.0s)
  ✓  31 [chromium] › tests\e2e\task-editor.spec.js:669:1 › typing a due date by keyboard saves nothing until focus leaves the due fields (1.6s)
  ✓  32 [chromium] › tests\e2e\task-editor.spec.js:697:1 › the Add to list box adds the task to an existing list or a new one, and chips remove it (TSK-8) (1.6s)
  ✓  33 [chromium] › tests\e2e\task-editor.spec.js:723:1 › a new note appears at the top, editing marks it edited, and deleting asks in place (NOT-1 to NOT-5) (2.0s)
  ✓  34 [chromium] › tests\e2e\task-editor.spec.js:757:1 › Delete task moves it to the recycle bin with an Undo toast, and a deleted task opens read-only (TSK-11, BIN-6) (1.6s)
  ✓  35 [chromium] › tests\e2e\task-editor.spec.js:789:1 › a weekly at-most kcal goal with a start time saves as lifecycle rules and survives a reload (TSK-15, TSK-16, TSK-20) (1.7s)
  ✓  36 [chromium] › tests\e2e\task-editor.spec.js:836:1 › Cancel task cancels the task and Uncancel reopens it, from the Danger zone of Configuration (1.1s)
  ✓  37 [chromium] › tests\e2e\task-editor.spec.js:857:3 › recurring tasks in local mode › a weekly task ticked this week comes back as ready next week, and its history shows the roll-over (1.6s)
  ✓  38 [chromium] › tests\e2e\task-editor.spec.js:894:3 › note links in local mode › a note on a daily task shows on its occurrence in the history, and can be made global (2.5s)

  38 passed (1.1m)
```

Command: `npm run lint` (exit 0)

```text

> todos-webapp@0.7.3-pre lint
> eslint .
```

The failing token rule reports an unchanged line from main in src/css/views.css.
