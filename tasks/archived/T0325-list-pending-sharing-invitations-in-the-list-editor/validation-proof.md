## Walkthrough & Validation

Command: `npx vitest run tests/unit/sharing.test.js 2>&1 | Tee-Object -FilePath .tmp/red-output.txt; exit $LASTEXITCODE (baseline)`; exit code: 1.

```text

 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0325-list-pending-sharing-invitations-in-the-list-editor

 ❯ tests/unit/sharing.test.js (18 tests | 3 failed) 123ms
   ❯ mountSharing (18)
     × shows the owner Invite someone on a card, then People with access with the owner first 30ms
     × lists and cancels pending invitations 7ms
     × shows open invitation details and disables cancellation offline 4ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 3 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/unit/sharing.test.js > mountSharing > shows the owner Invite someone on a card, then People with access with the owner first
AssertionError: expected [ 'Invite someone', …(1) ] to deeply equal [ 'Invite someone', …(2) ]

- Expected
+ Received

  [
    "Invite someone",
    "People with access",
-   "Pending invitations",
  ]

 ❯ tests/unit/sharing.test.js:139:91
    137|     await mount(ownedList());
    138|     const parts = $$('.sharing > .sharing__part');
    139|     expect(parts.map((part) => part.querySelector('h4.sharing__part-ti…
       |                                                                                           ^
    140|     expect(parts[0].classList.contains('sharing__part--invite')).toBe(…
    141|     expect(parts[0].querySelector('input[name="email"]')).not.toBeNull…

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/3]⎯

 FAIL  tests/unit/sharing.test.js > mountSharing > lists and cancels pending invitations
AssertionError: expected 'Sharing needs a connection.Invite som…' to contain 'No pending invitations.'

Expected: "No pending invitations."
Received: "Sharing needs a connection.Invite someoneEmail addressRoleViewer: Can view the list and its tasksTask editor: Can add, edit, and reorder tasksEditor: Can also rename and describe the listInvitePeople with accessJane Doe (you)Ownerpartner@example.comViewerTask editorEditorStop sharingkid@example.comViewerTask editorEditorStop sharingNot shared with anyone yet."

 ❯ tests/unit/sharing.test.js:215:32
```

```text
    213|   it('lists and cancels pending invitations', async () => {
    214|     await mount(ownedList());
    215|     expect(parent.textContent).toContain('No pending invitations.');
       |                                ^
    216|     $('input[name="email"]').value = 'friend@example.com';
    217|     $('button[data-sharing="invite"]').click();

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/3]⎯

 FAIL  tests/unit/sharing.test.js > mountSharing > shows open invitation details and disables cancellation offline
TypeError: Cannot read properties of null (reading 'closest')
 ❯ tests/unit/sharing.test.js:235:19
    233|     await mount(ownedList());
    234|     const button = $('button[aria-label="Cancel the invitation of frie…
    235|     expect(button.closest('li').textContent).toContain('Invited as Vie…
       |                   ^
    236|     expect(button.closest('li').querySelector('.sharing__role').title)…
    237|     expect(parent.textContent).not.toContain('expired@example.com');

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/3]⎯


 Test Files  1 failed (1)
      Tests  3 failed | 15 passed (18)
   Start at  01:26:18
   Duration  1.19s (environment 73%, tests 12%, transform 9%, import 4%, setup 1%, worker 1%)

```

Command: `npx playwright test tests/e2e/sharing.spec.js -g 'an owner invites an email' 2>&1 | Tee-Object -FilePath .tmp/red-browser-output.txt; exit $LASTEXITCODE (baseline)`; exit code: 1.

```text
[WebServer] (node:18356) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
[WebServer] (Use `node --trace-warnings ...` to show where the warning was created)

Running 1 test using 1 worker

(node:22228) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:22228) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✘  1 [chromium] › tests\e2e\sharing.spec.js:137:1 › an owner invites an email with a role, changes a role, and stops sharing with a person (SHR-1, SHR-2) (6.3s)


  1) [chromium] › tests\e2e\sharing.spec.js:137:1 › an owner invites an email with a role, changes a role, and stops sharing with a person (SHR-1, SHR-2) 

    Error: expect(locator).toHaveText(expected) failed

    Locator: locator('[data-section="sharing"]').getByRole('heading', { level: 4 })
    Timeout: 5000ms
    - Expected  - 1
    + Received  + 0

      Array [
        "Invite someone",
        "People with access",
    -   "Pending invitations",
      ]

    Call log:
      - Expect "toHaveText" locator('[data-section="sharing"]').getByRole('heading', { level: 4 }) with timeout 5000ms
      - waiting for locator('[data-section="sharing"]').getByRole('heading', { level: 4 })
        14 × locator resolved to 2 elements


      139 |   await open(page, `#/lists/${FAMILY}/edit`);
      140 |   const section = page.locator('[data-section="sharing"]');
    > 141 |   await expect(section.getByRole('heading', { level: 4 })).toHaveText(['Invite someone', 'People with access', 'Pending invitations']);
          |                                                            ^
      142 |   const access = section.locator('.sharing__part').filter({ has: page.getByRole('heading', { name: 'People with access' }) });
      143 |   await expect(access.getByRole('listitem')).toHaveText([/^Jane Doe \(you\)\s*Owner$/u, /^partner@example\.com/u]);
      144 |   await expect(section.getByText('partner@example.com')).toBeVisible();
