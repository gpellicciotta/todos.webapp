### Declared Files
- src/js/views/notes.js
- tests/unit/notes.test.js
- tests/e2e/task-editor.spec.js
- docs/specs/ui-design.md

### Tests
- Unit: `tests/unit/notes.test.js` asserts inline note edit uses secondary `Cancel` and primary `Save`, Escape cancels from `Belongs to` as well as the textarea, `Cancel` restores both fields, and dirty state reports to the panel discard guard.
- Integration: `tests/e2e/task-editor.spec.js` verifies editing a note commits with `Save`, cancels with `Cancel` or `Escape` from any edit control, and asks "Discard changes?" when closing the panel with unsaved changes.

Completion check: `npx vitest run tests/unit/notes.test.js` and the Notes e2e tests pass.
Size estimate: 4 files, 80 lines
