## Technical Specifications

### Design
- The heading moves into `.editor-panel__header`, marked `.task-editor__header`, in place of the "Task" title.
- The description is the panel's `h2` and names the panel; Close keeps "Close the task editor".
- A: the first description line centers on Close; status words sit under the description.
- B (`.task-editor__header--line`): one ellipsized description line over the status words, centered on Close.
- The header never shrinks under the scrolling body (`flex: none`).

### Tests
- Unit: `tests/unit/wireframes.test.js` lists the new screen, and ui-design.md links it.
- Integration: `tests/e2e/wireframes.spec.js` "header proposals" checks, at 390 and 1280 px:
  - no "Task" title, and the description names the panel;
  - status words under the description and above the tabs;
  - A's first line centered on Close, and B's ellipsis;
  - tabs at least 40 px higher in A and 60 px in B.

Completion check: `npx vitest run tests/unit/wireframes.test.js` and `npx playwright test tests/e2e/wireframes.spec.js -g "header proposals|task-editor-header"` pass.
