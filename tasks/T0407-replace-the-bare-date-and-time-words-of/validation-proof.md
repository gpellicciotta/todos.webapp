# Validation proof for T0407

## Failing tests before the implementation
Command: `npx vitest run tests/unit/quick-add.test.js` (PowerShell)

```text
 Test Files  1 failed (1)
      Tests  47 failed | 3 passed (50)
```

## Quick-add unit tests after the implementation
Command: `npx vitest run tests/unit/quick-add.test.js` (PowerShell)

```text
 Test Files  1 passed (1)
      Tests  50 passed (50)
```

## Whole unit suite
Command: `npx vitest run` (PowerShell)

```text
 Test Files  90 passed (90)
      Tests  2572 passed (2572)
```

## Lint
Command: `npx eslint src/js/core/quick-add.js tests/unit/quick-add.test.js tests/unit/add-bar.test.js tests/unit/list.test.js`

```text
(no output; no findings)
```

## Not run
- Playwright e2e: `tests/e2e/all-tasks.spec.js` line 800 changed to the `[due: ...]` form; T0408 integrates the parser and runs the end-to-end scenario.
