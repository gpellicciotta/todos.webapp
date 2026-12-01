## Walkthrough & Validation

### Red Phase (Failing Tests Before Implementation)

Command: `npx vitest run tests/unit/foods-view.test.js`
Exit code: `1`

```text
 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0344-show-a-link-icon-after-each-food-name

 ❯ tests/unit/foods-view.test.js (11 tests | 3 failed) 125ms
   ❯ foods screen (11)
     ✓ focuses the first empty field when a food has a name 22ms
     ✓ moves saved units with Alt keys and keeps focus on the moved control 18ms
     ✓ inserts a new unit first and focuses its name 4ms
     ✓ saves valid food changes without a save button 6ms
     ✓ uses the outlined empty icon only when the catalogue is empty 9ms
     ✓ renders aligned unit lines and creates a food from search 24ms
     ✓ lists, finds, and shows the empty state 4ms
     ✓ rejects invalid changes, restores units in place, and restores a deleted food 8ms
     × renders a sibling info link icon with tooltip only for foods with an info link 11ms
     × probes an edited info link and shows reachable, unreachable, and timeout results while keeping the link saved 8ms
     × aborts an earlier probe on a second edit and skips probing while offline 9ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 3 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/unit/foods-view.test.js > foods screen > renders a sibling info link icon with tooltip only for foods with an info link
AssertionError: expected null not to be null
 ❯ tests/unit/foods-view.test.js:168:26
[... 14 lines omitted ...]
 FAIL  tests/unit/foods-view.test.js > foods screen > probes an edited info link and shows reachable, unreachable, and timeout results while keeping the link saved
AssertionError: expected null not to be null
 ❯ tests/unit/foods-view.test.js:200:24

 FAIL  tests/unit/foods-view.test.js > foods screen > aborts an earlier probe on a second edit and skips probing while offline
TypeError: Cannot read properties of undefined (reading 'aborted')
 ❯ tests/unit/foods-view.test.js:271:23

 Test Files  1 failed (1)
      Tests  3 failed | 8 passed (11)
```

Command: `npx playwright test tests/e2e/foods.spec.js -g "places the info link icon|opens the info link in a new tab|checks an edited info link"`
Exit code: `1`

```text
Running 4 tests using 4 workers

  ✘  2 [chromium] › tests\e2e\foods.spec.js:293:3 › places the info link icon on the name line with a 44px target and tooltip at 390px (8.6s)
  ✘  3 [chromium] › tests\e2e\foods.spec.js:293:3 › places the info link icon on the name line with a 44px target and tooltip at 1280px (7.9s)
  ✘  4 [chromium] › tests\e2e\foods.spec.js:391:1 › checks an edited info link in the food editor for reachable and unreachable hosts (8.5s)
  ✘  1 [chromium] › tests\e2e\foods.spec.js:365:1 › opens the info link in a new tab without opening the editor, while the row still opens it (30.1s)

  1) [chromium] › tests\e2e\foods.spec.js:293:3 › places the info link icon on the name line with a 44px target and tooltip at 390px 

    Error: expect(locator).toBeVisible() failed

    Locator: locator('.lists-view__rows > li').first().getByRole('link', { name: 'Open the info link of Potatoes' })
    Expected: visible
    Timeout: 5000ms
    Error: element(s) not found
[... 102 lines omitted ...]
  4 failed
    [chromium] › tests\e2e\foods.spec.js:293:3 › places the info link icon on the name line with a 44px target and tooltip at 390px 
    [chromium] › tests\e2e\foods.spec.js:293:3 › places the info link icon on the name line with a 44px target and tooltip at 1280px 
    [chromium] › tests\e2e\foods.spec.js:365:1 › opens the info link in a new tab without opening the editor, while the row still opens it 
    [chromium] › tests\e2e\foods.spec.js:391:1 › checks an edited info link in the food editor for reachable and unreachable hosts 
```

### Green Phase (Verification After Implementation)

Command: `npx vitest run tests/unit/foods-view.test.js`
Exit code: `0`

```text
 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0344-show-a-link-icon-after-each-food-name

 ✓ tests/unit/foods-view.test.js (11 tests) 292ms

 Test Files  1 passed (1)
      Tests  11 passed (11)
   Start at  17:33:21
   Duration  1.85s (environment 71%, tests 19%, transform 6%, import 4%, setup 1%)
```

