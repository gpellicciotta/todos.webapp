## Walkthrough & Validation

Changes in commit `1bc556d4`:
- The Hours and Minutes error lines moved under the whole row, into the control column.
- The row shows one line when both fields report the same message.
- The service worker `VERSION` moved to `2026-12-10.5`.

### Red: final test against the previous source
`npx playwright test tests/e2e/task-editor.spec.js -g "on one row while their error"`, exit 1:

```text
Running 2 tests using 2 workers
  ✘  1 [chromium] › tests\e2e\task-editor.spec.js:792:3 › keeps the time target fields on one row while their error shows at 390px (2.7s)
  ✘  2 [chromium] › tests\e2e\task-editor.spec.js:792:3 › keeps the time target fields on one row while their error shows at 1280px (2.7s)
[... 2 lines omitted ...]
  1) [chromium] › tests\e2e\task-editor.spec.js:792:3 › keeps the time target fields on one row while their error shows at 390px 
    Error: Expected center lines within 1px, got 539.5px vs 587.5px (delta 48px).
[... 24 lines omitted ...]
  2) [chromium] › tests\e2e\task-editor.spec.js:792:3 › keeps the time target fields on one row while their error shows at 1280px 
    Error: Expected center lines within 1px, got 220.5px vs 268.5px (delta 48px).
[... 24 lines omitted ...]
  2 failed
```

### Red: without the one-line rule
Same command without the `display: none` rule, filtered by `grep -E "Error: |Expected|Received|passed|failed"`, exit 1:

```text
    Error: expect(locator).toHaveCount(expected) failed
    Expected: 1
    Received: 2
    Error: expect(locator).toHaveCount(expected) failed
    Expected: 1
    Received: 2
  2 failed
```

### Green: new test
`npx playwright test tests/e2e/task-editor.spec.js -g "on one row while their error"`, exit 0:

```text
Running 2 tests using 2 workers

  ✓  1 [chromium] › tests\e2e\task-editor.spec.js:792:3 › keeps the time target fields on one row while their error shows at 390px (3.8s)
  ✓  2 [chromium] › tests\e2e\task-editor.spec.js:792:3 › keeps the time target fields on one row while their error shows at 1280px (3.9s)

  2 passed (5.7s)
```

### Affected browser specs
`npx playwright test tests/e2e/task-editor.spec.js tests/e2e/editor-spacing.spec.js tests/e2e/service-worker.spec.js tests/e2e/pwa.spec.js`, exit 0:

```text
[... 78 lines omitted ...]
  ✓  76 [chromium] › tests\e2e\task-editor.spec.js:2584:5 › Stats tab of a daily kcal task › shows a weekly time goal with weeks, durations, and no streak at 1280 px (2.3s)
  ✓  77 [chromium] › tests\e2e\task-editor.spec.js:2644:3 › Stats tab of a daily kcal task › shows the empty state until two periods have ended (1.5s)
  ✓  78 [chromium] › tests\e2e\task-editor.spec.js:2654:3 › Stats tab of a daily kcal task › keeps four tabs on a one-off task and opens Status for a Stats route (1.4s)

  78 passed (1.4m)
```

### Unit suite
`npm test`, exit 0:

```text
[... 8 lines omitted ...]
 Test Files  93 passed (93)
      Tests  2683 passed (2683)
   Start at  21:02:36
   Duration  31.75s (tests 49%, environment 39%, import 7%, transform 3%, worker 1%, setup 1%)
[... 4 lines omitted ...]
```

### Lint
`npm run lint`, exit 0:

```text
> todos-webapp@1.4.0-pre lint
> eslint .
```

### Service worker version
`npm run check:sw`, exit 0:

```text
> node scripts/check-sw-version.mjs

OK: 183 precached files match VERSION 2026-12-10.5.
```

### Screenshots
Before, minutes beside hours out of range:
- [390 light](before-minutes-390-light.png), [390 dark](before-minutes-390-dark.png)
- [1280 light](before-minutes-1280-light.png), [1280 dark](before-minutes-1280-dark.png)

After:
- [390 light](after-minutes-390-light.png), [390 dark](after-minutes-390-dark.png)
- [1280 light](after-minutes-1280-light.png), [1280 dark](after-minutes-1280-dark.png)
- Both fields invalid: [390 light](after-hours-390-light.png), [390 dark](after-hours-390-dark.png)
- Both fields invalid: [1280 light](after-hours-1280-light.png), [1280 dark](after-hours-1280-dark.png)

The browser spec fails on console errors, page errors, failed requests, and HTTP 400 or higher; none occurred.
