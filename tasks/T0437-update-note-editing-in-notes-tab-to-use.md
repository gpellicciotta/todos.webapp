---
id: T0437
owner: ~
needs: [T0435]
branch: —
worktree: —
status: ready
started_at: —
ended_at: —
review: agent
preview: none
protocol: standard
---
# T0437: Update note editing in Notes tab to use primary Save and secondary Cancel buttons

## Goals
Update note editing in `src/js/views/notes.js` to follow Rule 2 in `docs/specs/ui-design.md`: secondary `Cancel` and primary `Save` (replacing `Save note`), Escape cancelling from any edit field including `Belongs to`, Enter saving where appropriate, and asking "Discard changes?" on dirty panel close.

## Task Execution Steps
- [ ] **[Implement]** Add failing unit test asserting primary Save and secondary Cancel in note edits.
- [ ] **[Verify]**    Run the Notes unit test and confirm it fails before the change.
- [ ] **[Implement]** Update note editing buttons in `src/js/views/notes.js` to Cancel and primary Save.
- [ ] **[Verify]**    Run Notes unit and e2e tests and capture before and after screenshots.
- [ ] **[Doc]**       Update `docs/specs/ui-design.md` and `CHANGELOG.md`.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-11] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-11] **[Review]**
  Review raised from agent to human.

