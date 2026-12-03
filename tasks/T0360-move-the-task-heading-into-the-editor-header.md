---
id: T0360
owner: ~
needs: ['T0357']
branch: —
worktree: —
status: ready
started_at: —
ended_at: —
review: human
preview: none
protocol: standard
---
# T0360: Move the task heading into the editor header in place of the Task title, as one ellipsized description line over the status

## Goals
Build the task editor header that T0357 wireframed, as ui-design.md's Task Editor section decides (`TSK-23`).
The status icon, the description, and the status words replace the "Task" title beside Close.
The description keeps to one line with an ellipsis; its tooltip holds the whole text.
The heading no longer sits between the header and the body, so the tabs move up.
List, food, and view-option editors keep their titles.
Completion check: `npx vitest run tests/unit/task-editor.test.js` and `npx playwright test tests/e2e/task-editor.spec.js -g "header"` pass.
Size estimate: 7 files, 200 lines

### Declared Files
- src/js/views/editor-panel.js
- src/js/views/task-editor.js
- src/css/views.css
- tests/unit/task-editor.test.js
- tests/e2e/task-editor.spec.js
- docs/specs/ui-design.md
- CHANGELOG.md

## Task Execution Steps
- [ ] **[Read]**      Read the T0357 wireframe, its views.css rules, and the Task Editor spec section.
- [ ] **[Implement]** Author failing unit tests: heading in the header, no Task title, panel name, tooltip.
- [ ] **[Verify]**    Run the unit tests and confirm they fail.
- [ ] **[Implement]** Author a failing e2e scenario with geometry checks at 390 and 1280 px.
- [ ] **[Verify]**    Run the e2e scenario and confirm it fails.
- [ ] **[Implement]** Let the panel take a heading in place of its title, and use it in task-editor.js.
- [ ] **[Verify]**    Run the unit and affected e2e suites, lint, and the service-worker check.
- [ ] **[Visual]**    Save before and after screenshots at 390 and 1280 px in the task folder.
- [ ] **[Doc]**       Drop the "Until T0360 ships" line in ui-design.md and update CHANGELOG.md.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-03] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-03] **[Review]**
  Review raised from agent to human.

