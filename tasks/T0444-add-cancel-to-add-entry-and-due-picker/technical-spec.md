### Declared Files
- src/js/views/entry-form.js
- src/js/views/due-picker.js
- src/js/views/task-editor.js
- src/css/app-components.css
- tests/unit/quick-log.test.js
- tests/e2e/quick-log.spec.js
- docs/specs/ui-design.md

### Tests
- Unit: `tests/unit/quick-log.test.js` and add-bar tests assert Add entry shows secondary `Cancel` before primary `Log`, due picker shows secondary `Cancel` before primary `Set`, and dirty Status entry forms report unsaved changes to the panel guard.
- Integration: `tests/e2e/quick-log.spec.js` verifies Cancel and Escape behavior and alignment at 390 and 1280 px.

Completion check: `npx vitest run tests/unit/quick-log.test.js` and `npx playwright test tests/e2e/quick-log.spec.js` pass.
Size estimate: 7 files, 200 lines
