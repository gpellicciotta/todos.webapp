---
id: T0356
owner: "@codex"
needs: []
branch: task/T0356-give-closed-recurring-at-most-periods-a-completed
worktree: .plan/work/T0356-give-closed-recurring-at-most-periods-a-completed
status: active
started_at: "2026-12-03T22:31:43Z"
ended_at: —
review: agent
preview: none
protocol: standard
---
# T0356: Give closed recurring at-most periods a Completed or Failed verdict at local roll-over instead of keeping them open

## Goals
The local `roll-over` keeps a recurring occurrence's status, so a closed "at most" day stays `in-progress`.
The History tab then derived the verdict from progress (T0355), but summaries elsewhere still count it as open.
Close such periods as Completed when progress stays within the limit, else Failed, as the service does.
First confirm the service's verdict rule in todos.server's business-logic-spec.md.
Drop the History-side derivation in task-history.js once the store gives the verdict.
Completion check: `npx vitest run tests/unit/occurrences.test.js tests/unit/task-editor.test.js` passes.
Size estimate: 3 files, 120 lines

### Declared Files
- src/js/core/occurrences.js
- src/js/views/task-history.js
- tests/unit/occurrences.test.js

## Task Execution Steps
- [ ] **[Read]**      Read the roll-over fold and the service's verdict rule for recurring "at most" goals.
- [ ] **[Implement]** Author a failing unit test: a closed "at most" day rolls over as Completed or Failed.
- [ ] **[Verify]**    Run the test and confirm it fails.
- [ ] **[Implement]** Give the verdict at roll-over and drop the History derivation.
- [ ] **[Verify]**    Run the occurrence and editor unit tests.
- [ ] **[Doc]**       Update CHANGELOG.md and the local-store spec.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-03] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-03] **[Doc]**
  Found during T0355: History showed closed "at most" days as Partly done before it derived their verdict.
