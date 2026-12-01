## Walkthrough & Validation

Baseline and current screenshots: [390 light before](before-390-light.png), [390 light after](after-390-light.png),
[1280 light before](before-1280-light.png), [1280 light after](after-1280-light.png),
[390 dark before](before-390-dark.png), [390 dark after](after-390-dark.png),
[1280 dark before](before-1280-dark.png), [1280 dark after](after-1280-dark.png).
The after images show the suggestions clipped below the viewport.

`npx vitest run tests/unit/quick-add.test.js tests/unit/add-bar.test.js` (exit 0):

```text
 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0349-offer-list-name-completion-in-the-add-field


 Test Files  2 passed (2)
      Tests  62 passed (62)
   Start at  00:32:43
   Duration  2.72s (environment 57%, tests 29%, transform 7%, import 5%, setup 1%, worker 1%)
```

`npx playwright test tests/e2e/add-bar-lists.spec.js` (exit 0):

```text
[... 16 lines omitted ...]
  ✓  1 [chromium] › tests\e2e\add-bar-lists.spec.js:5:3 › completes list names at 390px (2.2s)
  ✓  2 [chromium] › tests\e2e\add-bar-lists.spec.js:5:3 › completes list names at 1280px (2.3s)

  2 passed (4.1s)
```

Playwright scrolled the options into view, so this passing test did not detect the clipped initial presentation.
