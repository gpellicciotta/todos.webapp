## Technical Specifications

### Declared Files
- docs/tutorial/getting-started.md
- docs/tutorial/faq.md
- tests/unit/help-docs.test.js

### Tests
- Unit: `tests/unit/help-docs.test.js` still passes, and finds the new FAQ entries if it lists them.
- Integration test: none (documentation only; open Help once to check the rendering).

Completion check: `npx vitest run tests/unit/help-docs.test.js` and markdown lint of the changed files pass.
