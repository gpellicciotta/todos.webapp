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

## Review round 1 rework: inherited object names as repeat units
Without the fix, `npx vitest run tests/unit/quick-add.test.js` (PowerShell):

```text
 FAIL  tests/unit/quick-add.test.js > parseQuickAdd repeat tags > warns for inherited object names, which are no unit
 Test Files  1 failed (1)
      Tests  1 failed | 50 passed (51)
```

With `ownValue` guarding the rules and units lookups, `npx vitest run tests/unit/quick-add.test.js tests/unit/add-bar.test.js tests/unit/list.test.js`:

```text
 Test Files  3 passed (3)
      Tests  110 passed (110)
```

Whole suite, `npx vitest run`:

```text
 Test Files  90 passed (90)
      Tests  2582 passed (2582)
```

eslint on `src/js/core/quick-add.js` and `tests/unit/quick-add.test.js`: no output.
