---
id: T0421
owner: "@claude"
session: claude-20261210-af5c65
needs: []
branch: task/T0421-let-the-stats-view-search-recurring-tasks-and
worktree: .plan/work/T0421-let-the-stats-view-search-recurring-tasks-and
status: completed
started_at: "2026-12-10T20:17:49Z"
ended_at: "2026-12-11T00:16:25Z"
review: human
preview: none
protocol: standard
usage:
  worker: {turns: 3, duration_s: 2257.4, input: 42, output: 11320, cache_read: 5252057, cache_write: 39755}
work_duration: 2318.1
review_status: approved
review_round: 1
review_requested_at: "2026-12-10T20:56:25Z"
reviewed_by: "@gpellicciotta"
completion-commit: f9a797957eada7ea82de46ae2be9ff05a0cec1e5
---
# T0421: Let the Stats view search recurring tasks and show the selected task's stats

## Goals
Make the Stats view (`#/stats`) the place for one recurring task's stats.
Users search the recurring tasks, select one, and see its range, tiles, chart, and table there.
The editor's Stats tab stays until T0422 removes it.

## Task Execution Steps
- [x] **[Read]**      Read the Stats and Stats Tab sections of ui-design.md, stats.js, and task-stats.js.
- [x] **[Implement]** Write failing unit and Playwright tests from the technical spec.
- [x] **[Verify]**    Run the new tests and confirm they fail.
- [x] **[Implement]** Add the search field and the one-task stats screen to the Stats view.
- [x] **[Implement]** Add the route that opens Status at a period.
- [x] **[Verify]**    Run unit tests, Playwright tests, lint, and the service worker check.
- [x] **[Visual]**    Screenshot search, no match, and one-task states in both themes at 390 and 1280 px.
- [x] **[Doc]**       Update ui-design.md, requirements.md, the wireframes, and CHANGELOG.md.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-09] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-09] **[Review]**
  Review raised from agent to human.

- [2026-12-10] **[Visual]**
  Compared screenshots in both themes at 390 and 1280 px; the before one-task screen is the editor's Stats tab.
  - Overview before: [390-light](T0421-let-the-stats-view-search-recurring-tasks-and/before-overview-390-light.png), [390-dark](T0421-let-the-stats-view-search-recurring-tasks-and/before-overview-390-dark.png), [1280-light](T0421-let-the-stats-view-search-recurring-tasks-and/before-overview-1280-light.png), [1280-dark](T0421-let-the-stats-view-search-recurring-tasks-and/before-overview-1280-dark.png)
  - Overview after: [390-light](T0421-let-the-stats-view-search-recurring-tasks-and/after-overview-390-light.png), [390-dark](T0421-let-the-stats-view-search-recurring-tasks-and/after-overview-390-dark.png), [1280-light](T0421-let-the-stats-view-search-recurring-tasks-and/after-overview-1280-light.png), [1280-dark](T0421-let-the-stats-view-search-recurring-tasks-and/after-overview-1280-dark.png)
  - One task before: [390-light](T0421-let-the-stats-view-search-recurring-tasks-and/before-one-task-390-light.png), [390-dark](T0421-let-the-stats-view-search-recurring-tasks-and/before-one-task-390-dark.png), [1280-light](T0421-let-the-stats-view-search-recurring-tasks-and/before-one-task-1280-light.png), [1280-dark](T0421-let-the-stats-view-search-recurring-tasks-and/before-one-task-1280-dark.png)
  - One task after: [390-light](T0421-let-the-stats-view-search-recurring-tasks-and/after-one-task-390-light.png), [390-dark](T0421-let-the-stats-view-search-recurring-tasks-and/after-one-task-390-dark.png), [1280-light](T0421-let-the-stats-view-search-recurring-tasks-and/after-one-task-1280-light.png), [1280-dark](T0421-let-the-stats-view-search-recurring-tasks-and/after-one-task-1280-dark.png)
  - Search after: [390-light](T0421-let-the-stats-view-search-recurring-tasks-and/after-search-390-light.png), [390-dark](T0421-let-the-stats-view-search-recurring-tasks-and/after-search-390-dark.png), [1280-light](T0421-let-the-stats-view-search-recurring-tasks-and/after-search-1280-light.png), [1280-dark](T0421-let-the-stats-view-search-recurring-tasks-and/after-search-1280-dark.png)
  - No match after: [390-light](T0421-let-the-stats-view-search-recurring-tasks-and/after-no-match-390-light.png), [390-dark](T0421-let-the-stats-view-search-recurring-tasks-and/after-no-match-390-dark.png), [1280-light](T0421-let-the-stats-view-search-recurring-tasks-and/after-no-match-1280-light.png), [1280-dark](T0421-let-the-stats-view-search-recurring-tasks-and/after-no-match-1280-dark.png)

- [2026-12-10] **[Decided]**
  Search ignores accents like other find fields; periods open through a period query; each task screen keeps its scroll.

- [2026-12-10] **[Implement]**
  Added search, the one-task screen, and the period route; narrowed range columns so three fit one line.
  - Undeclared: gallery and style guide show the new components.
  - Undeclared: service-worker.js version bump and generated precache hashes.
  - app.js was declared but needed no change.

- [2026-12-10] **[Verify]**
  Vitest 2684 passed, lint and service worker check clean, 279 affected browser tests passed.

- [2026-12-10] **[Verify]**
  Recorded task outcomes. Size note: search, selection, and the one-task screen are one path.
  - Files touched: 13.
  - Lines touched: 473.
  - Reopenings: 0.

- [2026-12-10] **[Read]**
  Read the Stats and Stats Tab sections of ui-design.md, stats.js, task-stats.js, the router, and the editor's period handling.

- [2026-12-10] **[Review]**
  Round 1 requested (mode: human).

- [2026-12-10] **[Verify]**
  Merged main with T0429, bumped the service worker version, and passed unit tests, lint, and Stats, editor, and wireframe browser tests.

- [2026-12-11] **[Verify]**
  Merged main with T0427 and T0430; a routed period now shares the 5 second server wait. Unit tests, lint, and 578 browser tests passed.

- [2026-12-11] **[Review]**
  Round 1 approved by @gpellicciotta.

- [2026-12-11] **[Complete]**
  Task completed successfully.

