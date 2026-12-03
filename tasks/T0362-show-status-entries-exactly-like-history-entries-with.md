---
id: T0362
owner: "@claude-code"
needs: []
branch: —
worktree: —
status: completed
started_at: "2026-12-03T14:14:38Z"
ended_at: "2026-12-03T21:43:02Z"
review: human
preview: none
protocol: standard
review_status: approved
review_round: 2
review_requested_at: "2026-12-03T14:38:16Z"
reviewed_by: "@gpellicciotta"
completion-commit: 5aedc0d98ae77a9aa59ef801850db6e4b4be1653
---
# T0362: Show Status entries exactly like History entries with a remove button, and note lines as time then author

## Goals
Show Status entries exactly like History entries with a remove button, and note lines as time then author.
The user asked for the same record look in Status, differing only by the remove button.
Note lines read "{{date/time}} · {{author}}".
See [technical-spec.md](T0362-show-status-entries-exactly-like-history-entries-with/technical-spec.md).

## Task Execution Steps
- [x] **[Implement]** Implement required changes for T0362.
- [x] **[Verify]**    Verify implementation with automated test suites.
- [x] **[Doc]**       Update documentation and CHANGELOG.md.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-03] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-03] **[Review]**
  Review raised from agent to human.

- [2026-12-03] **[Implement]**
  Moved the record look into records.js, used it for Status entries with a remove button, and dated notes before their author.

- [2026-12-03] **[Verify]**
  Unit tests, lint, and affected e2e pass; captured before and after screenshots and checked keyboard removal live.
  - Files touched: 17.
  - Reopenings: 0.

- [2026-12-03] **[Doc]**
  Updated ui-design.md, the visual style guide, wireframe, gallery, and CHANGELOG.md.

- [2026-12-03] **[Review]**
  Round 1 requested (mode: human).

- [2026-12-03] **[Implement]**
  Showed a one-day occurrence once in note marks, after the user saw Today – Today.

- [2026-12-03] **[Implement]**
  Dropped the occurrence mark from notes on the current occurrence, as the user asked.

- [2026-12-03] **[Review]**
  Round 1 approved by @giova.

- [2026-12-03] **[Review]**
  Round 2 approved by @gpellicciotta.

- [2026-12-03] **[Review]**
  User approved T0362 in the running app.
  - Files touched: 19.
  - Reopenings: 0.

- [2026-12-03] **[Complete]**
  Task completed successfully.

