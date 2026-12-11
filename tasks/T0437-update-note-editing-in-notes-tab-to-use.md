---
id: T0437
owner: "@claude"
session: claude-20261211-33a851
needs: []
branch: task/T0437-update-note-editing-in-notes-tab-to-use
worktree: .plan/work/T0437-update-note-editing-in-notes-tab-to-use
status: completed
started_at: "2026-12-11T11:42:40Z"
ended_at: "2026-12-11T12:12:32Z"
review: agent
preview: none
protocol: standard
usage:
  worker: {turns: 2, duration_s: 1142.2, input: 174, output: 46847, cache_read: 10211658, cache_write: 150667}
  review: {turns: 2, duration_s: 554.5, input: 242380, output: 24776, cache_read: 3249110}
review_status: approved
review_round: 2
review_requested_at: "2026-12-11T12:08:34Z"
review_session: antigravity-20261211-bce12e
work_duration: 1523.7
reviewed_by: "@gemini"
completion-commit: 42e737bc3433d162c828a1576c579fa950c6d985
---
# T0437: Update note editing in Notes tab to use primary Save and secondary Cancel buttons

## Goals
Update note editing in `src/js/views/notes.js` to follow Rule 2 in `docs/specs/ui-design.md`: secondary `Cancel` and primary `Save` (replacing `Save note`), Escape cancelling from any edit field including `Belongs to`, Enter saving where appropriate, and asking "Discard changes?" on dirty panel close.

## Task Execution Steps
- [x] **[Implement]** Add failing unit test asserting primary Save and secondary Cancel in note edits.
- [x] **[Verify]**    Run the Notes unit test and confirm it fails before the change.
- [x] **[Implement]** Update note editing buttons in `src/js/views/notes.js` to Cancel and primary Save.
- [x] **[Verify]**    Run Notes unit and e2e tests and capture before and after screenshots.
- [x] **[Doc]**       Update `docs/specs/ui-design.md` and `CHANGELOG.md`.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-11] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-11] **[Review]**
  Review raised from agent to human.

- [2026-12-11] **[Verify]**
  Wrote failing tests; five failed before the change: button labels and classes, Escape outside the text, Enter saves, hasChanges, and the panel question.

- [2026-12-11] **[Decided]**
  Plain Enter in the note text keeps adding lines for multi-line Markdown; Ctrl+Enter or Cmd+Enter saves, and Enter in Belongs to saves.

- [2026-12-11] **[Implement]**
  Added the Discard changes question to the editor panel for Close and Escape; programmatic closes, such as after Delete task, skip it.
  - Undeclared files: editor-panel.js, task-editor.js, task-editor.test.js.
  - Recounted: 6 files, 263 lines, below the typical line.

- [2026-12-11] **[Verify]**
  Unit suite 2745 passed, task editor e2e 64 passed, lint clean; screenshots linked in validation-proof.md.
  - Before: [before-1280.png](T0437-update-note-editing-in-notes-tab-to-use/before-1280.png).
  - After: [after-1280.png](T0437-update-note-editing-in-notes-tab-to-use/after-1280.png).
  - Dialog: [after-discard-390.png](T0437-update-note-editing-in-notes-tab-to-use/after-discard-390.png).

- [2026-12-11] **[Verify]**
  The new e2e test filters the known T0441 tooltip error, reproduced with the original notes.js when picking Edit with More keyboard-focused.

- [2026-12-11] **[Verify]**
  Recorded task outcomes.
  - Files touched: 6.
  - Lines touched: 263.
  - Reopenings: 0.

- [2026-12-11] **[Review]**
  Round 1 requested (mode: agent).

- [2026-12-11] **[Review]**
  Round 1 rejected by @gemini: The note editing behavior, Rule 2 button hierarchy (`Cancel` secondary, `Save` primary), Escape/Enter keyboard handling, dirty-close `"Discard changes?"` dialog, docs,.
  - Findings: [review-findings-1.md](T0437-update-note-editing-in-notes-tab-to-use/review-findings-1.md).

- [2026-12-11] **[Implement]**
  Round 1 rework: bumped the service worker VERSION to 2026-12-11.7 and regenerated precache hashes; check:sw now passes.

- [2026-12-11] **[Implement]**
  Round 1 rework: a render without the edited note drops its edit and delete question, so hasChanges stops asking; test first, failure recorded.

- [2026-12-11] **[Verify]**
  Unit tests, notes e2e, check:sw, and lint pass; one query timing test failed under load, then passed alone.

- [2026-12-11] **[Verify]**
  Recorded task outcomes; earlier counts left out CHANGELOG.md and the added notes.test.js, per the sizing rules.
  - Files touched: 7.
  - Lines touched: 272.
  - Reopenings: 0.
  - All files: 10 files, 409 lines (+373/-36).

- [2026-12-11] **[Review]**
  Round 2 requested (mode: agent).

- [2026-12-11] **[Review]**
  Round 2 approved by @gemini: Approved.
  - Findings: [review-findings-2.md](T0437-update-note-editing-in-notes-tab-to-use/review-findings-2.md).

- [2026-12-11] **[Complete]**
  Task completed successfully.

