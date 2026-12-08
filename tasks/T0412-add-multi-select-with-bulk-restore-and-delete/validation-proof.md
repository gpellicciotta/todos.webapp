## Walkthrough & Validation

Changes: recycle bin selection, bulk bar, and task status and lists line (`BIN-10`, `BIN-11`).
`listBin` also returns each task's `status`; this touched `src/js/store/bin.js` and `tests/unit/bin.test.js`, which the technical spec did not declare.
`scripts/capture-help-images.mjs` raised the bin screenshot height from 540 to 640 so the first row is not cut off, and `docs/tutorial/welcome.md` describes the new controls.

### Failing run before the implementation (step 4)
Command: `npx vitest run tests/unit/recycle-bin.test.js tests/unit/wireframes.test.js` (exit 1)

```
 FAIL  tests/unit/recycle-bin.test.js > status and lists of deleted tasks (BIN-11) > puts a bin icon with a tooltip on lists that are themselves in the recycle bin
AssertionError: expected '' to be 'Failed · In: Home, Old plans' // Object.is equality
 FAIL  tests/unit/recycle-bin.test.js > status and lists of deleted tasks (BIN-11) > gives each list name its full text as the tooltip, for names the row truncates
TypeError: Cannot read properties of null (reading 'title')
 Test Files  2 failed (2)
      Tests  15 failed | 32 passed (47)
```

### Completion check, unit (exit 0)
Command: `npx vitest run tests/unit/recycle-bin.test.js`

```
 Test Files  1 passed (1)
      Tests  47 passed (47)
```

### Completion check, e2e at 390 and 1280 px (exit 0)
Command: `npx playwright test tests/e2e/bin-selection.spec.js` (run with `E2E_PORT=8761`; another process held the default port 8754)

```
  ✓  1 [chromium] › tests\e2e\bin-selection.spec.js:61:5 › 1280 px › shows each task with its status and lists, aligned and close to its name (3.9s)
  ✓  3 [chromium] › tests\e2e\bin-selection.spec.js:61:5 › 390 px › shows each task with its status and lists, aligned and close to its name (4.0s)
  ✓  2 [chromium] › tests\e2e\bin-selection.spec.js:110:5 › 390 px › selects a range with shift and every row with Select all (3.8s)
  ✓  4 [chromium] › tests\e2e\bin-selection.spec.js:80:5 › 390 px › selects rows, restores some, and deletes some after the question (4.0s)
  ✓  6 [chromium] › tests\e2e\bin-selection.spec.js:110:5 › 1280 px › selects a range with shift and every row with Select all (2.1s)
  ✓  5 [chromium] › tests\e2e\bin-selection.spec.js:80:5 › 1280 px › selects rows, restores some, and deletes some after the question (2.9s)
  6 passed (9.0s)
```

### Full suite and lint
Command: `npx vitest run` (exit 1 once, from a timing test that passes alone), `npx eslint .` (exit 0)

```
 FAIL  tests/unit/query.test.js > performance > filters and sorts 5000 tasks in under 50 ms
 Test Files  1 failed | 89 passed (90)
      Tests  1 failed | 2565 passed (2566)
```

Rerun: `npx vitest run tests/unit/query.test.js` (exit 0)

```
 Test Files  1 passed (1)
      Tests  71 passed (71)
```

Other e2e specs run: `bin-settings`, `wireframes`, `help` gave 81 passed and 1 failed; the failure, `wireframes.spec.js` quick entry (dark), passed on rerun (2 passed).

### Screenshots
Light and dark, 390 and 1280 px, without and with a selection:
- [390 light plain](bin-390-light-plain.png), [390 light selected](bin-390-light-selected.png)
- [390 dark plain](bin-390-dark-plain.png), [390 dark selected](bin-390-dark-selected.png)
- [1280 light plain](bin-1280-light-plain.png), [1280 light selected](bin-1280-light-selected.png)
- [1280 dark plain](bin-1280-dark-plain.png), [1280 dark selected](bin-1280-dark-selected.png)
