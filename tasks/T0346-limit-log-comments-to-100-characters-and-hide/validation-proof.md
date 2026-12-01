## Walkthrough & Validation

Command: `npx vitest run tests/unit/server-info.test.js tests/unit/quick-log.test.js`
Exit code: 1

```text
 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0346-limit-log-comments-to-100-characters-and-hide

 ❯ tests/unit/server-info.test.js (0 test)
 ❯ tests/unit/quick-log.test.js (28 tests | 1 failed) 360ms
   ❯ parseEntry (5)
     × uses the active server limit 11ms

⎯⎯⎯⎯⎯⎯ Failed Suites 1 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/unit/server-info.test.js [ tests/unit/server-info.test.js ]
Error: Cannot find module '../../src/js/sync/server-info.js' imported from C:/Dev-Projects/todos.webapp/.plan/work/T0346-limit-log-comments-to-100-characters-and-hide/tests/unit/server-info.test.js
 ❯ tests/unit/server-info.test.js:2:1
      1| import { describe, expect, it } from 'vitest';
      2| import { createServerInfo } from '../../src/js/sync/server-info.js';
       | ^
      3|
      4| describe('server capabilities', () => {

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/2]⎯


⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/unit/quick-log.test.js > parseEntry > uses the active server limit
TypeError: Cannot read properties of undefined (reading 'label')
 ❯ tests/unit/quick-log.test.js:9:86
      7| describe('parseEntry', () => {
      8|   it('uses the active server limit', () => {
      9|     expect(parseEntry({ ...EMPTY, minutes: '5', label: 'x'.repeat(101)…
       |                                                                                      ^
     10|       .toBe('Use at most 100 characters.');
     11|   });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/2]⎯


 Test Files  2 failed (2)
      Tests  1 failed | 27 passed (28)
   Start at  18:16:52
   Duration  1.89s (environment 71%, tests 22%, transform 3%, import 2%, setup 2%, worker 1%)
```

Command: `npx playwright test tests/e2e/sync.spec.js --grep 'applies schema'`
Exit code: 1

```text
[... 13 lines omitted ...]
  ✓  1 [chromium] › tests\e2e\sync.spec.js:54:3 › applies schema 0.23.0 to log comments (4.0s)
  ✘  2 [chromium] › tests\e2e\sync.spec.js:54:3 › applies schema 0.21.0 to log comments (8.9s)


  1) [chromium] › tests\e2e\sync.spec.js:54:3 › applies schema 0.21.0 to log comments ──────────────

    Error: expect(locator).toContainText(expected) failed

    Locator: locator('.task-row').filter({ hasText: 'Schema comment' }).locator('.quick-log')
    Expected substring: "Use at most 100 characters."
    Timeout: 5000ms
    Error: element(s) not found
[... 25 lines omitted ...]
  1 failed
    [chromium] › tests\e2e\sync.spec.js:54:3 › applies schema 0.21.0 to log comments ───────────────
  1 passed (10.8s)
```

Command: `npm test 2>&1 | Tee-Object -FilePath 'C:\Dev-Projects\todos.webapp\.plan\tasks\T0346-limit-log-comments-to-100-characters-and-hide\green-unit.txt'`
Exit code: 0

```text

> todos-webapp@0.7.3-pre test
> vitest run


 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0346-limit-log-comments-to-100-characters-and-hide


 Test Files  84 passed (84)
      Tests  2303 passed (2303)
   Start at  18:32:03
   Duration  29.67s (tests 49%, environment 38%, import 8%, transform 2%, worker 1%, setup 1%)

    Isolate  84 workers spawned · ~1.23s startup each (spawn + environment, per file)
             at least ~13.52s faster with isolate: false — reuses workers across files instead of one per file
```

Command: `npx playwright test tests/e2e/sync.spec.js tests/e2e/sharing.spec.js tests/e2e/task-editor.spec.js tests/e2e/list.spec.js 2>&1 | Tee-Object -FilePath 'C:\Dev-Projects\todos.webapp\.plan\tasks\T0346-limit-log-comments-to-100-characters-and-hide\green-browser.txt'`
Exit code: 0

