## Walkthrough & Validation

Before implementation, `npx vitest run tests/unit/foods-view.test.js tests/unit/foods.test.js` exited 1:

```text
[... 3 lines omitted ...]
 ❯ tests/unit/foods.test.js (6 tests | 1 failed) 42ms
   ❯ food store (6)
     × accepts a food without units 6ms
 ❯ tests/unit/foods-view.test.js (3 tests | 1 failed) 119ms
   ❯ foods screen (3)
     × renders aligned unit lines and creates a food from search 33ms
[... 3 lines omitted ...]
 FAIL  tests/unit/foods-view.test.js > foods screen > renders aligned unit lines and creates a food from search
TypeError: Cannot read properties of null (reading 'textContent')
[... 10 lines omitted ...]
 FAIL  tests/unit/foods.test.js > food store > accepts a food without units
TypeError: Cannot read properties of undefined (reading 'units')
[... 11 lines omitted ...]
 Test Files  2 failed (2)
      Tests  2 failed | 7 passed (9)
[... 3 lines omitted ...]
```

Before implementation, `npx playwright test tests/e2e/foods.spec.js --grep "aligns food units" --timeout 5000` exited 1:

```text
  1) [chromium] › tests\e2e\foods.spec.js:4:3 › aligns food units and adds from search at 390px ────

    Test timeout of 5000ms exceeded.

    Error: expect(locator).toHaveCount(expected) failed

    Locator:  locator('.food-row__kcal')
    Expected: 2
    Received: 0
[... 31 lines omitted ...]
  2) [chromium] › tests\e2e\foods.spec.js:4:3 › aligns food units and adds from search at 1280px ───

    Test timeout of 5000ms exceeded.

    Error: expect(locator).toHaveCount(expected) failed

    Locator:  locator('.food-row__kcal')
    Expected: 2
    Received: 0
```

`npm test` exited 0:

```text
 Test Files  81 passed (81)
      Tests  2266 passed (2266)
   Start at  11:02:43
   Duration  27.19s (tests 50%, environment 38%, import 8%, transform 2%, worker 1%, setup 1%)
```

`npx playwright test tests/e2e/foods.spec.js tests/e2e/wireframes.spec.js` exited 0:

```text
  30 passed (22.4s)
```

`npm run lint` exited 0:

```text
> todos-webapp@0.7.3-pre lint
> eslint .
```

`npm run check:sw` exited 0:

```text
> todos-webapp@0.7.3-pre check:sw
> node scripts/check-sw-version.mjs

OK: 172 precached files match VERSION 2026-12-01.18.
```

`lint-markdown check CHANGELOG.md docs/specs/foods-format.md docs/specs/ui-design.md` exited 1 on existing changelog issues:

```text
CHANGELOG.md:4:38: MD018 [valid-external-links] External link 'https://github.com/gpellicciotta/dev-guidelines/blob/main/guidelines/change-management-guidelines.md' failed validation: HTTP 404
CHANGELOG.md:64:62: MD019 [file-references-as-links] Bare file path 'core/progress.js' names no existing file; format it as a code span
CHANGELOG.md:78:83: MD019 [file-references-as-links] Repository file reference 'playwright.browsers.config.js' in prose must be formatted as markdown link [filename](path)
CHANGELOG.md:110:73: MD019 [file-references-as-links] Repository file reference 'src/js/ui/dom.js' in prose must be formatted as markdown link [filename](path)
CHANGELOG.md:119:335: MD019 [file-references-as-links] Repository file reference 'NOTICE.md' in prose must be formatted as markdown link [filename](path)
**[WARN]**  Found 5 lint issues across 3 files.
**[ERROR]** Finished lint-markdown check in 0.5s with status: failed
```

Screenshots were captured before and after at 390 and 1280 pixels in both themes.
The after capture checked HTTP 200, console errors, exceptions, and failed or error responses.

Merge verification: `npm run lint` exited 0:

```text
> todos-webapp@0.7.3-pre lint
> eslint .
```

Merge verification: `npm run check:sw` exited 0:

```text
> todos-webapp@0.7.3-pre check:sw
> node scripts/check-sw-version.mjs

OK: 172 precached files match VERSION 2026-12-01.19.
```

Merge verification: `plan tasks validate --completion T0338` exited 0:

```text
All 1 task file passed validation.
```

