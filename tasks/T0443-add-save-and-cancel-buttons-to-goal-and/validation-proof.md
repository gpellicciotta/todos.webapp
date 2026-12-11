## Walkthrough & Validation

### Key Changes
- Added a shared `draftGroup` helper in `src/js/views/task-editor.js` for Goal (including Time target Hours and Minutes) and Recurrence (Rule 2).
- Editing any visible field in Goal or Recurrence reveals a right-aligned secondary `Cancel` and primary `Save` button row without saving until `Save` or Enter.
- `Cancel` or Escape restores every field, clears errors, hides the row, and returns focus to the group's first control without closing the panel.
- `mountTaskEditor.hasChanges()` reports dirty Goal or Recurrence drafts so closing the panel asks `"Discard changes?"`, and `destroy()` drops unsaved drafts.
- Bumped service worker `VERSION` to `2026-12-11.14` and refreshed `scripts/sw-precache-hashes.json`.
- Updated `docs/specs/ui-design.md` and `CHANGELOG.md`.

### Targeted Unit Tests
Command: `npx vitest run tests/unit/task-editor.test.js`
Exit code: 0

```text
 RUN  v5.1.0

 ✓ tests/unit/task-editor.test.js (192 tests) 16304ms
   ✓ mountTaskEditor (84)
     ✓ status actions and lifecycle rules (38)
       ✓ time window (7)
         ✓ shows Starts as text once period 1 ended, a later period runs, or a user event happened 342ms
   ✓ mountTaskEditor status tab (TSK-21, TSK-22) (57)
     ✓ Add entry box (13)
       ✓ persists every entry kind the Add entry form enables through the real store.logEntry 368ms
       ✓ switches from Today to Yesterday when choosing Yesterday in When, and rejects a one-off time before start-time 324ms
   ✓ task history paging (TSK-17) (6)
     ✓ shows the newest 20 occurrences, and Load more adds 20 until all show 309ms
     ✓ moves the focus to the first occurrence Load more added, not back to Refresh once no more remain 392ms
     ✓ keeps the number shown across Refresh, and resets it when a filter changes 548ms

 Test Files  1 passed (1)
      Tests  192 passed (192)
   Start at  15:06:26
   Duration  17.70s (tests 93%, environment 4%, transform 2%, import 1%)
```

### Full Unit Suite
Command: `npm test`
Exit code: 0

```text
> todos-webapp@1.4.0-pre test
> vitest run

[... 265 lines omitted ...]
 ✓ tests/unit/list-sort.test.js (17 tests) 143ms
 ✓ tests/unit/foods-file.test.js (6 tests) 109ms
 ✓ tests/unit/periods.test.js (49 tests) 136ms
 ✓ tests/unit/modulepreload.test.js (2 tests) 44ms
 ✓ tests/unit/list-find.test.js (11 tests) 15ms
 ✓ tests/unit/records.test.js (10 tests) 74ms
 ✓ tests/unit/stats-exit.test.js (5 tests) 44ms
 ✓ tests/unit/sync-log.test.js (4 tests) 35ms
 ✓ tests/unit/food-quantity.test.js (32 tests) 37ms
 ✓ tests/unit/uuid7.test.js (4 tests) 67ms
 ✓ tests/unit/dom.test.js (12 tests) 121ms
 ✓ tests/unit/pending-progress.test.js (1 test) 14ms
 ✓ tests/unit/timezone.test.js (1 test) 75ms

 Test Files  95 passed (95)
      Tests  2770 passed (2770)
   Start at  15:10:29
   Duration  140.86s (environment 43%, tests 42%, import 9%, transform 4%, worker 1%, setup 1%)
```

### Task Editor End-to-End Spec (390 px and 1280 px)
Command: `NO_PROXY=127.0.0.1,localhost E2E_PORT=8764 npx playwright test tests/e2e/task-editor.spec.js`
Exit code: 0

```text
Running 66 tests using 2 workers

[... 25 lines omitted ...]
  ✓  26 [chromium] › tests\e2e\task-editor.spec.js:796:3 › keeps the time target fields on one row while their error shows at 390px (2.6s)
  ✓  27 [chromium] › tests\e2e\task-editor.spec.js:796:3 › keeps the time target fields on one row while their error shows at 1280px (2.5s)
  ✓  28 [chromium] › tests\e2e\task-editor.spec.js:854:3 › Goal and Recurrence commit with Save, cancel with Cancel or Escape, and ask before a dirty close (Rule 2) at 390px (3.0s)
  ✓  29 [chromium] › tests\e2e\task-editor.spec.js:854:3 › Goal and Recurrence commit with Save, cancel with Cancel or Escape, and ask before a dirty close (Rule 2) at 1280px (3.0s)
[... 35 lines omitted ...]
  ✓  66 [chromium] › tests\e2e\task-editor.spec.js:2666:3 › shows a pulsing skeleton of the task editor until it is complete, at 1280px (2.4s)
  ✓  65 [chromium] › tests\e2e\task-editor.spec.js:2666:3 › shows a pulsing skeleton of the task editor until it is complete, at 390px (2.5s)

  66 passed (1.6m)
```

### Service Worker Precache Check and Lint
Command: `npm run check:sw && npm run lint`
Exit code: 0

```text
> todos-webapp@1.4.0-pre check:sw
> node scripts/check-sw-version.mjs

OK: 184 precached files match VERSION 2026-12-11.14.

> todos-webapp@1.4.0-pre lint
> eslint .
```

### Screenshots
- Before Goal, 1280 px light/dark: [before-goal-1280-light.png](before-goal-1280-light.png), [before-goal-1280-dark.png](before-goal-1280-dark.png)
- Before Goal, 390 px light/dark: [before-goal-390-light.png](before-goal-390-light.png), [before-goal-390-dark.png](before-goal-390-dark.png)
- Before Recurrence, 1280 px light/dark: [before-recurrence-1280-light.png](before-recurrence-1280-light.png), [before-recurrence-1280-dark.png](before-recurrence-1280-dark.png)
- Before Recurrence, 390 px light/dark: [before-recurrence-390-light.png](before-recurrence-390-light.png), [before-recurrence-390-dark.png](before-recurrence-390-dark.png)
- After Goal, 1280 px light/dark: [after-goal-1280-light.png](after-goal-1280-light.png), [after-goal-1280-dark.png](after-goal-1280-dark.png)
- After Goal, 390 px light/dark: [after-goal-390-light.png](after-goal-390-light.png), [after-goal-390-dark.png](after-goal-390-dark.png)
- After Recurrence, 1280 px light/dark: [after-recurrence-1280-light.png](after-recurrence-1280-light.png), [after-recurrence-1280-dark.png](after-recurrence-1280-dark.png)
- After Recurrence, 390 px light/dark: [after-recurrence-390-light.png](after-recurrence-390-light.png), [after-recurrence-390-dark.png](after-recurrence-390-dark.png)

## Merge of main (89b65cf0) at 1d1798e0, 2026-12-11

- Conflicts: CHANGELOG.md, docs/specs/ui-design.md, scripts/sw-precache-hashes.json, src/service-worker.js.
- Kept both changelog bullets, main's T0442 audit rows plus this task's Goal and Recurrence rows, and VERSION 2026-12-11.16.

```text
> node scripts/check-sw-version.mjs
OK: 185 precached files match VERSION 2026-12-11.16.
> npx vitest run
 Test Files  95 passed (95)
      Tests  2785 passed (2785)
> npx eslint .
(no output)
> npx playwright test tests/e2e/task-editor.spec.js --reporter=line
  70 passed (1.5m)
```
