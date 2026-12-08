---
task: T0405
round: 1
verdict: rejected
blocking: 2
reviewer: "@gpellicciotta"
reviewed_at: 2026-12-08T11:11:53Z
---
# Review Findings: Task T0405 (Round 1)

## Summary
TL;DR: The Stats tab matches the wireframe and its behavior is correct, but the tooltip of the right-hand columns, the latest period included, is cut off by the screen edge at 390 and 1280 px.

Checked live in the task worktree at 390 and 1280 px (`main` is unchanged since the branch point `a1d93110`):
- Five tabs fit the strip with no scrolling; ArrowRight and ArrowLeft cycle through all five tabs.
- Tiles, note, chart, key, and table match `#task-editor-stats` and the Stats Tab spec text; the table links, Enter on a column, and the one-off task with four tabs work.
- Pointer: a click on a column shows its tooltip and a click elsewhere closes it; Escape hides it from the keyboard.
- `npx playwright test tests/e2e/task-editor.spec.js`: 60 passed. `npx vitest run`: 2549 passed. `npx eslint .` and `check-sw-version.mjs` exit 0. `plan tasks validate` passes.

## Defects
1. **Blocking: the tooltip of right-hand columns runs off the screen.** `.stats-tip` in `src/css/app-components.css` is centered on its column with `inset-inline-start: 50%; transform: translateX(-50%)` and is up to 14rem wide, so it never stays inside the panel.
   Measured with the daily Calories example, hovering the latest column (the open period, also reached by End on the keyboard):
   - 390 px: tooltip spans x 259.7 to 467.5 of a 390 px screen, so 77 px is cut off. It reads "400 kcal of max 1".
   - 1280 px: tooltip spans x 1149.3 to 1357.2 of a 1280 px screen, so 77 px is cut off.
   Columns from roughly the ninth of thirteen on are affected. Keep the tooltip inside the plot or panel, for example by anchoring it to the end edge for columns in the right half.
2. **Blocking: the geometry test omits required assertions.** `AGENTS.md` requires top alignment, optical icon edges, and item proximity at 390 and 1280 px with `geometry.js`.
   The daily test asserts tile top alignment and stacking only. It has no `expectCloserThan` (title, control, and tiles against the next block), no left-edge check for tile columns, marks under the plot, or the legend under the axis, and no check that the target tick sits on its line.
   Nothing asserts that a tooltip stays inside the viewport, which would have caught defect 1.
   Add the assertions, and a tooltip check on the first, middle, and last column at both widths.

## Process Gaps
- The Execution Log holds duplicate entries (two Verify and two Doc entries) and three size notes with different numbers (8 files and 375 lines, 9 and 386, 11 and 400). A `Files touched`, `Lines touched`, and `Reopenings` block hangs under a Doc entry. Keep one note and one outcomes entry (non-blocking).
- The screenshots in the companion folder scroll the range control under the sticky tab strip, so none shows it whole. Retake one at the top of the tab (non-blocking).
- `validation-proof.md` reports a combined run with 8 wireframe `ENOENT` failures that passed on their own. The cause is unknown (non-blocking).
- T0405 and T0406 both change `CHANGELOG.md`, `scripts/sw-precache-hashes.json`, and `VERSION` in `src/service-worker.js` (`.5` and `.7`). Whichever lands second needs those three files reconciled and the hashes refreshed (non-blocking).

## Required Rework
1. Keep the tooltip inside the screen for every column, at 390 and 1280 px, for hover, focus, and tap.
2. Add the geometry and tooltip containment assertions, and prove they fail before the fix.
3. Rerun `task-editor.spec.js`, vitest, and eslint; refresh the screenshots and `validation-proof.md`.
