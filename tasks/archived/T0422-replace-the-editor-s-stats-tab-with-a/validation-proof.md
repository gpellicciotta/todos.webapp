## Walkthrough & Validation

### Summary of Key Changes
- The task editor builds four tabs again; `?tab=stats` opens Status like any unknown tab.
- The small tab font and hidden-tab rules of commit b9a271f0 are gone from `src/css/views.css`.
- History of a recurring task starts with a `nav` named "History and stats": `History` (`aria-current="page"`) and `Stats` (`#/stats/{{task-id}}`).
- The strip uses a new `.link-tabs` component in `src/css/app-components.css`, with 44 px targets.
- The editor's Stats tab e2e tests moved to `tests/e2e/stats.spec.js`, run against the Stats view.
- The `task-editor-stats` wireframe screen folded into the `stats` screen's one-task states; History draws the strip.
- `ui-design.md` moved the Stats Tab rules under the Stats view as Task Stats; `STAT-1` reworded.

### Failing Tests Before Implementation
Command: `npx vitest run tests/unit/task-editor.test.js tests/unit/wireframes.test.js` (exit 1, filtered with `Select-String`).

```text
 ❯ tests/unit/wireframes.test.js (18 tests | 3 failed) 105ms
     × draws four editor tabs, and History of a recurring task links to its stats in the Stats view (STAT-1) 16ms
     × lists every screen once, with an anchor that specifications can link to 6ms
     × is the target of every wireframe link in the docs, each to a screen that exists 3ms
 ❯ tests/unit/task-editor.test.js (179 tests | 5 failed) 13375ms
       × shows Status, Notes, Configuration, and History tabs under the header, each linked to its panel, opening on
Status (TSK-18) 48ms
       × opens a new task on Configuration when its route asks for it with tab=configuration 43ms
       × keeps four tabs on a recurring task, at the tab strip font, and opens Status for an old tab=stats route
(STAT-1) 78ms
       × starts History of a recurring task with History and Stats links, Stats opening the task in the Stats view
(STAT-1) 96ms
       × moves between the tabs with the arrow keys, Home, and End, following the WAI-ARIA tabs pattern 31ms
AssertionError: expected [ 'Status', 'Notes', …(3) ] to deeply equal [ 'Status', 'Notes', …(2) ]
AssertionError: expected [ -1, -1, +0, -1, -1 ] to deeply equal [ -1, -1, +0, -1 ]
```

Command: `$env:E2E_PORT='8822'; npx playwright test task-editor wireframes -g "History Stats link|History tab offers Edit entries|Stats tiles, chart"` (exit 1, filtered).

```text
  ✘  1 [chromium] › tests\e2e\task-editor.spec.js:2356:5 › History Stats link of a recurring task (STAT-1) › keeps
four tabs at --text-base that fit without scrolling, and History opens Stats by pointer at 1280 px (6.5s)
  ✘  2 [chromium] › tests\e2e\task-editor.spec.js:2356:5 › History Stats link of a recurring task (STAT-1) › keeps
four tabs at --text-base that fit without scrolling, and History opens Stats by pointer at 390 px (6.7s)
  ✘  4 [chromium] › tests\e2e\task-editor.spec.js:2440:3 › History Stats link of a recurring task (STAT-1) › an old
Stats route opens Status with four tabs (6.7s)
  ✘  5 [chromium] › tests\e2e\wireframes.spec.js:465:3 › History tab offers Edit entries beside the fold first group
title and opens Status (light) (6.0s)
  ✘  6 [chromium] › tests\e2e\wireframes.spec.js:465:3 › History tab offers Edit entries beside the fold first group
title and opens Status (dark) (6.0s)
  ✘  3 [chromium] › tests\e2e\task-editor.spec.js:2410:3 › History Stats link of a recurring task (STAT-1) › History
opens Stats by keyboard, and a one-off task shows no strip (30.2s)
  7 failed
```

### Unit Tests, Lint, and Service Worker Check After Implementation
Command: `npx vitest run; npx eslint .; node scripts/check-sw-version.mjs` (all exit 0).

```text
 Test Files  93 passed (93)
      Tests  2706 passed (2706)
   Duration  27.30s (tests 52%, environment 36%, import 9%, transform 2%, worker 1%, setup 1%)
eslint exit: 0
OK: 183 precached files match VERSION 2026-12-11.3.
check:sw exit: 0
```

### Playwright After Implementation
Command: `$env:E2E_PORT='8822'; $env:PW_WORKERS='4'; npx playwright test stats.spec task-editor.spec wireframes.spec` (exit 0).
An earlier run of the whole e2e suite passed 577 tests; its 4 failures were test-side and are fixed in this run.

