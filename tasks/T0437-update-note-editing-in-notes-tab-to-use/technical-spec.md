### Declared Files
- src/js/views/notes.js
- tests/unit/notes.test.js
- docs/specs/ui-design.md

### Tests
- Unit: `tests/unit/notes.test.js` asserts inline note edit renders a secondary `Cancel` button and a primary `Save` button (no `Save note` label).
- Integration: Existing Notes e2e test verifies editing a note commits with `Save` and discards with `Cancel` or `Escape`.

Completion check: `npx vitest run tests/unit/notes.test.js` and the Notes e2e test pass.
Size estimate: 3 files, 40 lines