Review rework: `npm run lint` exited 0:

```text
> todos-webapp@0.7.3-pre lint
> eslint .
```

Review rework: `npm run check:sw` exited 0:

```text
> todos-webapp@0.7.3-pre check:sw
> node scripts/check-sw-version.mjs

OK: 172 precached files match VERSION 2026-12-01.19.
```

`lint-markdown check docs/specs/ui-design.md` exited 0:

```text
All 1 markdown files passed linting.
```

### npx playwright test tests/e2e/foods.spec.js --grep "empty food icon|no food match|food add field|food count" --timeout 4000 (exit 1)
```text
[WebServer] (node:19216) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
[WebServer] (Use `node --trace-warnings ...` to show where the warning was created)

Running 4 tests using 4 workers

(node:35108) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:34576) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:26256) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:28276) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:35108) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:26256) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:34576) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:28276) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✘  2 [chromium] › tests\e2e\foods.spec.js:11:1 › no food match has no icon (4.9s)
  ✘  4 [chromium] › tests\e2e\foods.spec.js:28:1 › food count follows task add bar responsive visibility (4.5s)
  ✘  3 [chromium] › tests\e2e\foods.spec.js:22:1 › food add field uses the task add field type (4.9s)
  ✘  1 [chromium] › tests\e2e\foods.spec.js:3:1 › empty food icon is outlined (4.9s)


  1) [chromium] › tests\e2e\foods.spec.js:3:1 › empty food icon is outlined ────────────────────────

    Test timeout of 4000ms exceeded.

    Error: expect(locator).toHaveCSS(expected) failed

    Locator:  locator('.empty-state__icon')
    Expected: "none"
    Received: "rgb(0, 0, 0)"

    Call log:
      - Expect "toHaveCSS" locator('.empty-state__icon') with timeout 5000ms
      - waiting for locator('.empty-state__icon')
```

```text
        9 × locator resolved to <svg focusable="false" aria-hidden="true" class="empty-state__icon">…</svg>
          - unexpected value "rgb(0, 0, 0)"
      - Test timeout of 4000ms exceeded.


       6 |   const icon = page.locator('.empty-state__icon');
       7 |   await expect(icon).toBeVisible();
    >  8 |   await expect(icon).toHaveCSS('fill', 'none');
         |                      ^
       9 | });
      10 |
      11 | test('no food match has no icon', async ({ page }) => {
        at C:\Dev-Projects\todos.webapp\.plan\work\T0338-rebuild-the-food-catalogue-screen-with-aligned-unit\tests\e2e\foods.spec.js:8:22

    Error Context: test-results\foods-empty-food-icon-is-outlined-chromium\error-context.md

    attachment #2: trace (application/zip) ─────────────────────────────────────────────────────────
    test-results\foods-empty-food-icon-is-outlined-chromium\trace.zip
    Usage:

        npx playwright show-trace test-results\foods-empty-food-icon-is-outlined-chromium\trace.zip

    ────────────────────────────────────────────────────────────────────────────────────────────────

  2) [chromium] › tests\e2e\foods.spec.js:11:1 › no food match has no icon ─────────────────────────

    Test timeout of 4000ms exceeded.

    Error: expect(locator).toBeHidden() failed

    Locator:  locator('.empty-state__icon')
    Expected: hidden
    Received: visible

    Call log:
      - Expect "toBeHidden" locator('.empty-state__icon') with timeout 5000ms
      - waiting for locator('.empty-state__icon')
        7 × locator resolved to <svg focusable="false" aria-hidden="true" class="empty-state__icon">…</svg>
          - unexpected value "visible"
      - Test timeout of 4000ms exceeded.
```