```text
[... 54 lines omitted ...]
  ✓  33 [chromium] › tests\e2e\sharing.spec.js:288:1 › a task added under Shared: yes names the filter in the toast, and Show reveals it (TV-7) (4.5s)
  ✓  37 [chromium] › tests\e2e\sync.spec.js:145:1 › local mode shows Local only and a Connect link in the popover (2.0s)
  ✓  35 [chromium] › tests\e2e\sync.spec.js:55:3 › applies schema 0.21.0 to log comments (4.1s)
  ✓  36 [chromium] › tests\e2e\sync.spec.js:55:3 › applies schema 0.23.0 to log comments (3.6s)
  ✓  40 [chromium] › tests\e2e\sync.spec.js:182:1 › an overwritten value shows the dot; opening the Sync log clears it and lists the entry (4.4s)
  ✓  41 [chromium] › tests\e2e\sync.spec.js:205:1 › a 426 reply shows Update required; Check for update requests a worker update (4.8s)
  ✓  42 [chromium] › tests\e2e\sync.spec.js:225:1 › an expired session shows Sign in needed and a banner with Sign in (1.6s)
  ✓  38 [chromium] › tests\e2e\sync.spec.js:168:1 › a failing service shows Sync error with Retry in the popover (7.4s)
  ✓  39 [chromium] › tests\e2e\sync.spec.js:154:1 › going offline with pending changes shows Offline · n pending, and going online syncs them (7.2s)
  ✓  44 [chromium] › tests\e2e\task-editor.spec.js:64:1 › filters the redesigned History lists (2.3s)
  ✓  46 [chromium] › tests\e2e\task-editor.spec.js:103:3 › returns focus to the note field after adding at 390px (2.1s)
  ✓  45 [chromium] › tests\e2e\task-editor.spec.js:78:1 › shows status in the heading and pins the tab band (3.1s)
  ✓  48 [chromium] › tests\e2e\task-editor.spec.js:139:1 › keeps History selected and focused when the first task read finishes (2.4s)
  ✓  47 [chromium] › tests\e2e\task-editor.spec.js:103:3 › returns focus to the note field after adding at 1280px (2.8s)
  ✓  43 [chromium] › tests\e2e\sync.spec.js:237:1 › Empty recycle bin while connected purges at the service, so a fresh snapshot keeps the bin empty (6.7s)
  ✓  51 [chromium] › tests\e2e\task-editor.spec.js:254:3 › the editor opens from a row on Status with focus on its tab, and Escape returns to the row at 390 px (1.6s)
  ✓  52 [chromium] › tests\e2e\task-editor.spec.js:254:3 › the editor opens from a row on Status with focus on its tab, and Escape returns to the row at 1440 px (1.9s)
  ✓  49 [chromium] › tests\e2e\task-editor.spec.js:166:3 › the editor splits into Status, Notes, Configuration, and History tabs, edits a field on each, and deletes from Configuration at 390 px (5.2s)
  ✓  50 [chromium] › tests\e2e\task-editor.spec.js:166:3 › the editor splits into Status, Notes, Configuration, and History tabs, edits a field on each, and deletes from Configuration at 1440 px (5.3s)
  ✓  54 [chromium] › tests\e2e\task-editor.spec.js:339:3 › the editor shows labels on the left and fields and buttons in a right-hand column, wide (4.1s)
  ✓  55 [chromium] › tests\e2e\task-editor.spec.js:339:3 › the editor shows labels on the left and fields and buttons in a right-hand column, narrowest wide panel (4.6s)
  ✓  58 [chromium] › tests\e2e\task-editor.spec.js:451:1 › a click on the row of the open task closes the editor, and another row switches it (2.5s)
  ✓  57 [chromium] › tests\e2e\task-editor.spec.js:401:3 › the description stays above the tabs while a long history scrolls and loads more, on a wide screen (4.4s)
  ✓  53 [chromium] › tests\e2e\task-editor.spec.js:339:3 › the editor shows labels on the left and fields and buttons in a right-hand column, compact (10.2s)
  ✓  56 [chromium] › tests\e2e\task-editor.spec.js:401:3 › the description stays above the tabs while a long history scrolls and loads more, on a narrow phone (8.9s)
  ✓  60 [chromium] › tests\e2e\task-editor.spec.js:513:1 › ticks a target-3 task to 3/3 and edits its deadline through the lifecycle rules in local mode (5.0s)
  ✓  59 [chromium] › tests\e2e\task-editor.spec.js:464:1 › every field saves on change without a Save button, and the changes survive a reload (TSK-1 to TSK-7) (5.1s)
  ✓  63 [chromium] › tests\e2e\task-editor.spec.js:703:1 › typing a due date by keyboard saves nothing until focus leaves the due fields (3.9s)
  ✓  61 [chromium] › tests\e2e\task-editor.spec.js:566:1 › the stepper steps a target-3 task up to 2 and back to 0 with undos, and Mark started toggles the start (8.0s)
  ✓  64 [chromium] › tests\e2e\task-editor.spec.js:731:1 › the Add to list box adds the task to an existing list or a new one, and chips remove it (TSK-8) (4.3s)
  ✓  62 [chromium] › tests\e2e\task-editor.spec.js:607:1 › logs kcal past an at-most limit, sees the orange box, undoes the entry, and sees it clear (TSK-21, TSK-22) (11.0s)
  ✓  67 [chromium] › tests\e2e\task-editor.spec.js:823:1 › a weekly at-most kcal goal with a start time saves as lifecycle rules and survives a reload (TSK-15, TSK-16, TSK-20) (5.5s)
  ✓  65 [chromium] › tests\e2e\task-editor.spec.js:757:1 › a new note appears at the top, editing marks it edited, and deleting asks in place (NOT-1 to NOT-5) (6.6s)
  ✓  66 [chromium] › tests\e2e\task-editor.spec.js:791:1 › Delete task moves it to the recycle bin with an Undo toast, and a deleted task opens read-only (TSK-11, BIN-6) (6.8s)
  ✓  68 [chromium] › tests\e2e\task-editor.spec.js:870:1 › Cancel task cancels the task and Uncancel reopens it, from the Danger zone of Configuration (2.8s)
  ✓  69 [chromium] › tests\e2e\task-editor.spec.js:891:3 › recurring tasks in local mode › a weekly task ticked this week comes back as ready next week, and its history shows the roll-over (3.8s)
  ✓  70 [chromium] › tests\e2e\task-editor.spec.js:928:3 › note links in local mode › a note on a daily task shows on its occurrence in the history, and can be made global (5.0s)

  70 passed (1.6m)
```

