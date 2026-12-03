---
id: T0356
owner: "@codex"
session: codex-20261203-c5ec8c
needs: []
branch: task/T0356-give-closed-recurring-at-most-periods-a-completed
worktree: .plan/work/T0356-give-closed-recurring-at-most-periods-a-completed
status: active
started_at: "2026-12-03T22:31:43Z"
ended_at: —
review: agent
preview: none
protocol: standard
usage:
  worker: {turns: 1, duration_s: 195.0, input: 54884, output: 4683, cache_read: 1839744, cache_write: 0}
review_status: pending
review_round: 1
review_requested_at: "2026-12-03T22:35:09Z"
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
- [x] **[Read]**      Read the roll-over fold and the service's verdict rule for recurring "at most" goals.
- [x] **[Implement]** Author a failing unit test: a closed "at most" day rolls over as Completed or Failed.
- [x] **[Verify]**    Run the test and confirm it fails.
- [x] **[Implement]** Give the verdict at roll-over and drop the History derivation.
- [x] **[Verify]**    Run the occurrence and editor unit tests.
- [x] **[Doc]**       Update CHANGELOG.md and the local-store spec.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-03] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-03] **[Doc]**
  Found during T0355: History showed closed "at most" days as Partly done before it derived their verdict.

- [2026-12-03] **[Decided]**
  The service closes at-most periods as completed within the limit and failed above it; missing readings fail.

- [2026-12-03] **[Verify]**
  The regression failed before the fix; unit and browser scenarios passed afterward. ESLint passed. Markdown lint reported six pre-existing issues.
  - Undeclared files: docs/specs/local-store.md, docs/specs/ui-design.md, tests/unit/task-editor.test.js.
  - Files touched: 6.
  - Lines touched: 30.
  - Reopenings: 0.

- [2026-12-03] **[Read]**
  Confirmed the service verdict rule and inspected the local roll-over fold.

- [2026-12-03] **[Implement]**
  Added regression coverage, assigned period-end verdicts, and removed the History derivation.

- [2026-12-03] **[Doc]**
  Updated the local-store and UI specifications and the changelog.

- [2026-12-03] **[Review]**
  Round 1 requested (mode: agent).