```text
  ✓   19 [chromium] › tests\e2e\stats.spec.js:576:5 › Stats of a daily kcal task › shows the range, tiles, chart, tooltip, and table of a daily limit at 1280 px (5.4s)
  ✓   18 [chromium] › tests\e2e\stats.spec.js:576:5 › Stats of a daily kcal task › shows the range, tiles, chart, tooltip, and table of a daily limit at 390 px (6.3s)
  ✓   20 [chromium] › tests\e2e\stats.spec.js:696:5 › Stats of a daily kcal task › keeps the tooltip of the first, middle, and last column inside the stats and the screen at 390 px (4.7s)
  ✓   21 [chromium] › tests\e2e\stats.spec.js:696:5 › Stats of a daily kcal task › keeps the tooltip of the first, middle, and last column inside the stats and the screen at 1280 px (5.0s)
  ✓   25 [chromium] › tests\e2e\stats.spec.js:802:3 › Stats of a daily kcal task › shows the empty state until two periods have ended (2.7s)
  ✓   22 [chromium] › tests\e2e\stats.spec.js:731:3 › Stats of a daily kcal task › keeps the tooltip of the last column inside the screen on tap (4.0s)
  ✓   23 [chromium] › tests\e2e\stats.spec.js:745:5 › Stats of a daily kcal task › shows a weekly time goal with weeks, durations, and no streak at 390 px (4.1s)
  ✓   24 [chromium] › tests\e2e\stats.spec.js:745:5 › Stats of a daily kcal task › shows a weekly time goal with weeks, durations, and no streak at 1280 px (4.3s)
  ✓   82 [chromium] › tests\e2e\task-editor.spec.js:2356:5 › History Stats link of a recurring task (STAT-1) › keeps four tabs at --text-base that fit without scrolling, and History opens Stats by pointer at 390 px (2.4s)
  ✓   85 [chromium] › tests\e2e\task-editor.spec.js:2440:3 › History Stats link of a recurring task (STAT-1) › an old Stats route opens Status with four tabs (2.6s)
  ✓   84 [chromium] › tests\e2e\task-editor.spec.js:2410:3 › History Stats link of a recurring task (STAT-1) › History opens Stats by keyboard, and a one-off task shows no strip (3.3s)
  ✓   83 [chromium] › tests\e2e\task-editor.spec.js:2356:5 › History Stats link of a recurring task (STAT-1) › keeps four tabs at --text-base that fit without scrolling, and History opens Stats by pointer at 1280 px (3.7s)
  ✓  116 [chromium] › tests\e2e\wireframes.spec.js:465:3 › History tab offers Edit entries beside the fold first group title and opens Status (light) (4.0s)
  ✓  119 [chromium] › tests\e2e\wireframes.spec.js:465:3 › History tab offers Edit entries beside the fold first group title and opens Status (dark) (4.2s)
  ✓  158 [chromium] › tests\e2e\wireframes.spec.js:954:1 › Stats tiles, chart, table, and rows align at a phone and a desktop width (4.6s)
[... 147 lines omitted ...]

  162 passed (2.7m)
```

### Screenshots
Captured by a temporary Playwright spec, removed afterwards, on the old and the new code.

| View         | Before                                          | After                                         |
| :----------- | :---------------------------------------------- | :-------------------------------------------- |
| Tabs 390     | ![before](screenshots/before-tabs-390.png)      | ![after](screenshots/after-tabs-390.png)      |
| Tabs 1280    | ![before](screenshots/before-tabs-1280.png)     | ![after](screenshots/after-tabs-1280.png)     |
| History 390  | ![before](screenshots/before-history-390.png)   | ![after](screenshots/after-history-390.png)   |
| History 1280 | ![before](screenshots/before-history-1280.png)  | ![after](screenshots/after-history-1280.png)  |

## Review Round 1 Rework

### Summary of Key Changes
- History's link strip is gone; a recurring task's summary ends with `Stats` beside `Refresh`, in the same secondary style.
- `Stats` opens `#/stats/{{task-id}}?back={{editor-route}}`; the per-task screen lost its back link and `Open task`.
- The close button and Escape return to the opening editor on History, focusing `Stats`, or else to the overview.
- **[Decided]** The close button keeps its glyph and reads `Back to the task` or `Back to Stats`; the overview keeps `Close Stats`.
- The chart key starts at the plot's start edge (`grid-column: 2`).
- A History redraw keeps the focus on a focused action, so `Stats` stays focused after the history loads.

