---
id: T0451
owner: "@claude"
session: claude-20261212-1d0851
needs: []
branch: task/T0451-add-a-secondary-cancel-before-create-on-the
worktree: .plan/work/T0451-add-a-secondary-cancel-before-create-on-the
status: completed
started_at: "2026-12-12T09:50:11Z"
ended_at: "2026-12-12T10:50:42Z"
review: human
preview: none
protocol: standard
usage:
  worker: {turns: 1, duration_s: 843.3, input: 142, output: 32240, cache_read: 7281673, cache_write: 129958}
review_status: approved
review_round: 1
review_requested_at: "2026-12-12T10:04:29Z"
work_duration: 859.2
reviewed_by: "@gpellicciotta"
completion-commit: db271db21ebaabb6a0711c84a1972fd4b381e40a
---
# T0451: Add a secondary Cancel before Create on the new list draft

## Goals
On `#/lists/new`, add a secondary `Cancel` before the primary `Create`, matching the new food draft (Form Commit Rule 3).
`Cancel` drops the draft and closes the panel; closing a changed draft asks "Discard changes?" first.
See the technical spec for behavior, tests, and files.

## Task Execution Steps
- [x] **[Implement]** Add failing unit and e2e tests for Cancel, its placement, and the changed-draft close prompt.
- [x] **[Verify]**    Run list editor unit and lists e2e tests and confirm the new tests fail.
- [x] **[Implement]** Add `Cancel` before `Create` and the changed-draft guard in `list-editor.js`.
- [x] **[Verify]**    Run the tests at 390 and 1280 px with geometry checks and screenshots in both themes.
- [x] **[Doc]**       Update `ui-design.md`, the new list wireframe state, and `CHANGELOG.md`.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-12] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-12] **[Doc]**
  Specified from the owner's 2026-12-12 decision to pair Create with Cancel on standalone item drafts.

- [2026-12-12] **[Review]**
  Review raised from agent to human.

- [2026-12-12] **[Implement]**
  Added a secondary Cancel before Create and a draft-only hasChanges guard in list-editor.js; Cancel closes through panel.close without asking.

- [2026-12-12] **[Implement]**
  Touched undeclared src/css/views.css to replace the lone Create rule with a right-aligned .list-editor__actions row.
  - Counted files: 6, within the typical line.
  - Mechanical: check-sw-version --update after the VERSION bump.

- [2026-12-12] **[Verify]**
  Unit, lists e2e, related e2e, lint, and SW checks pass; screenshots and geometry checks at 390 and 1280 px in both themes are in validation-proof.md.

- [2026-12-12] **[Decided]**
  A URL-opened draft has no opener, so Cancel returns focus to #main, exactly as Close does; the e2e test asserts that parity.

- [2026-12-12] **[Verify]**
  Recorded task outcomes.
  - Files touched: 6.
  - Lines touched: 178.
  - Reopenings: 0.

- [2026-12-12] **[Visual]**
  Before and after screenshots at 390 and 1280 px in both themes, plus the wireframe state, are linked from validation-proof.md.
  - [after-1280-light.png](T0451-add-a-secondary-cancel-before-create-on-the/after-1280-light.png).
  - [after-390-dark.png](T0451-add-a-secondary-cancel-before-create-on-the/after-390-dark.png).

- [2026-12-12] **[Review]**
  Round 1 requested (mode: human).

- [2026-12-12] **[Review]**
  Round 1 approved by @gpellicciotta: The new list draft pairs Cancel with Create and asks before discarding typed changes.

- [2026-12-12] **[Complete]**
  Task completed successfully.

