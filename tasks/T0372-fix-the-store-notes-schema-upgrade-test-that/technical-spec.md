### Declared Files
- tests/unit/store-notes.test.js

### Tests
- Unit: The schema upgrade case in `tests/unit/store-notes.test.js` expects `DB_VERSION` 8.
- Integration test: none (test-only fix; the full Vitest suite covers the upgrade path)

Completion check: npx vitest run
