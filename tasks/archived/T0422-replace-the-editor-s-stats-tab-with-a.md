---
id: T0422
owner: "@claude"
session: claude-20261211-49bdfb
needs: []
branch: task/T0422-replace-the-editor-s-stats-tab-with-a
worktree: .plan/work/T0422-replace-the-editor-s-stats-tab-with-a
status: completed
started_at: "2026-12-11T00:29:17Z"
ended_at: "2026-12-11T08:36:36Z"
review: human
preview: none
protocol: standard
usage:
  worker: {turns: 4, duration_s: 4174.1, input: 416, output: 132038, cache_read: 46170650, cache_write: 344691}
review_status: approved
review_round: 3
review_requested_at: "2026-12-11T07:59:30Z"
work_duration: 4770.0
size_status: approved
size_approved: 16 files, 1099 lines
size_approved_by: "@gpellicciotta"
size_approved_at: "2026-12-11T01:04:49Z"
reviewed_by: "@gpellicciotta"
completion-commit: 8d8d5dcb6b117447b5a68f4f89291b4386d0c295
---
# T0422: Replace the editor's Stats tab with a Stats link in History, restoring the tab font

## Goals
Remove the Stats tab from the task editor, because five tabs scroll on a phone.
Restore the previous font size of the four remaining tabs.
On recurring tasks, the History tab gets a Stats tab that opens the task in the Stats view.

## Task Execution Steps
- [x] **[Read]**      Read the Task Editor sections of ui-design.md and commit b9a271f0.
- [x] **[Implement]** Write failing unit and Playwright tests from the technical spec.
- [x] **[Verify]**    Run the new tests and confirm they fail.
- [x] **[Implement]** Remove the editor's Stats tab and the small tab font.
- [x] **[Implement]** Add the History and Stats strip to the History tab.
- [x] **[Verify]**    Run unit tests, Playwright tests, lint, and the service worker check.
- [x] **[Visual]**    Screenshot the tab strip and History before and after at 390 and 1280 px.
- [x] **[Doc]**       Update ui-design.md, requirements.md, the wireframes, and CHANGELOG.md.
- [x] **[Implement]** Align the Stats chart legend with the plot start, per review finding 3.
- [x] **[Implement]** Write failing tests for the History Stats button, per-task Stats close paths, and legend edge.
- [x] **[Verify]**    Run the new rework tests and confirm they fail.
- [x] **[Implement]** Add the Stats button, close paths, and legend alignment; remove the strip and per-task links.
- [x] **[Verify]**    Run unit tests, Playwright tests, lint, and the service worker check.
- [x] **[Visual]**    Screenshot History and the per-task Stats screen at 390 and 1280 px.
- [x] **[Doc]**       Update ui-design.md, the wireframes, and CHANGELOG.md for the round 1 rework.
- [x] **[Implement]** Write failing tests for a centered chart and key and no closing line.
- [x] **[Verify]**    Run the round 2 tests and confirm they fail.
- [x] **[Implement]** Center the chart with a mirrored label gutter and drop the last section border.
- [x] **[Verify]**    Run unit tests, Playwright tests, lint, and the service worker check.
- [x] **[Visual]**    Screenshot the per-task chart and table at 390 and 1280 px.
- [x] **[Doc]**       Update ui-design.md, the wireframes, and CHANGELOG.md for the round 2 rework.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-09] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-09] **[Review]**
  Review raised from agent to human.

- [2026-12-11] **[Read]**
  Read the Task Editor sections of ui-design.md, commit b9a271f0, the Stats view, its tests, and the wireframes.

- [2026-12-11] **[Verify]**
  New unit, Playwright, and wireframe tests fail on the five-tab editor; the moved Stats tests run in the Stats view.

- [2026-12-11] **[Implement]**
  Removed the editor's Stats tab and small tab font; History of a recurring task now starts with History and Stats links.