```text


      17 |   await page.getByLabel('Search or add a food').fill('Pear');
      18 |   await expect(page.getByText('Press Add to create it.')).toBeVisible();
    > 19 |   await expect(page.locator('.empty-state__icon')).toBeHidden();
         |                                                    ^
      20 | });
      21 |
      22 | test('food add field uses the task add field type', async ({ page }) => {
        at C:\Dev-Projects\todos.webapp\.plan\work\T0338-rebuild-the-food-catalogue-screen-with-aligned-unit\tests\e2e\foods.spec.js:19:52

    Error Context: test-results\foods-no-food-match-has-no-icon-chromium\error-context.md

    attachment #2: trace (application/zip) ─────────────────────────────────────────────────────────
    test-results\foods-no-food-match-has-no-icon-chromium\trace.zip
    Usage:

        npx playwright show-trace test-results\foods-no-food-match-has-no-icon-chromium\trace.zip

    ────────────────────────────────────────────────────────────────────────────────────────────────

  3) [chromium] › tests\e2e\foods.spec.js:22:1 › food add field uses the task add field type ───────

    Test timeout of 4000ms exceeded.

    Error: expect(locator).toHaveAttribute(expected) failed

    Locator:  getByLabel('Search or add a food')
    Expected: "text"
    Received: "search"

    Call log:
      - Expect "toHaveAttribute" getByLabel('Search or add a food') with timeout 5000ms
      - waiting for getByLabel('Search or add a food')
        9 × locator resolved to <input type="search" maxlength="100" class="field__control" aria-label="Search or add a food" placeholder="Search or add a food"/>
          - unexpected value "search"
      - Test timeout of 4000ms exceeded.


      23 |   await page.addInitScript(() => localStorage.setItem('todos.food-catalogue', 'true'));
```

```text
      24 |   await page.goto('/#/foods');
    > 25 |   await expect(page.getByLabel('Search or add a food')).toHaveAttribute('type', 'text');
         |                                                         ^
      26 | });
      27 |
      28 | test('food count follows task add bar responsive visibility', async ({ page }) => {
        at C:\Dev-Projects\todos.webapp\.plan\work\T0338-rebuild-the-food-catalogue-screen-with-aligned-unit\tests\e2e\foods.spec.js:25:57

    Error Context: test-results\foods-food-add-field-uses-the-task-add-field-type-chromium\error-context.md

    attachment #2: trace (application/zip) ─────────────────────────────────────────────────────────
    test-results\foods-food-add-field-uses-the-task-add-field-type-chromium\trace.zip
    Usage:

        npx playwright show-trace test-results\foods-food-add-field-uses-the-task-add-field-type-chromium\trace.zip

    ────────────────────────────────────────────────────────────────────────────────────────────────

  4) [chromium] › tests\e2e\foods.spec.js:28:1 › food count follows task add bar responsive visibility 

    Test timeout of 4000ms exceeded.

    Error: expect(locator).toBeHidden() failed

    Locator:  locator('.info-line')
    Expected: hidden
    Received: visible

    Call log:
      - Expect "toBeHidden" locator('.info-line') with timeout 5000ms
      - waiting for locator('.info-line')
        10 × locator resolved to <div class="info-line">…</div>
           - unexpected value "visible"
      - Test timeout of 4000ms exceeded.


      31 |   await page.goto('/#/foods');
      32 |   const count = page.locator('.info-line');
    > 33 |   await expect(count).toBeHidden();
         |                       ^
```

```text
      34 |   await page.setViewportSize({ width: 1280, height: 800 });
      35 |   await expect(count).toBeVisible();
      36 | });
        at C:\Dev-Projects\todos.webapp\.plan\work\T0338-rebuild-the-food-catalogue-screen-with-aligned-unit\tests\e2e\foods.spec.js:33:23

    Error Context: test-results\foods-food-count-follows-task-add-bar-responsive-visibility-chromium\error-context.md

    attachment #2: trace (application/zip) ─────────────────────────────────────────────────────────
    test-results\foods-food-count-follows-task-add-bar-responsive-visibility-chromium\trace.zip
    Usage:

        npx playwright show-trace test-results\foods-food-count-follows-task-add-bar-responsive-visibility-chromium\trace.zip

    ────────────────────────────────────────────────────────────────────────────────────────────────

  4 failed
    [chromium] › tests\e2e\foods.spec.js:3:1 › empty food icon is outlined ─────────────────────────
    [chromium] › tests\e2e\foods.spec.js:11:1 › no food match has no icon ──────────────────────────
    [chromium] › tests\e2e\foods.spec.js:22:1 › food add field uses the task add field type ────────
    [chromium] › tests\e2e\foods.spec.js:28:1 › food count follows task add bar responsive visibility 
```

