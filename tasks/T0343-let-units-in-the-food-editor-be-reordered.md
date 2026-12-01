---
id: T0343
owner: "@codex"
needs: []
branch: task/T0343-let-units-in-the-food-editor-be-reordered
worktree: .plan/work/T0343-let-units-in-the-food-editor-be-reordered
status: active
started_at: "2026-12-01T14:48:20Z"
ended_at: —
review: human
preview: none
protocol: standard
---
# T0343: Let units in the food editor be reordered by dragging or Alt+arrow keys, keeping that order everywhere

## Goals
The owner asked, approving T0339 on 2026-12-01, that a food's units can be moved to another position.
Units reorder in the food editor the way list rows reorder; the new order holds in the catalogue and the pickers.

## Task Execution Steps
- [ ] **[Read]**      Read technical-spec.md and the style guide rules it names.
- [ ] **[Implement]** Author failing unit and browser tests for the behavior in technical-spec.md.
- [ ] **[Verify]**    Run the new tests and record their failure output in validation-proof.md.
- [ ] **[Implement]** Build the change from semantic tokens.
- [ ] **[Verify]**    Run the affected unit tests and browser specs, and wireframes.spec.js, until they pass.
- [ ] **[Visual]**    Capture before and after screenshots in light and dark, at 390 and 1280 px.
- [ ] **[Doc]**       Update the specs, the wireframe page, and CHANGELOG.md, as technical-spec.md lists.
- [ ] **[Verify]**    Bump the service worker VERSION, update its hashes, and confirm npm run check:sw passes.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-01] **[Doc]**
  Companion task file scaffolded at task creation.
