## Walkthrough & Validation

Run in the task worktree, branch `task/T0359-move-the-inbox-from-the-bell-popover-to`, based on main `1e3b713`.

### Failing first

```text
$ npx vitest run tests/unit/inbox-ui.test.js tests/unit/layout.test.js tests/unit/router.test.js
 ❯ tests/unit/router.test.js (38 tests | 1 failed) 63ms
 ❯ tests/unit/inbox-ui.test.js (32 tests | 32 failed) 260ms
 ❯ tests/unit/layout.test.js (43 tests | 3 failed) 1026ms
⎯⎯⎯⎯⎯⎯ Failed Tests 36 ⎯⎯⎯⎯⎯⎯⎯
 ❯ tests/unit/inbox-ui.test.js:144:28
 ❯ tests/unit/inbox-ui.test.js:152:28
$ npx playwright test tests/e2e/inbox.spec.js tests/e2e/wireframes.spec.js --reporter=line
  5 failed
  32 passed (56.8s)
```

### Full unit suite

```text
$ npx vitest run
 Test Files  87 passed (87)
      Tests  2379 passed (2379)
exit 0
```

### Full end-to-end suite

```text
$ npx playwright test --reporter=list
  ok 204 [chromium] › tests\e2e\inbox.spec.js:79:1 › the bell opens the inbox as a view of its own, which lists the notifications (2.7s)
  ok 205 [chromium] › tests\e2e\inbox.spec.js:103:1 › mark read, discard, bulk mark read, and clear all change the inbox and the badge (2.8s)
  ok 206 [chromium] › tests\e2e\inbox.spec.js:124:3 › an error broadcast shows in the full-width bar under the top bar until dismissed, at 1280 px (2.7s)
  ok 207 [chromium] › tests\e2e\inbox.spec.js:124:3 › an error broadcast shows in the full-width bar under the top bar until dismissed, at 390 px (2.8s)
  ok 208 [chromium] › tests\e2e\inbox.spec.js:164:1 › local mode shows no bell, opens All tasks for the inbox route, and sends no request (3.1s)
  ok 209 [chromium] › tests\e2e\inbox.spec.js:175:1 › an expired session shows no bell and sends no request (1.4s)
  406 passed (7.3m)
exit 0
```

### Lint and service worker

```text
$ npx eslint src/js/ui/inbox.js src/js/ui/layout.js src/js/ui/router.js src/js/app.js tests/unit/inbox-ui.test.js tests/unit/layout.test.js tests/unit/router.test.js tests/e2e/inbox.spec.js
exit 0
$ npm run check:sw
OK: 177 precached files match VERSION 2026-12-03.9.
```

### Round 2 rework

Rebased on main `3c918c4`. The review asked for a card per notification when wide, and a sticky top toolbar.

```text
$ npx playwright test tests/e2e/inbox.spec.js -g "toolbar stays" --reporter=line   # alignment asserts, before the padding fix
    Error: Expected Select all over the row checkboxes within 1px, got 41px vs 49px (delta 8px).
    Error: Expected Select all over the row checkboxes within 1px, got 416px vs 425px (delta 9px).
  2 failed
$ npx vitest run
 Test Files  87 passed (87)
      Tests  2382 passed (2382)
$ E2E_PORT=8764 npx playwright test --reporter=line
  1 failed
    [chromium] › tests\e2e\focus.spec.js:24:5 › rows and bottom bar items draw one focus glow inside their edge at 1440 px in the light theme
  409 passed (6.6m)
$ E2E_PORT=8764 npx playwright test tests/e2e/focus.spec.js --reporter=line   # three runs
  6 passed (6.4s)
  6 passed (6.6s)
  6 passed (6.6s)
$ E2E_PORT=8764 npx playwright test tests/e2e/inbox.spec.js tests/e2e/wireframes.spec.js --reporter=line   # after the padding fix
  39 passed (40.5s)
$ npm run check:sw
OK: 178 precached files match VERSION 2026-12-03.14.
```

The focus spec does not touch the inbox; it failed once under full-suite load and passed three of three alone.
The CSS guards moved the toolbar rules to views.css, beside the task editor's sticky tab band.

Screenshots: [top 390](after-inbox-view-390.png), [top 1280](after-inbox-view-1280.png), [scrolled 390](after-inbox-view-scrolled-390.png), [scrolled 1280](after-inbox-view-scrolled-1280.png).

### Round 2 follow-ups: Discard all, right-aligned actions

```text
$ npx vitest run tests/unit/inbox-ui.test.js   # label test before the rename
AssertionError: expected 'Clear all' to be 'Discard all' // Object.is equality
      Tests  1 failed | 32 passed (33)
$ npx playwright test tests/e2e/inbox.spec.js -g "toolbar stays"   # right-align asserts, before the fix
    Error: Expected bulk actions at the end, over the row actions within 1px, got 796.36px vs 1119px (delta 322.64px).
    Error: Expected Discard all over the row actions within 1px, got 154.13px vs 349px (delta 194.88px).
  2 failed
$ npx vitest run
 FAIL  tests/unit/query.test.js > performance > filters and sorts 5000 tasks in under 50 ms
      Tests  1 failed | 2381 passed (2382)
$ npx vitest run tests/unit/query.test.js   # three runs
      Tests  67 passed (67)
      Tests  67 passed (67)
      Tests  67 passed (67)
$ E2E_PORT=8764 npx playwright test tests/e2e/inbox.spec.js tests/e2e/wireframes.spec.js --reporter=line
  39 passed (43.6s)
$ npm run check:sw
OK: 178 precached files match VERSION 2026-12-03.16.
```

The timing test does not touch the inbox; it missed its 50 ms budget once under load.

### Round 2 follow-ups: bulk actions only

Rows lost Mark read and Discard; the view lost Discard all and Clear selection.

```text
$ npx vitest run tests/unit/inbox-ui.test.js   # new tests against the previous inbox.js
     × heads the rows with a toolbar of Select all, the selected count, and the bulk Mark read and Discard
     × shows no Discard all, no Clear selection, and no per-row Mark read or Discard
     × discards everything in one request after Select all
     × keeps focus in the view when the focused row goes away
      Tests  4 failed | 31 passed (35)
$ npx vitest run
      Tests  2384 passed (2384)
$ E2E_PORT=8764 npx playwright test --reporter=line
  410 passed (6.6m)
$ npm run check:sw
OK: 178 precached files match VERSION 2026-12-03.17.
```

"Sends Mark read only for unread" also passed against the previous code, so it guards the behavior rather than proving the change.
The wireframe changed before its updated e2e assertions ran, so those assertions have no recorded failing run.

### Round 2 follow-up: 1rem under the toolbar

```text
$ npx playwright test tests/e2e/inbox.spec.js -g "toolbar stays"   # before the fix
    Error: at least 1rem under the toolbar controls
    Expected: >= 16
    Received:    8
  2 failed
$ E2E_PORT=8764 npx playwright test tests/e2e/inbox.spec.js tests/e2e/wireframes.spec.js --reporter=line
  39 passed (41.1s)
$ npx vitest run
      Tests  2384 passed (2384)
$ npm run check:sw
OK: 178 precached files match VERSION 2026-12-03.18.
```
