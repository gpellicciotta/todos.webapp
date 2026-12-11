---
id: T0438
owner: ~
needs: [T0435]
branch: —
worktree: —
status: cancelled
started_at: —
ended_at: "2026-12-11T08:20:26Z"
review: human
preview: none
protocol: standard
---
# T0438: Implement inline role editing with Save and Cancel in the list Sharing section

## Goals
Replace immediate save-on-change role selects in `src/js/views/sharing.js` with the inline edit mode (`Edit` pencil, role select, `Save`, `Cancel`) and `Stop sharing` inline confirmation specified by `SHR-9` and the Save button rule in `docs/specs/ui-design.md`.

## Task Execution Steps
- [ ] **[Implement]** Add failing unit and e2e tests for inline role edit with Save and Cancel.
- [ ] **[Verify]**    Run Sharing unit tests and confirm the new tests fail.
- [ ] **[Implement]** Implement `SHR-9` inline role editing and Stop sharing confirmation in `src/js/views/sharing.js`.
- [ ] **[Verify]**    Run Sharing unit and e2e tests at 390 and 1280 px with screenshots.
- [ ] **[Doc]**       Update `docs/specs/ui-design.md` and `CHANGELOG.md`.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-11] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-11] **[Review]**
  Review raised from agent to human.

- [2026-12-11] **[Cancelled]**
  Role changes are one field that picking the old role reverts, so Rule 1 allows saving on change.

