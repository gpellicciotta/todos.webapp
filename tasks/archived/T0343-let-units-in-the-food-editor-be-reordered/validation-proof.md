## Walkthrough & Validation

Red phase: `npx vitest run tests/unit/foods-view.test.js` (exit 1)

```text
AssertionError: expected [ 'piece', 'slice' ] to deeply equal [ 'slice', 'piece' ]
```

The initial browser red phase failed: the keyboard move did not focus the first row and the handle was missing.
Before screenshots use the original Git version of the editor and stylesheet, served through Playwright routing.

### Round 1 Rework Verification

Token check caught `calc(-1 * var(--space-2))` in `views.css` before replacing it with `calc(0px - var(--space-2))`.

`npm.cmd test -- --maxWorkers=4` (exit 0)

```text
> todos-webapp@0.7.3-pre test
> vitest run --maxWorkers=4

[... 140 lines omitted ...]
 ✓ tests/unit/tokens.test.js (220 tests) 275ms
[... 18 lines omitted ...]
 ✓ tests/unit/foods-view.test.js (7 tests) 132ms
[... 14 lines omitted ...]

 Test Files  82 passed (82)
      Tests  2275 passed (2275)
   Start at  16:39:15
   Duration  38.43s (tests 54%, environment 32%, import 8%, transform 4%, worker 1%, setup 1%)
```

`npx.cmd playwright test tests/e2e/foods.spec.js tests/e2e/wireframes.spec.js --workers=2` (exit 0)

```text
Running 44 tests using 2 workers

  ✓   1 [chromium] › tests\e2e\foods.spec.js:6:3 › food unit drag feedback › shows a full touch target on every saved unit (1.8s)
  ✓   2 [chromium] › tests\e2e\foods.spec.js:31:3 › food unit drag feedback › moves a unit after holding its touch handle (2.8s)
  ✓   3 [chromium] › tests\e2e\foods.spec.js:49:1 › lifts the dragged unit and marks its destination without shifting rows (1.1s)
  ✓   4 [chromium] › tests\e2e\foods.spec.js:86:3 › reorders food units at 390px (1.1s)
  ✓   5 [chromium] › tests\e2e\foods.spec.js:86:3 › reorders food units at 1280px (1.4s)
[... 39 lines omitted ...]

  44 passed (38.2s)
```

`npm.cmd run check:sw` (exit 0)

```text
> todos-webapp@0.7.3-pre check:sw
> node scripts/check-sw-version.mjs

OK: 172 precached files match VERSION 2026-12-01.27.
```

`npx.cmd eslint src/js/views/foods.js src/js/views/reorder.js tests/unit/foods-view.test.js tests/e2e/foods.spec.js` (exit 0; no output).

`lint-markdown check docs/specs/ui-design.md` (exit 0)

```text
All 1 markdown files passed linting.
```

### Updated Screenshots

- Phone touch 390 px: [after-light-390.png](after-light-390.png), [after-dark-390.png](after-dark-390.png).
- Desktop 1280 px resting: [after-light-1280.png](after-light-1280.png), [after-dark-1280.png](after-dark-1280.png).
- Desktop 1280 px mid-drag: [after-drag-light-1280.png](after-drag-light-1280.png), [after-drag-dark-1280.png](after-drag-dark-1280.png).

### Post-Merge Verification (`main` merged at `499d4c3`)

`npm.cmd test -- --maxWorkers=4` (exit 0)

```text
> todos-webapp@0.7.3-pre test
> vitest run --maxWorkers=4

[... 142 lines omitted ...]
 Test Files  83 passed (83)
      Tests  2288 passed (2288)
   Start at  17:04:28
   Duration  37.59s (tests 50%, environment 37%, import 9%, transform 2%, worker 1%, setup 1%)
```

`npx.cmd playwright test tests/e2e/foods.spec.js tests/e2e/wireframes.spec.js --workers=2` (exit 0)

```text
Running 44 tests using 2 workers

  ✓   2 [chromium] › tests\e2e\foods.spec.js:6:3 › food unit drag feedback › shows a full touch target on every saved unit (1.7s)
  ✓   1 [chromium] › tests\e2e\foods.spec.js:31:3 › food unit drag feedback › moves a unit after holding its touch handle (2.5s)
  ✓   3 [chromium] › tests\e2e\foods.spec.js:49:1 › lifts the dragged unit and marks its destination without shifting rows (1.2s)
[... 41 lines omitted ...]

  44 passed (39.5s)
```

`npm.cmd run check:sw` (exit 0)

```text
> todos-webapp@0.7.3-pre check:sw
> node scripts/check-sw-version.mjs

OK: 173 precached files match VERSION 2026-12-01.27.
```
