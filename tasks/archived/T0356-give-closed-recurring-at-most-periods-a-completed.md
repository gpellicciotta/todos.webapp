---
id: T0356
owner: "@codex"
session: codex-20261203-c5ec8c
needs: []
branch: task/T0356-give-closed-recurring-at-most-periods-a-completed
worktree: .plan/work/T0356-give-closed-recurring-at-most-periods-a-completed
status: completed
started_at: "2026-12-03T22:31:43Z"
ended_at: "2026-12-03T22:45:03Z"
review: agent
preview: none
protocol: standard
usage:
  worker: {turns: 3, duration_s: 580.7, input: 97943, output: 17251, cache_read: 7232000, cache_write: 0}
  review: {turns: 3, duration_s: 151.5, input: 74877, output: 4400, cache_read: 652672, cache_write: 0}
review_status: approved
review_round: 3
review_requested_at: "2026-12-03T22:44:15Z"
review_session: codex-20261203-cdd73b
work_duration: 799.9
reviewed_by: "@codex"
completion-commit: 96551aea31fec04191279ebd72360a04f1089fa1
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
- [x] **[Review]**    Obtain review approval of the finished work before completion.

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

- [2026-12-03] **[Review]**
  Round 1 rejected by @codex: [Decided]** Reject: missing readings receive the wrong verdict, and previously closed periods lose their History verdict.
  - Findings: [review-findings-1.md](T0356-give-closed-recurring-at-most-periods-a-completed/review-findings-1.md).

- [2026-12-03] **[Implement]**
  Review rework repairs existing period verdicts in the version 8 upgrade and carries readings through skipped periods.
  - Undeclared files: src/js/store/db.js, src/js/store/migrate.js, tests/unit/store-db.test.js, tests/unit/store-recurrence.test.js.

- [2026-12-03] **[Verify]**
  Both new regressions failed before rework; 246 unit tests, two browser tests, and ESLint passed afterward.
  - Size note: Upgrade and its regression tests are required to repair existing records.
  - Files touched: 9.
  - Lines touched: 162.
  - Reopenings: 0.

- [2026-12-03] **[Verify]**
  Correction: The final diff touches 10 counted files; documentation and migration tests are included.

- [2026-12-03] **[Review]**
  Round 2 requested (mode: agent).

- [2026-12-03] **[Review]**
  Round 2 rejected by @codex: [Decided]** Reject: two paths still lose the required verdict or carried reading.
  - Findings: [review-findings-2.md](T0356-give-closed-recurring-at-most-periods-a-completed/review-findings-2.md).

- [2026-12-03] **[Implement]**
  Review rework chains verdict repair after older upgrades and preserves the previous reading during refolds.
  - Undeclared file: src/js/store/tasks.js.

- [2026-12-03] **[Verify]**
  Both regressions failed before rework; 312 unit tests, two browser tests, and ESLint passed afterward.
  - Size note: Upgrade sequencing and reading refolds require store-level regression coverage.
  - Files touched: 11.
  - Lines touched: 226.
  - Reopenings: 0.

- [2026-12-03] **[Review]**
  Round 3 requested (mode: agent).

- [2026-12-03] **[Review]**
  Round 3 approved by @codex: [Decided]** Approve.
  - Findings: [review-findings-3.md](T0356-give-closed-recurring-at-most-periods-a-completed/review-findings-3.md).

- [2026-12-03] **[Complete]**
  Task completed successfully.