Command: `npm run check:sw`
Exit code: 0

```text

> todos-webapp@0.7.3-pre check:sw
> node scripts/check-sw-version.mjs

OK: 174 precached files match VERSION 2026-12-01.30.
```

Command: `npm run lint`
Exit code: 0

```text

> todos-webapp@0.7.3-pre lint
> eslint .
```

Command: `lint-markdown check CHANGELOG.md docs/requirements.md docs/specs/ui-design.md docs/specs/local-store.md`
Exit code: 1

```text
CHANGELOG.md:4:38: MD018 [valid-external-links] External link 'https://github.com/gpellicciotta/dev-guidelines/blob/main/guidelines/change-management-guidelines.md' failed validation: HTTP 404
CHANGELOG.md:70:62: MD019 [file-references-as-links] Bare file path 'core/progress.js' names no existing file; format it as a code span
CHANGELOG.md:84:83: MD019 [file-references-as-links] Repository file reference 'playwright.browsers.config.js' in prose must be formatted as markdown link [filename](path)
CHANGELOG.md:116:73: MD019 [file-references-as-links] Repository file reference 'src/js/ui/dom.js' in prose must be formatted as markdown link [filename](path)
CHANGELOG.md:125:335: MD019 [file-references-as-links] Repository file reference 'NOTICE.md' in prose must be formatted as markdown link [filename](path)
docs\requirements.md:4:36: MD018 [valid-external-links] External link 'https://github.com/gpellicciotta/todos/blob/main/docs/specs/rest-api-spec.md' failed validation: HTTP 429
docs\requirements.md:336:74: MD018 [valid-external-links] External link 'https://github.com/gpellicciotta/family-portal' failed validation: HTTP 404
docs\specs\local-store.md:335:3: MD019 [file-references-as-links] Repository file reference 'tests/fixtures/fold-test-vectors.json' in prose must be formatted as markdown link [filename](path)
**[WARN]**  Found 8 lint issues across 4 files.
**[ERROR]** Finished lint-markdown check in 1.1s with status: failed
```


