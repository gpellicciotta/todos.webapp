### Declared Files
- src/js/views/sharing.js
- src/css/views.css
- tests/unit/sharing.test.js
- tests/e2e/sharing.spec.js
- docs/specs/ui-design.md

### Tests
- Unit: `tests/unit/sharing.test.js` asserts clicking Edit opens a role select with Save and Cancel, changing the select sends no request until Save, and Cancel/Escape restores the role without network calls.
- Integration: `tests/e2e/sharing.spec.js` verifies inline role editing, Save, Cancel, Stop sharing inline confirmation, and geometry alignment at 390 and 1280 px.

Completion check: `npx vitest run tests/unit/sharing.test.js` and `npx playwright test tests/e2e/sharing.spec.js` pass.
Size estimate: 5 files, 220 lines
