---
id: T0449
owner: "@claude"
session: claude-20261212-ab0c49
needs: []
branch: task/T0449-make-food-unit-edits-save-on-change-and
worktree: .plan/work/T0449-make-food-unit-edits-save-on-change-and
status: completed
started_at: "2026-12-12T10:34:45Z"
ended_at: "2026-12-13T07:35:42Z"
review: human
preview: none
protocol: standard
usage:
  worker: {turns: 3, duration_s: 1769.0, input: 234, output: 73173, cache_read: 17621678, cache_write: 209632}
review_status: approved
review_round: 3
review_requested_at: "2026-12-12T12:17:48Z"
work_duration: 1769.0
reviewed_by: "@gpellicciotta"
completion-commit: 70673e619385305af19d426bbda8b994f6549d63
---
# T0449: Make food unit edits save on change and remove the unit Cancel and Save pair

## Goals
In the existing food editor, make each unit field save on change once its unit is valid, under Form Commit Rule 1.
Remove the unit `Cancel` and `Save` pair, its own Escape handling, and its "Discard changes?" guard that T0439 added.
Keep the new food draft unchanged: units stay part of the draft, with `Cancel` and `Create`.
See the technical spec for behavior, tests, and files.

## Task Execution Steps
- [x] **[Read]**      Read the technical spec, `foods.js` unit code, and the Form Commit rules after T0448.
- [x] **[Implement]** Change unit and e2e tests to expect save on change and no unit pair.
- [x] **[Verify]**    Run the foods unit and e2e tests and confirm the changed tests fail.
- [x] **[Implement]** Remove the unit pair and its guards from `foods.js`, saving each valid unit on change.
- [x] **[Verify]**    Run foods, quick log, and task editor tests at 390 and 1280 px with screenshots.
- [x] **[Doc]**       Update `ui-design.md`, the foods wireframe unit-edit state, and `CHANGELOG.md`.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-12] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-12] **[Doc]**
  Specified from the owner's 2026-12-12 decision: the unit pair is overkill, since the row's remove button offers Undo.

- [2026-12-12] **[Review]**
  Review raised from agent to human.

- [2026-12-12] **[Read]**
  Read the spec, the T0439 unit pair code, the pre-T0439 save-on-change handler, and Form Commit Rules after T0448.

- [2026-12-12] **[Verify]**
  Red phase: 5 of 21 foods unit tests and 5 of 31 foods e2e tests fail against the unit pair.
  - Escape and Enter e2e tests already pass; they guard regressions.

- [2026-12-12] **[Implement]**
  Units of an existing food save on change once valid; new rows become saved in place, keeping focus. Removed the unit pair, its Escape, and its discard guard.
  - Undeclared file: src/css/views.css, dropping the dead hidden rule.

- [2026-12-12] **[Verify]**
  Foods unit tests, full fast suite, lint, and foods, quick log, task editor, and wireframes e2e pass.
  - Screenshots: before-unit-edit-*.png and after-unit-edit-*.png.
  - Evidence in validation-proof.md.

- [2026-12-12] **[Doc]**
  Updated ui-design.md Foods and Form Commit Audit, the foods wireframe unit-edit state, and CHANGELOG.md.

- [2026-12-12] **[Verify]**
  Recorded task outcomes; measured size exceeds the 260-line estimate but stays under the typical line.
  - Files touched: 6.
  - Lines touched: 394.
  - Reopenings: 0.

- [2026-12-12] **[Visual]**
  Checked unit-edit screenshots at 390 and 1280 px in light and dark; the pair is gone.
  - [Before 390](T0449-make-food-unit-edits-save-on-change-and/before-unit-edit-390-light.png), [after 390](T0449-make-food-unit-edits-save-on-change-and/after-unit-edit-390-light.png).
  - [Before 1280](T0449-make-food-unit-edits-save-on-change-and/before-unit-edit-1280-dark.png), [after 1280](T0449-make-food-unit-edits-save-on-change-and/after-unit-edit-1280-dark.png).

- [2026-12-12] **[Review]**
  Round 1 requested (mode: human).

- [2026-12-12] **[Review]**
  Round 1 rejected by @gpellicciotta: A duplicate unit name shows no error and silently saves nothing.
  - Findings: [review-findings-1.md](T0449-make-food-unit-edits-save-on-change-and/review-findings-1.md).

- [2026-12-12] **[Implement]**
  Round 1 rework: a duplicate unit name error now moves onto the changed unit, in existing foods and drafts.
  - Tests: new duplicate, upper rename, and draft unit tests; duplicate e2e at 390/1280.
  - Worker VERSION bumped to 2026-12-12.4.

- [2026-12-12] **[Verify]**
  Duplicate tests failed first; full fast suite, lint, sw check, foods and quick log e2e now pass.
  - [Before 390](T0449-make-food-unit-edits-save-on-change-and/before-duplicate-unit-390-light.png), [after 390](T0449-make-food-unit-edits-save-on-change-and/after-duplicate-unit-390-light.png).
  - Evidence appended to validation-proof.md.

- [2026-12-12] **[Doc]**
  Added the duplicate unit name rule to the ui-design.md Foods section.

- [2026-12-12] **[Verify]**
  Size note: review rework pushed the task past the typical line; the duplicate fix belongs to the same save-on-change behavior, so it stays here.
  - Files touched: 6.
  - Lines touched: 494.
  - Reopenings: 0.

- [2026-12-12] **[Review]**
  Round 2 requested (mode: human).

- [2026-12-12] **[Review]**
  Round 2 rejected by @gpellicciotta: Unit error text must start where the text inside its field starts.
  - Findings: [review-findings-2.md](T0449-make-food-unit-edits-save-on-change-and/review-findings-2.md).

- [2026-12-12] **[Implement]**
  Round 2 rework: unit error lines now start where their field text starts, through a units-table inset shared with the column heads.
  - Design-system conformance forbids --_field-text-inset in app CSS; used --food-units-text-inset.
  - Worker VERSION bumped to 2026-12-12.6.

- [2026-12-12] **[Verify]**
  The duplicate unit e2e alignment check failed at 13 px, then passed; fast suite, lint, worker check, and e2e pass.
  - [Before 390](T0449-make-food-unit-edits-save-on-change-and/before-unit-errors-390-light.png), [after 390](T0449-make-food-unit-edits-save-on-change-and/after-unit-errors-390-light.png).
  - Evidence appended to validation-proof.md.

- [2026-12-12] **[Verify]**
  Size note: round 2 rework keeps the task past the typical line; the alignment fix belongs to these unit error lines.
  - Files touched: 6.
  - Lines touched: 528.
  - Reopenings: 0.

- [2026-12-12] **[Review]**
  Round 3 requested (mode: human).

- [2026-12-13] **[Review]**
  Round 3 approved by @gpellicciotta: Food unit edits save on change once valid, and unit errors start where the text inside their field starts.

- [2026-12-13] **[Complete]**
  Task completed successfully.

