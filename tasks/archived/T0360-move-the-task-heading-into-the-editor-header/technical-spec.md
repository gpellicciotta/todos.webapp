## Technical Specifications

### Design
- Reuse the T0357 rules in views.css: `.editor-panel__header.task-editor__header` and the heading inside it.
- `editor-panel.js` gains a way to put a node in place of the title, such as `setHeading(node, { inHeader: true })`.
  The description span becomes the panel's `h2` target of `aria-labelledby`.
- The heading wrapper keeps `title` with the whole description; status words keep updating with the status.
- Drop the three-line clamp rules once no heading sits outside the header.

### Tests
- Unit: `tests/unit/task-editor.test.js` checks:
  - the header holds the heading and Close, and no `.editor-panel__title`;
  - the panel's accessible name is the description, and it follows a description edit;
  - the heading's tooltip holds the whole description.
- Integration: `tests/e2e/task-editor.spec.js` checks, at 390 and 1280 px with `geometry.js`:
  - a long description stays one line with an ellipsis, centered on Close;
  - status words sit under it and above the tabs; the header stays at most 80 px tall.

Completion check: `npx vitest run tests/unit/task-editor.test.js` and `npx playwright test tests/e2e/task-editor.spec.js -g "header"` pass.