### npx vitest run tests/unit/foods-view.test.js (exit 1)
```text

 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0338-rebuild-the-food-catalogue-screen-with-aligned-unit

 ❯ tests/unit/foods-view.test.js (4 tests | 1 failed) 84ms
   ❯ foods screen (4)
     × uses the outlined empty icon only when the catalogue is empty 28ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/unit/foods-view.test.js > foods screen > uses the outlined empty icon only when the catalogue is empty
AssertionError: expected false to be true // Object.is equality

- Expected
+ Received

- true
+ false

 ❯ tests/unit/foods-view.test.js:13:45
     11|     const view = mountFoods(root, {});
     12|     const icon = root.querySelector('.empty-state__icon');
     13|     expect(icon.classList.contains('icon')).toBe(true);
       |                                             ^
     14|     expect(icon.hidden).toBe(false);
     15|     createFood({ name: 'Apple', units: [] });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯


 Test Files  1 failed (1)
      Tests  1 failed | 3 passed (4)
   Start at  12:49:55
   Duration  1.54s (environment 77%, transform 10%, tests 7%, import 5%, setup 1%, worker 1%)

```

### npm test (exit 0)
```text

> todos-webapp@0.7.3-pre test
> vitest run


 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0338-rebuild-the-food-catalogue-screen-with-aligned-unit


 Test Files  81 passed (81)
      Tests  2267 passed (2267)
   Start at  12:51:12
   Duration  29.17s (tests 49%, environment 39%, import 8%, transform 2%, worker 1%, setup 1%)

    Isolate  81 workers spawned · ~1.22s startup each (spawn + environment, per file)
             at least ~12.87s faster with isolate: false — reuses workers across files instead of one per file

```

### npx playwright test tests/e2e/foods.spec.js tests/e2e/wireframes.spec.js (exit 0)
```text
[WebServer] (node:8544) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
[WebServer] (Use `node --trace-warnings ...` to show where the warning was created)

Running 34 tests using 4 workers

(node:10096) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:19636) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:26072) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:26088) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:10096) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:19636) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:26072) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:26088) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✓   4 [chromium] › tests\e2e\foods.spec.js:22:1 › food add field uses the task add field type (2.6s)
  ✓   3 [chromium] › tests\e2e\foods.spec.js:28:1 › food count follows task add bar responsive visibility (2.7s)
  ✓   2 [chromium] › tests\e2e\foods.spec.js:11:1 › no food match has no icon (3.5s)
  ✓   1 [chromium] › tests\e2e\foods.spec.js:3:1 › empty food icon is outlined (4.8s)
  ✓   7 [chromium] › tests\e2e\foods.spec.js:62:1 › requires the food catalogue setting for navigation (2.7s)
  ✓   5 [chromium] › tests\e2e\foods.spec.js:39:3 › aligns food units and adds from search at 390px (3.9s)
  ✓   6 [chromium] › tests\e2e\foods.spec.js:39:3 › aligns food units and adds from search at 1280px (4.0s)
  ✓   8 [chromium] › tests\e2e\foods.spec.js:80:1 › manages foods from navigation (3.0s)
  ✓  10 [chromium] › tests\e2e\wireframes.spec.js:91:3 › first-launch draws every state on a phone and a desktop, in light and dark (1.6s)
  ✓  12 [chromium] › tests\e2e\wireframes.spec.js:91:3 › user-menu draws every state on a phone and a desktop, in light and dark (2.9s)
  ✓   9 [chromium] › tests\e2e\foods.spec.js:105:1 › imports counters foods and exports a round trip (5.1s)
  ✓  11 [chromium] › tests\e2e\wireframes.spec.js:91:3 › all-tasks draws every state on a phone and a desktop, in light and dark (4.1s)
  ✓  13 [chromium] › tests\e2e\wireframes.spec.js:91:3 › list draws every state on a phone and a desktop, in light and dark (2.9s)
  ✓  15 [chromium] › tests\e2e\wireframes.spec.js:91:3 › lists-many draws every state on a phone and a desktop, in light and dark (1.6s)
  ✓  14 [chromium] › tests\e2e\wireframes.spec.js:91:3 › view-options draws every state on a phone and a desktop, in light and dark (2.3s)
  ✓  17 [chromium] › tests\e2e\wireframes.spec.js:91:3 › lists-find draws every state on a phone and a desktop, in light and dark (2.3s)
  ✓  16 [chromium] › tests\e2e\wireframes.spec.js:91:3 › lists draws every state on a phone and a desktop, in light and dark (2.8s)
  ✓  19 [chromium] › tests\e2e\wireframes.spec.js:91:3 › task-editor-notes draws every state on a phone and a desktop, in light and dark (2.2s)
  ✓  20 [chromium] › tests\e2e\wireframes.spec.js:91:3 › task-editor-configuration draws every state on a phone and a desktop, in light and dark (1.7s)
```

