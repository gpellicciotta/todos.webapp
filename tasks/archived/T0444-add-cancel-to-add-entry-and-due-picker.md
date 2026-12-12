---
id: T0444
owner: "@codex"
session: codex-20261211-4d82b2
needs: []
branch: task/T0444-add-cancel-to-add-entry-and-due-picker
worktree: .plan/work/T0444-add-cancel-to-add-entry-and-due-picker
status: cancelled
started_at: "2026-12-11T17:32:51Z"
ended_at: "2026-12-12T08:54:56Z"
review: human
preview: none
protocol: standard
size_status: approved
size_estimate: 13 files, 133 lines
usage:
  worker: {turns: 3, duration_s: 1359.1, input: 137464, output: 31352, cache_read: 19446144, cache_write: 0}
work_duration: 1359.1
size_approved: 13 files, 133 lines
size_approved_by: "@gpellicciotta"
size_approved_at: "2026-12-11T17:32:48Z"
review_status: pending
review_round: 2
review_requested_at: "2026-12-11T19:41:25Z"
---
# T0444: Add Cancel to Add entry and due picker forms and guard dirty entry edits on panel close

## Goals
Follow Rules 2 and 3 in `docs/specs/ui-design.md`: add a secondary `Cancel` button before `Log` in `src/js/views/entry-form.js` and before `Set` in `src/js/views/due-picker.js`, and wire dirty Status entry forms in `src/js/views/task-editor.js` into the panel "Discard changes?" guard.

## Task Execution Steps
- [x] **[Implement]** Add failing unit and e2e tests for Cancel on Add entry and due picker plus dirty panel guard.
- [x] **[Verify]**    Run entry-form, due-picker, and quick-log unit tests and confirm failure.
- [x] **[Implement]** Add Cancel buttons in `entry-form.js` and `due-picker.js` and connect dirty guard in `task-editor.js`.
- [x] **[Verify]**    Run unit and e2e tests at 390 and 1280 px with screenshots.
- [x] **[Doc]**       Update `docs/specs/ui-design.md`, `docs/design/ui-wireframes.html`, and `CHANGELOG.md`.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-11] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-11] **[Review]**
  Review raised from agent to human.

- [2026-12-11] **[Implement]**
  Added entry and picker cancellation and guarded Status drafts. Size note: shared behavior and its browser coverage must ship together.
  - Undeclared files: due-picker tests, task-editor tests, browser tests, wireframes, and views.css.

- [2026-12-11] **[Verify]**
  Unit tests failed before implementation; browser assertions were added afterward. Captured original and changed screens in both themes and widths.
  - Playwright server PIDs: 11972, 23368, 18172, 27968, 25016, 36720.
  - Markdown lint reports five existing changelog issues.

- [2026-12-11] **[Verify]**
  Captured entry and due screens in the companion directory; Status captures show the changed form.
  - Other Playwright server PIDs: 17900, 35056, 36568, 30880, 33448, 35280, 27924, 30096.

- [2026-12-11] **[Verify]**
  Baseline picker browser test failed as expected after implementation; Playwright server PID was 35548.

- [2026-12-11] **[Verify]**
  Final browser runs passed; managed server PIDs 13416 and 20724 exited.
  - Commands and output: companion validation-proof.md.
  - Screenshots: companion before-entry, after-entry, before-due, after-due, and after-status-log PNGs.

- [2026-12-11] **[Verify]**
  Recorded outcomes and review caveats.
  - Files touched: 13.
  - Lines touched: 133.
  - Reopenings: 0.

- [2026-12-11] **[Review]**
  Human size approval is needed for 13 counted files; review the browser-first sequencing deviation and existing Markdown lint findings.

- [2026-12-11] **[Size]**
  Size approval requested for 13 files, 133 lines.

- [2026-12-11] **[Size]**
  Size approved by @gpellicciotta for 13 files, 133 lines.

- [2026-12-11] **[Review]**
  Round 1 requested (mode: human).

- [2026-12-11] **[Review]**
  Round 1 rejected by @gpellicciotta: The Status Add entry geometry test fails at 390 and 1280 px; make it expect the wrapped Cancel and Log row.
  - Findings: [review-findings-1.md](T0444-add-cancel-to-add-entry-and-due-picker/review-findings-1.md).

- [2026-12-11] **[Verify]**
  Reproduced both geometry failures and verified the wrapped action row; all 70 task-editor browser tests passed.
  - Command and verbatim output: companion validation-proof.md.
  - Playwright server PIDs: 36404 and 31816.
  - Screenshots: after-past-entry-390.png and after-past-entry-1280.png.

- [2026-12-11] **[Review]**
  The accepted wrapped layout is asserted at both widths.
  - [390 px](T0444-add-cancel-to-add-entry-and-due-picker/after-past-entry-390.png).
  - [1280 px](T0444-add-cancel-to-add-entry-and-due-picker/after-past-entry-1280.png).

- [2026-12-11] **[Verify]**
  Visual captures include the original and updated forms.
  - [Before](T0444-add-cancel-to-add-entry-and-due-picker/before-entry-390-light.png).
  - [After](T0444-add-cancel-to-add-entry-and-due-picker/after-past-entry-390.png).

- [2026-12-11] **[Review]**
  Round 2 requested (mode: human).

- [2026-12-12] **[Verify]**
  Recorded task outcomes before cancellation.
  - Files touched: 14.
  - Lines touched: 149.
  - Reopenings: 0.

- [2026-12-12] **[Cancelled]**
  Owner decision: Rule 1 already covers entries and the due picker, since the close button cancels and Undo or delete reverts.

