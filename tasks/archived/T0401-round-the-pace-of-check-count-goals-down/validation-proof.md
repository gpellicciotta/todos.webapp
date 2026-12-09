# Validation proof T0401

## Failing run before the change
Command: `npx vitest run tests/unit/progress.test.js`

```text
 ❯ tests/unit/progress.test.js (22 tests | 2 failed)
   × gives the pace now of a goal as the target times the share gone, whole checks for a Check count goal
   × judges a Check count goal against whole checks of pace
AssertionError: expected 1.5 to be 1 // Object.is equality
AssertionError: expected 'behind-pace' to be 'on-track' // Object.is equality
 Test Files  1 failed (1)
      Tests  2 failed | 20 passed (22)
```

## Passing run after the change
Command: `npx vitest run tests/unit/progress.test.js tests/unit/task-editor.test.js --reporter=dot`

```text
 Test Files  2 passed (2)
      Tests  187 passed (187)
```

task-list.test.js and task-history.test.js also passed in an earlier combined run.