Command: `npx playwright test tests/e2e/foods.spec.js tests/e2e/wireframes.spec.js`
Exit code: `0`

```text
Running 48 tests using 4 workers

  ✓   3 [chromium] › tests\e2e\foods.spec.js:86:3 › reorders food units at 390px (3.3s)
[... 39 lines omitted ...]
  ✓  20 [chromium] › tests\e2e\foods.spec.js:293:3 › places the info link icon on the name line with a 44px target and tooltip at 390px (2.8s)
  ✓  21 [chromium] › tests\e2e\foods.spec.js:293:3 › places the info link icon on the name line with a 44px target and tooltip at 1280px (3.9s)
  ✓  22 [chromium] › tests\e2e\foods.spec.js:365:1 › opens the info link in a new tab without opening the editor, while the row still opens it (4.6s)
  ✓  23 [chromium] › tests\e2e\foods.spec.js:391:1 › checks an edited info link in the food editor for reachable and unreachable hosts (4.5s)
  ✓  37 [chromium] › tests\e2e\wireframes.spec.js:91:3 › foods draws every state on a phone and a desktop, in light and dark (5.6s)
  ✓  46 [chromium] › tests\e2e\wireframes.spec.js:122:1 › the page itself fits a phone and a desktop, and its size switch shows one preview (1.5s)
  ✓  47 [chromium] › tests\e2e\wireframes.spec.js:139:1 › a link to a screen shows the top of the page on a desktop, and the screen itself on a phone (1.7s)
  ✓  48 [chromium] › tests\e2e\wireframes.spec.js:155:1 › links and tabs inside a preview move between the screens, like the app (1.5s)

  48 passed (53.3s)
```

Command: `npm run check:sw`
Exit code: `0`

```text
> todos-webapp@0.7.3-pre check:sw
> node scripts/check-sw-version.mjs

OK: 173 precached files match VERSION 2026-12-01.29.
```

Command: `npm run lint`
Exit code: `0`

```text
> todos-webapp@0.7.3-pre lint
> eslint .
```

### Visual Verification Screenshots
- Before (390 px, light): [before-390-light.png](before-390-light.png)
- Before (390 px, dark): [before-390-dark.png](before-390-dark.png)
- Before (1280 px, light): [before-1280-light.png](before-1280-light.png)
- Before (1280 px, dark): [before-1280-dark.png](before-1280-dark.png)
- After (390 px, light): [after-390-light.png](after-390-light.png)
- After (390 px, dark): [after-390-dark.png](after-390-dark.png)
- After (1280 px, light): [after-1280-light.png](after-1280-light.png)
- After (1280 px, dark): [after-1280-dark.png](after-1280-dark.png)
- After editor link check (1280 px, light): [after-editor-1280-light.png](after-editor-1280-light.png)
- After editor link check (1280 px, dark): [after-editor-1280-dark.png](after-editor-1280-dark.png)

### Round 2 Rework — Red Phase (Failing Tests Before Rework)

Command: `npx vitest run tests/unit/foods-view.test.js`
Exit code: `1`

```text
 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0344-show-a-link-icon-after-each-food-name

 ❯ tests/unit/foods-view.test.js (11 tests | 1 failed) 332ms
   ❯ foods screen (11)
     × renders a sibling info link icon with tooltip only for foods with an info link 20ms
[... 10 passing tests omitted ...]
 FAIL  tests/unit/foods-view.test.js > foods screen > renders a sibling info link icon with tooltip only for foods with an info link
AssertionError: expected false to be true // Object.is equality
 ❯ tests/unit/foods-view.test.js:175:75

 Test Files  1 failed (1)
      Tests  1 failed | 10 passed (11)
```

Command: `npx playwright test tests/e2e/foods.spec.js -g "places the info link icon at the top right|tooltips never break words|opens the info link in a new tab"`
Exit code: `1`

