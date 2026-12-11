---
id: T0443
owner: ~
needs: [T0435]
branch: —
worktree: —
status: ready
started_at: —
ended_at: —
review: human
preview: none
protocol: standard
---
# T0443: Add Save and Cancel buttons to Goal and Recurrence in Task Configuration

## Goals
Update Goal (including Time target Hours and Minutes) and Recurrence in `src/js/views/task-editor.js` to follow Rule 2 in `docs/specs/ui-design.md`: secondary `Cancel` and primary `Save` buttons, Enter saves, Escape cancels, and closing the panel asks "Discard changes?" when edits are unsaved.

## Task Execution Steps
- [ ] **[Implement]** Add failing unit and e2e tests for Goal and Recurrence Save and Cancel buttons.
- [ ] **[Verify]**    Run task-editor unit tests and confirm the new tests fail.
- [ ] **[Implement]** Add explicit Save and Cancel commit flow to Goal and Recurrence in `task-editor.js`.
- [ ] **[Verify]**    Run task-editor unit and e2e tests at 390 and 1280 px with screenshots.
- [ ] **[Doc]**       Update `docs/specs/ui-design.md` and `CHANGELOG.md`.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-11] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-11] **[Review]**
  Review raised from agent to human.

