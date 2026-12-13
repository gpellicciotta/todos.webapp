## Walkthrough & Validation

### Summary
- `src/js/ui/skeleton.js` builds the skeleton shapes of the approved T0433 wireframe.
- `layout.js` lays a view's skeleton over its hidden content after 300 ms, with `aria-busy` on the view.
- A utility view's Close shows for real, and the add bar shows as one pulsing bar of its own size.
- `editor-panel.js` puts a panel skeleton in the slot after 300 ms, with a working Close.
- While switching editors, the previous panel stays inert for 300 ms, then the skeleton takes its place.
- The hidden "Loading…" status stays beside the region; the spinner styles are gone from `app-chrome.css`.
- Placeholders pulse, hold still under reduced motion, and use `GrayText` in forced colors.

### Red phase: new tests fail before the implementation
`npx vitest run tests/unit/layout.test.js tests/unit/task-editor.test.js` (exit 1, filtered to failures):

```text
 ❯ tests/unit/layout.test.js (60 tests | 11 failed) 1466ms
     × shows a skeleton with a hidden status once the view takes longer than 300 ms, until it reveals 20ms
     × gives the tasks view the task-rows shape with 6 rows 6ms
     × gives the list view the task-rows shape with 6 rows 12ms
     × gives the bin view the task-rows shape with 6 rows 6ms
     × gives the inbox view the task-rows shape with 6 rows 5ms
     × gives the lists view the plain-rows shape with 5 rows 5ms
     × gives the foods view the plain-rows shape with 5 rows 6ms
     × gives the stats view the stats-rows shape with 5 rows 6ms
     × gives the settings view section cards 13ms
     × gives the sync-log view section cards 6ms
     × adds a description bar above the rows of a list 9ms
 ❯ tests/unit/task-editor.test.js (181 tests | 4 failed) 14371ms
     × shows the panel skeleton with a hidden status after 300 ms, until the panel shows 42ms
     × gives the skeleton a working close button and the static title of the editor 3ms
     × keeps the previous panel inert for 300 ms while switching, then shows the skeleton in its place 6ms
     × never shows the skeleton for a fast panel, and drops it with a discarded one 6ms
 Test Files  2 failed (2)
      Tests  15 failed | 226 passed (241)
```

`npx playwright test tests/e2e/shell.spec.js tests/e2e/task-editor.spec.js -g "skeleton|partial editor|still loading" --reporter=line` (exit 1, summary):

```text
  7 failed
    [chromium] › tests\e2e\shell.spec.js:886:3 › Recycle bin and Stats show a pulsing skeleton, never empty-state 
text, until their data is ready, at 390 px 
    [chromium] › tests\e2e\shell.spec.js:886:3 › Recycle bin and Stats show a pulsing skeleton, never empty-state 
text, until their data is ready, at 1280 px 
    [chromium] › tests\e2e\shell.spec.js:962:1 › the view skeleton holds still under reduced motion 
    [chromium] › tests\e2e\shell.spec.js:981:1 › another route replaces a view that is still loading, and its 
indicator 
    [chromium] › tests\e2e\task-editor.spec.js:301:1 › shows no partial editor while the first task read waits, and 
leaves the focus that the user moved
    [chromium] › tests\e2e\task-editor.spec.js:2708:3 › shows a pulsing skeleton of the task editor until it is 
complete, at 390px 
    [chromium] › tests\e2e\task-editor.spec.js:2708:3 › shows a pulsing skeleton of the task editor until it is 
complete, at 1280px
```

### Green phase: affected browser tests
`npx playwright test tests/e2e/shell.spec.js tests/e2e/task-editor.spec.js -g "skeleton|partial editor|still loading|placeholders" --reporter=line` (exit 0):

```text
[1/9] [chromium] › tests\e2e\shell.spec.js:886:3 › Recycle bin and Stats show a pulsing skeleton, never empty-state 
text, until their data is ready, at 1280 px
[2/9] [chromium] › tests\e2e\shell.spec.js:886:3 › Recycle bin and Stats show a pulsing skeleton, never empty-state 
text, until their data is ready, at 390 px
[3/9] [chromium] › tests\e2e\shell.spec.js:968:3 › All tasks shows task row placeholders where its rows land, and its 
add bar as one bar, at 390 px
[4/9] [chromium] › tests\e2e\shell.spec.js:968:3 › All tasks shows task row placeholders where its rows land, and its 
add bar as one bar, at 1280 px
[5/9] [chromium] › tests\e2e\shell.spec.js:1012:1 › the view skeleton holds still under reduced motion
[6/9] [chromium] › tests\e2e\shell.spec.js:1031:1 › another route replaces a view that is still loading, and its 
indicator
[7/9] [chromium] › tests\e2e\task-editor.spec.js:301:1 › shows no partial editor while the first task read waits, and 
leaves the focus that the user moved
[8/9] [chromium] › tests\e2e\task-editor.spec.js:2708:3 › shows a pulsing skeleton of the task editor until it is 
complete, at 390px
[9/9] [chromium] › tests\e2e\task-editor.spec.js:2708:3 › shows a pulsing skeleton of the task editor until it is 
complete, at 1280px
  9 passed (14.7s)
```

