## Walkthrough & Validation

### Summary of Changes
- Replaced the always-visible Status Log form in `src/js/views/task-editor.js` with a right-aligned `+ Add entry` (or `+ Add entry on {{period}}`) button under Entries that opens the shared entry form box in place, focuses its first field, and closes on Log or Escape without closing the editor.
- Extended `src/js/views/entry-form.js` for Status Add entry: `When` chip + anchored native popover (`Now`, `Earlier today`, `Yesterday`, and `datetime-local`), `Log` placed on the `When` row, Times checkbox (`Counts as done` / `Counts as one`, disabled on cancelled tasks), optional `Time spent` on Amount and Reading, comment-only entries on Amount (`amount: 0`) and Reading, and comment character counter.
- Added optional `time` support to `logEntry` in `src/js/store/tasks.js` so entries logged with `When` preserve their chosen timestamp inside the target occurrence.
- Added Status Add entry and When popover styles in `src/css/views.css`, updated `docs/specs/ui-design.md` and `CHANGELOG.md`, and bumped `src/service-worker.js` to `2026-12-06.10`.

### Red-Phase Proof

Command: `npx.cmd vitest run tests/unit/task-editor.test.js -t "Add entry box"` (exit code: 1)
```text
 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0381-replace-the-status-log-form-with-an-add

 ❯ tests/unit/task-editor.test.js (167 tests | 9 failed | 158 skipped) 591ms
   ❯ mountTaskEditor status tab (TSK-21, TSK-22) (60)
     ❯ Add entry box (9)
       × replaces the old Log form with a right-aligned Add entry button that opens and focuses its first field 232ms
       × adds an entry on a past day and sees it in that period (TSK-25, TSK-26) 78ms
       × logs 2 h with "Counts as done" off and keeps the to-do open 49ms
       × labels the Times checkbox "Counts as one" above target 1 or on at-most tasks 29ms
       × accepts a comment-only entry on an Amount task and enables Log for comment-only on Reading 45ms
       × closes the When popover then the Add entry box on Escape without closing the editor 28ms
       × disables the Times checkbox on a cancelled task while still logging time and amounts 41ms
       × counts and enforces the active comment length limit and asks above 12 hours 24ms
       × hides Add entry while Select mode is active and keeps typed values on ValidationError 61ms
[... 140 lines omitted ...]
 Test Files  1 failed (1)
      Tests  9 failed | 158 skipped (167)
   Start at  21:06:12
   Duration  2.58s (environment 51%, tests 26%, transform 16%, import 7%)
```

Command: `$env:NO_PROXY='127.0.0.1,localhost'; npx.cmd playwright test tests/e2e/task-editor.spec.js -g "Status Add entry box"` (exit code: 1)
```text
Running 2 tests using 2 workers

  x  2 [chromium] › tests\e2e\task-editor.spec.js:1504:5 › Status Add entry box (TSK-24, TSK-25, TSK-26) › adds an entry on last week and logs time-only work with aligned geometry at 390 px (9.0s)
  x  1 [chromium] › tests\e2e\task-editor.spec.js:1504:5 › Status Add entry box (TSK-24, TSK-25, TSK-26) › adds an entry on last week and logs time-only work with aligned geometry at 1280 px (9.0s)
[... 54 lines omitted ...]
  2 failed
    [chromium] › tests\e2e\task-editor.spec.js:1504:5 › Status Add entry box (TSK-24, TSK-25, TSK-26) › adds an entry on last week and logs time-only work with aligned geometry at 390 px 
    [chromium] › tests\e2e\task-editor.spec.js:1504:5 › Status Add entry box (TSK-24, TSK-25, TSK-26) › adds an entry on last week and logs time-only work with aligned geometry at 1280 px 
```

### Final Verification

Command: `npm.cmd run lint` (exit code: 0)
```text
> todos-webapp@1.2.0-pre lint
> eslint .
```

