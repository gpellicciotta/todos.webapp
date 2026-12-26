## Walkthrough & Validation
Red phase of the changed test files, before the router, shell, and session changes:
`npx vitest run` on the session, router, layout, and invitation view tests, exit code 1
```text
[... other output omitted ...]
 FAIL  tests/unit/layout.test.js > renderShell navigation > shows a labeled top bar close button before the user button only on utility views
 FAIL  tests/unit/layout.test.js > renderShell view reveal > gives the invitation view the section shape with 0 rows
 FAIL  tests/unit/router.test.js > parseRoute and formatRoute > parses and formats #/invitations/318
 FAIL  tests/unit/session.test.js > the session > returns from a sign-in started at #/invitations/318?otp=abc to #/invitations/318?otp=abc
 FAIL  tests/unit/session.test.js > the session > sends an anonymous request without a token
 Test Files  3 failed | 1 passed (4)
      Tests  5 failed | 149 passed (154)
```

The view file already existed in this capture, so it is no red proof for `invitation-view.test.js`.
That file failed earlier because `views/invitation.js` did not exist; its output was not saved.

Final unit suite: `npx vitest run`, exit code 0
```text
[... other output omitted ...]
 Test Files  99 passed (99)
      Tests  2981 passed (2981)
   Duration  93.87s (tests 59%, environment 28%, import 10%, transform 2%, setup 1%, worker 1%)
```

`npx eslint .`, exit code 0, no output. `npm run check:sw`, exit code 0
```text
OK: 188 precached files match VERSION 2026-12-26.3.
```

### End-to-end tests
The full suite ran in 3 parallel shards, `npx playwright test --shard=N/3`, each with exit code 1.
The machine was at full load, and 22 tests failed:
```text
shard 1:
  2 failed
  226 passed (18.1m)
shard 2:
  15 failed
  213 passed (23.4m)
shard 3:
  5 failed
  222 passed (20.7m)
```

Rerun of the shard 1 failures, one shard 3 spec, and the invitation spec, exit code 1 for the two Status tab tests:
```text
  ok  2 [chromium] › tests\e2e\bin-selection.spec.js:159:5 › 390 px › selects a range with shift and every row with Select all (10.7s)
  ok  1 [chromium] › tests\e2e\bin-selection.spec.js:159:5 › 1280 px › selects a range with shift and every row with Select all (11.3s)
  ok  4 [chromium] › tests\e2e\calendar-feed.spec.js:8:3 › manages both calendar feeds at 1280px (27.1s)
  ok  3 [chromium] › tests\e2e\calendar-feed.spec.js:8:3 › manages both calendar feeds at 390px (32.6s)
  ok  5 [chromium] › tests\e2e\invitation.spec.js:85:1 › a signed-out recipient signs in, returns to the invitation, accepts, and lands on the list (4.9s)
  ok  6 [chromium] › tests\e2e\invitation.spec.js:102:1 › denying needs no sign-in and leaves the page through All tasks (3.3s)
  ok  7 [chromium] › tests\e2e\invitation.spec.js:113:1 › a device connected to another account goes to Settings instead (4.1s)
  ok  8 [chromium] › tests\e2e\invitation.spec.js:122:1 › a closed invitation says so, and Escape leaves it (2.2s)
  ok  9 [chromium] › tests\e2e\invitation.spec.js:133:5 › the card lines up at 390 px in the light theme (3.1s)
  ok 10 [chromium] › tests\e2e\invitation.spec.js:133:5 › the card lines up at 390 px in the dark theme (3.1s)
  ok 11 [chromium] › tests\e2e\invitation.spec.js:133:5 › the card lines up at 1280 px in the light theme (3.4s)
  ok 12 [chromium] › tests\e2e\invitation.spec.js:133:5 › the card lines up at 1280 px in the dark theme (2.8s)
  ok 13 [chromium] › tests\e2e\voice-settings.spec.js:202:1 › downloads a language pack in Settings, then dictates on device while offline (2.8s)
  x  14 [chromium] › tests\e2e\wireframes.spec.js:267:3 › Status tab wireframes specify period navigation, Select, and Add entry (light) (33.6s)
  x  15 [chromium] › tests\e2e\wireframes.spec.js:267:3 › Status tab wireframes specify period navigation, Select, and Add entry (dark) (34.7s)
  2 failed
  13 passed (2.0m)
```