Command: `npx vitest run tests/unit/server-info.test.js tests/unit/quick-log.test.js tests/unit/sharing.test.js tests/unit/push.test.js`
Exit code: 1

```text

 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0346-limit-log-comments-to-100-characters-and-hide

 ❯ tests/unit/server-info.test.js (0 test)
 ❯ tests/unit/push.test.js (40 tests | 1 failed) 527ms
   ❯ uploading the queue (6)
     × shortens a queued long comment once and identifies the task in the sync log 50ms
 ❯ tests/unit/quick-log.test.js (28 tests | 1 failed) 315ms
   ❯ parseEntry (5)
     × uses the active server limit 9ms
 ❯ tests/unit/sharing.test.js (22 tests | 1 failed) 213ms
   ❯ mountSharing (22)
     × hides pending invitations and avoids their endpoint on older servers 37ms

⎯⎯⎯⎯⎯⎯ Failed Suites 1 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/unit/server-info.test.js [ tests/unit/server-info.test.js ]
Error: Cannot find module '../../src/js/sync/server-info.js' imported from C:/Dev-Projects/todos.webapp/.plan/work/T0346-limit-log-comments-to-100-characters-and-hide/tests/unit/server-info.test.js
 ❯ tests/unit/server-info.test.js:2:1
      1| import { describe, expect, it } from 'vitest';
      2| import { createServerInfo } from '../../src/js/sync/server-info.js';
       | ^
      3|
      4| describe('server capabilities', () => {

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/4]⎯


⎯⎯⎯⎯⎯⎯⎯ Failed Tests 3 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/unit/push.test.js > uploading the queue > shortens a queued long comment once and identifies the task in the sync log
AssertionError: expected 'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx…' to be 'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx…' // Object.is equality

Expected: "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx…"
Received: "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"

 ❯ tests/unit/push.test.js:65:29
     63|     await push.drainOnce();
     64|     const sent = service.calls.find((call) => call.path.endsWith('/eve…
     65|     expect(sent.body.label).toBe(`${'x'.repeat(99)}…`);
```

```text
       |                             ^
     66|     const log = await store.queue.log();
     67|     expect(log.filter((entry) => entry.message?.includes('shortened'))…

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/4]⎯

 FAIL  tests/unit/quick-log.test.js > parseEntry > uses the active server limit
TypeError: Cannot read properties of undefined (reading 'label')
 ❯ tests/unit/quick-log.test.js:9:86
      7| describe('parseEntry', () => {
      8|   it('uses the active server limit', () => {
      9|     expect(parseEntry({ ...EMPTY, minutes: '5', label: 'x'.repeat(101)…
       |                                                                                      ^
     10|       .toBe('Use at most 100 characters.');
     11|   });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/4]⎯

 FAIL  tests/unit/sharing.test.js > mountSharing > hides pending invitations and avoids their endpoint on older servers
AssertionError: expected 'Sharing needs a connection.Invite som…' not to contain 'Pending invitations'

Expected: "Pending invitations"
Received: "Sharing needs a connection.Invite someoneEmail addressRoleViewer: Can view the list and its tasksTask editor: Can add, edit, and reorder tasksEditor: Can also rename and describe the listInvitePeople with accessJane Doe (you)Ownerpartner@example.comViewerTask editorEditorStop sharingkid@example.comViewerTask editorEditorStop sharingNot shared with anyone yet.Pending invitationsNo pending invitations."

 ❯ tests/unit/sharing.test.js:94:36
     92|     session.serverInfo = { capabilities: () => ({ pendingInvitations: …
     93|     await mount(ownedList());
     94|     expect(parent.textContent).not.toContain('Pending invitations');
       |                                    ^
     95|     expect(api.calls.some((call) => call.path.endsWith('/sharing-reque…
     96|   });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[4/4]⎯


 Test Files  4 failed (4)
      Tests  3 failed | 87 passed (90)
   Start at  18:18:54
   Duration  1.73s (environment 50%, tests 26%, transform 15%, import 7%, setup 1%, worker 1%)
```