```text
Running 4 tests using 4 workers

  ✘  1 [chromium] › tests\e2e\foods.spec.js:293:3 › places the info link icon at the top right at --icon-sm with a 44px target and tooltip at 390px (3.8s)
  ✘  3 [chromium] › tests\e2e\foods.spec.js:293:3 › places the info link icon at the top right at --icon-sm with a 44px target and tooltip at 1280px (3.7s)
  ✘  4 [chromium] › tests\e2e\foods.spec.js:377:1 › tooltips never break words and ellipsize overlong addresses at 390px (3.4s)
  ✘  2 [chromium] › tests\e2e\foods.spec.js:440:1 › opens the info link in a new tab without opening the editor, while clicking row edges still opens it (9.4s)
[... 102 lines omitted ...]
  4 failed
    [chromium] › tests\e2e\foods.spec.js:293:3 › places the info link icon at the top right at --icon-sm with a 44px target and tooltip at 390px
    [chromium] › tests\e2e\foods.spec.js:293:3 › places the info link icon at the top right at --icon-sm with a 44px target and tooltip at 1280px
    [chromium] › tests\e2e\foods.spec.js:377:1 › tooltips never break words and ellipsize overlong addresses at 390px
    [chromium] › tests\e2e\foods.spec.js:440:1 › opens the info link in a new tab without opening the editor, while clicking row edges still opens it
```

### Round 2 Rework — Green Phase (Verification After Rework)

Command: `npx vitest run tests/unit/foods-view.test.js`
Exit code: `0`

```text
 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0344-show-a-link-icon-after-each-food-name

 ✓ tests/unit/foods-view.test.js (11 tests) 293ms

 Test Files  1 passed (1)
      Tests  11 passed (11)
   Start at  17:57:08
   Duration  1.27s (environment 59%, tests 26%, transform 8%, import 6%, setup 1%, worker 1%)
```

Command: `npx playwright test tests/e2e/foods.spec.js tests/e2e/wireframes.spec.js tests/e2e/gallery.spec.js`
Exit code: `0`

```text
Running 54 tests using 4 workers

  ✓   3 [chromium] › tests\e2e\foods.spec.js:86:3 › reorders food units at 390px (2.8s)
[... 43 lines omitted ...]
  ✓  20 [chromium] › tests\e2e\foods.spec.js:293:3 › places the info link icon at the top right at --icon-sm with a 44px target and tooltip at 390px (2.8s)
  ✓  21 [chromium] › tests\e2e\foods.spec.js:293:3 › places the info link icon at the top right at --icon-sm with a 44px target and tooltip at 1280px (2.6s)
  ✓  22 [chromium] › tests\e2e\foods.spec.js:378:1 › tooltips never break words and ellipsize overlong addresses at 390px (1.6s)
  ✓  23 [chromium] › tests\e2e\foods.spec.js:442:1 › opens the info link in a new tab without opening the editor, while clicking row edges still opens it (3.1s)
  ✓  24 [chromium] › tests\e2e\foods.spec.js:487:1 › checks an edited info link in the food editor for reachable and unreachable hosts (1.4s)
  ✓  43 [chromium] › tests\e2e\wireframes.spec.js:91:3 › foods draws every state on a phone and a desktop, in light and dark (13.9s)
  ✓  52 [chromium] › tests\e2e\wireframes.spec.js:122:1 › the page itself fits a phone and a desktop, and its size switch shows one preview (2.1s)
  ✓  53 [chromium] › tests\e2e\wireframes.spec.js:139:1 › a link to a screen shows the top of the page on a desktop, and the screen itself on a phone (2.2s)
  ✓  54 [chromium] › tests\e2e\wireframes.spec.js:155:1 › links and tabs inside a preview move between the screens, like the app (2.0s)

  54 passed (47.0s)
```

Command: `npm run check:sw`
Exit code: `0`

```text
> todos-webapp@0.7.3-pre check:sw
> node scripts/check-sw-version.mjs

OK: 173 precached files match VERSION 2026-12-01.30.
```

Command: `npm run lint`
Exit code: `0`

```text
> todos-webapp@0.7.3-pre lint
> eslint .
```

### Round 2 Updated Tooltip Captures
- Tooltip at 390 px, light: [after-tooltip-390-light.png](after-tooltip-390-light.png)
- Tooltip at 1280 px, light: [after-tooltip-1280-light.png](after-tooltip-1280-light.png)
