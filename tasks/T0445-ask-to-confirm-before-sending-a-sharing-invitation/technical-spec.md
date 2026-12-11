### Declared Files
- src/js/views/sharing.js
- src/css/views.css
- tests/unit/sharing.test.js
- tests/e2e/sharing.spec.js
- docs/specs/ui-design.md

### Tests
- Unit: `tests/unit/sharing.test.js` asserts `Invite` asks to confirm email and role before posting `/api/sharing-requests`, `Stop sharing` asks `"Stop sharing this list?"` before deleting the rule, and role select still saves on change.
- Integration: `tests/e2e/sharing.spec.js` verifies both confirmations, Escape/Cancel focus return, and layout alignment at 390 and 1280 px.

Completion check: `npx vitest run tests/unit/sharing.test.js` and `npx playwright test tests/e2e/sharing.spec.js` pass.
Size estimate: 5 files, 180 lines