```text
  ✓  21 [chromium] › tests\e2e\wireframes.spec.js:91:3 › task-editor-history draws every state on a phone and a desktop, in light and dark (2.8s)
  ✓  18 [chromium] › tests\e2e\wireframes.spec.js:91:3 › task-editor draws every state on a phone and a desktop, in light and dark (4.4s)
  ✓  22 [chromium] › tests\e2e\wireframes.spec.js:91:3 › quick-log draws every state on a phone and a desktop, in light and dark (2.8s)
  ✓  23 [chromium] › tests\e2e\wireframes.spec.js:91:3 › foods draws every state on a phone and a desktop, in light and dark (4.0s)
  ✓  26 [chromium] › tests\e2e\wireframes.spec.js:91:3 › settings draws every state on a phone and a desktop, in light and dark (2.4s)
  ✓  27 [chromium] › tests\e2e\wireframes.spec.js:91:3 › help draws every state on a phone and a desktop, in light and dark (1.5s)
  ✓  25 [chromium] › tests\e2e\wireframes.spec.js:91:3 › recycle-bin draws every state on a phone and a desktop, in light and dark (4.5s)
  ✓  28 [chromium] › tests\e2e\wireframes.spec.js:91:3 › sync-log draws every state on a phone and a desktop, in light and dark (2.3s)
  ✓  24 [chromium] › tests\e2e\wireframes.spec.js:91:3 › list-editor draws every state on a phone and a desktop, in light and dark (6.3s)
  ✓  29 [chromium] › tests\e2e\wireframes.spec.js:91:3 › connect draws every state on a phone and a desktop, in light and dark (2.0s)
  ✓  32 [chromium] › tests\e2e\wireframes.spec.js:122:1 › the page itself fits a phone and a desktop, and its size switch shows one preview (1.5s)
  ✓  31 [chromium] › tests\e2e\wireframes.spec.js:91:3 › nav-rail draws every state on a phone and a desktop, in light and dark (2.0s)
  ✓  33 [chromium] › tests\e2e\wireframes.spec.js:139:1 › a link to a screen shows the top of the page on a desktop, and the screen itself on a phone (1.7s)
  ✓  30 [chromium] › tests\e2e\wireframes.spec.js:91:3 › import draws every state on a phone and a desktop, in light and dark (3.6s)
  ✓  34 [chromium] › tests\e2e\wireframes.spec.js:155:1 › links and tabs inside a preview move between the screens, like the app (1.6s)

  34 passed (29.3s)
```

### npx playwright test tests/e2e/food-review-capture.spec.js (exit 0)
```text
[WebServer] (node:28372) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
[WebServer] (Use `node --trace-warnings ...` to show where the warning was created)

Running 1 test using 1 worker

(node:33484) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:33484) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✓  1 [chromium] › tests\e2e\food-review-capture.spec.js:3:1 › capture food catalogue review states (4.2s)

  1 passed (6.1s)
```

### Merge verification: npm test (exit 0)
```text

> todos-webapp@0.7.3-pre test
> vitest run


 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0338-rebuild-the-food-catalogue-screen-with-aligned-unit


 Test Files  82 passed (82)
      Tests  2272 passed (2272)
   Start at  13:25:13
   Duration  29.28s (tests 53%, environment 36%, import 7%, transform 2%, worker 1%, setup 1%)

    Isolate  82 workers spawned · ~1.14s startup each (spawn + environment, per file)
             at least ~12.21s faster with isolate: false — reuses workers across files instead of one per file

```

