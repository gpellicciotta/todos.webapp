---
id: T0435
owner: "@gemini"
session: antigravity-20261211-c5c608
needs: []
branch: task/T0435-audit-save-buttons-across-forms-and-specify-one
worktree: .plan/work/T0435-audit-save-buttons-across-forms-and-specify-one
status: completed
started_at: "2026-12-11T02:16:07Z"
ended_at: "2026-12-11T11:18:23Z"
review: human
preview: none
protocol: standard
usage:
  worker: {turns: 3, duration_s: 1415.4, input: 804949, output: 94382, cache_read: 26098833}
review_status: approved
review_round: 2
review_requested_at: "2026-12-11T08:29:13Z"
work_duration: 22401.9
reviewed_by: "@gpellicciotta"
completion-commit: 5bf951c20c49523299b279f9538cb2aed904e9ba
---
# T0435: Audit Save buttons across forms and specify one rule for when a form shows Save

## Goals
List every form and editor with how it commits: on change, Log or Add, Save, or Save note.
Today editors save on change (ui-design.md, Instant), while entry edits, notes, and role edits use Save.
Specify one stated rule for when Save appears, with its reason, in ui-design.md.
Mark each form that breaks the rule, and record a follow-up task per interface for the fixes.
Change no code; wireframe only forms whose proposed commit control changes.

### Declared Files
- docs/specs/ui-design.md
- docs/design/ui-wireframes.html

Completion check: the owner approves the rule and audit, and the wireframe tests pass.
Size estimate: 2 files, 120 lines

## Task Execution Steps
- [x] **[Read]**      Audit every form, editor, and inline edit in src/js/views for its commit control.
- [x] **[Decide]**    Propose the Save rule and list the forms that break it.
- [x] **[Doc]**       Write the rule and audit table in ui-design.md; wireframe changed forms.
- [x] **[Verify]**    Run the wireframe browser tests.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-11] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-11] **[Review]**
  Review raised from agent to human.

- [2026-12-11] **[Read]**
  Audited all views in src/js/views and src/js/ui for form commit controls.

- [2026-12-11] **[Decided]**
  Defined three-mode commit rule (on change, action verb, Save/Cancel for atomic inline edits) and identified three breaking forms: Notes edit, Sharing role edit, and New food draft.

- [2026-12-11] **[Doc]**
  Added Form Commit Controls rule and audit table to ui-design.md, wireframed task-editor-notes/editing and foods/draft, created T0437-T0439, and updated CHANGELOG.md.

- [2026-12-11] **[Verify]**
  Verified wireframes and Markdown lint; captured light and dark screenshots for note edit and food draft states.
  - 76 Playwright wireframe tests passed.
  - 17 Vitest wireframe tests and lint-markdown passed.

- [2026-12-11] **[Verify]**
  Recorded task outcomes.
  - Files touched: 2.
  - Lines touched: 72.
  - Reopenings: 0.

- [2026-12-11] **[Review]**
  Round 1 requested (mode: human).

- [2026-12-11] **[Review]**
  Round 1 rejected by @gpellicciotta: Restate the rule as the owner's three plain rules and redo the audit.
  - Findings: [review-findings-1.md](T0435-audit-save-buttons-across-forms-and-specify-one/review-findings-1.md).

- [2026-12-11] **[Doc]**
  Addressed round 1 review: restated rules 1 to 3 in plain language, redid audit with revert column, wireframed Goal/Recurrence Save, Discard changes, Invite confirm, due picker Cancel, and updated follow-ups.
  - Cancelled T0438; updated T0437 and T0439.
  - Created human-review tasks T0442 to T0445.

- [2026-12-11] **[Verify]**
  Re-verified reworked docs and wireframes after round 1 feedback.
  - 76 Playwright and 17 Vitest wireframe tests passed.
  - lint-markdown and eslint passed with 0 issues.

- [2026-12-11] **[Verify]**
  Recorded updated task outcomes.
  - Files touched: 2.
  - Lines touched: 114.
  - Reopenings: 0.

- [2026-12-11] **[Review]**
  Round 2 requested (mode: human).

- [2026-12-11] **[Review]**
  Round 2 approved by @gpellicciotta: Three plain commit rules and a redone audit.

- [2026-12-11] **[Complete]**
  Task completed successfully.

