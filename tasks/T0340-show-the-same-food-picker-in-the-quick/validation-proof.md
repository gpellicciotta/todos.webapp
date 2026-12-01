## Walkthrough & Validation

Round 1 visual verification: the reviewer captures show the previous layout at [390 px dark](review-1-quick-390-dark.png) and [1280 px](review-1-quick-1280.png).
The corrected layout and suggestions were inspected at [390 px light](compact-light.png), [390 px dark](compact-dark.png), [1280 px light](wide-light.png), and [1280 px dark](wide-dark.png).
The browser test checked HTTP 200, console errors, exceptions, and failed or error responses.

Command: `npm run check:sw`  
Exit code: 0
```text
> todos-webapp@0.7.3-pre check:sw
> node scripts/check-sw-version.mjs

OK: 174 precached files match VERSION 2026-12-01.31.
```

Round 1 unit regression: `npx vitest run tests/unit/food-picker.test.js`  
Exit code: 1
```text
 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0340-show-the-same-food-picker-in-the-quick

 ❯ tests/unit/food-picker.test.js (3 tests | 1 failed) 87ms
   × shows each suggested unit with its calories 20ms

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/unit/food-picker.test.js > shows each suggested unit with its calories
AssertionError: expected '100g baked, 100g boiled' to be '100g baked 122 kcal · 100g boiled 93 …' // Object.is equality

Expected: "100g baked 122 kcal · 100g boiled 93 kcal"
Received: "100g baked, 100g boiled"

 ❯ tests/unit/food-picker.test.js:61:69
     59|   food.value = 'pot';
     60|   food.dispatchEvent(new Event('input'));
     61|   expect(picker.querySelector('[role="option"] small').textContent).to…
       |                                                                     ^
     62| });
     63|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯


 Test Files  1 failed (1)
      Tests  1 failed | 2 passed (3)
   Start at  18:39:07
   Duration  2.48s (environment 89%, tests 4%, transform 4%, import 2%, setup 1%, worker 1%)
```

Round 1 browser regression: `npx playwright test tests/e2e/quick-log-food.spec.js`  
Exit code: 1
```text
[WebServer] (node:36976) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
[WebServer] (Use `node --trace-warnings ...` to show where the warning was created)

Running 1 test using 1 worker

(node:28580) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:28580) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✘  1 [chromium] › tests\e2e\quick-log-food.spec.js:4:1 › logs a food snapshot and shows it in history (1.0s)


  1) [chromium] › tests\e2e\quick-log-food.spec.js:4:1 › logs a food snapshot and shows it in history 

    Error: Expected right edges within 2px, got 334px vs 358px (delta 24px).

       at geometry.js:63

      61 |   const delta = Math.abs(firstRight - secondRight);
      62 |   if (delta > tolerance) {
    > 63 |     throw new Error(`Expected ${label} within ${tolerance}px, got ${round(firstRight)}px vs ${round(secondRight)}px (delta ${round(delta)}px).`);
         |           ^
      64 |   }
      65 | }
      66 |
        at assertRightAligned (C:\Dev-Projects\todos.webapp\.plan\work\T0340-show-the-same-food-picker-in-the-quick\tests\e2e\geometry.js:63:11)
        at C:\Dev-Projects\todos.webapp\.plan\work\T0340-show-the-same-food-picker-in-the-quick\tests\e2e\quick-log-food.spec.js:52:5

    Error Context: test-results\quick-log-food-logs-a-food-snapshot-and-shows-it-in-history-chromium\error-context.md

    attachment #2: trace (application/zip) ─────────────────────────────────────────────────────────
    test-results\quick-log-food-logs-a-food-snapshot-and-shows-it-in-history-chromium\trace.zip
    Usage:

        npx playwright show-trace test-results\quick-log-food-logs-a-food-snapshot-and-shows-it-in-history-chromium\trace.zip

    ────────────────────────────────────────────────────────────────────────────────────────────────

  1 failed
    [chromium] › tests\e2e\quick-log-food.spec.js:4:1 › logs a food snapshot and shows it in history 
```

