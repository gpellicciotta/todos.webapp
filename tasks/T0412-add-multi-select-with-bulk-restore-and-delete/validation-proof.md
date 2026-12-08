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

## Rework round 1
Main (VERSION `2026-12-08.8`) was merged into the task branch first. Then `src/service-worker.js` went to `2026-12-08.9` and the hashes were refreshed.
Shift-click now works on the whole 44 px target: the label keeps Shift for the box, and a Shift press on the target no longer selects page text.
The details line wraps to two lines at phone width before its ellipsis, and the stray blank line after `### Stats` is gone.

### Failing run before the fix
Command: `npx vitest run tests/unit/recycle-bin.test.js` (exit 1)

```
 FAIL  tests/unit/recycle-bin.test.js > selection and bulk actions (BIN-10) > selects a range with shift-click on the whole target around the box, not only on the box
AssertionError: expected [ true, false, true, false ] to deeply equal [ true, true, true, false ]
 FAIL  tests/unit/recycle-bin.test.js > selection and bulk actions (BIN-10) > keeps the browser from selecting page text on a shift-press on the target
AssertionError: expected false to be true // Object.is equality
 Tests  2 failed | 47 passed (49)
```

Command: `npx playwright test tests/e2e/bin-selection.spec.js -g "target around the box"` (exit 1)

```
    Error: expect(locator).toHaveText(expected) failed
    Expected: "4 selected"
    Received: "1 selected"
  2 failed
```

### Service worker check (exit 0)
Command: `node scripts/check-sw-version.mjs --update`, then `node scripts/check-sw-version.mjs`

```
OK: wrote 182 hashes for VERSION 2026-12-08.9 to scripts/sw-precache-hashes.json
OK: 182 precached files match VERSION 2026-12-08.9.
```

### After the fix
Command: `npx vitest run` (exit 0)

```
 Test Files  90 passed (90)
      Tests  2575 passed (2575)
```

Command: `npx eslint .` (exit 0, no output)

Command: `npx playwright test tests/e2e/bin-selection.spec.js tests/e2e/bin-settings.spec.js tests/e2e/wireframes.spec.js tests/e2e/help.spec.js tests/e2e/service-worker.spec.js` (exit 0; `E2E_PORT=8761`)

```
  88 passed (1.9m)
```

Not changed: at 390 px the details column stays narrow, so long list names still end in an ellipsis after two lines.

## Rework round 2
Main was merged first (conflicts in `CHANGELOG.md` and the hashes file, both resolved). Main already had VERSION `2026-12-08.9`, so `src/service-worker.js` went to `2026-12-08.10`.
Changes: Select all has the 44 px target and left edge of the row checkboxes; Empty recycle bin moved from the toolbar to the "Recycle bin actions" menu in the top bar (`attachViewActions` and `attachMenu`, as `foods.js` does).
The toolbar now holds only Restore {n} and Delete {n} permanently, and is hidden otherwise. Spec (top bar text, the no-actions decision, Recycle Bin section), wireframe (menu button, "Actions menu" state, toolbar without the button), and tests were updated.
The menu code and its unit tests were written before the old tests were rewritten: eight existing tests failed against the new code (they clicked Empty recycle bin in the toolbar) until they were moved to the menu.

### Select all alignment test fails without the fix
Command: `npx playwright test tests/e2e/bin-selection.spec.js -g "aligns the Select all"` with the padding rule of `.bin__select-all` removed (exit 1)

```
    Error: Expected Select all and row checkboxes within 1px, got 24px vs 32px (delta 8px).
    Error: Expected Select all and row checkboxes within 1px, got 296px vs 304px (delta 8px).
  2 failed
```

### Service worker check (exit 0)
Command: `node scripts/check-sw-version.mjs --update`, then `node scripts/check-sw-version.mjs`

```
OK: wrote 182 hashes for VERSION 2026-12-08.10 to scripts/sw-precache-hashes.json
OK: 182 precached files match VERSION 2026-12-08.10.
```

### After the rework
Command: `npx vitest run` (exit 0)

```
 Test Files  90 passed (90)
      Tests  2604 passed (2604)
```

Command: `npx eslint .` (exit 0, no output)

Command: `npx playwright test tests/e2e/bin-selection.spec.js --repeat-each 6` (exit 0; `E2E_PORT=8761`)

```
  72 passed (1.1m)
```

Command: `npx playwright test` over `bin-selection`, `bin-settings`, `wireframes`, `help`, `service-worker`, `foods`, and `shell` (153 passed, 2 failed under load)
- `bin-selection` Select all alignment at 390 px: a test race (rows not yet drawn when measured); fixed by waiting for the rows, then 72 of 72 passed.
- `service-worker.spec.js` offline `/admin` test: passes on rerun (16 passed with `bin-selection`).

### Screenshots
- [390 px, actions menu or selection](rework2-390-menu.png), [390 px selected](rework2-390-selected.png)
- [1280 px menu open](rework2-1280-menu.png), [1280 px selected](rework2-1280-selected.png)
- The tutorial images `docs/tutorial/img/recycle-bin.png` and `recycle-bin-dark.png` show the top bar button and the aligned Select all.
