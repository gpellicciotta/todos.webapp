## Walkthrough & Validation

### Key Changes
- Built `src/js/views/entry-form.js` as the shared entry form with a `36rem` container query (`@container entry-form (min-width: 36rem)`), measure-specific fields, disabled `Log` until the required value is filled (Times always valid), Reading latest-value prefill and selection, Enter-to-log in Comment (`Shift+Enter` for newlines), and Status reuse hooks (`showWhen`, `showCount`, `showExtraTime`).
- Rebuilt `src/js/views/quick-log.js` on `entry-form.js` with the current period's entries list (newest first, period progress heading, inline Edit opening the shared form read-only until T0382, and Remove with Undo).
- Wired `src/js/views/task-list.js` to pass current period entries, period heading parts, day options, latest reading, and `onRemove` with Undo toast, keeping quick entry live on re-renders.
- Round 1 rework: made `.entries` container-queried at `36rem` in `src/css/app-components.css` and `docs/design/ui-wireframes.html` so narrow views (`< 36rem`) stack value and comment below the time spanning up to the Edit and Remove icons while keeping values and units unbroken on one line from 340–360 px up; restored visible borders on read-only inline edit fields; updated `docs/specs/ui-design.md`, `tests/e2e/quick-log-food.spec.js`, and `tests/e2e/wireframes.spec.js`.
- Round 2 rework: added `formatPeriodHeadingParts` and `.qe-entries__group` (`white-space: nowrap`) so every value+unit group in Amount, Reading, Time, and Times period headings stays unbroken on one line (wrapping before the group as a whole), bumped service worker `VERSION` to `2026-12-06.7`, and extended unit and 360 px Playwright tests.

### Visual Verification
- Before (390 px, light): [before-quick-entry-time-390-light.png](before-quick-entry-time-390-light.png)
- Before (390 px, dark): [before-quick-entry-time-390-dark.png](before-quick-entry-time-390-dark.png)
- Before (1280 px, light): [before-quick-entry-time-1280-light.png](before-quick-entry-time-1280-light.png)
- Before (1280 px, dark): [before-quick-entry-time-1280-dark.png](before-quick-entry-time-1280-dark.png)
- After (390 px, light): [after-quick-entry-time-390-light.png](after-quick-entry-time-390-light.png)
- After (390 px, dark): [after-quick-entry-time-390-dark.png](after-quick-entry-time-390-dark.png)
- After (1280 px, light): [after-quick-entry-time-1280-light.png](after-quick-entry-time-1280-light.png)
- After (1280 px, dark): [after-quick-entry-time-1280-dark.png](after-quick-entry-time-1280-dark.png)

### Red-Phase Evidence (Round 1 Defect Fix)

Command: `npx playwright test tests/e2e/quick-log-food.spec.js -g "20-character unit"` (exit code 1)

```text
Running 1 test using 1 worker

  x  1 [chromium] › tests\e2e\quick-log-food.spec.js:540:1 › keeps entry values unbroken on one line with a 20-character unit and full-width comments at 360px and 1280px (1.1s)


  1) [chromium] › tests\e2e\quick-log-food.spec.js:540:1 › keeps entry values unbroken on one line with a 20-character unit and full-width comments at 360px and 1280px 

    Error: Drills 360px: value stays on one line

    expect(received).toBeLessThan(expected)

    Expected: < 33.6
    Received:   63
[... 14 lines omitted ...]
  1 failed
    [chromium] › tests\e2e\quick-log-food.spec.js:540:1 › keeps entry values unbroken on one line with a 20-character unit and full-width comments at 360px and 1280px 
```

### Red-Phase Evidence (Round 2 Heading Unit Fix)

Command: `npx playwright test tests/e2e/quick-log-food.spec.js -g "20-character unit"` (exit code 1)