- [2026-12-11] **[Implement]**
  Touched undeclared files: comment fixes in task-stats.js, core/stats.js, and visual-style-guide.md; service worker VERSION bump.
  - Mechanical: node scripts/check-sw-version.mjs --update.
  - Produces scripts/sw-precache-hashes.json.

- [2026-12-11] **[Implement]**
  Size note: 15 counted files and 1087 lines exceed the estimate; moved Stats tests count twice, and Task Stats moved in ui-design.md.

- [2026-12-11] **[Verify]**
  Unit suite, lint, service worker check, and the three Playwright specs pass; see validation-proof.md.
  - 2706 unit tests passed.
  - 162 Playwright tests passed.

- [2026-12-11] **[Visual]**
  Saved before and after screenshots of the tab strip and History at 390 and 1280 px in screenshots/.
  - Linked from validation-proof.md.

- [2026-12-11] **[Doc]**
  Updated ui-design.md, requirements.md STAT-1, the wireframes, and CHANGELOG.md.

- [2026-12-11] **[Verify]**
  Recorded task outcomes.
  - Files touched: 15.
  - Lines touched: 1087.
  - Reopenings: 0.

- [2026-12-11] **[Review]**
  Round 1 requested (mode: human).

- [2026-12-11] **[Review]**
  Round 1 rejected by @gpellicciotta: Review by Claude at the owner's request.
  - Findings: [review-findings-1.md](T0422-replace-the-editor-s-stats-tab-with-a/review-findings-1.md).

- [2026-12-11] **[Size]**
  Size approved by @gpellicciotta for 16 files, 1099 lines.

- [2026-12-11] **[Verify]**
  Rework tests fail on 346cb084: 8 unit and 19 Playwright tests, including the legend edge at both widths.

- [2026-12-11] **[Implement]**
  Replaced the History strip with a Stats button beside Refresh; a task's stats close back to the opening editor or overview.
  - Commit a5534ac0.

- [2026-12-11] **[Decided]**
  The per-task close button keeps its glyph and reads Back to the task or Back to Stats; the overview keeps Close Stats.

- [2026-12-11] **[Implement]**
  Started the chart key at the plot start; a History redraw now keeps focus on a focused action such as Stats.

- [2026-12-11] **[Implement]**
  Undeclared files: app.js, layout.js, stats.js, task-history.js, the style gallery, and the new stats-exit.test.js.

- [2026-12-11] **[Implement]**
  Size note: 20 counted files and 1317 lines exceed the approved 16 files and 1099; the close paths span app, layout, and view.

- [2026-12-11] **[Verify]**
  Unit suite, lint, service worker check, and the full Playwright suite pass; see validation-proof.md.
  - 2712 unit tests passed.
  - 583 Playwright tests passed, 2 skipped.

- [2026-12-11] **[Visual]**
  Saved before and after screenshots of History, per-task Stats, and the legend at 390 and 1280 px.

- [2026-12-11] **[Doc]**
  Updated ui-design.md History, One task, Task Stats, and Utility view exit; the wireframes, gallery, and CHANGELOG.md.

- [2026-12-11] **[Verify]**
  Recorded task outcomes.
  - Files touched: 20.
  - Lines touched: 1317.
  - Reopenings: 0.

- [2026-12-11] **[Review]**
  Round 2 requested (mode: human).

- [2026-12-11] **[Review]**
  Round 2 rejected by @gpellicciotta: Center the chart and legend, and drop the table's closing line.
  - Findings: [review-findings-2.md](T0422-replace-the-editor-s-stats-tab-with-a/review-findings-2.md).

- [2026-12-11] **[Implement]**
  Wrote round 2 geometry tests for a centered plot and key and no line under the table.
  - Added expectHorizontallyCentered to geometry.js, measuring the union of all matches.
  - Added linesBelow to stats.spec.js, listing borders drawn below an element.

- [2026-12-11] **[Verify]**
  Confirmed the round 2 tests fail: plot 44 px right of center, then a section border under the key.
  - 390 px: plot center 239 px vs column 195 px.
  - 1280 px: plot center 812 px vs column 768 px.
  - Wireframe phone preview: plot center 496 px vs column 452 px.
  - After centering: div.editor-panel__section bottom border found below the key.

