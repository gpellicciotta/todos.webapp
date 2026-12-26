## Technical Specifications
- The loops over two themes and four states move outside the test, which gives eight tests.

### Declared Files
- tests/e2e/wireframes.spec.js

### Tests
- Unit: none (only an end-to-end test changes).
- Integration: the eight split tests pass, each far below the 30 s limit.

Completion check: npx playwright test tests/e2e/wireframes.spec.js -g "draws one card per day"
Size estimate: 1 files, 20 lines
