---
id: T0442
owner: "@claude"
session: claude-20261211-ac1f95
needs: []
branch: task/T0442-restore-on-focus-field-values-on-escape-and
worktree: .plan/work/T0442-restore-on-focus-field-values-on-escape-and
status: completed
started_at: "2026-12-11T13:53:28Z"
ended_at: "2026-12-11T19:28:03Z"
review: human
preview: none
protocol: standard
usage:
  worker: {turns: 3, duration_s: 2072.1, input: 36, output: 7122, cache_read: 2743529, cache_write: 17904}
work_duration: 3145.0
review_status: approved
review_round: 1
review_requested_at: "2026-12-11T14:45:51Z"
reviewed_by: "@gpellicciotta"
completion-commit: 89b65cf052ff95ea0ee9b503fbe2280f98c799ab
---
# T0442: Restore on-focus field values on Escape and ask Discard changes on dirty panel close

## Goals
Follow Rules 1 and 2 in `docs/specs/ui-design.md`: pressing Escape in a focused single-field edit in editors or Settings restores the value it had on focus without saving or closing, and closing an editor panel with unsaved Rule-2 changes asks "Discard changes?" first.

## Task Execution Steps
- [x] **[Implement]** Add failing unit tests for Escape value restore and dirty panel Discard changes prompt.
- [x] **[Verify]**    Run editor panel and Settings unit tests and confirm the new tests fail.
- [x] **[Implement]** Update `editor-panel.js`, `settings.js`, `task-editor.js`, `list-editor.js`, and `foods.js`.
- [x] **[Verify]**    Run unit and e2e tests and capture before and after screenshots of Discard changes.
- [x] **[Doc]**       Update `docs/specs/ui-design.md` and `CHANGELOG.md`.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-11] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-11] **[Review]**
  Review raised from agent to human.

- [2026-12-11] **[Verify]**
  Six new Escape-restore unit tests fail before implementation; guard tests for comboboxes, checkboxes, and note drafts pass.

- [2026-12-11] **[Implement]**
  Added field-restore.js and wired it into the editor panel and Settings; task-editor, list-editor, and foods needed no change.
  - Note draft opts out with data-escape-keeps.
  - Other Rule 2 guards stay with T0439, T0443, T0444.

- [2026-12-11] **[Verify]**
  Unit, lint, and task-editor e2e suites pass; screenshots linked in validation-proof.md.
  - [before 1280](T0442-restore-on-focus-field-values-on-escape-and/before-escape-1280.png).
  - [after 1280](T0442-restore-on-focus-field-values-on-escape-and/after-escape-1280.png).

- [2026-12-11] **[Doc]**
  Updated the ui-design.md audit rows, Rule 1 notes, and CHANGELOG.md.
  - Size note: 9 counted files, 297 lines; mostly tests.

- [2026-12-11] **[Review]**
  Round 1 requested (mode: human).

- [2026-12-11] **[Review]**
  Round 1 approved by @gpellicciotta: Escape restores changed fields in the editors and Settings; a second Escape closes.

- [2026-12-11] **[Complete]**
  Task completed successfully.

