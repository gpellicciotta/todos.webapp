## Walkthrough & Validation

### Summary of Key Changes
- Updated `entryItem` in `src/js/views/records.js` to wrap `<time>` in `<span class="entry__time">` and append `<span class="entry__who">` (` · You`, ` · Collaborator`, or ` · Former member`) when `who` is provided.
- Updated `src/css/app-components.css` so `.entry__time` stays on one line with `white-space: nowrap; overflow: hidden; text-overflow: ellipsis;` and widens `--entry-time` from `7rem` to `14rem` at `@container entries (min-width: 36rem)` when `.entries:has(.entry__who)`.
- Passed `who` only for shared tasks (`isSharedList`) in `src/js/views/task-editor.js`, `src/js/views/quick-log.js`, and `src/js/views/task-list.js`.
- Bumped `VERSION` in `src/service-worker.js` to `2026-12-06.12` and refreshed `scripts/sw-precache-hashes.json`.
- Updated `docs/specs/ui-design.md`, added the `quick-entry/shared` wireframe state in `docs/design/ui-wireframes.html`, and appended the `CHANGELOG.md` bullet under `v1.2.0-pre`.

### Screenshots (Before and After, Shared Task at 390 and 1280 px)
- Quick entry (390 px, light): [before](before-quick-entry-390-light.png) | [after](after-quick-entry-390-light.png)
- Quick entry (390 px, dark): [before](before-quick-entry-390-dark.png) | [after](after-quick-entry-390-dark.png)
- Quick entry (1280 px, light): [before](before-quick-entry-1280-light.png) | [after](after-quick-entry-1280-light.png)
- Quick entry (1280 px, dark): [before](before-quick-entry-1280-dark.png) | [after](after-quick-entry-1280-dark.png)
- Status tab (390 px, light): [before](before-status-390-light.png) | [after](after-status-390-light.png)
- Status tab (390 px, dark): [before](before-status-390-dark.png) | [after](after-status-390-dark.png)
- Status tab (1280 px, light): [before](before-status-1280-light.png) | [after](after-status-1280-light.png)
- Status tab (1280 px, dark): [before](before-status-1280-dark.png) | [after](after-status-1280-dark.png)

### Red-Phase Proof (Failing Unit Tests Before Implementation)
Command: `npx.cmd vitest run tests/unit/task-editor.test.js tests/unit/quick-log.test.js`
Exit code: `1`

```text
 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0395-show-who-logged-each-entry-in-status-and

 ❯ tests/unit/quick-log.test.js (41 tests | 2 failed) 706ms
   ❯ createQuickLog (30)
     × shows entry authors after the time on shared tasks and omits them on unshared tasks 53ms
   ❯ Times quick entry and Details toast (4)
     × passes shared-task authors into quick entry when any list holding the task is shared, and keeps time alone otherwise 29ms
 ❯ tests/unit/task-editor.test.js (159 tests | 2 failed) 11946ms
   ❯ mountTaskEditor status tab (TSK-21, TSK-22) (52)
     ❯ entries (12)
       × draws each entry as the shared quick-entry row: time column, value and comment body, and a remove button 52ms
       × shows You, Collaborator, and Former member after the time on shared tasks, and keeps time alone on unshared tasks 58ms
[... 54 lines omitted ...]
 Test Files  2 failed (2)
      Tests  4 failed | 196 passed (200)
   Start at  22:01:48
   Duration  13.85s (tests 80%, environment 12%, transform 6%, import 2%)
```

### Full Unit Test Suite
Command: `npm test`
Exit code: `0`

```text
> todos-webapp@1.2.0-pre test
> vitest run


 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0395-show-who-logged-each-entry-in-status-and


 Test Files  88 passed (88)
      Tests  2486 passed (2486)
   Start at  22:06:31
   Duration  28.97s (tests 51%, environment 35%, import 8%, transform 4%, worker 1%, setup 1%)

    Isolate  88 workers spawned · ~1.02s startup each (spawn + environment, per file)
             at least ~11.85s faster with isolate: false — reuses workers across files instead of one per file
```

### Service Worker Check and Linter
Command: `node scripts/check-sw-version.mjs --update; if ($LASTEXITCODE -eq 0) { npm run check:sw }; if ($LASTEXITCODE -eq 0) { npm run lint }`
Exit code: `0`

```text
OK: wrote 179 hashes for VERSION 2026-12-06.12 to C:\Dev-Projects\todos.webapp\.plan\work\T0395-show-who-logged-each-entry-in-status-and\scripts\sw-precache-hashes.json

> todos-webapp@1.2.0-pre check:sw
> node scripts/check-sw-version.mjs

OK: 179 precached files match VERSION 2026-12-06.12.

> todos-webapp@1.2.0-pre lint
> eslint .
```

### Affected End-to-End Suites (task-editor, quick-log-food, wireframes)
Command: `$env:NO_PROXY = '127.0.0.1,localhost'; $env:no_proxy = '127.0.0.1,localhost'; $env:E2E_PORT = '8795'; npx.cmd playwright test tests/e2e/sharing.spec.js tests/e2e/task-editor.spec.js tests/e2e/quick-log-food.spec.js tests/e2e/wireframes.spec.js`
Exit code: `1` (109 passed: all 99 tests in `task-editor.spec.js`, `quick-log-food.spec.js`, and `wireframes.spec.js` plus 10 existing `sharing.spec.js` tests passed; 3 new `sharing.spec.js` tests fixed for mock cursor delta and re-run below)

