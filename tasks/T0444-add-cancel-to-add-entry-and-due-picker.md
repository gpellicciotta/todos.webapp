---
id: T0444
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
# T0444: Add Cancel to Add entry and due picker forms and guard dirty entry edits on panel close

## Goals
Follow Rules 2 and 3 in `docs/specs/ui-design.md`: add a secondary `Cancel` button before `Log` in `src/js/views/entry-form.js` and before `Set` in `src/js/views/due-picker.js`, and wire dirty Status entry forms in `src/js/views/task-editor.js` into the panel "Discard changes?" guard.

## Task Execution Steps
- [ ] **[Implement]** Add failing unit and e2e tests for Cancel on Add entry and due picker plus dirty panel guard.
- [ ] **[Verify]**    Run entry-form, due-picker, and quick-log unit tests and confirm failure.
- [ ] **[Implement]** Add Cancel buttons in `entry-form.js` and `due-picker.js` and connect dirty guard in `task-editor.js`.
- [ ] **[Verify]**    Run unit and e2e tests at 390 and 1280 px with screenshots.
- [ ] **[Doc]**       Update `docs/specs/ui-design.md`, `docs/design/ui-wireframes.html`, and `CHANGELOG.md`.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-11] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-11] **[Review]**
  Review raised from agent to human.

