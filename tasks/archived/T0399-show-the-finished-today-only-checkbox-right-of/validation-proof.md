# T0399 validation proof

## Failing first
`npx vitest run tests/unit/view-controls.test.js` failed before the change:
`AssertionError: tasks: expected null not to be null` at the `.choice-brace` lookup (1 failed, 59 passed).

## Unit, e2e, lint, and service worker checks
Commands run in `.plan/work/T0399-show-the-finished-today-only-checkbox-right-of` with `NO_PROXY=127.0.0.1,localhost` and `E2E_PORT=8798`:

```text
$ npx vitest run tests/unit/view-controls.test.js
Exit code: 0
 ✓ tests/unit/view-controls.test.js (60 tests) 1929ms
 Test Files  1 passed (1)
      Tests  60 passed (60)
```

```text
$ npx playwright test tests/e2e/all-tasks.spec.js tests/e2e/behaviors.spec.js tests/e2e/wireframes.spec.js --reporter=line
Exit code: 0
[100/101] [chromium] › tests\e2e\wireframes.spec.js:843:1 › the inbox fills the main column as a view of its own, which the bell opens
[101/101] [chromium] › tests\e2e\wireframes.spec.js:891:1 › the broadcast bar spans the screen under the top bar, with the most severe broadcast and View all for several
  101 passed (2.1m)
```

```text
$ npx eslint .
Exit code: 0
```

```text
$ node scripts/check-sw-version.mjs
Exit code: 0
OK: 179 precached files match VERSION 2026-12-07.12.
```