Initial unit regression: `npx vitest run tests/unit/food-picker.test.js`  
Exit code: 1
```text
 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0340-show-the-same-food-picker-in-the-quick

 ❯ tests/unit/food-picker.test.js (0 test)

⎯⎯⎯⎯⎯⎯ Failed Suites 1 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/unit/food-picker.test.js [ tests/unit/food-picker.test.js ]
Error: Failed to resolve import "../../src/js/views/food-picker.js" from "tests/unit/food-picker.test.js". Does the file exist?
  Plugin: vite:import-analysis
  File: C:/Dev-Projects/todos.webapp/.plan/work/T0340-show-the-same-food-picker-in-the-quick/tests/unit/food-picker.test.js:3:34
  1  |  // @vitest-environment happy-dom
  2  |  import { expect, it } from 'vitest';
  3  |  import { createFoodPicker } from '../../src/js/views/food-picker.js';
     |                                    ^
  4  |  
  5  |  it('adds a chosen food only when Add is pressed', () => {
 ❯ TransformPluginContext._formatLog ../../../node_modules/vite/dist/node/chunks/node.js:8803:39
 ❯ TransformPluginContext.error ../../../node_modules/vite/dist/node/chunks/node.js:8800:14
 ❯ resolveId ../../../node_modules/vite/dist/node/chunks/node.js:26594:18
 ❯ ../../../node_modules/vite/dist/node/chunks/node.js:26693:23
 ❯ TransformPluginContext.transform ../../../node_modules/vite/dist/node/chunks/node.js:26666:4
 ❯ EnvironmentPluginContainer.transform ../../../node_modules/vite/dist/node/chunks/node.js:8582:14
 ❯ loadAndTransform ../../../node_modules/vite/dist/node/chunks/node.js:20155:26

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯


 Test Files  1 failed (1)
      Tests  no tests
   Start at  17:39:49
   Duration  982ms (environment 93%, transform 5%, setup 1%, worker 1%)
```

Command: `npx vitest run tests/unit/food-picker.test.js tests/unit/quick-log.test.js tests/unit/task-editor.test.js`  
Exit code: 0
```text
 Test Files  3 passed (3)
      Tests  174 passed (174)
   Start at  17:41:52
   Duration  15.46s (tests 72%, environment 25%, transform 2%, import 1%)
```

Command: `npm run check:sw`  
Exit code: 0
```text
> todos-webapp@0.7.3-pre check:sw
> node scripts/check-sw-version.mjs

OK: 174 precached files match VERSION 2026-12-01.30.
```

Baseline browser regression: `$env:FOOD_BASELINE='1'; npx playwright test tests/e2e/quick-log-food.spec.js --timeout=10000`  
Exit code: 1. The temporary route served the original quick-log module from the parent of the checkpoint.
```text
  ✘  1 [chromium] › tests\e2e\quick-log-food.spec.js:5:1 › logs a food snapshot and shows it in history (10.2s)


  1) [chromium] › tests\e2e\quick-log-food.spec.js:5:1 › logs a food snapshot and shows it in history 

    Test timeout of 10000ms exceeded.

    Error: locator.boundingBox: Test timeout of 10000ms exceeded.
    Call log:
      - waiting for locator('.task-row').filter({ hasText: 'Calories' }).locator('.quick-log').getByRole('button', { name: '↓ Add' })


      45 |     const unitBox = await quick.getByLabel('Unit').boundingBox();
      46 |     const quantityBox = await quick.getByLabel('Quantity').boundingBox();
    > 47 |     const addBox = await quick.getByRole('button', { name: '↓ Add' }).boundingBox();
         |                                                                       ^
      48 |     assertTopAligned(unitBox, quantityBox);
      49 |     if (width === 1280) {
      50 |       assertTopAligned(await quick.getByRole('combobox', { name: 'Food' }).boundingBox(), unitBox);
        at C:\Dev-Projects\todos.webapp\.plan\work\T0340-show-the-same-food-picker-in-the-quick\tests\e2e\quick-log-food.spec.js:47:71

    Error Context: test-results\quick-log-food-logs-a-food-snapshot-and-shows-it-in-history-chromium\error-context.md

    attachment #2: trace (application/zip) ─────────────────────────────────────────────────────────
    test-results\quick-log-food-logs-a-food-snapshot-and-shows-it-in-history-chromium\trace.zip
    Usage:

        npx playwright show-trace test-results\quick-log-food-logs-a-food-snapshot-and-shows-it-in-history-chromium\trace.zip

    ────────────────────────────────────────────────────────────────────────────────────────────────

  1 failed
    [chromium] › tests\e2e\quick-log-food.spec.js:5:1 › logs a food snapshot and shows it in history 
```

Command: `npx vitest run tests/unit/food-picker.test.js tests/unit/quick-log.test.js tests/unit/task-editor.test.js`  
Exit code: 0
```text
 Test Files  3 passed (3)
      Tests  175 passed (175)
   Start at  18:06:46
   Duration  13.52s (tests 80%, environment 17%, transform 2%, import 1%)
```

Command: `npx playwright test tests/e2e/quick-log-food.spec.js tests/e2e/task-editor.spec.js tests/e2e/wireframes.spec.js`  
Exit code: 0
```text
[... 72 lines omitted ...]
  ✓  47 [chromium] › tests\e2e\wireframes.spec.js:91:3 › sync-log draws every state on a phone and a desktop, in light and dark (4.8s)
  ✓  53 [chromium] › tests\e2e\wireframes.spec.js:155:1 › links and tabs inside a preview move between the screens, like the app (1.9s)

  53 passed (1.0m)
```