### Failing Tests Before the Rework
Command: `npx vitest run tests/unit/task-editor.test.js tests/unit/wireframes.test.js tests/unit/stats-exit.test.js` (exit 1, filtered).

```text
 ❯ tests/unit/wireframes.test.js (18 tests | 1 failed) 143ms
     × draws four editor tabs, a Stats button beside Refresh in History, and one way out of a task's stats (STAT-1)
 ❯ tests/unit/stats-exit.test.js (5 tests | 5 failed) 10ms
     × leaves the overview by the utility view exit, under Close Stats 6ms
     × returns a task opened from its editor to that editor, on History with focus on Stats 1ms
     × returns a task opened from its editor in a list to that list editor 1ms
     × returns a task opened from the overview, or any other way, to the overview 1ms
     × has no exit for a route outside Stats 0ms
 ❯ tests/unit/task-editor.test.js (180 tests | 2 failed) 13647ms
       × puts a Stats button beside Refresh on History of a recurring task, opening its stats with the editor as the
way back (STAT-1) 118ms
       × opens on History with focus on its Stats button when Stats closes back to the editor 107ms
 Test Files  3 failed (3)
      Tests  8 failed | 195 passed (203)
```

Command: `npx playwright test stats.spec task-editor.spec wireframes.spec -g "History Stats button|close back to|one way out|closes to the overview|search field|daily limit|History tab offers|Stats tiles, chart"` (exit 1).

```text
  ✘   3 [chromium] › tests\e2e\stats.spec.js:472:3 › a task's stats close back to the editor that opened them, by
pointer and keyboard, at 390 px (8.3s)
  ✘   6 [chromium] › tests\e2e\stats.spec.js:472:3 › a task's stats close back to the editor that opened them, by
pointer and keyboard, at 1280 px (6.7s)
  ✘   5 [chromium] › tests\e2e\stats.spec.js:507:3 › a task's stats close back to the overview that opened them,
keeping its search, by pointer and keyboard, at 390 px (30.9s)
  ✘  12 [chromium] › tests\e2e\stats.spec.js:642:5 › Stats of a daily kcal task › shows the range, tiles, chart,
tooltip, and table of a daily limit at 390 px (2.1s)
  ✘  13 [chromium] › tests\e2e\stats.spec.js:642:5 › Stats of a daily kcal task › shows the range, tiles, chart,
tooltip, and table of a daily limit at 1280 px (2.4s)
  ✘  14 [chromium] › tests\e2e\task-editor.spec.js:2356:5 › History Stats button of a recurring task (STAT-1) › keeps
four tabs at --text-base that fit, and sets Stats beside Refresh in History at 390 px (6.8s)
[... 13 more failing tests omitted ...]
  19 failed
  1 passed (1.1m)
```

### Unit Tests, Lint, and Service Worker Check After the Rework
Command: `npx vitest run; npx eslint .; node scripts/check-sw-version.mjs` (all exit 0).

```text
 Test Files  94 passed (94)
      Tests  2712 passed (2712)
   Duration  24.98s (tests 53%, environment 35%, import 9%, transform 2%, worker 1%, setup 1%)
eslint exit: 0
OK: 183 precached files match VERSION 2026-12-11.4.
```

### Playwright After the Rework
Command: `npx playwright test stats.spec task-editor.spec wireframes.spec -g "{{same filter}}"` (exit 0), then the whole suite.

```text
✓   1 [chromium] › tests\e2e\stats.spec.js:472:3 › a task's stats close back to the editor that opened them, by pointer and keyboard, at 390 px (5.0s)
✓   6 [chromium] › tests\e2e\stats.spec.js:472:3 › a task's stats close back to the editor that opened them, by pointer and keyboard, at 1280 px (3.9s)
✓   5 [chromium] › tests\e2e\stats.spec.js:507:3 › a task's stats close back to the overview that opened them, keeping its search, by pointer and keyboard, at 390 px (3.2s)
✓   7 [chromium] › tests\e2e\stats.spec.js:507:3 › a task's stats close back to the overview that opened them, keeping its search, by pointer and keyboard, at 1280 px (3.5s)
✓   2 [chromium] › tests\e2e\stats.spec.js:448:1 › a task opened by a link closes to the overview, and the overview closes to the last primary view (5.3s)
✓   4 [chromium] › tests\e2e\stats.spec.js:367:1 › a row opens the stats of its task, whose one way out is its close button (3.9s)
✓  12 [chromium] › tests\e2e\stats.spec.js:642:5 › Stats of a daily kcal task › shows the range, tiles, chart, tooltip, and table of a daily limit at 390 px (5.5s)
✓  13 [chromium] › tests\e2e\stats.spec.js:642:5 › Stats of a daily kcal task › shows the range, tiles, chart, tooltip, and table of a daily limit at 1280 px (5.3s)
✓  15 [chromium] › tests\e2e\task-editor.spec.js:2356:5 › History Stats button of a recurring task (STAT-1) › keeps four tabs at --text-base that fit, and sets Stats beside Refresh in History at 390 px (2.8s)
✓  14 [chromium] › tests\e2e\task-editor.spec.js:2356:5 › History Stats button of a recurring task (STAT-1) › keeps four tabs at --text-base that fit, and sets Stats beside Refresh in History at 1280 px (2.8s)
✓  17 [chromium] › tests\e2e\task-editor.spec.js:2409:3 › History Stats button of a recurring task (STAT-1) › a one-off task shows no Stats button, and Recurrence adds and removes it (2.7s)
✓  20 [chromium] › tests\e2e\wireframes.spec.js:956:1 › Stats tiles, chart, table, and rows align at a phone and a desktop width (3.5s)
[... 8 more passing tests omitted ...]
  20 passed (22.6s)
```