### Merge verification: npx playwright test tests/e2e/foods.spec.js tests/e2e/wireframes.spec.js tests/e2e/gallery-chrome.spec.js (exit 0)
```text
[WebServer] (node:26848) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
[WebServer] (Use `node --trace-warnings ...` to show where the warning was created)

Running 53 tests using 4 workers

(node:23648) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:27704) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:11420) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:24848) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:23648) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:27704) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:11420) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:24848) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✓   1 [chromium] › tests\e2e\foods.spec.js:3:1 › empty food icon is outlined (1.8s)
  ✓   3 [chromium] › tests\e2e\foods.spec.js:28:1 › food count follows task add bar responsive visibility (2.3s)
  ✓   4 [chromium] › tests\e2e\foods.spec.js:22:1 › food add field uses the task add field type (2.5s)
  ✓   5 [chromium] › tests\e2e\foods.spec.js:39:3 › aligns food units and adds from search at 390px (2.3s)
  ✓   6 [chromium] › tests\e2e\foods.spec.js:39:3 › aligns food units and adds from search at 1280px (2.0s)
  ✓   7 [chromium] › tests\e2e\foods.spec.js:62:1 › requires the food catalogue setting for navigation (3.1s)
  ✓   8 [chromium] › tests\e2e\foods.spec.js:80:1 › manages foods from navigation (3.4s)
  ✓   9 [chromium] › tests\e2e\foods.spec.js:105:1 › imports counters foods and exports a round trip (3.0s)
  ✓  12 [chromium] › tests\e2e\gallery-chrome.spec.js:64:5 › chrome sections render at 1440 px in the light theme (2.3s)
  ✓   2 [chromium] › tests\e2e\foods.spec.js:11:1 › no food match has no icon (10.1s)
  ✓  11 [chromium] › tests\e2e\gallery-chrome.spec.js:64:5 › chrome sections render at 390 px in the dark theme (2.7s)
  ✓  10 [chromium] › tests\e2e\gallery-chrome.spec.js:64:5 › chrome sections render at 390 px in the light theme (4.4s)
  ✓  15 [chromium] › tests\e2e\gallery-chrome.spec.js:116:1 › the account menu button is a circle in every state, holding an avatar face (2.1s)
  ✓  14 [chromium] › tests\e2e\gallery-chrome.spec.js:103:1 › every sync state has its own icon and label, plus the unseen entries dot (2.3s)
  ✓  13 [chromium] › tests\e2e\gallery-chrome.spec.js:64:5 › chrome sections render at 1440 px in the dark theme (2.8s)
  ✓  17 [chromium] › tests\e2e\gallery-chrome.spec.js:165:1 › the in-view dialog specimen fills its stage with no radius or shadow, under a ruled header (1.6s)
  ✓  16 [chromium] › tests\e2e\gallery-chrome.spec.js:143:1 › the floating button is a signal circle with a plus, a shadow, and a target of at least 44 px (3.0s)
  ✓  18 [chromium] › tests\e2e\gallery-chrome.spec.js:187:1 › the syncing icon spins only without reduced motion (1.8s)
  ✓  19 [chromium] › tests\e2e\gallery-chrome.spec.js:196:1 › navigation marks the current route with aria-current in the sidebar and the bottom bar (2.3s)
```

