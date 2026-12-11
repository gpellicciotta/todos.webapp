## Walkthrough & Validation

### Failing tests before the implementation
`npx vitest run tests/unit/stats.test.js` exited 1:

```text
 ❯ tests/unit/stats.test.js (44 tests | 8 failed) 77ms
     × sorts by rate asc, keeping ended series last and ties by name 16ms
     × sorts by rate desc, keeping ended series last and ties by name 2ms
     × sorts by name desc, keeping ended series last and ties by name 2ms
     × sorts by last asc, keeping ended series last and ties by name 1ms
     × sorts by last desc, keeping ended series last and ties by name 1ms
     × sorts by streak asc, keeping ended series last and ties by name 1ms
     × sorts by streak desc, keeping ended series last and ties by name 1ms
     × names its sort keys in column order 1ms
 Test Files  1 failed (1)
      Tests  8 failed | 36 passed (44)
```

`npx playwright test stats.spec.js wireframes.spec.js -g "sort|Stats tiles"` exited 1:

```text
  ✘  1 [chromium] › tests\e2e\stats.spec.js:444:1 › the Sort by select and the direction button sort the rows at 390 px (7.3s)
  ✘  2 [chromium] › tests\e2e\stats.spec.js:380:1 › the column headers sort the rows at 1280 px, together with the search, and the order lasts for the session (7.4s)
  ✘  3 [chromium] › tests\e2e\stats.spec.js:473:3 › the sort controls keep their geometry at 390 and 1280 px in the light theme (30.2s)
  ✘  4 [chromium] › tests\e2e\stats.spec.js:473:3 › the sort controls keep their geometry at 390 and 1280 px in the dark theme (30.2s)
  ✓  6 [chromium] › tests\e2e\wireframes.spec.js:525:1 › Lists wireframes show a search and add bar with Add and Sort on the field line (2.6s)
  ✓  5 [chromium] › tests\e2e\wireframes.spec.js:489:1 › Lists Sort wireframe opens the menu and previews each order (4.9s)
  ✓  8 [chromium] › tests\e2e\wireframes.spec.js:1192:1 › the view options offer Calendar day after Due date, keep Sort by on, and name the grouping on the info line (VO-9, VO-17) (1.2s)
  ✘  7 [chromium] › tests\e2e\wireframes.spec.js:940:1 › Stats tiles, chart, table, and rows align at a phone and a desktop width (30.2s)
    Error: expect(locator).toHaveText(expected) failed
    Error: expect(locator).toHaveValue(expected) failed
    Error: element(s) not found
    Error: locator.boundingBox: Test timeout of 30000ms exceeded.
  5 failed
  3 passed (1.3m)
```

### Passing checks after the implementation
`npx vitest run` exited 0:

```text
 Test Files  93 passed (93)
      Tests  2713 passed (2713)
   Duration  24.90s (tests 53%, environment 35%, import 8%, transform 2%, setup 1%, worker 1%)
```

`npx eslint .` exited 0 with no output.

`node scripts/check-sw-version.mjs` exited 0:

```text
OK: 183 precached files match VERSION 2026-12-11.3.
```

`npx playwright test stats wireframes gallery-app` exited 0; the filter also matched other specs, so it ran 582 tests:

```text
  ✓   56 [chromium] › tests\e2e\all-tasks.spec.js:1244:3 › a curly brace ties Completed, Failed, and Cancelled to Finished today only, level with its tip, in every view at 390 px (TV-14) (1.8s)
[... 580 passing lines omitted ...]
  ✓  542 [chromium] › tests\e2e\wireframes.spec.js:655:1 › the view options wireframe draws a curly brace from Completed, Failed, and Cancelled to Finished today only (TV-14) (1.4s)
  582 passed (9.2m)
```

The new Playwright tests in that run:
- `stats.spec.js`: the column headers sort the rows at 1280 px, together with the search, and the order lasts for the session.
- `stats.spec.js`: the Sort by select and the direction button sort the rows at 390 px.
- `stats.spec.js`: the sort controls keep their geometry at 390 and 1280 px, light and dark themes.
- `wireframes.spec.js`: Stats tiles, chart, table, and rows align at a phone and a desktop width, now with the sort controls.

### Screenshots
Seeded with four recurring tasks; the clock is fixed at 12 Nov 2026.

