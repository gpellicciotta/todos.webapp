## Technical Specifications

### Finding
- At 390 px on `main` (`a586c829`), open a task and pick the Configuration tab.
- Between Description and Lists, two horizontal lines show:
  - `div.editor-panel__section` bottom border at top 264 px (1 px, from `src/css/app-chrome.css`).
  - `hr.task-editor__rule` at top 276 px, built by `rule()` in `src/js/views/task-editor.js`, with no app style.
- The same pair repeats between Goal and Recurrence, and Recurrence and Time window.

### Fix
- Keep one divider per section boundary.
- Prefer removing the `rule()` calls where a section border already divides.
- Keep the layout spacing of the Layout and Alignment Rules in `docs/specs/visual-style-guide.md`.

### Declared Files
- src/js/views/task-editor.js
- src/css/views.css
- tests/e2e/task-editor.spec.js
- tests/unit/task-editor.test.js
- docs/specs/ui-design.md

### Tests
- Unit: the Configuration tab renders no `hr.task-editor__rule` directly after a bordered section.
- Integration: at 390 and 1280 px, each Configuration section boundary shows exactly one visible horizontal line.

Completion check: `npx playwright test tests/e2e/task-editor.spec.js` passes with the new divider test.

Size estimate: 5 files, 60 lines