```

```text
        at C:\Dev-Projects\todos.webapp\.plan\work\T0325-list-pending-sharing-invitations-in-the-list-editor\tests\e2e\sharing.spec.js:141:60

    Error Context: test-results\sharing-an-owner-invites-a-afb34--with-a-person-SHR-1-SHR-2--chromium\error-context.md

    attachment #2: trace (application/zip) ─────────────────────────────────────────────────────────
    test-results\sharing-an-owner-invites-a-afb34--with-a-person-SHR-1-SHR-2--chromium\trace.zip
    Usage:

        npx playwright show-trace test-results\sharing-an-owner-invites-a-afb34--with-a-person-SHR-1-SHR-2--chromium\trace.zip

    ────────────────────────────────────────────────────────────────────────────────────────────────

  1 failed
    [chromium] › tests\e2e\sharing.spec.js:137:1 › an owner invites an email with a role, changes a role, and stops sharing with a person (SHR-1, SHR-2) 
```

Command: `npx vitest run tests/unit/sharing.test.js 2>&1 | Tee-Object -FilePath .tmp/unit-output.txt; exit $LASTEXITCODE`; exit code: 0.

```text

 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0325-list-pending-sharing-invitations-in-the-list-editor


 Test Files  1 passed (1)
      Tests  21 passed (21)
   Start at  01:30:23
   Duration  1.30s (environment 71%, tests 15%, transform 8%, import 4%, setup 1%, worker 1%)

```

Command: `npx playwright test tests/e2e/sharing.spec.js tests/e2e/wireframes.spec.js 2>&1 | Tee-Object -FilePath .tmp/browser-output.txt; exit $LASTEXITCODE`; exit code: 0.

```text
[WebServer] (node:5600) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
[WebServer] (Use `node --trace-warnings ...` to show where the warning was created)

Running 33 tests using 4 workers

(node:9180) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:26492) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:31332) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:15880) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:9180) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:31332) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:26492) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:15880) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✓   4 [chromium] › tests\e2e\sharing.spec.js:166:1 › a list shared with the user names its owner under the description, on a phone and a desktop (SHR-3) (4.5s)
  ✓   1 [chromium] › tests\e2e\sharing.spec.js:156:1 › Share list opens the list editor at its Sharing section (SHR-1) (7.2s)
  ✓   2 [chromium] › tests\e2e\sharing.spec.js:143:1 › the list editor ends with a Danger zone: its note above Delete list, which aligns right (LST-6) (7.3s)
  ✓   5 [chromium] › tests\e2e\sharing.spec.js:183:1 › a viewer sees the list read-only, without edit, move, or delete controls (SHR-3, SHR-4) (3.5s)
  ✓   3 [chromium] › tests\e2e\sharing.spec.js:112:1 › an owner invites an email with a role, changes a role, and stops sharing with a person (SHR-1, SHR-2) (9.2s)
  ✓   7 [chromium] › tests\e2e\sharing.spec.js:228:1 › the Shared filter of All tasks shows only the tasks of shared lists while connected (TV-7) (3.1s)
  ✓   6 [chromium] › tests\e2e\sharing.spec.js:213:1 › offline, the sharing controls are disabled and a banner says sharing needs a connection (SHR-6) (3.4s)
  ✓   9 [chromium] › tests\e2e\sharing.spec.js:263:1 › All tasks offers no Shared filter in local mode (TV-7) (1.7s)
  ✓   8 [chromium] › tests\e2e\sharing.spec.js:247:1 › a task added under Shared: yes names the filter in the toast, and Show reveals it (TV-7) (2.9s)
  ✓  11 [chromium] › tests\e2e\wireframes.spec.js:91:3 › first-launch draws every state on a phone and a desktop, in light and dark (1.4s)
  ✓  10 [chromium] › tests\e2e\wireframes.spec.js:91:3 › all-tasks draws every state on a phone and a desktop, in light and dark (2.4s)
  ✓  13 [chromium] › tests\e2e\wireframes.spec.js:91:3 › list draws every state on a phone and a desktop, in light and dark (2.6s)
  ✓  12 [chromium] › tests\e2e\wireframes.spec.js:91:3 › user-menu draws every state on a phone and a desktop, in light and dark (2.8s)
  ✓  14 [chromium] › tests\e2e\wireframes.spec.js:91:3 › view-options draws every state on a phone and a desktop, in light and dark (2.1s)
  ✓  15 [chromium] › tests\e2e\wireframes.spec.js:91:3 › lists draws every state on a phone and a desktop, in light and dark (1.7s)
  ✓  17 [chromium] › tests\e2e\wireframes.spec.js:91:3 › lists-many draws every state on a phone and a desktop, in light and dark (1.4s)
  ✓  16 [chromium] › tests\e2e\wireframes.spec.js:91:3 › lists-find draws every state on a phone and a desktop, in light and dark (1.7s)
  ✓  18 [chromium] › tests\e2e\wireframes.spec.js:91:3 › task-editor draws every state on a phone and a desktop, in light and dark (2.1s)
  ✓  20 [chromium] › tests\e2e\wireframes.spec.js:91:3 › task-editor-configuration draws every state on a phone and a desktop, in light and dark (1.4s)
