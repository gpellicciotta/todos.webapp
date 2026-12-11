### Declared Files
- src/js/views/editor-panel.js
- src/js/views/settings.js
- src/js/views/task-editor.js
- src/js/views/list-editor.js
- src/js/views/foods.js
- tests/unit/settings.test.js
- tests/unit/task-editor.test.js
- tests/e2e/task-editor.spec.js

### Tests
- Unit: `tests/unit/task-editor.test.js` and `tests/unit/settings.test.js` assert Escape in a focused text/time/date field restores its on-focus value without saving or closing the panel, and a dirty panel triggers the "Discard changes?" dialog on close.
- Integration: `tests/e2e/task-editor.spec.js` verifies Escape restores field text in editors and Settings, unchanged panels close silently, and dirty panels ask "Discard changes?" at 390 and 1280 px.

Completion check: `npx vitest run tests/unit/task-editor.test.js tests/unit/settings.test.js` and `npx playwright test tests/e2e/task-editor.spec.js` pass.
Size estimate: 8 files, 240 lines
