---
id: T0338
owner: "@codex"
needs: []
branch: task/T0338-rebuild-the-food-catalogue-screen-with-aligned-unit
worktree: .plan/work/T0338-rebuild-the-food-catalogue-screen-with-aligned-unit
status: active
started_at: "2026-12-01T09:53:30Z"
ended_at: —
review: human
preview: none
protocol: standard
---
# T0338: Rebuild the Food catalogue screen with aligned unit rows, Search or add a food, and a three-dot menu

## Goals
Rebuild the Food catalogue screen in the patterns of the task and list views.
Each food is a row with its name and one line per unit, in kcal, unit, and note columns aligned over all foods.
Search or add a food, with + Add, replaces Add food; the count sits in the add bar's info line.
Export foods and Import foods move into the top bar's three-dot menu, the only place they appear.
A food may have no units yet, so Add can create it from its name alone.

## Task Execution Steps
- [ ] **[Read]**      Read technical-spec.md and the proposal screens it names.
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

