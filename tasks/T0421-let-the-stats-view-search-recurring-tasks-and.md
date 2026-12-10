---
id: T0421
owner: "@claude"
session: claude-20261210-af5c65
needs: []
branch: task/T0421-let-the-stats-view-search-recurring-tasks-and
worktree: .plan/work/T0421-let-the-stats-view-search-recurring-tasks-and
status: active
started_at: "2026-12-10T20:17:49Z"
ended_at: —
review: human
preview: none
protocol: standard
usage:
  worker: {turns: 2, duration_s: 1816.8, input: 10, output: 1746, cache_read: 980821, cache_write: 11347}
work_duration: 1816.1
---
# T0421: Let the Stats view search recurring tasks and show the selected task's stats

## Goals
Make the Stats view (`#/stats`) the place for one recurring task's stats.
Users search the recurring tasks, select one, and see its range, tiles, chart, and table there.
The editor's Stats tab stays until T0422 removes it.

## Task Execution Steps
- [ ] **[Read]**      Read the Stats and Stats Tab sections of ui-design.md, stats.js, and task-stats.js.
- [ ] **[Implement]** Write failing unit and Playwright tests from the technical spec.
- [ ] **[Verify]**    Run the new tests and confirm they fail.
- [ ] **[Implement]** Add the search field and the one-task stats screen to the Stats view.
- [ ] **[Implement]** Add the route that opens Status at a period.
- [ ] **[Verify]**    Run unit tests, Playwright tests, lint, and the service worker check.
- [ ] **[Visual]**    Screenshot search, no match, and one-task states in both themes at 390 and 1280 px.
- [ ] **[Doc]**       Update ui-design.md, requirements.md, the wireframes, and CHANGELOG.md.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-09] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-09] **[Review]**
  Review raised from agent to human.