Command: `$env:E2E_PORT='8822'; $env:PW_WORKERS='6'; npx playwright test` (exit 0; the 2 skipped tests were the temporary screenshot spec).

```text
  2 skipped
  583 passed (8.3m)
```

### Screenshots
| View         | Before                                             | After                                            |
| :----------- | :------------------------------------------------- | :----------------------------------------------- |
| History 390  | ![before](screenshots/before-r1-history-390.png)   | ![after](screenshots/after-r1-history-390.png)   |
| History 1280 | ![before](screenshots/before-r1-history-1280.png)  | ![after](screenshots/after-r1-history-1280.png)  |
| Stats 390    | ![before](screenshots/before-r1-stats-390.png)     | ![after](screenshots/after-r1-stats-390.png)     |
| Stats 1280   | ![before](screenshots/before-r1-stats-1280.png)    | ![after](screenshots/after-r1-stats-1280.png)    |
| Legend 390   | ![before](screenshots/before-r1-legend-390.png)    | ![after](screenshots/after-r1-legend-390.png)    |
| Legend 1280  | ![before](screenshots/before-r1-legend-1280.png)   | ![after](screenshots/after-r1-legend-1280.png)   |

## Review Round 2 Rework
Findings: review-findings-2.md (centered chart and key; no closing line under the table).

### Failing tests before the fix
Command: `$env:E2E_PORT='8822'; npx playwright test stats.spec wireframes.spec -g "daily limit at|Stats tiles, chart" --reporter=line`

```text
    Error: Expected Stats 390px: plot and stats column centers within 1px, got 239px vs 195px (delta 44px).
    Error: Expected Stats 1280px: plot and stats column centers within 1px, got 812px vs 768px (delta 44px).
    Error: Expected stats/task Phone preview plot centered in the stats column within 1px, got 496px vs 452px (delta 44px).
  3 failed
```

Same command after centering, before dropping the border:

```text
    Error: Stats 390px: no line under the key
    + Array [
    +   "div.editor-panel__section bottom at 884",
    + ]
    Error: Stats 1280px: no line under the key
    + Array [
    +   "div.editor-panel__section bottom at 750",
    + ]
  2 failed
  1 passed (9.3s)
```

### Checks after the fix
Command: `$env:E2E_PORT='8822'; npx playwright test stats.spec wireframes.spec gallery-app.spec --reporter=line`

```text
  140 passed (2.5m)
```

Command: `npx vitest run`

```text
 Test Files  94 passed (94)
      Tests  2728 passed (2728)
```

Command: `npx eslint .` (exit 0, no output).

Command: `node scripts/check-sw-version.mjs`

```text
OK: 183 precached files match VERSION 2026-12-11.5.
```

Command: `$env:E2E_PORT='8822'; npx playwright test --reporter=line` (exit 0)

```text
  586 passed (9.9m)
```

### Screenshots
| View        | Before                                            | After                                           |
| :---------- | :------------------------------------------------ | :---------------------------------------------- |
| Chart 390   | ![before](screenshots/before-r2-chart-390.png)    | ![after](screenshots/after-r2-chart-390.png)    |
| Chart 1280  | ![before](screenshots/before-r2-chart-1280.png)   | ![after](screenshots/after-r2-chart-1280.png)   |
| Table 390   | ![before](screenshots/before-r2-table-390.png)    | ![after](screenshots/after-r2-table-390.png)    |
| Table 1280  | ![before](screenshots/before-r2-table-1280.png)   | ![after](screenshots/after-r2-table-1280.png)   |