```

```text
  ✓  19 [chromium] › tests\e2e\wireframes.spec.js:91:3 › task-editor-notes draws every state on a phone and a desktop, in light and dark (1.8s)
  ✓  21 [chromium] › tests\e2e\wireframes.spec.js:91:3 › task-editor-history draws every state on a phone and a desktop, in light and dark (2.0s)
  ✓  22 [chromium] › tests\e2e\wireframes.spec.js:91:3 › quick-log draws every state on a phone and a desktop, in light and dark (2.0s)
  ✓  23 [chromium] › tests\e2e\wireframes.spec.js:91:3 › list-editor draws every state on a phone and a desktop, in light and dark (2.4s)
  ✓  24 [chromium] › tests\e2e\wireframes.spec.js:91:3 › recycle-bin draws every state on a phone and a desktop, in light and dark (2.4s)
  ✓  25 [chromium] › tests\e2e\wireframes.spec.js:91:3 › settings draws every state on a phone and a desktop, in light and dark (1.8s)
  ✓  26 [chromium] › tests\e2e\wireframes.spec.js:91:3 › help draws every state on a phone and a desktop, in light and dark (1.4s)
  ✓  28 [chromium] › tests\e2e\wireframes.spec.js:91:3 › connect draws every state on a phone and a desktop, in light and dark (1.8s)
  ✓  27 [chromium] › tests\e2e\wireframes.spec.js:91:3 › sync-log draws every state on a phone and a desktop, in light and dark (2.1s)
  ✓  29 [chromium] › tests\e2e\wireframes.spec.js:91:3 › import draws every state on a phone and a desktop, in light and dark (1.8s)
  ✓  30 [chromium] › tests\e2e\wireframes.spec.js:91:3 › nav-rail draws every state on a phone and a desktop, in light and dark (1.8s)
  ✓  31 [chromium] › tests\e2e\wireframes.spec.js:122:1 › the page itself fits a phone and a desktop, and its size switch shows one preview (1.3s)
  ✓  32 [chromium] › tests\e2e\wireframes.spec.js:139:1 › a link to a screen shows the top of the page on a desktop, and the screen itself on a phone (1.4s)
  ✓  33 [chromium] › tests\e2e\wireframes.spec.js:155:1 › links and tabs inside a preview move between the screens, like the app (1.4s)

  33 passed (25.2s)
```

Command: `$env:TODOS_SERVER_DIR="$PWD\.tmp\service"; npx vitest run --config vitest.contract.config.js --disableConsoleIntercept 2>&1 | Tee-Object -FilePath .tmp/contract-output.txt; exit $LASTEXITCODE`; exit code: 0.

```text

 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0325-list-pending-sharing-invitations-in-the-list-editor


 Test Files  1 passed (1)
      Tests  29 passed (29)
   Start at  01:30:32
   Duration  8.59s (tests 94%, transform 4%, import 2%)

```

Command: `npx vitest run tests/unit/precache.test.js 2>&1 | Tee-Object -FilePath .tmp/precache-output.txt; exit $LASTEXITCODE`; exit code: 0.

```text

 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0325-list-pending-sharing-invitations-in-the-list-editor


 Test Files  1 passed (1)
      Tests  5 passed (5)
   Start at  01:29:50
   Duration  467ms (tests 67%, transform 19%, import 5%, setup 5%, worker 3%)

