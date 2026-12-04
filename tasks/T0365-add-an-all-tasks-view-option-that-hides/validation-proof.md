## Walkthrough & Validation
`npx vitest run tests/unit/query.test.js tests/unit/view-controls.test.js` (exit 1, before implementation):

```text
 FAIL  tests/unit/query.test.js > groupTasks (VO-9 to VO-12) > hides list groups without open tasks using the unfiltered tasks
AssertionError: expected [ [ …(2) ], [ …(2) ], …(1) ] to deeply equal []
 FAIL  tests/unit/view-controls.test.js > mountViewOptions (VO-5, VO-6, VO-13) > persists and resets the list visibility option, showing it only for List grouping
TypeError: Cannot read properties of null (reading 'checked')
 Test Files  2 failed (2)
      Tests  2 failed | 125 passed (127)
```

`npx vitest run tests/unit/query.test.js tests/unit/view-controls.test.js` (exit 0):

```text
 Test Files  2 passed (2)
      Tests  127 passed (127)
   Start at  00:20:48
   Duration  2.93s (tests 63%, environment 25%, import 7%, transform 4%, setup 1%)
```

`npx playwright test tests/e2e/all-tasks.spec.js` (exit 0):

```text
[... 39 test lines omitted ...]
  39 passed (49.2s)
```

`npm run lint` (exit 0):

```text
> todos-webapp@1.2.0-pre lint
> eslint .
```

`npm run check:sw` (exit 0):

```text
> todos-webapp@1.2.0-pre check:sw
> node scripts/check-sw-version.mjs

OK: 178 precached files match VERSION 2026-12-03.22.
```

`npm test` (exit 1; concurrent with browser and lint runs):

```text
 FAIL  tests/unit/query.test.js > performance > filters and sorts 5000 tasks in under 50 ms
AssertionError: took 106.7 ms: expected 106.6835000000001 to be less than 50
 FAIL  tests/unit/store-notes.test.js > schema upgrade > upgrades version 1 with the notes store and positions, without losing lists, tasks, or memberships
AssertionError: expected 8 to be 7 // Object.is equality
 Test Files  2 failed | 85 passed (87)
      Tests  2 failed | 2392 passed (2394)
```

The baseline already exports database version 8 while the unrelated test expects 7.

Screenshots: [off, 390 px](off-390.png), [on, 390 px](on-390.png), [off, 1280 px](off-1280.png), [on, 1280 px](on-1280.png).


### Visual verification
The baseline served the parent commit's three changed application modules with the same fixture and shell as the feature.
The browser checked the initial HTTP 200 response, console and network errors, checkbox alignment, close glyph alignment, and section spacing.
All twelve screenshots were inspected.

- 390 px light: [before](before-390-light.png), [off](after-off-390-light.png), [on](after-on-390-light.png).
- 390 px dark: [before](before-390-dark.png), [off](after-off-390-dark.png), [on](after-on-390-dark.png).
- 1280 px light: [before](before-1280-light.png), [off](after-off-1280-light.png), [on](after-on-1280-light.png).
- 1280 px dark: [before](before-1280-dark.png), [off](after-off-1280-dark.png), [on](after-on-1280-dark.png).

`npx playwright test tests/e2e/t0365-visual.spec.js --workers=2` (exit 0, temporary capture spec):

```text
[... 20 lines omitted ...]
  ok 1 [chromium] › tests\e2e\t0365-visual.spec.js:121:7 › T0365 before 390 light (2.1s)
  ok 2 [chromium] › tests\e2e\t0365-visual.spec.js:121:7 › T0365 after 390 light (2.4s)
  ok 3 [chromium] › tests\e2e\t0365-visual.spec.js:121:7 › T0365 before 390 dark (1.7s)
  ok 4 [chromium] › tests\e2e\t0365-visual.spec.js:121:7 › T0365 after 390 dark (1.6s)
  ok 5 [chromium] › tests\e2e\t0365-visual.spec.js:121:7 › T0365 before 1280 light (1.7s)
  ok 6 [chromium] › tests\e2e\t0365-visual.spec.js:121:7 › T0365 after 1280 light (2.3s)
  ok 7 [chromium] › tests\e2e\t0365-visual.spec.js:121:7 › T0365 before 1280 dark (1.7s)
  ok 8 [chromium] › tests\e2e\t0365-visual.spec.js:121:7 › T0365 after 1280 dark (1.6s)

  8 passed (10.0s)
```


`npx playwright test tests/e2e/all-tasks.spec.js -g 'hides finished-only list groups' --workers=2` (exit 0, port 18754):

```text
[... 12 lines omitted ...]
  ok 2 [chromium] › tests\e2e\all-tasks.spec.js:963:3 › hides finished-only list groups at 1280 px (3.3s)
  ok 1 [chromium] › tests\e2e\all-tasks.spec.js:963:3 › hides finished-only list groups at 390 px (4.5s)

  2 passed (18.9s)
```


### Mainline integration verification
`npx vitest run tests/unit/query.test.js tests/unit/view-controls.test.js` (exit 0):

```text
 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0365-add-an-all-tasks-view-option-that-hides


 Test Files  2 passed (2)
      Tests  130 passed (130)
   Start at  08:23:59
   Duration  5.38s (tests 47%, environment 36%, import 9%, transform 7%, setup 1%)
```

`npm run lint` (exit 0):

```text
> todos-webapp@1.2.0-pre lint
> eslint .
```

`npm run check:sw` (exit 0):

```text
> todos-webapp@1.2.0-pre check:sw
> node scripts/check-sw-version.mjs

OK: 178 precached files match VERSION 2026-12-04.4.
```


`npx playwright test tests/e2e/all-tasks.spec.js --workers=2` (exit 0, port 18754):

```text
[... 45 lines omitted ...]
  ok 34 [chromium] › tests\e2e\all-tasks.spec.js:1004:3 › hides finished-only list groups at 390 px (1.8s)
  ok 35 [chromium] › tests\e2e\all-tasks.spec.js:1004:3 › hides finished-only list groups at 1280 px (1.5s)
[... 6 lines omitted ...]

  41 passed (43.1s)
```
