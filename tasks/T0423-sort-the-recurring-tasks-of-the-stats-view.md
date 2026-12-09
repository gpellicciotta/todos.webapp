---
id: T0423
owner: ~
needs: ['T0421']
branch: —
worktree: —
status: ready
started_at: —
ended_at: —
review: human
preview: none
protocol: standard
---
# T0423: Sort the recurring tasks of the Stats view by any of its columns

## Goals
Let users sort the recurring tasks in the Stats view by any column, in both directions.
The weakest completion rate stays the default order.

## Task Execution Steps
- [ ] **[Read]**      Read the Stats section of ui-design.md, stats.js, and core/stats.js.
- [ ] **[Implement]** Write failing unit and Playwright tests from the technical spec.
- [ ] **[Verify]**    Run the new tests and confirm they fail.
- [ ] **[Implement]** Extend `sortOverview` with a sort key and direction.
- [ ] **[Implement]** Add the column headers and the compact sort control.
- [ ] **[Verify]**    Run unit tests, Playwright tests, lint, and the service worker check.
- [ ] **[Visual]**    Screenshot the sort controls in both themes at 390 and 1280 px.
- [ ] **[Doc]**       Update ui-design.md, requirements.md, the wireframes, and CHANGELOG.md.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-09] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-09] **[Review]**
  Review raised from agent to human.

