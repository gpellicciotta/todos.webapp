---
id: T0450
owner: "@claude"
session: claude-20261212-6d0804
needs: []
branch: task/T0450-commit-all-task-configuration-fields-as-one-draft
worktree: .plan/work/T0450-commit-all-task-configuration-fields-as-one-draft
status: completed
started_at: "2026-12-12T10:04:47Z"
ended_at: "2026-12-12T10:57:17Z"
review: human
preview: none
protocol: standard
usage:
  worker: {turns: 2, duration_s: 2144.0, input: 266, output: 108877, cache_read: 31299160, cache_write: 330747}
review_status: approved
review_round: 1
review_requested_at: "2026-12-12T10:34:27Z"
work_duration: 1782.1
size_status: approved
size_approved: 8 files, 1476 lines
size_approved_by: "@gpellicciotta"
size_approved_at: "2026-12-12T10:47:46Z"
reviewed_by: "@gpellicciotta"
completion-commit: c0a55d026f408f14233a2857424763a4af7c7b64
---
# T0450: Commit all Task Configuration fields as one draft with a single Save and Cancel bar

## Goals
Make every Task Configuration field part of one draft that commits with one `Save` and reverts with one `Cancel`.
Replace T0443's separate Goal and Recurrence pairs with a bar fixed to the bottom of the editor panel, shown only with changes.
Follow the decided design that T0448 records in `docs/specs/ui-design.md`; the technical spec repeats it.
Size note: one draft replaces both group drafts and must ship with its tests, so it cannot split.

## Task Execution Steps
- [x] **[Read]**      Read the technical spec, T0448's rule text, and `draftGroup` in `task-editor.js`.
- [x] **[Implement]** Add failing unit and e2e tests for the single draft, the fixed bar, Escape, and tab switching.
- [x] **[Verify]**    Run task editor unit and e2e tests and confirm the new tests fail.
- [x] **[Implement]** Build the single draft and the fixed bar, removing the per-group pairs.
- [x] **[Verify]**    Run unit and e2e tests at 390 and 1280 px, with geometry checks and screenshots in both themes.
- [x] **[Doc]**       Update `ui-design.md`, the Configuration wireframe editing state, and `CHANGELOG.md`.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-12] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-12] **[Doc]**
  Specified from the owner's 2026-12-12 decisions: one pair for the whole form beats a pair per section.

- [2026-12-12] **[Review]**
  Review raised from agent to human.

- [2026-12-12] **[Verify]**
  Red phase: 45 of 207 unit tests and the 6 new or reworded e2e tests fail before the draft exists.

- [2026-12-12] **[Implement]**
  Built one Configuration draft and a sticky Cancel and Save bar, removing the Goal and Recurrence pairs and every per-field save.
  - Save: one rule edit, then description, then lists.
  - When overdue follows radio change events, not :checked.

- [2026-12-12] **[Decided]**
  Closing the editor by a route change, such as Back, drops the draft silently; only Close and Escape ask first.

- [2026-12-12] **[Decided]**
  Cancel focuses Description; Save returns the focus to the control focused before it, as specified.

- [2026-12-12] **[Implement]**
  Touched two undeclared files: list.spec.js now saves its chip removal, and design-system.test.js allows the bar's sticky warning.

- [2026-12-12] **[Implement]**
  Size note: about 1,476 counted lines in 8 files exceed the 700-line estimate; the draft rewrite and its rewritten tests cannot split.
  - task-editor.js: 492 added, 345 deleted.
  - editor-panel.js needed no change.

- [2026-12-12] **[Verify]**
  Unit, e2e, and wireframe suites pass; screenshots at 390 and 1280 px in both themes are linked in validation-proof.md.

- [2026-12-12] **[Doc]**
  Updated ui-design.md, the Configuration wireframe editing state, and CHANGELOG.md.

- [2026-12-12] **[Review]**
  Round 1 requested (mode: human).

- [2026-12-12] **[Size]**
  Size approved by @gpellicciotta for 8 files, 1476 lines.

- [2026-12-12] **[Review]**
  Round 1 approved by @gpellicciotta: All Task Configuration fields now commit as one draft through one fixed Cancel and Save bar.

- [2026-12-12] **[Verify]**
  Merged main to fix the integration conflict; unit, lint, and affected e2e suites pass on the merged tree.
  - Service worker VERSION bumped to 2026-12-12.2.

- [2026-12-12] **[Complete]**
  Task completed successfully.