Rerun of the other failures on an idle machine, exit code 1; 7 tests still exceeded their time limit:
```text
  x   1 [chromium] › tests\e2e\gallery-controls.spec.js:123:3 › every keyboard stop in the control sections shows a focus ring at 390 px (34.9s)
  x   2 [chromium] › tests\e2e\gallery-controls.spec.js:123:3 › every keyboard stop in the control sections shows a focus ring at 1440 px (35.9s)
  ok  3 [chromium] › tests\e2e\gallery.spec.js:63:5 › gallery renders cleanly at 390 px in the light theme (10.8s)
  ok  4 [chromium] › tests\e2e\gallery.spec.js:63:5 › gallery renders cleanly at 390 px in the dark theme (10.0s)
  ok  5 [chromium] › tests\e2e\gallery.spec.js:63:5 › gallery renders cleanly at 1440 px in the light theme (9.1s)
  ok  6 [chromium] › tests\e2e\gallery.spec.js:63:5 › gallery renders cleanly at 1440 px in the dark theme (13.3s)
  ok  8 [chromium] › tests\e2e\service-worker.spec.js:71:1 › a new version waits for Update, keeps the page on version A, then runs version B (16.7s)
  ok  9 [chromium] › tests\e2e\settings-sync.spec.js:116:1 › view options, the list order, and Make Enter add set on one device appear on the other (SYN-13) (11.0s)
  ok 10 [chromium] › tests\e2e\settings-sync.spec.js:153:1 › a food follows the account to another device (6.3s)
  ok 11 [chromium] › tests\e2e\stats.spec.js:329:1 › the search field filters the rows by description, ignoring case, and keeps its text and focus (4.1s)
  x   7 [chromium] › tests\e2e\list.spec.js:503:3 › List screen › a list of 300 tasks renders the rows in view, and moves and drags reach rows past them (TEC-16) (1.1m)
  3 failed
  8 passed (2.2m)
  x   1 [chromium] › tests\e2e\lists-many-rows.spec.js:59:1 › renders a window of the 300 rows, and scrolling to the end renders the last lists and no more (32.9s)
  x   2 [chromium] › tests\e2e\lists-many-rows.spec.js:75:1 › rows use content-visibility with a 48 px intrinsic size and hold no menus until opened (32.9s)
  ok  3 [chromium] › tests\e2e\lists-many-rows.spec.js:91:1 › Up, Down, Right, and Left move focus between rows and More buttons, with one tab stop (28.9s)
  ok  4 [chromium] › tests\e2e\lists-many-rows.spec.js:106:1 › Home, End, PageDown, and PageUp reach every list, scroll it into view, and keep one tab stop (29.0s)
  x   6 [chromium] › tests\e2e\lists-many-rows.spec.js:144:1 › a Back from a list restores the scroll position of the 300 rows (34.3s)
  x   5 [chromium] › tests\e2e\lists-many-rows.spec.js:131:1 › dragging a row far down the windowed rows reorders the lists (34.7s)
  ok  8 [chromium] › tests\e2e\wireframes.spec.js:267:3 › Status tab wireframes specify period navigation, Select, and Add entry (dark) (23.1s)
  ok  7 [chromium] › tests\e2e\wireframes.spec.js:267:3 › Status tab wireframes specify period navigation, Select, and Add entry (light) (23.8s)
  ok  9 [chromium] › tests\e2e\wireframes.spec.js:927:1 › the task editor header names the task beside Close in one line over its status, on every tab (11.9s)
  ok 10 [chromium] › tests\e2e\wireframes.spec.js:1279:1 › the Calendar day grouping draws one card per day in date order, aligned and in proximity, at a phone and a desktop width (VO-17) (24.0s)
  4 failed
  6 passed (2.7m)
```

Those 7 tests ran at the same time on the old code (`HEAD`) and the new code, with `--timeout 150000`.
Both runs gave the same result, exit code 1 each, so the slowness predates this task.
`list.spec.js:503` sets its own 60 s limit and exceeds it on both.
Old code:
```text
  ok 1 [chromium] › tests\e2e\gallery-controls.spec.js:123:3 › every keyboard stop in the control sections shows a focus ring at 390 px (34.5s)
  ok 2 [chromium] › tests\e2e\gallery-controls.spec.js:123:3 › every keyboard stop in the control sections shows a focus ring at 1440 px (35.6s)
  ok 4 [chromium] › tests\e2e\lists-many-rows.spec.js:59:1 › renders a window of the 300 rows, and scrolling to the end renders the last lists and no more (37.8s)
  x  3 [chromium] › tests\e2e\list.spec.js:503:3 › List screen › a list of 300 tasks renders the rows in view, and moves and drags reach rows past them (TEC-16) (1.1m)
  ok 5 [chromium] › tests\e2e\lists-many-rows.spec.js:75:1 › rows use content-visibility with a 48 px intrinsic size and hold no menus until opened (31.4s)
  ok 6 [chromium] › tests\e2e\lists-many-rows.spec.js:144:1 › a Back from a list restores the scroll position of the 300 rows (36.6s)
  ok 7 [chromium] › tests\e2e\lists-many-rows.spec.js:131:1 › dragging a row far down the windowed rows reorders the lists (38.8s)
  1 failed
  6 passed (2.5m)
```

New code:
```text
  ok 1 [chromium] › tests\e2e\gallery-controls.spec.js:123:3 › every keyboard stop in the control sections shows a focus ring at 390 px (34.7s)
  ok 2 [chromium] › tests\e2e\gallery-controls.spec.js:123:3 › every keyboard stop in the control sections shows a focus ring at 1440 px (37.1s)
  ok 4 [chromium] › tests\e2e\lists-many-rows.spec.js:59:1 › renders a window of the 300 rows, and scrolling to the end renders the last lists and no more (35.3s)
  x  3 [chromium] › tests\e2e\list.spec.js:503:3 › List screen › a list of 300 tasks renders the rows in view, and moves and drags reach rows past them (TEC-16) (1.1m)
  ok 5 [chromium] › tests\e2e\lists-many-rows.spec.js:75:1 › rows use content-visibility with a 48 px intrinsic size and hold no menus until opened (31.8s)
  ok 6 [chromium] › tests\e2e\lists-many-rows.spec.js:144:1 › a Back from a list restores the scroll position of the 300 rows (36.9s)
  ok 7 [chromium] › tests\e2e\lists-many-rows.spec.js:131:1 › dragging a row far down the windowed rows reorders the lists (39.4s)
  1 failed
  6 passed (2.5m)
```

The page also passed against the real server; see `validation-proof.md` of todos.server T0352.

### Screenshots
Before: [390 px](before-390-light.png), [1280 px](before-1280-light.png).
After: [390 px light](after-390-light.png), [390 px dark](after-390-dark.png), [1280 px light](after-1280-light.png), [1280 px dark](after-1280-dark.png).
