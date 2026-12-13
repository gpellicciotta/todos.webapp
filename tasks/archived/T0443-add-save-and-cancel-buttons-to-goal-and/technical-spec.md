### Declared Files
- src/js/views/task-editor.js
- tests/unit/task-editor.test.js
- tests/e2e/task-editor.spec.js
- docs/specs/ui-design.md

### Tests
- Unit: `tests/unit/task-editor.test.js` asserts editing Goal (including Hours and Minutes) or Recurrence fields writes nothing until `Save` or Enter, `Cancel` or Escape restores every field, and dirty edits trigger "Discard changes?" on panel close.
- Integration: `tests/e2e/task-editor.spec.js` verifies saving and cancelling Goal and Recurrence edits and geometry alignment at 390 and 1280 px.

Completion check: `npx vitest run tests/unit/task-editor.test.js` and `npx playwright test tests/e2e/task-editor.spec.js` pass.
Size estimate: 4 files, 220 lines
