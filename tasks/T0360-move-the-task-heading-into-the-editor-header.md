---
id: T0360
owner: "@claude-code"
needs: []
branch: —
worktree: —
status: completed
started_at: "2026-12-03T11:15:00Z"
ended_at: "2026-12-03T11:50:07Z"
review: human
preview: none
protocol: standard
review_status: approved
review_round: 2
review_requested_at: "2026-12-03T11:22:49Z"
reviewed_by: "@gpellicciotta"
completion-commit: d094113ebf910ffcadabb959a36433450ad6a369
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

### Screenshots
- Before: [390 px](T0360-move-the-task-heading-into-the-editor-header/before-header-390.png), [1280 px](T0360-move-the-task-heading-into-the-editor-header/before-header-1280.png)
- After: [390 px](T0360-move-the-task-heading-into-the-editor-header/after-header-390.png), [1280 px](T0360-move-the-task-heading-into-the-editor-header/after-header-1280.png)

## Task Execution Steps
- [x] **[Read]**      Read the T0357 wireframe, its views.css rules, and the Task Editor spec section.
- [x] **[Implement]** Author failing unit tests: heading in the header, no Task title, panel name, tooltip.
- [x] **[Verify]**    Run the unit tests and confirm they fail.
- [x] **[Implement]** Author a failing e2e scenario with geometry checks at 390 and 1280 px.
- [x] **[Verify]**    Run the e2e scenario and confirm it fails.
- [x] **[Implement]** Let the panel take a heading in place of its title, and use it in task-editor.js.
- [x] **[Verify]**    Run the unit and affected e2e suites, lint, and the service-worker check.
- [x] **[Visual]**    Save before and after screenshots at 390 and 1280 px in the task folder.
- [x] **[Doc]**       Drop the "Until T0360 ships" line in ui-design.md and update CHANGELOG.md.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-03] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-03] **[Review]**
  Review raised from agent to human.

- [2026-12-03] **[Implement]**
  Moved the task heading into the editor header through setHeading; the description names the panel in one ellipsized line.

- [2026-12-03] **[Verify]**
  Unit, affected e2e with geometry at 390 and 1280 px, lint, and service-worker checks pass; see validation-proof.md.

- [2026-12-03] **[Verify]**
  Recorded task outcomes.
  - Files touched: 10.
  - Lines touched: 194.
  - Reopenings: 0.

- [2026-12-03] **[Review]**
  Round 1 requested (mode: human).

- [2026-12-03] **[Review]**
  Round 1 approved by @giova.

- [2026-12-03] **[Review]**
  Round 2 approved by @gpellicciotta.

- [2026-12-03] **[Visual]**
  Saved before and after header screenshots at 390 and 1280 px in the task folder.

- [2026-12-03] **[Doc]**
  Updated ui-design.md, the visual style guide, the gallery specimen, and CHANGELOG.md.

- [2026-12-03] **[Review]**
  User approved the header in the running app.

- [2026-12-03] **[Complete]**
  Task completed successfully.