```text
Running 112 tests using 4 workers
[... 102 lines omitted ...]
  ok 108 [chromium] › tests\e2e\wireframes.spec.js:728:1 › a link to a screen shows the top of the page on a desktop, and the screen itself on a phone (1.6s)
  ok 105 [chromium] › tests\e2e\wireframes.spec.js:676:3 › import draws every state on a phone and a desktop, in light and dark (3.6s)
  ok 109 [chromium] › tests\e2e\wireframes.spec.js:744:1 › links and tabs inside a preview move between the screens, like the app (3.0s)
  ok 111 [chromium] › tests\e2e\wireframes.spec.js:816:1 › the inbox fills the main column as a view of its own, which the bell opens (7.4s)
  ok 110 [chromium] › tests\e2e\wireframes.spec.js:765:1 › the task editor header names the task beside Close in one line over its status, on every tab (9.7s)
  ok 112 [chromium] › tests\e2e\wireframes.spec.js:864:1 › the broadcast bar spans the screen under the top bar, with the most severe broadcast and View all for several (9.0s)
[... 90 lines omitted ...]
  109 passed (2.4m)
```

### Shared-Task E2E and Geometry Verification (390 px, 1280 px, 1280 px Wide Panel)
Command: `$env:NO_PROXY = '127.0.0.1,localhost'; $env:no_proxy = '127.0.0.1,localhost'; $env:E2E_PORT = '8795'; npx.cmd playwright test tests/e2e/sharing.spec.js`
Exit code: `0`

```text
Running 13 tests using 4 workers

  ok  3 [chromium] › tests\e2e\sharing.spec.js:196:1 › the list editor ends with a Danger zone: its note above Delete list, which aligns right (LST-6) (3.5s)
  ok  4 [chromium] › tests\e2e\sharing.spec.js:165:1 › an owner invites an email with a role, changes a role, and stops sharing with a person (SHR-1, SHR-2) (4.2s)
  ok  2 [chromium] › tests\e2e\sharing.spec.js:128:1 › older servers hide pending invitations while invitations still send (4.9s)
  ok  1 [chromium] › tests\e2e\sharing.spec.js:209:1 › Share list opens the list editor at its Sharing section (SHR-1) (4.7s)
  ok  5 [chromium] › tests\e2e\sharing.spec.js:219:1 › a list shared with the user names its owner under the description, on a phone and a desktop (SHR-3) (2.4s)
  ok  8 [chromium] › tests\e2e\sharing.spec.js:281:1 › the Shared filter of All tasks shows only the tasks of shared lists while connected (TV-7) (2.7s)
  ok  7 [chromium] › tests\e2e\sharing.spec.js:266:1 › offline, the sharing controls are disabled and a banner says sharing needs a connection (SHR-6) (3.1s)
  ok  6 [chromium] › tests\e2e\sharing.spec.js:236:1 › a viewer sees the list read-only, without edit, move, or delete controls (SHR-3, SHR-4) (3.5s)
  ok 10 [chromium] › tests\e2e\sharing.spec.js:316:1 › All tasks offers no Shared filter in local mode (TV-7) (1.7s)
  ok  9 [chromium] › tests\e2e\sharing.spec.js:300:1 › a task added under Shared: yes names the filter in the toast, and Show reveals it (TV-7) (4.7s)
  ok 11 [chromium] › tests\e2e\sharing.spec.js:324:3 › shared task entries show authors after the time in quick entry and Status with aligned geometry at 390 px (4.4s)
  ok 12 [chromium] › tests\e2e\sharing.spec.js:324:3 › shared task entries show authors after the time in quick entry and Status with aligned geometry at 1280 px (4.6s)
  ok 13 [chromium] › tests\e2e\sharing.spec.js:324:3 › shared task entries show authors after the time in quick entry and Status with aligned geometry at 1280 px wide panel (4.1s)

  13 passed (15.6s)
```

### Post-Merge Verification (After Merging main)
Command: `node scripts/check-sw-version.mjs --update; if ($LASTEXITCODE -eq 0) { npm run check:sw }; if ($LASTEXITCODE -eq 0) { npm run lint }`
Exit code: `0`

```text
OK: wrote 179 hashes for VERSION 2026-12-07.1 to C:\Dev-Projects\todos.webapp\.plan\work\T0395-show-who-logged-each-entry-in-status-and\scripts\sw-precache-hashes.json

> todos-webapp@1.2.0-pre check:sw
> node scripts/check-sw-version.mjs

OK: 179 precached files match VERSION 2026-12-07.1.

> todos-webapp@1.2.0-pre lint
> eslint .
```

Command: `npm test`
Exit code: `0`

```text
> todos-webapp@1.2.0-pre test
> vitest run

 Test Files  88 passed (88)
      Tests  2487 passed (2487)
   Start at  09:44:59
   Duration  37.52s (tests 45%, environment 43%, import 8%, transform 2%, worker 2%, setup 1%)
```

Command: `$env:NO_PROXY = '127.0.0.1,localhost'; $env:no_proxy = '127.0.0.1,localhost'; $env:E2E_PORT = '8795'; npx.cmd playwright test tests/e2e/sharing.spec.js`
Exit code: `0`

```text
Running 13 tests using 4 workers
[... 10 lines omitted ...]
  ok 13 [chromium] › tests\e2e\sharing.spec.js:324:3 › shared task entries show authors after the time in quick entry and Status with aligned geometry at 1280 px wide panel (3.4s)
  ok 11 [chromium] › tests\e2e\sharing.spec.js:324:3 › shared task entries show authors after the time in quick entry and Status with aligned geometry at 390 px (4.6s)
  ok 12 [chromium] › tests\e2e\sharing.spec.js:324:3 › shared task entries show authors after the time in quick entry and Status with aligned geometry at 1280 px (4.7s)

  13 passed (21.7s)
```