Command: `lint-markdown check CHANGELOG.md docs/specs/ui-design.md docs/specs/visual-style-guide.md`  
Exit code: 1. These issues occur in unchanged lines.
```text
CHANGELOG.md:4:38: MD018 [valid-external-links] External link 'https://github.com/gpellicciotta/dev-guidelines/blob/main/guidelines/change-management-guidelines.md' failed validation: HTTP 404
CHANGELOG.md:70:62: MD019 [file-references-as-links] Bare file path 'core/progress.js' names no existing file; format it as a code span
CHANGELOG.md:84:83: MD019 [file-references-as-links] Repository file reference 'playwright.browsers.config.js' in prose must be formatted as markdown link [filename](path)
CHANGELOG.md:116:73: MD019 [file-references-as-links] Repository file reference 'src/js/ui/dom.js' in prose must be formatted as markdown link [filename](path)
CHANGELOG.md:125:335: MD019 [file-references-as-links] Repository file reference 'NOTICE.md' in prose must be formatted as markdown link [filename](path)
docs\specs\visual-style-guide.md:9:72: MD014 [valid-relative-links] Relative link '../../../support.webapp/README.md' does not resolve to an existing file on disk
**[WARN]**  Found 6 lint issues across 3 files.
**[ERROR]** Finished lint-markdown check in 0.8s with status: failed
```

Screenshots were captured with Playwright, serving the parent checkpoint's original modules and styles for the baseline.
Both forms and the gallery were captured in light and dark themes at phone and desktop widths.
The capture checked HTTP 200, console errors, exceptions, failed requests, and gallery horizontal overflow.

- Quick log: [before phone light](before-quick-390-light.png), [after phone light](after-quick-390-light.png), [before phone dark](before-quick-390-dark.png), [after phone dark](after-quick-390-dark.png).
- Quick log: [before desktop light](before-quick-1280-light.png), [after desktop light](after-quick-1280-light.png), [before desktop dark](before-quick-1280-dark.png), [after desktop dark](after-quick-1280-dark.png).
- Editor: [before phone light](before-editor-390-light.png), [after phone light](after-editor-390-light.png), [before phone dark](before-editor-390-dark.png), [after phone dark](after-editor-390-dark.png).
- Editor: [before desktop light](before-editor-1280-light.png), [after desktop light](after-editor-1280-light.png), [before desktop dark](before-editor-1280-dark.png), [after desktop dark](after-editor-1280-dark.png).
- Gallery: [before phone light](before-gallery-390-light.png), [after phone light](after-gallery-390-light.png), [before phone dark](before-gallery-390-dark.png), [after phone dark](after-gallery-390-dark.png).
- Gallery: [before desktop light](before-gallery-1440-light.png), [after desktop light](after-gallery-1440-light.png), [before desktop dark](before-gallery-1440-dark.png), [after desktop dark](after-gallery-1440-dark.png).

Command: `npx vitest run tests/unit/food-picker.test.js tests/unit/quick-log.test.js tests/unit/task-editor.test.js` (output redirected to `review-1-unit-output.txt`)  
Exit code: 0
```text

 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0340-show-the-same-food-picker-in-the-quick


 Test Files  3 passed (3)
      Tests  176 passed (176)
   Start at  18:40:38
   Duration  14.64s (tests 82%, environment 15%, transform 1%, import 1%)

```

Command: `npx playwright test tests/e2e/quick-log-food.spec.js tests/e2e/task-editor.spec.js tests/e2e/wireframes.spec.js` (output redirected to `review-1-browser-output.txt`)  
Exit code: 0
```text
[... 72 lines omitted ...]
  ✓  52 [chromium] › tests\e2e\wireframes.spec.js:139:1 › a link to a screen shows the top of the page on a desktop, and the screen itself on a phone (1.3s)
  ✓  53 [chromium] › tests\e2e\wireframes.spec.js:155:1 › links and tabs inside a preview move between the screens, like the app (1.4s)

  53 passed (58.1s)
```

Command: `npx playwright test tests/e2e/wireframes.spec.js` (output redirected to `review-1-wireframes-output.txt`)  
Exit code: 0
```text
[... 44 lines omitted ...]
  ✓  24 [chromium] › tests\e2e\wireframes.spec.js:139:1 › a link to a screen shows the top of the page on a desktop, and the screen itself on a phone (1.6s)
  ✓  25 [chromium] › tests\e2e\wireframes.spec.js:155:1 › links and tabs inside a preview move between the screens, like the app (1.6s)

  25 passed (24.1s)
```