- [2026-12-11] **[Implement]**
  Sized the axis column to its widest label and mirrored it with a hidden gutter, centering plot and key.
  - Dropped the closing border of the last shown Stats section, keeping the table row border.
  - Removed the unused --width-chart-axis token and bumped the service worker to 2026-12-11.5.

- [2026-12-11] **[Decided]**
  A hidden gutter of the same tick labels mirrors the axis, so both columns match without measuring.

- [2026-12-11] **[Visual]**
  Saved before-r2 and after-r2 chart and table screenshots at 390 and 1280 px.

- [2026-12-11] **[Doc]**
  Updated ui-design.md One task and Task Stats, the visual style guide, the Stats wireframe, and CHANGELOG.md.

- [2026-12-11] **[Verify]**
  Verified round 2: unit 2728 passed, eslint clean, check:sw OK, full Playwright 586 passed.

- [2026-12-11] **[Review]**
  Round 3 requested (mode: human).

- [2026-12-11] **[Review]**
  Round 3 approved by @gpellicciotta: Chart centered and the table's closing line removed.

- [2026-12-11] **[Complete]**
  Task completed successfully.

## Screenshots
- Tab strip: [before 390](T0422-replace-the-editor-s-stats-tab-with-a/screenshots/before-tabs-390.png), [after 390](T0422-replace-the-editor-s-stats-tab-with-a/screenshots/after-tabs-390.png), [before 1280](T0422-replace-the-editor-s-stats-tab-with-a/screenshots/before-tabs-1280.png), [after 1280](T0422-replace-the-editor-s-stats-tab-with-a/screenshots/after-tabs-1280.png).
- History: [before 390](T0422-replace-the-editor-s-stats-tab-with-a/screenshots/before-history-390.png), [after 390](T0422-replace-the-editor-s-stats-tab-with-a/screenshots/after-history-390.png), [before 1280](T0422-replace-the-editor-s-stats-tab-with-a/screenshots/before-history-1280.png), [after 1280](T0422-replace-the-editor-s-stats-tab-with-a/screenshots/after-history-1280.png).
- Round 1 rework: [History before 390](T0422-replace-the-editor-s-stats-tab-with-a/screenshots/before-r1-history-390.png), [after 390](T0422-replace-the-editor-s-stats-tab-with-a/screenshots/after-r1-history-390.png), [Stats before 1280](T0422-replace-the-editor-s-stats-tab-with-a/screenshots/before-r1-stats-1280.png), [after 1280](T0422-replace-the-editor-s-stats-tab-with-a/screenshots/after-r1-stats-1280.png), [legend before 390](T0422-replace-the-editor-s-stats-tab-with-a/screenshots/before-r1-legend-390.png), [after 390](T0422-replace-the-editor-s-stats-tab-with-a/screenshots/after-r1-legend-390.png); all widths in validation-proof.md.
- Round 2 rework: [chart before 390](T0422-replace-the-editor-s-stats-tab-with-a/screenshots/before-r2-chart-390.png), [after 390](T0422-replace-the-editor-s-stats-tab-with-a/screenshots/after-r2-chart-390.png), [chart before 1280](T0422-replace-the-editor-s-stats-tab-with-a/screenshots/before-r2-chart-1280.png), [after 1280](T0422-replace-the-editor-s-stats-tab-with-a/screenshots/after-r2-chart-1280.png), [table before 390](T0422-replace-the-editor-s-stats-tab-with-a/screenshots/before-r2-table-390.png), [after 390](T0422-replace-the-editor-s-stats-tab-with-a/screenshots/after-r2-table-390.png), [table before 1280](T0422-replace-the-editor-s-stats-tab-with-a/screenshots/before-r2-table-1280.png), [after 1280](T0422-replace-the-editor-s-stats-tab-with-a/screenshots/after-r2-table-1280.png).
