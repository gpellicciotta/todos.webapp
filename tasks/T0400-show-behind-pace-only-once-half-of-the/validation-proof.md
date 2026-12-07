# Validation proof T0400

Red run (before PACE_GRACE): `npx vitest run tests/unit/progress.test.js`
```
× shows behind pace only once half of the window is gone
AssertionError: expected undefined to be 0.5
Tests  1 failed | 20 passed (21)
```

Green run: `npx vitest run tests/unit/progress.test.js tests/unit/task-list.test.js tests/unit/task-editor.test.js`
```
Test Files  3 passed (3)
Tests  274 passed (274)
```