```text
  ✓  22 [chromium] › tests\e2e\gallery-chrome.spec.js:253:3 › interactive chrome specimens are at least 44 by 44 px at 390 px (1.6s)
  ✓  20 [chromium] › tests\e2e\gallery-chrome.spec.js:214:1 › the current nav item keeps hover and active feedback and its edge on the inline start (2.2s)
  ✓  21 [chromium] › tests\e2e\gallery-chrome.spec.js:236:1 › the sync dot ring matches the ground under the indicator (2.4s)
  ✓  24 [chromium] › tests\e2e\gallery-chrome.spec.js:253:3 › interactive chrome specimens are at least 44 by 44 px at 1440 px (1.4s)
  ✓  26 [chromium] › tests\e2e\gallery-chrome.spec.js:315:1 › every chrome component section shows a forced focus-visible specimen with a focus ring (1.7s)
  ✓  27 [chromium] › tests\e2e\gallery-chrome.spec.js:330:3 › task editor fields keep top-aligned labels and a shared control column at 390 px (1.6s)
  ✓  28 [chromium] › tests\e2e\gallery-chrome.spec.js:330:3 › task editor fields keep top-aligned labels and a shared control column at 1440 px (2.3s)
  ✓  29 [chromium] › tests\e2e\wireframes.spec.js:91:3 › first-launch draws every state on a phone and a desktop, in light and dark (1.7s)
  ✓  30 [chromium] › tests\e2e\wireframes.spec.js:91:3 › all-tasks draws every state on a phone and a desktop, in light and dark (2.7s)
  ✓  31 [chromium] › tests\e2e\wireframes.spec.js:91:3 › user-menu draws every state on a phone and a desktop, in light and dark (2.8s)
  ✓  33 [chromium] › tests\e2e\wireframes.spec.js:91:3 › view-options draws every state on a phone and a desktop, in light and dark (2.2s)
  ✓  23 [chromium] › tests\e2e\gallery-chrome.spec.js:280:3 › every keyboard stop in the chrome sections shows a focus ring at 390 px (12.1s)
  ✓  32 [chromium] › tests\e2e\wireframes.spec.js:91:3 › list draws every state on a phone and a desktop, in light and dark (3.4s)
  ✓  25 [chromium] › tests\e2e\gallery-chrome.spec.js:280:3 › every keyboard stop in the chrome sections shows a focus ring at 1440 px (11.7s)
  ✓  34 [chromium] › tests\e2e\wireframes.spec.js:91:3 › lists draws every state on a phone and a desktop, in light and dark (2.1s)
  ✓  35 [chromium] › tests\e2e\wireframes.spec.js:91:3 › lists-find draws every state on a phone and a desktop, in light and dark (1.9s)
  ✓  36 [chromium] › tests\e2e\wireframes.spec.js:91:3 › lists-many draws every state on a phone and a desktop, in light and dark (1.4s)
  ✓  38 [chromium] › tests\e2e\wireframes.spec.js:91:3 › task-editor-notes draws every state on a phone and a desktop, in light and dark (1.9s)
  ✓  39 [chromium] › tests\e2e\wireframes.spec.js:91:3 › task-editor-configuration draws every state on a phone and a desktop, in light and dark (1.3s)
  ✓  37 [chromium] › tests\e2e\wireframes.spec.js:91:3 › task-editor draws every state on a phone and a desktop, in light and dark (2.6s)
  ✓  40 [chromium] › tests\e2e\wireframes.spec.js:91:3 › task-editor-history draws every state on a phone and a desktop, in light and dark (2.2s)
  ✓  41 [chromium] › tests\e2e\wireframes.spec.js:91:3 › quick-log draws every state on a phone and a desktop, in light and dark (2.4s)
  ✓  43 [chromium] › tests\e2e\wireframes.spec.js:91:3 › list-editor draws every state on a phone and a desktop, in light and dark (2.3s)
  ✓  44 [chromium] › tests\e2e\wireframes.spec.js:91:3 › recycle-bin draws every state on a phone and a desktop, in light and dark (2.1s)
  ✓  42 [chromium] › tests\e2e\wireframes.spec.js:91:3 › foods draws every state on a phone and a desktop, in light and dark (3.9s)
  ✓  46 [chromium] › tests\e2e\wireframes.spec.js:91:3 › help draws every state on a phone and a desktop, in light and dark (1.2s)
  ✓  45 [chromium] › tests\e2e\wireframes.spec.js:91:3 › settings draws every state on a phone and a desktop, in light and dark (2.2s)
  ✓  47 [chromium] › tests\e2e\wireframes.spec.js:91:3 › sync-log draws every state on a phone and a desktop, in light and dark (2.3s)
  ✓  48 [chromium] › tests\e2e\wireframes.spec.js:91:3 › connect draws every state on a phone and a desktop, in light and dark (1.8s)
  ✓  49 [chromium] › tests\e2e\wireframes.spec.js:91:3 › import draws every state on a phone and a desktop, in light and dark (2.0s)
  ✓  50 [chromium] › tests\e2e\wireframes.spec.js:91:3 › nav-rail draws every state on a phone and a desktop, in light and dark (1.9s)
  ✓  51 [chromium] › tests\e2e\wireframes.spec.js:122:1 › the page itself fits a phone and a desktop, and its size switch shows one preview (1.2s)
  ✓  52 [chromium] › tests\e2e\wireframes.spec.js:139:1 › a link to a screen shows the top of the page on a desktop, and the screen itself on a phone (1.2s)
  ✓  53 [chromium] › tests\e2e\wireframes.spec.js:155:1 › links and tabs inside a preview move between the screens, like the app (1.4s)

  53 passed (40.7s)
```