Command: `node scripts/check-sw-version.mjs` (exit code: 0)
```text
OK: 179 precached files match VERSION 2026-12-06.10.
```

Command: `npm.cmd test` (exit code: 0)
```text
> todos-webapp@1.2.0-pre test
> vitest run


 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0381-replace-the-status-log-form-with-an-add


 Test Files  88 passed (88)
      Tests  2479 passed (2479)
   Start at  21:16:03
   Duration  88.78s (tests 47%, environment 39%, import 7%, transform 5%, worker 2%, setup 1%)

    Isolate  88 workers spawned · ~2.74s startup each (spawn + environment, per file)
             at least ~31.76s faster with isolate: false — reuses workers across files instead of one per file
```

Command: `$env:NO_PROXY='127.0.0.1,localhost'; npx.cmd playwright test tests/e2e/task-editor.spec.js tests/e2e/quick-log-food.spec.js` (exit code: 0)
```text
Running 54 tests using 4 workers
[... 46 lines omitted ...]
  ok 49 [chromium] › tests\e2e\task-editor.spec.js:1506:5 › Status Add entry box (TSK-24, TSK-25, TSK-26) › adds an entry on last week and logs time-only work with aligned geometry at 390 px (5.3s)
  ok 48 [chromium] › tests\e2e\task-editor.spec.js:1348:5 › Status period navigation and Select (TSK-25) › navigates to yesterday, removes an entry and selected entries with Undo, and sees the verdict change at 1280 px (6.0s)
  ok 47 [chromium] › tests\e2e\task-editor.spec.js:1348:5 › Status period navigation and Select (TSK-25) › navigates to yesterday, removes an entry and selected entries with Undo, and sees the verdict change at 390 px (9.1s)
  ok 50 [chromium] › tests\e2e\task-editor.spec.js:1506:5 › Status Add entry box (TSK-24, TSK-25, TSK-26) › adds an entry on last week and logs time-only work with aligned geometry at 1280 px (7.1s)
  ok 52 [chromium] › tests\e2e\task-editor.spec.js:1718:3 › tabbing through four links in a truncated task editor header reveals each link and restores unscrolled ellipsis at 390 px (2.5s)
  ok 51 [chromium] › tests\e2e\task-editor.spec.js:1630:3 › renders clickable plain-text links in entry comments and the task editor header at 390 px (TSK-19, TSK-21, TSK-23) (3.8s)
  ok 54 [chromium] › tests\e2e\task-editor.spec.js:1718:3 › tabbing through four links in a truncated task editor header reveals each link and restores unscrolled ellipsis at 1280 px (2.4s)
  ok 53 [chromium] › tests\e2e\task-editor.spec.js:1630:3 › renders clickable plain-text links in entry comments and the task editor header at 1280 px (TSK-19, TSK-21, TSK-23) (3.0s)

  54 passed (1.3m)
```

### Visual Verification Screenshots
- Before (390 px light / dark): [before-status-390-light.png](before-status-390-light.png), [before-status-390-dark.png](before-status-390-dark.png)
- Before (1280 px light / dark): [before-status-1280-light.png](before-status-1280-light.png), [before-status-1280-dark.png](before-status-1280-dark.png)
- After current to-do Add entry (390 px light / dark): [after-status-390-light.png](after-status-390-light.png), [after-status-390-dark.png](after-status-390-dark.png)
- After current to-do Add entry (1280 px light / dark): [after-status-1280-light.png](after-status-1280-light.png), [after-status-1280-dark.png](after-status-1280-dark.png)
- After past week Add entry (390 px light / dark): [after-past-390-light.png](after-past-390-light.png), [after-past-390-dark.png](after-past-390-dark.png)
- After past week Add entry (1280 px light / dark): [after-past-1280-light.png](after-past-1280-light.png), [after-past-1280-dark.png](after-past-1280-dark.png)