`npx playwright test tests/e2e/shell.spec.js tests/e2e/task-editor.spec.js --reporter=line` (exit 0, summary):

```text
  110 passed (1.8m)
```

Full browser suite, `npx playwright test --reporter=line` with `E2E_PORT=8937` (exit 0, tail):

```text
  592 passed (10.1m)


[exited with code 0]
```

Only documentation changed after the browser runs.

### Final checks after the last change
`npx vitest run` (exit 0, summary):

```text
 Test Files  93 passed (93)
      Tests  2744 passed (2744)
   Start at  09:01:51
   Duration  27.66s (tests 53%, environment 36%, import 8%, transform 2%, worker 1%, setup 1%)
```

`npx eslint .` (exit 0): no output.

`node scripts/check-sw-version.mjs` (exit 0):

```text
OK: 184 precached files match VERSION 2026-12-11.5.
```

### Round 1 rework: rows land on the real rows in Stats and the Recycle bin
- `binSkeleton` and `statsSkeleton` build the head above the rows from the real classes.
- They keep the room of the search field, count, note, Select all, info line, key, and wide column headers.
- Static text shows as `.skeleton__text`: the text drawn transparent over the fill, so it wraps as the real text.
- The T0433 wireframe gains the Stats head and a Recycle bin state; the spec drops the recorded gap.

Red: the new assertions against the reviewed sources (committed `src` files restored, exit 1, filtered):

```text
 ❯ tests/unit/layout.test.js (62 tests | 2 failed) 2081ms
     × gives the Recycle bin the room of its find row, count, note, and Select all above the rows 13ms
     × gives Stats the room of its search field, info line, key, and column headers above the rows 10ms
 Test Files  1 failed (1)
      Tests  2 failed | 60 passed (62)
    Error: Expected bin placeholder and real row within 1px, got 116px vs 350px (delta 234px).
    Error: Expected bin placeholder and real row within 1px, got 116px vs 298px (delta 182px).
  2 failed
```

Green: `npx vitest run tests/unit/layout.test.js tests/unit/task-editor.test.js` and the shell skeleton scenarios (exit 0):

```text
 Test Files  2 passed (2)
      Tests  246 passed (246)
  6 passed (15.1s)
```

`npx vitest run` (exit 0, summary):

```text
 Test Files  94 passed (94)
      Tests  2755 passed (2755)
   Start at  11:33:22
   Duration  51.67s (tests 49%, environment 39%, import 8%, transform 3%, worker 1%, setup 1%)
```

`npx eslint .` (exit 0): no output.

`node scripts/check-sw-version.mjs` (exit 0):

```text
OK: 184 precached files match VERSION 2026-12-11.7.
```

`npx playwright test tests/e2e/shell.spec.js tests/e2e/task-editor.spec.js tests/e2e/wireframes.spec.js --reporter=line` with `E2E_PORT=8937` (exit 0, summary):

```text
  183 passed (6.1m)
```

The shell scenario asserts at 390 and 1280 px that the first placeholder row's top is within 1 px of the first real row's top.
The after screenshots of all screens were refreshed by this run.

### Screenshots
Before (spinner) and after (skeleton), captured by the e2e `shoot` helper at 390 and 1280 px:

| Screen       | Before                                                     | After                                                    |
| :----------- | :--------------------------------------------------------- | :------------------------------------------------------- |
| All tasks    | none (All tasks had no hold test)                          | [390](after-loading-tasks-390.png), [1280](after-loading-tasks-1280.png) |
| Recycle bin  | [390](before-loading-bin-390.png), [1280](before-loading-bin-1280.png) | [390](after-loading-bin-390.png), [1280](after-loading-bin-1280.png) |
| Stats        | [390](before-loading-stats-390.png), [1280](before-loading-stats-1280.png) | [390](after-loading-stats-390.png), [1280](after-loading-stats-1280.png) |
| Task editor  | [390](before-loading-390.png), [1280](before-loading-1280.png) | [390](after-loading-390.png), [1280](after-loading-1280.png) |
| Switching    | [390](before-switching-390.png), [1280](before-switching-1280.png) | [390](after-switching-390.png), [1280](after-switching-1280.png) |

Inspected: the after shots match the T0433 wireframe; no text shows in the placeholders.
The browser tests fail on any console error, page error, or failed request (`watch(page)`).

### After the round 2 approval: merged commit b98b264b
`npx vitest run` (exit 0, summary):

```text
 Test Files  94 passed (94)
      Tests  2755 passed (2755)
```

`npx eslint .` (exit 0): no output.

`node scripts/check-sw-version.mjs` (exit 0):

```text
OK: 184 precached files match VERSION 2026-12-11.9.
```
