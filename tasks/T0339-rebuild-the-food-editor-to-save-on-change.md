---
id: T0339
owner: "@codex"
session: codex-20261201-b39446
needs: []
branch: task/T0339-rebuild-the-food-editor-to-save-on-change
worktree: .plan/work/T0339-rebuild-the-food-editor-to-save-on-change
status: active
started_at: "2026-12-01T12:30:21Z"
ended_at: —
review: human
preview: none
protocol: standard
---
# T0339: Rebuild the food editor to save on change, with compact units, and move list editor fields into the label column

## Goals
Rebuild the food editor like the task and list editors: every valid change saves, with no Save or Cancel.
Name and Info link sit in a shared label column; the list editor's Name and Description move into it too.
Units get their own section with + Add unit at the right of its heading, and one compact row per unit.
Removing a unit has a tooltip and an Undo toast; Delete food moves into a Danger zone with its note.

## Task Execution Steps
- [x] **[Read]**      Read technical-spec.md and the proposal screens it names.
- [ ] **[Implement]** Author failing unit and browser tests for the behavior in technical-spec.md.
- [ ] **[Verify]**    Run the new tests and record their failure output in validation-proof.md.
- [ ] **[Implement]** Build the change and move its proposal styles into src/css.
- [ ] **[Verify]**    Run the affected unit tests and browser specs, and wireframes.spec.js, until they pass.
- [ ] **[Visual]**    Capture before and after screenshots in light and dark, at 390 and 1280 px.
- [ ] **[Doc]**       Update the specs, the wireframe page, and CHANGELOG.md, as technical-spec.md lists.
- [ ] **[Verify]**    Bump the service worker VERSION, update its hashes, and confirm npm run check:sw passes.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-01] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-01] **[Review]**
  Review raised from agent to human.

- [2026-12-01] **[Verify]**
  Recorded failing unit and browser regressions; implementation and remaining acceptance checks are incomplete.

- [2026-12-01] **[Blocked]**
  Resumed: unfinished work is not a blocker. Continue from where the last turn stopped; suspend only for a real external blocker.

