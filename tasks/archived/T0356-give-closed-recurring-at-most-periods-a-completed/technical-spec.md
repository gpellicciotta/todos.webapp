## Technical Specifications

### Tests
- Unit: in `tests/unit/occurrences.test.js`, a recurring "at most" day closes as Completed at or under its limit, and Failed above it.
- Integration: `tests/e2e/task-editor.spec.js` "History of a daily kcal task" still shows day 1 as Completed.

Completion check: `npx vitest run tests/unit/occurrences.test.js tests/unit/task-editor.test.js` passes.