```

Command: `npm run check:sw 2>&1 | Tee-Object -FilePath .tmp/sw-output.txt; exit $LASTEXITCODE`; exit code: 0.

```text

> todos-webapp@0.7.3-pre check:sw
> node scripts/check-sw-version.mjs

OK: 167 precached files match VERSION 2026-12-01.7.
```

Command: `npx eslint src/js/views/sharing.js src/service-worker.js tests/unit/sharing.test.js tests/unit/sync-fake-service.js tests/e2e/sharing.spec.js tests/contract/sync.contract.test.js tests/contract/server.js`; exit code: 0.

```text
```

Command: `lint-markdown check docs/specs/ui-design.md CHANGELOG.md 2>&1 | Tee-Object -FilePath .tmp/markdown-output.txt; exit $LASTEXITCODE`; exit code: 1.

```text
CHANGELOG.md:4:38: MD018 [valid-external-links] External link 'https://github.com/gpellicciotta/dev-guidelines/blob/main/guidelines/change-management-guidelines.md' failed validation: HTTP 404
**[WARN]**  Found 5 lint issues across 2 files.
CHANGELOG.md:51:62: MD019 [file-references-as-links] Bare file path 'core/progress.js' names no existing file; format it as a code span
CHANGELOG.md:65:83: MD019 [file-references-as-links] Repository file reference 'playwright.browsers.config.js' in prose must be formatted as markdown link [filename](path)
CHANGELOG.md:97:73: MD019 [file-references-as-links] Repository file reference 'src/js/ui/dom.js' in prose must be formatted as markdown link [filename](path)
CHANGELOG.md:106:335: MD019 [file-references-as-links] Repository file reference 'NOTICE.md' in prose must be formatted as markdown link [filename](path)
**[ERROR]** Finished lint-markdown check in 0.2s with status: failed
```

Command: `lint-markdown check docs/specs/ui-design.md 2>&1 | Tee-Object -FilePath .tmp/markdown-ui-output.txt; exit $LASTEXITCODE`; exit code: 0.

```text
A
```

Command: `npx vitest run 2>&1 | Tee-Object -FilePath .tmp/merge-unit-output.txt; exit $LASTEXITCODE`; exit code: 0.

```text

 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0325-list-pending-sharing-invitations-in-the-list-editor


 Test Files  77 passed (77)
      Tests  2223 passed (2223)
   Start at  01:37:17
   Duration  21.82s (tests 51%, environment 37%, import 9%, transform 2%, setup 1%, worker 1%)

    Isolate  77 workers spawned · ~896ms startup each (spawn + environment, per file)
             at least ~8.96s faster with isolate: false — reuses workers across files instead of one per file

