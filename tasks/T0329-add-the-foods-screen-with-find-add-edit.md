---
id: T0329
owner: "@codex"
needs: []
branch: task/T0329-add-the-foods-screen-with-find-add-edit
worktree: .plan/work/T0329-add-the-foods-screen-with-find-add-edit
status: active
started_at: "2026-12-01T00:46:59Z"
ended_at: —
review: agent
preview: none
protocol: standard
---
# T0329: Add the Foods screen with find, add, edit, and delete, reachable from the user menu

## Goals
Add the Foods screen at `#/foods`, listing foods by name with their units and a find field.
Add the food editor at `#/foods/new` and `#/foods/{{food-id}}` to add, edit, and delete foods, with Undo.
Add a Foods item to the user menu between Recycle bin and Settings.
Build on the food store of T0328 and follow the Foods screen section of `docs/specs/ui-design.md`.
See [technical-spec.md](T0329-add-the-foods-screen-with-find-add-edit/technical-spec.md) for files and tests.

## Task Execution Steps
- [ ] **[Read]**      Read the Foods screen spec, its wireframe, foods.js, list-editor.js, and recycle-bin.js.
- [ ] **[Visual]**    Capture a before screenshot of the open user menu.
- [ ] **[Implement]** Author unit tests for the view, editor, routes, and menu item, and the e2e spec.
- [ ] **[Verify]**    Run the new tests and confirm they fail.
- [ ] **[Implement]** Implement the Foods view, editor, routes, menu item, and styles.
- [ ] **[Verify]**    Run npm test, npm run lint, and the Foods e2e spec.
- [ ] **[Visual]**    Capture after screenshots of the menu, list, empty state, and editor, light and dark.
- [ ] **[Doc]**       Update CHANGELOG.md and any Help text that lists the menu items.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-11-30] **[Doc]**
  Companion task file scaffolded at task creation.
