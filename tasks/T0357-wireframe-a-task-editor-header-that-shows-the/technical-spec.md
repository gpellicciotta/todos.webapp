## Technical Specifications

### Design
- The heading moves into `.editor-panel__header`, marked `.task-editor__header`, in place of the "Task" title.
- The description is the panel's `h2` and names the panel; Close keeps "Close the task editor".
- The description keeps to one line with an ellipsis, centered on Close; status words sit under it.
- A long description never grows the header, which never shrinks under the scrolling body (`flex: none`).

### Tests
- Unit: `tests/unit/wireframes.test.js` lists the Header screen, and ui-design.md links it.
- Integration: `tests/e2e/wireframes.spec.js` "task editor header" checks, at 390 and 1280 px, on every tab:
  - no "Task" title, and the description names the panel;
  - status words under the description and above the tabs;
  - one description line, centered on Close;
  - an ellipsis and the same header height for a long description, at most 80 px.

Completion check: `npx vitest run tests/unit/wireframes.test.js` and `npx playwright test tests/e2e/wireframes.spec.js -g "task editor header"` pass.