```

Command: `npx playwright test tests/e2e/sharing.spec.js tests/e2e/wireframes.spec.js 2>&1 | Tee-Object -FilePath .tmp/merge-browser-output.txt; exit $LASTEXITCODE`; exit code: 0.

```text
[... 17 lines omitted ...]
(node:29644) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:16532) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✓   1 [chromium] › tests\e2e\sharing.spec.js:143:1 › the list editor ends with a Danger zone: its note above Delete list, which aligns right (LST-6) (5.8s)
  ✓   3 [chromium] › tests\e2e\sharing.spec.js:156:1 › Share list opens the list editor at its Sharing section (SHR-1) (5.8s)
  ✓   2 [chromium] › tests\e2e\sharing.spec.js:166:1 › a list shared with the user names its owner under the description, on a phone and a desktop (SHR-3) (6.2s)
  ✓   5 [chromium] › tests\e2e\sharing.spec.js:183:1 › a viewer sees the list read-only, without edit, move, or delete controls (SHR-3, SHR-4) (3.0s)
  ✓   4 [chromium] › tests\e2e\sharing.spec.js:112:1 › an owner invites an email with a role, changes a role, and stops sharing with a person (SHR-1, SHR-2) (8.8s)
  ✓   6 [chromium] › tests\e2e\sharing.spec.js:213:1 › offline, the sharing controls are disabled and a banner says sharing needs a connection (SHR-6) (3.0s)
  ✓   7 [chromium] › tests\e2e\sharing.spec.js:228:1 › the Shared filter of All tasks shows only the tasks of shared lists while connected (TV-7) (3.0s)
  ✓   9 [chromium] › tests\e2e\sharing.spec.js:263:1 › All tasks offers no Shared filter in local mode (TV-7) (1.1s)
  ✓  10 [chromium] › tests\e2e\wireframes.spec.js:91:3 › first-launch draws every state on a phone and a desktop, in light and dark (1.6s)
  ✓   8 [chromium] › tests\e2e\sharing.spec.js:247:1 › a task added under Shared: yes names the filter in the toast, and Show reveals it (TV-7) (2.7s)
  ✓  11 [chromium] › tests\e2e\wireframes.spec.js:91:3 › all-tasks draws every state on a phone and a desktop, in light and dark (2.6s)
  ✓  12 [chromium] › tests\e2e\wireframes.spec.js:91:3 › user-menu draws every state on a phone and a desktop, in light and dark (2.7s)
  ✓  13 [chromium] › tests\e2e\wireframes.spec.js:91:3 › list draws every state on a phone and a desktop, in light and dark (2.5s)
  ✓  14 [chromium] › tests\e2e\wireframes.spec.js:91:3 › view-options draws every state on a phone and a desktop, in light and dark (2.1s)
  ✓  15 [chromium] › tests\e2e\wireframes.spec.js:91:3 › lists draws every state on a phone and a desktop, in light and dark (1.7s)
  ✓  16 [chromium] › tests\e2e\wireframes.spec.js:91:3 › lists-many draws every state on a phone and a desktop, in light and dark (1.3s)
  ✓  17 [chromium] › tests\e2e\wireframes.spec.js:91:3 › lists-find draws every state on a phone and a desktop, in light and dark (1.8s)
  ✓  20 [chromium] › tests\e2e\wireframes.spec.js:91:3 › task-editor-configuration draws every state on a phone and a desktop, in light and dark (1.5s)
  ✓  19 [chromium] › tests\e2e\wireframes.spec.js:91:3 › task-editor-notes draws every state on a phone and a desktop, in light and dark (2.0s)
  ✓  18 [chromium] › tests\e2e\wireframes.spec.js:91:3 › task-editor draws every state on a phone and a desktop, in light and dark (2.3s)
  ✓  21 [chromium] › tests\e2e\wireframes.spec.js:91:3 › task-editor-history draws every state on a phone and a desktop, in light and dark (2.1s)
  ✓  23 [chromium] › tests\e2e\wireframes.spec.js:91:3 › foods draws every state on a phone and a desktop, in light and dark (2.1s)
  ✓  22 [chromium] › tests\e2e\wireframes.spec.js:91:3 › quick-log draws every state on a phone and a desktop, in light and dark (2.6s)
  ✓  24 [chromium] › tests\e2e\wireframes.spec.js:91:3 › list-editor draws every state on a phone and a desktop, in light and dark (2.8s)
  ✓  25 [chromium] › tests\e2e\wireframes.spec.js:91:3 › recycle-bin draws every state on a phone and a desktop, in light and dark (2.2s)
  ✓  27 [chromium] › tests\e2e\wireframes.spec.js:91:3 › help draws every state on a phone and a desktop, in light and dark (1.3s)
  ✓  26 [chromium] › tests\e2e\wireframes.spec.js:91:3 › settings draws every state on a phone and a desktop, in light and dark (1.7s)
  ✓  29 [chromium] › tests\e2e\wireframes.spec.js:91:3 › connect draws every state on a phone and a desktop, in light and dark (1.7s)
  ✓  28 [chromium] › tests\e2e\wireframes.spec.js:91:3 › sync-log draws every state on a phone and a desktop, in light and dark (2.4s)
  ✓  30 [chromium] › tests\e2e\wireframes.spec.js:91:3 › import draws every state on a phone and a desktop, in light and dark (1.7s)
  ✓  31 [chromium] › tests\e2e\wireframes.spec.js:91:3 › nav-rail draws every state on a phone and a desktop, in light and dark (1.7s)
  ✓  32 [chromium] › tests\e2e\wireframes.spec.js:122:1 › the page itself fits a phone and a desktop, and its size switch shows one preview (1.1s)
  ✓  33 [chromium] › tests\e2e\wireframes.spec.js:139:1 › a link to a screen shows the top of the page on a desktop, and the screen itself on a phone (1.2s)
  ✓  34 [chromium] › tests\e2e\wireframes.spec.js:155:1 › links and tabs inside a preview move between the screens, like the app (1.3s)

  34 passed (25.0s)
```

Command: `npm run check:sw 2>&1 | Tee-Object -FilePath .tmp/merge-sw-output.txt; exit $LASTEXITCODE`; exit code: 0.

```text

> todos-webapp@0.7.3-pre check:sw
> node scripts/check-sw-version.mjs

OK: 168 precached files match VERSION 2026-12-01.7.
```
