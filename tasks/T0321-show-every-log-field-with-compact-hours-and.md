---
id: T0321
owner: "@codex"
session: codex-20261201-e317ab
needs: []
branch: task/T0321-show-every-log-field-with-compact-hours-and
worktree: .plan/work/T0321-show-every-log-field-with-compact-hours-and
status: completed
started_at: "2026-12-01T01:31:25Z"
ended_at: "2026-12-01T01:57:44Z"
review: agent
preview: none
protocol: standard
usage:
  worker: {turns: 2, duration_s: 1172.4, input: 151602, output: 26423, cache_read: 20663168, cache_write: 0}
  review: {turns: 2, duration_s: 258.9, input: 40923, output: 8241, cache_read: 1476480, cache_write: 66398}
work_duration: 1578.7
review_status: approved
review_round: 1
review_requested_at: "2026-12-01T01:53:00Z"
reviewed_by: "@codex"
review_session: codex-20261201-2bb730
completion-commit: 374202776d5ad7b265ce3ea10e4c30f4a93a6048
---
# T0321: Show every log field with compact hours and minutes, and simplify the Notes and Configuration fields of the task editor

## Goals
Show every Log form field at all times, the goal's own field first, and drop the "+ Time spent", "+ Amount", and "+ Check" buttons.
Enter time as hours and minutes side by side, each sized for two digits, aligned to the right edge; Target uses the same field.
Rename the Log form's "Label (optional)" to "Comment".
Drop the visible "Add note" label so the note field spans the editor.
Turn Goal and Recurrence into drop-downs labeled by their section headings.
Show the task's lists under Add to list as small removable chips.
The design is in T0320's proposal page; see technical-spec.md.

## Task Execution Steps
- [x] **[Read]**      Read technical-spec.md and the proposal page screens Status, Notes, and Configuration.
- [x] **[Implement]** Author failing unit and browser tests for the log fields, duration field, drop-downs, note field, and chips.
- [x] **[Verify]**    Run the new tests and record their failure output in validation-proof.md.
- [x] **[Implement]** Build the form changes and move their draft styles into src/css.
- [x] **[Verify]**    Run the affected unit tests, task-editor.spec.js, and wireframes.spec.js until they pass.
- [x] **[Visual]**    Capture before and after screenshots in light and dark, at 390 and 1280 px.
- [x] **[Doc]**       Update ui-design.md, the wireframe page, and CHANGELOG.md.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-11-30] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-01] **[Verify]**
  The first log-field regression test fails because the time field is hidden. Implementation and remaining verification are incomplete.

- [2026-12-01] **[Blocked]**
  Resumed: unfinished work is not a blocker. Continue from the failing log-field test; suspend only for a real external blocker.

- [2026-12-01] **[Verify]**
  Baseline regression tests failed; final fast suite passed 2,245 tests and browser suites passed 49 tests. Baseline comparisons for later assertions were run after implementation.

- [2026-12-01] **[Visual]**
  Captured Status, Notes, and Configuration before and after in light and dark at 390 and 1280 pixels; inspected representative captures.
  - [Status before](T0321-show-every-log-field-with-compact-hours-and/before-task-editor-390-light.png) and [after](T0321-show-every-log-field-with-compact-hours-and/after-task-editor-390-light.png).
  - [Notes after](T0321-show-every-log-field-with-compact-hours-and/after-task-editor-notes-390-light.png); [Configuration after](T0321-show-every-log-field-with-compact-hours-and/after-task-editor-configuration-390-dark.png).

- [2026-12-01] **[Verify]**
  ESLint passed. Markdown lint reported five existing changelog issues, including an inaccessible external link; no new prose findings were reported.

- [2026-12-01] **[Implement]**
  Implemented the log fields, compact durations, note field, dropdowns, and removable list chips.

- [2026-12-01] **[Doc]**
  Updated the task editor design specification, wireframe states, and changelog.

- [2026-12-01] **[Verify]**
  Recorded task outcomes.
  - Files touched: 8.
  - Lines touched: 352.
  - Reopenings: 0.

- [2026-12-01] **[Review]**
  Round 1 requested (mode: agent).

- [2026-12-01] **[Review]**
  Round 1 approved by @codex: [Decided]** Approved.
  - Findings: [review-findings-1.md](T0321-show-every-log-field-with-compact-hours-and/review-findings-1.md).

- [2026-12-01] **[Complete]**
  Task completed successfully.

