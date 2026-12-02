## Walkthrough & Validation

Baseline and current screenshots: [390 light before](before-390-light.png), [390 light after](after-390-light.png),
[1280 light before](before-1280-light.png), [1280 light after](after-1280-light.png),
[390 dark before](before-390-dark.png), [390 dark after](after-390-dark.png),
[1280 dark before](before-1280-dark.png), [1280 dark after](after-1280-dark.png).
The after images were recaptured after review and show suggestions above the field.

`npx playwright test tests/e2e/review-screenshots.spec.js` (exit 0; temporary capture test):

```text
  ✓  2 [chromium] › tests\e2e\review-screenshots.spec.js:5:5 › 1280 dark (4.9s)
  ✓  1 [chromium] › tests\e2e\review-screenshots.spec.js:5:5 › 1280 light (5.0s)
  ✓  4 [chromium] › tests\e2e\review-screenshots.spec.js:5:5 › 390 light (6.1s)
  ✓  3 [chromium] › tests\e2e\review-screenshots.spec.js:5:5 › 390 dark (9.7s)

  4 passed (16.6s)
```

Before implementation, `npx vitest run tests/unit/quick-add.test.js tests/unit/add-bar.test.js` exited 1:

```text
 ❯ tests/unit/quick-add.test.js (26 tests | 1 failed) 86ms
   ❯ listQueryAt (1)
     × finds an unclosed unescaped bracket at the caret 12ms
 ❯ tests/unit/add-bar.test.js (36 tests | 1 failed) 675ms
   ❯ createAddBar (35)
     × offers addable lists and completes the active suggestion without adding 18ms
```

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

Round 1 regression: `npx vitest run tests/unit/add-bar.test.js` exited 1 before the fix:

```text
 ❯ tests/unit/add-bar.test.js (40 tests | 2 failed) 597ms
   ❯ createAddBar (39)
     × replaces the rest of the current list name without consuming the next group 15ms
     × skips escaped closing brackets and leaves an unmatched next group intact 4ms
```

The first full rework run executed unit and browser suites concurrently. The unit suite had one 30-second timeout
in the staging test, and the 390 px browser case raced the post-add focus restoration. The browser test now waits
for focus and the empty field before typing again. A sequential unit run also failed an unrelated timing assertion:

```text
 FAIL  tests/unit/query.test.js > performance > filters and sorts 5000 tasks in under 50 ms
AssertionError: took 58.8 ms: expected 58.81699999999955 to be less than 50
```

`npm test -- --maxWorkers=4` (exit 0):

```text
 Test Files  85 passed (85)
      Tests  2318 passed (2318)
   Start at  08:07:22
   Duration  34.35s (tests 46%, environment 41%, import 8%, transform 2%, worker 2%, setup 1%)
```

`npm run test:e2e -- tests/e2e/add-bar-lists.spec.js tests/e2e/all-tasks.spec.js` (exit 0):

```text
  39 passed (54.1s)
```

`npm run lint` (exit 0):

```text
> todos-webapp@1.0.1-pre lint
> eslint .
```

After the placement decision, the final captures show the options above the input:
[390 light](final-390-light.png), [390 dark](final-390-dark.png),
[1280 light](final-1280-light.png), [1280 dark](final-1280-dark.png).

Gallery captures: [390 light before](gallery-before-390-light.png), [390 light after](gallery-after-390-light.png),
[390 dark before](gallery-before-390-dark.png), [390 dark after](gallery-after-390-dark.png),
[1280 light before](gallery-before-1280-light.png), [1280 light after](gallery-after-1280-light.png),
[1280 dark before](gallery-before-1280-dark.png), [1280 dark after](gallery-after-1280-dark.png).

`npm test` (exit 0):

```text
[... 8 lines omitted ...]
 Test Files  85 passed (85)
      Tests  2316 passed (2316)
   Start at  00:51:14
   Duration  46.38s (tests 44%, environment 41%, import 7%, transform 5%, worker 1%, setup 1%)

    Isolate  85 workers spawned · ~2.09s startup each (spawn + environment, per file)
             at least ~23.30s faster with isolate: false — reuses workers across files instead of one per file
```

`npm run test:e2e -- tests/e2e/add-bar-lists.spec.js tests/e2e/all-tasks.spec.js` (exit 0):

```text
[... 65 lines omitted ...]
  39 passed (50.5s)
```

`npx playwright test tests/e2e/add-bar-lists.spec.js` (exit 0), after adding a membership assertion:

```text
[... 13 lines omitted ...]
  ✓  1 [chromium] › tests\e2e\add-bar-lists.spec.js:5:3 › completes list names at 390px (2.0s)
  ✓  2 [chromium] › tests\e2e\add-bar-lists.spec.js:5:3 › completes list names at 1280px (2.2s)

  2 passed (3.8s)
```

`npm run lint` (exit 0):

```text
> todos-webapp@1.0.1-pre lint
> eslint .
```

`lint-markdown check CHANGELOG.md docs/specs/ui-design.md docs/tutorial/getting-started.md docs/tutorial/faq.md` (exit 1):

```text
[... 14 lines omitted ...]
**[WARN]**  Found 14 lint issues across 4 files.
**[ERROR]** Finished lint-markdown check in 1.5s with status: failed
```

These findings concern existing changelog links and paths, and numbered tutorial headings.