### Round 1 Rework Verification (Defect #2 & Process Gaps)
Command: `node scripts/check-sw-version.mjs && npm.cmd run lint && npx.cmd vitest run tests/unit/task-editor.test.js tests/unit/store-tasks.test.js` (exit code: 0)
```text
OK: 179 precached files match VERSION 2026-12-06.11.

> todos-webapp@1.2.0-pre lint
> eslint .

 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0381-replace-the-status-log-form-with-an-add

 Test Files  2 passed (2)
      Tests  232 passed (232)
   Duration  13.54s
```

Command: `$env:NO_PROXY='127.0.0.1,localhost'; npx.cmd playwright test tests/e2e/task-editor.spec.js` (exit code: 0)
```text
Running 45 tests using 4 workers
[... 39 lines omitted ...]
  ok 40 [chromium] › tests\e2e\task-editor.spec.js:1506:5 › Status Add entry box (TSK-24, TSK-25, TSK-26) › adds an entry on last week and logs time-only work with aligned geometry at 390 px (5.3s)
  ok 41 [chromium] › tests\e2e\task-editor.spec.js:1506:5 › Status Add entry box (TSK-24, TSK-25, TSK-26) › adds an entry on last week and logs time-only work with aligned geometry at 1280 px (6.5s)
  ok 44 [chromium] › tests\e2e\task-editor.spec.js:1630:3 › renders clickable plain-text links in entry comments and the task editor header at 1280 px (2.7s)
  ok 45 [chromium] › tests\e2e\task-editor.spec.js:1718:3 › tabbing through four links in a truncated task editor header reveals each link and restores unscrolled ellipsis at 1280 px (1.7s)

  45 passed (49.8s)
```


### Round 1 Defect 1 Rework Verification (No Comment-Only Entries)
Red-phase command: `npx.cmd vitest run tests/unit/task-editor.test.js -t "keeps Log disabled for comment-only|persists every entry kind"` (exit code: 1)
```text
 ❯ tests/unit/task-editor.test.js (159 tests | 2 failed | 157 skipped) 222ms
   ❯ mountTaskEditor status tab (TSK-21, TSK-22) (52)
     ❯ Add entry box (13)
       × keeps Log disabled for comment-only entries across every measure and enables it once the measure value is given 195ms
       × persists every entry kind the Add entry form enables through the real store.logEntry 25ms
AssertionError: expected false to be true // Object.is equality
 ❯ tests/unit/task-editor.test.js:1891:70
```

Green-phase command: `node scripts/check-sw-version.mjs && npm.cmd run lint && npm.cmd test` (exit code: 0)
```text
OK: 179 precached files match VERSION 2026-12-07.1.

> todos-webapp@1.2.0-pre lint
> eslint .

> todos-webapp@1.2.0-pre test
> vitest run

 Test Files  88 passed (88)
      Tests  2483 passed (2483)
   Duration  27.75s
```

Green-phase command: `$env:NO_PROXY='127.0.0.1,localhost'; npx.cmd playwright test tests/e2e/task-editor.spec.js tests/e2e/quick-log-food.spec.js` (exit code: 0)
```text
Running 54 tests using 4 workers
[... 48 lines omitted ...]
  ok 49 [chromium] › tests\e2e\task-editor.spec.js:1506:5 › Status Add entry box (TSK-24, TSK-25, TSK-26) › adds an entry on last week and logs time-only work with aligned geometry at 390 px (5.3s)
  ok 50 [chromium] › tests\e2e\task-editor.spec.js:1506:5 › Status Add entry box (TSK-24, TSK-25, TSK-26) › adds an entry on last week and logs time-only work with aligned geometry at 1280 px (6.8s)
  ok 53 [chromium] › tests\e2e\task-editor.spec.js:1630:3 › renders clickable plain-text links in entry comments and the task editor header at 1280 px (3.2s)
  ok 54 [chromium] › tests\e2e\task-editor.spec.js:1718:3 › tabbing through four links in a truncated task editor header reveals each link and restores unscrolled ellipsis at 1280 px (1.8s)

  54 passed (1.1m)
```