```text
Running 1 test using 1 worker

  x  1 [chromium] › tests\e2e\quick-log-food.spec.js:540:1 › keeps entry values unbroken on one line with a 20-character unit and full-width comments at 360px and 1280px (2.1s)


  1) [chromium] › tests\e2e\quick-log-food.spec.js:540:1 › keeps entry values unbroken on one line with a 20-character unit and full-width comments at 360px and 1280px 

    Error: Drills 360px: heading target+unit stays on one line

    expect(received).toBe(expected) // Object.is equality

    Expected: 1
    Received: 2

      640 |     await expect(heading).toHaveText('This week · 1,250.125 of 150 repetitions per side');
      641 |     const targetSpan = await substringLines(heading, '150 repetitions per side');
    > 642 |     expect(targetSpan.lines, `Drills ${width}px: heading target+unit stays on one line`).toBe(1);
          |                                                                                          ^
[... 12 lines omitted ...]
  1 failed
    [chromium] › tests\e2e\quick-log-food.spec.js:540:1 › keeps entry values unbroken on one line with a 20-character unit and full-width comments at 360px and 1280px 
```

### Green-Phase Verification Evidence

Command: `npx vitest run tests/unit/quick-log.test.js` (exit code 0)

```text
 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0378-rebuild-quick-entry-on-the-shared-entry-form


 Test Files  1 passed (1)
      Tests  38 passed (38)
   Start at  20:12:57
   Duration  1.72s (environment 55%, tests 34%, transform 5%, import 5%, setup 1%)
```

Command: `npx vitest run tests/unit/quick-log.test.js tests/unit/task-list.test.js tests/unit/design-system.test.js` (exit code 0)

```text
 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0378-rebuild-quick-entry-on-the-shared-entry-form


 Test Files  3 passed (3)
      Tests  137 passed (137)
   Start at  20:12:21
   Duration  4.94s (tests 55%, environment 34%, transform 6%, import 3%, worker 1%, setup 1%)
```

Command: `npx playwright test tests/e2e/quick-log-food.spec.js` (exit code 0)

```text
Running 9 tests using 4 workers

  ok 2 [chromium] › tests\e2e\quick-log-food.spec.js:7:5 › Food suggestion pointer behavior › closes quick log food suggestions after a tap at 390px (3.8s)
  ok 4 [chromium] › tests\e2e\quick-log-food.spec.js:211:1 › shows the unit and food pickers of a synced kcal goal whose occurrence has no unit (4.9s)
  ok 1 [chromium] › tests\e2e\quick-log-food.spec.js:7:5 › Food suggestion pointer behavior › closes quick log food suggestions after a tap at 1280px (5.4s)
  ok 5 [chromium] › tests\e2e\quick-log-food.spec.js:285:5 › Times row clicks, Details toast, and long-press quick entry › logs a run with Details, unchecks a done to-do with Undo, and long-presses a to-do at 390px (5.1s)
  ok 3 [chromium] › tests\e2e\quick-log-food.spec.js:77:1 › logs a food snapshot and shows it in history (10.4s)
  ok 7 [chromium] › tests\e2e\quick-log-food.spec.js:402:5 › Shared entry form quick entry for Time, Amount, and Reading › logs time and amount, lists period entries with Edit and Remove, and aligns at 390px (5.0s)
  ok 6 [chromium] › tests\e2e\quick-log-food.spec.js:285:5 › Times row clicks, Details toast, and long-press quick entry › logs a run with Details, unchecks a done to-do with Undo, and long-presses a to-do at 1280px (5.9s)
  ok 8 [chromium] › tests\e2e\quick-log-food.spec.js:402:5 › Shared entry form quick entry for Time, Amount, and Reading › logs time and amount, lists period entries with Edit and Remove, and aligns at 1280px (3.9s)
  ok 9 [chromium] › tests\e2e\quick-log-food.spec.js:540:1 › keeps entry values unbroken on one line with a 20-character unit and full-width comments at 360px and 1280px (2.9s)

  9 passed (15.5s)
```

Command: `npm run lint` (exit code 0)

```text
> todos-webapp@1.2.0-pre lint
> eslint .
```

Command: `npm run check:sw` (exit code 0)

```text
> todos-webapp@1.2.0-pre check:sw
> node scripts/check-sw-version.mjs

OK: 179 precached files match VERSION 2026-12-06.7.
```