| Width   | Theme | Before                                                  | After, default order                                  | After, longest streak first                                       |
| :------ | :---- | :------------------------------------------------------ | :---------------------------------------------------- | :---------------------------------------------------------------- |
| 390 px  | light | [before-390-light](screenshots/before-390-light.png)    | [after-390-light](screenshots/after-390-light.png)    | [after-streak-desc-390-light](screenshots/after-streak-desc-390-light.png)   |
| 390 px  | dark  | [before-390-dark](screenshots/before-390-dark.png)      | [after-390-dark](screenshots/after-390-dark.png)      | [after-streak-desc-390-dark](screenshots/after-streak-desc-390-dark.png)     |
| 1280 px | light | [before-1280-light](screenshots/before-1280-light.png)  | [after-1280-light](screenshots/after-1280-light.png)  | [after-streak-desc-1280-light](screenshots/after-streak-desc-1280-light.png) |
| 1280 px | dark  | [before-1280-dark](screenshots/before-1280-dark.png)    | [after-1280-dark](screenshots/after-1280-dark.png)    | [after-streak-desc-1280-dark](screenshots/after-streak-desc-1280-dark.png)   |

## Rework Round 1

### Failing tests before the rework
`E2E_PORT=8791 npx playwright test stats.spec.js wireframes.spec.js -g "sort|Stats actions|Stats tiles"` exited 1:

```text
  ✘  1 [chromium] › tests\e2e\stats.spec.js:450:1 › the Stats actions menu sorts the rows at 390 px, by pointer and keyboard (7.9s)
  ✘  2 [chromium] › tests\e2e\stats.spec.js:381:1 › the column headers sort the rows at 1280 px, together with the search, and the order lasts for the session (8.3s)
  ✘  3 [chromium] › tests\e2e\stats.spec.js:512:3 › the sort controls keep their geometry at 390 and 1280 px in the light theme (30.4s)
  ✘  4 [chromium] › tests\e2e\stats.spec.js:512:3 › the sort controls keep their geometry at 390 and 1280 px in the dark theme (30.6s)
  ✓  6 [chromium] › tests\e2e\wireframes.spec.js:525:1 › Lists wireframes show a search and add bar with Add and Sort on the field line (5.1s)
  ✓  5 [chromium] › tests\e2e\wireframes.spec.js:489:1 › Lists Sort wireframe opens the menu and previews each order (9.9s)
  ✓  8 [chromium] › tests\e2e\wireframes.spec.js:1205:1 › the view options offer Calendar day after Due date, keep Sort by on, and name the grouping on the info line (VO-9, VO-17) (1.7s)
  ✘  7 [chromium] › tests\e2e\wireframes.spec.js:940:1 › Stats tiles, chart, table, and rows align at a phone and a desktop width (11.8s)
    Error: expect(locator).toHaveAttribute(expected) failed
    Error: expect(locator).toBeVisible() failed
    Error: element(s) not found
    Error: Phone preview Stats actions button
  5 failed
  3 passed (1.1m)
```

### Passing checks after the rework
`npx vitest run` exited 0:

```text
 Test Files  93 passed (93)
      Tests  2729 passed (2729)
   Duration  33.41s (tests 51%, environment 37%, import 8%, transform 3%, worker 1%, setup 1%)
```

`npx eslint .` exited 0 with no output.

`node scripts/check-sw-version.mjs` exited 0:

```text
OK: 183 precached files match VERSION 2026-12-11.4.
```

`E2E_PORT=8791 npx playwright test stats.spec.js wireframes.spec.js gallery-app.spec.js list.spec.js` exited 0:

```text
  ✓   34 [chromium] › tests\e2e\gallery-app.spec.js:570:1 › outcome bars follow the status icons: Completed and Failed solid, in progress striped (1.0s)
[... 163 passing lines omitted ...]
  ✓  121 [chromium] › tests\e2e\wireframes.spec.js:655:1 › the view options wireframe draws a curly brace from Completed, Failed, and Cancelled to Finished today only (TV-14) (1.5s)
  165 passed (3.3m)
```

A known vendored error shows when any view actions menu closes by keyboard.
The same error shows on a list's `Home actions` menu on the base code, so it predates this task.
The Stats actions test tolerates only that message; follow-up T0441 tracks the fix.

```text
PROBLEMS ["Failed to execute 'showPopover' on 'HTMLElement': Invalid to show a popover during another show operation"]
  1 passed (2.8s)
```

### Round 2 screenshots

| Width   | Theme | Screenshot                                                                    |
| :------ | :---- | :---------------------------------------------------------------------------- |
| 390 px  | light | [round2-menu-open-390-light](screenshots/round2-menu-open-390-light.png)       |
| 390 px  | dark  | [round2-menu-open-390-dark](screenshots/round2-menu-open-390-dark.png)         |
| 1280 px | light | [round2-streak-desc-1280-light](screenshots/round2-streak-desc-1280-light.png) |
| 1280 px | dark  | [round2-streak-desc-1280-dark](screenshots/round2-streak-desc-1280-dark.png)   |
