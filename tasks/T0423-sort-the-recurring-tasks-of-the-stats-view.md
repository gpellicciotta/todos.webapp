---
id: T0423
owner: "@claude"
session: claude-20261211-77bc2a
needs: []
branch: task/T0423-sort-the-recurring-tasks-of-the-stats-view
worktree: .plan/work/T0423-sort-the-recurring-tasks-of-the-stats-view
status: completed
started_at: "2026-12-11T00:55:54Z"
ended_at: "2026-12-11T08:29:46Z"
review: human
preview: none
protocol: standard
usage:
  worker: {turns: 2, duration_s: 2815.7, input: 366, output: 117795, cache_read: 34642386, cache_write: 458728}
review_status: approved
review_round: 2
review_requested_at: "2026-12-11T08:17:33Z"
work_duration: 2815.7
reviewed_by: "@gpellicciotta"
completion-commit: 06006eabf102b93f0bb3a798d37481d975cc8ced
---
# T0423: Sort the recurring tasks of the Stats view by any of its columns

## Goals
Let users sort the recurring tasks in the Stats view by any column, in both directions.
The weakest completion rate stays the default order.

## Task Execution Steps
- [x] **[Read]**      Read the Stats section of ui-design.md, stats.js, and core/stats.js.
- [x] **[Implement]** Write failing unit and Playwright tests from the technical spec.
- [x] **[Verify]**    Run the new tests and confirm they fail.
- [x] **[Implement]** Extend `sortOverview` with a sort key and direction.
- [x] **[Implement]** Add the column headers and the compact sort control.
- [x] **[Verify]**    Run unit tests, Playwright tests, lint, and the service worker check.
- [x] **[Visual]**    Screenshot the sort controls in both themes at 390 and 1280 px.
- [x] **[Doc]**       Update ui-design.md, requirements.md, the wireframes, and CHANGELOG.md.
- [x] **[Implement]** Merge main, keeping T0431's view readiness and this task's sort controls.
- [x] **[Implement]** Write failing tests for the Stats actions menu and the arrow glyph.
- [x] **[Verify]**    Run the new tests and confirm they fail.
- [x] **[Implement]** Replace the narrow select with the Stats actions menu; add the arrow icon.
- [x] **[Verify]**    Rerun unit, lint, service worker, and affected browser suites; recount the size.
- [x] **[Doc]**       Update ui-design.md, the wireframes with an open menu state, screenshots, and CHANGELOG.md.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-09] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-09] **[Review]**
  Review raised from agent to human.

- [2026-12-11] **[Read]**
  Read the Stats spec, both stats.js modules, the row CSS, and the existing tests; the wireframes use the app stylesheet.

- [2026-12-11] **[Verify]**
  New unit and Playwright tests fail before the implementation: 8 unit cases and 5 Playwright tests.

- [2026-12-11] **[Implement]**
  Added sort keys to sortOverview and the column headers, Sort by select, and direction button to the Stats view.
  - Undeclared files: tokens.css, visual-style-guide.md, service-worker.js, sw-precache-hashes.json.

- [2026-12-11] **[Verify]**
  Unit suite, lint, service worker check, and 582 Playwright tests pass; proof in validation-proof.md.
  - Vitest: 2713 passed.
  - Playwright: 582 passed, stats and wireframes included.

- [2026-12-11] **[Visual]**
  Screenshots in both themes at 390 and 1280 px, before and after, linked in validation-proof.md.
  - [after-1280-light](T0423-sort-the-recurring-tasks-of-the-stats-view/screenshots/after-1280-light.png).
  - [after-streak-desc-390-dark](T0423-sort-the-recurring-tasks-of-the-stats-view/screenshots/after-streak-desc-390-dark.png).

- [2026-12-11] **[Doc]**
  Updated ui-design.md, requirements.md with STAT-8, the Stats wireframe with a Sorted by streak state, the visual style guide, and CHANGELOG.md.

- [2026-12-11] **[Implement]**
  Size note: crossed the typical line at 12 counted files and 474 lines; tests and docs grew, and the controls cannot merge apart.
  - Undeclared: tokens.css, visual-style-guide.md, service-worker.js.
  - Mechanical: sw-precache-hashes.json, by check-sw-version.mjs --update.

- [2026-12-11] **[Review]**
  For review: the direction button reuses the chevron, which resembles the select's own chevron; an arrow icon could replace both.

- [2026-12-11] **[Verify]**
  Recorded task outcomes.
  - Files touched: 12.
  - Lines touched: 474.
  - Reopenings: 0.

- [2026-12-11] **[Review]**
  Round 1 requested (mode: human).

- [2026-12-11] **[Review]**
  Round 1 rejected by @gpellicciotta: Sort through an overflow menu on phones, use an arrow glyph, and merge main.
  - Findings: [review-findings-1.md](T0423-sort-the-recurring-tasks-of-the-stats-view/review-findings-1.md).

- [2026-12-11] **[Implement]**
  Merged main; kept T0431's first, settleFirst, within, and idle flow with this task's order and draw(read); bumped the service worker VERSION to 2026-12-11.4.

- [2026-12-11] **[Verify]**
  The new menu, arrow, and wireframe tests fail before the rework: 5 Playwright tests.

- [2026-12-11] **[Implement]**
  Replaced the narrow Sort by select and direction button with the Stats actions menu; added the arrow-down icon for the active header.
  - Follow-up T0441: vendored tooltip error on keyboard-closed view menus.

- [2026-12-11] **[Verify]**
  Unit, lint, service worker, and 165 Playwright tests pass after the merge and rework; proof in validation-proof.md.
  - Size note: 13 files, 637 lines; merge kept tests and docs together.

- [2026-12-11] **[Doc]**
  Updated ui-design.md, the wireframes with a Stats actions state, CHANGELOG.md, and round 2 screenshots.
  - [round2-menu-open-390-light](T0423-sort-the-recurring-tasks-of-the-stats-view/screenshots/round2-menu-open-390-light.png).

- [2026-12-11] **[Verify]**
  Recorded task outcomes.
  - Files touched: 13.
  - Lines touched: 637.
  - Reopenings: 0.

- [2026-12-11] **[Review]**
  Round 2 requested (mode: human).

- [2026-12-11] **[Review]**
  Round 2 approved by @gpellicciotta: Phone sorting through the Stats actions menu, and an arrow on the active header.

- [2026-12-11] **[Complete]**
  Task completed successfully.

