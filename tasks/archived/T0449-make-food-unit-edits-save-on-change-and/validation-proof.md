## Walkthrough & Validation

### Summary
- `foods.js` saves each unit of an existing food on `change` once its name and kcal are valid.
- A new row becomes saved in place: it gains its handle without a redraw, so focus stays put.
- The unit `Cancel`/`Save` bar, `saveUnits`, `cancelUnits`, `unitDirty`, the unit Escape handler, and the unit part of `hasChanges` are gone.
- Escape now reaches the editor panel's `field-restore.js`: one Escape restores, a second closes.
- The new food draft keeps `Cancel` and `Create`, and asks "Discard changes?" once changed, including unit-only changes.

### Red phase: unit tests before the change
`npx vitest run tests/unit/foods-view.test.js | Select-String -Pattern "✓|×|FAIL|Tests |Test Files|AssertionError|Expected|Received"`, exit code 1:

```text
 ❯ tests/unit/foods-view.test.js (21 tests | 5 failed) 359ms
     × saves a valid unit edit on change, with no unit Save or Cancel and nothing to discard 17ms
     × saves a new unit once it has a name and a valid kcal, keeping its row and the focus 6ms
     × saves nothing while a unit is invalid, and saves it once it is valid again 4ms
     × restores a changed unit field with one Escape and closes the panel with a second 8ms
     × closes without asking "Discard changes?" after unit edits 16ms
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 5 ⎯⎯⎯⎯⎯⎯⎯
 FAIL  tests/unit/foods-view.test.js > food editor commit controls (Rules 1 and 3) > saves a valid unit edit on 
change, with no unit Save or Cancel and nothing to discard
AssertionError: expected [ { name: 'piece', kcal: 50 } ] to deeply equal [ { name: 'piece', kcal: 55 } ]
- Expected
+ Received
 FAIL  tests/unit/foods-view.test.js > food editor commit controls (Rules 1 and 3) > saves a new unit once it has a 
name and a valid kcal, keeping its row and the focus
AssertionError: expected true to be false // Object.is equality
- Expected
+ Received
 FAIL  tests/unit/foods-view.test.js > food editor commit controls (Rules 1 and 3) > saves nothing while a unit is 
invalid, and saves it once it is valid again
AssertionError: expected true to be false // Object.is equality
- Expected
+ Received
 FAIL  tests/unit/foods-view.test.js > food editor commit controls (Rules 1 and 3) > restores a changed unit field 
with one Escape and closes the panel with a second
AssertionError: expected '55' to be '50' // Object.is equality
Expected: "50"
Received: "55"
 FAIL  tests/unit/foods-view.test.js > food editor commit controls (Rules 1 and 3) > closes without asking "Discard 
changes?" after unit edits
AssertionError: expected <dialog class="dialog" …(2)>…(3)</dialog> to be null
- Expected:
+ Received:
 Test Files  1 failed (1)
      Tests  5 failed | 16 passed (21)
   Duration  1.75s (environment 47%, transform 24%, tests 23%, import 5%, setup 1%)
exit=1
```

### Red phase: e2e tests before the change
`npx playwright test tests/e2e/foods.spec.js | Select-String -Pattern "✓|✘|passed|failed|flaky"`, exit code 1:

```text
  ✘   6 [chromium] › tests\e2e\foods.spec.js:110:3 › adds and focuses the first unit at 390px (6.4s)
  ✘   8 [chromium] › tests\e2e\foods.spec.js:110:3 › adds and focuses the first unit at 1280px (6.0s)
  ✘  18 [chromium] › tests\e2e\foods.spec.js:246:1 › manages foods from navigation (6.7s)
  ✘  27 [chromium] › tests\e2e\foods.spec.js:575:3 › saves unit edits on change without a unit Save or Cancel at 390px 
  ✘  29 [chromium] › tests\e2e\foods.spec.js:575:3 › saves unit edits on change without a unit Save or Cancel at 
[... 26 passing tests and 3 "Error: expect(locator)" lines omitted ...]
  5 failed
  26 passed (34.7s)
```

The Escape and Enter e2e tests already passed against the pair; they guard against regressions.

### Green phase: foods unit tests and full fast suite
`npx vitest run tests/unit/foods-view.test.js`, exit code 0:

```text
 Test Files  1 passed (1)
      Tests  21 passed (21)
```

`npx vitest run; npx eslint .; node scripts/check-sw-version.mjs`, exit codes 0, 0, 0:

```text
 Test Files  95 passed (95)
      Tests  2789 passed (2789)
   Duration  64.39s (tests 56%, environment 30%, import 8%, transform 4%, setup 1%, worker 1%)
vitest=0
lint=0
OK: 185 precached files match VERSION 2026-12-12.1.
sw=0
```

### Green phase: foods e2e at 390 and 1280 px
`npx playwright test tests/e2e/foods.spec.js`, exit code 0:

```text
Running 31 tests using 2 workers
[... 27 passing tests omitted ...]
  ✓  28 [chromium] › tests\e2e\foods.spec.js:575:3 › saves unit edits on change without a unit Save or Cancel at 390px 
(1.6s)
  ✓  30 [chromium] › tests\e2e\foods.spec.js:612:3 › restores a unit field with one Escape and closes the editor with 
a second at 390px (1.2s)
  ✓  29 [chromium] › tests\e2e\foods.spec.js:575:3 › saves unit edits on change without a unit Save or Cancel at 
1280px (1.7s)
  ✓  31 [chromium] › tests\e2e\foods.spec.js:612:3 › restores a unit field with one Escape and closes the editor with 
a second at 1280px (921ms)

  31 passed (22.3s)
```

### Green phase: foods, quick log, and task editor e2e
`npx playwright test tests/e2e/foods.spec.js tests/e2e/quick-log-food.spec.js tests/e2e/task-editor.spec.js | Select-String -Pattern "✘|passed|failed|flaky|skipped|Error:"`, exit code 0:

```text
  112 passed (2.7m)
```

`npx playwright test tests/e2e/foods.spec.js tests/e2e/wireframes.spec.js`, after the wireframe change, exit code 0:

```text
  110 passed (2.3m)
```

### Screenshots
A temporary, uncommitted Playwright spec opened `#/foods/a`, set the first kcal to 55, and left the field.
It asserted HTTP 200 and no console errors, page errors, failed requests, or HTTP 400+ responses in each run.

| Width   | Before                                                     | After                                                    |
| :------ | :--------------------------------------------------------- | :------------------------------------------------------- |
| 390 px  | [light](before-unit-edit-390-light.png), [dark](before-unit-edit-390-dark.png)   | [light](after-unit-edit-390-light.png), [dark](after-unit-edit-390-dark.png)   |
| 1280 px | [light](before-unit-edit-1280-light.png), [dark](before-unit-edit-1280-dark.png) | [light](after-unit-edit-1280-light.png), [dark](after-unit-edit-1280-dark.png) |

Before shows the unit `Cancel` and `Save` pair with 55 unsaved; after shows no pair and the catalogue row at 55 kcal.

## Rework for Review Round 1: Duplicate Unit Names

### Summary
- `candidate(changed)` now moves a duplicate unit name error onto the changed unit (`claimDuplicateName`).
- `validateFood` flags the later of two equal names, which could be the saved unit the changed one copies.
- The new food draft uses the same mapping, so a duplicate on its new top row shows too.

### Red phase
`npx vitest run tests/unit/foods-view.test.js | Select-String -Pattern "×|FAIL|AssertionError|Tests |Test Files"`, exit code 1:

```text
 ❯ tests/unit/foods-view.test.js (23 tests | 2 failed) 364ms
     × shows a duplicate unit name on the changed unit and saves nothing 12ms
     × shows a duplicate name on an upper unit renamed like a lower one 3ms
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 2 ⎯⎯⎯⎯⎯⎯⎯
 FAIL  tests/unit/foods-view.test.js > food editor commit controls (Rules 1 and 3) > shows a duplicate unit name on 
the changed unit and saves nothing
AssertionError: expected '' to contain 'Unit names must be unique'
 FAIL  tests/unit/foods-view.test.js > food editor commit controls (Rules 1 and 3) > shows a duplicate name on an 
upper unit renamed like a lower one
AssertionError: expected '' to contain 'Unit names must be unique'
 Test Files  1 failed (1)
      Tests  2 failed | 21 passed (23)
   Duration  1.52s (environment 54%, tests 28%, transform 10%, import 6%, setup 1%)
exit=1
```

`npx playwright test tests/e2e/foods.spec.js -g "duplicate unit name" | Select-String -Pattern "✓|✘|passed|failed|Error:"`, exit code 1:

```text
  ✘  1 [chromium] › tests\e2e\foods.spec.js:646:3 › shows a duplicate unit name on the new unit and saves nothing at 
390px (6.6s)
  ✘  2 [chromium] › tests\e2e\foods.spec.js:646:3 › shows a duplicate unit name on the new unit and saves nothing at 
1280px (6.9s)
    Error: expect(locator).toHaveAttribute(expected) failed
    Error: expect(locator).toHaveAttribute(expected) failed
  2 failed
```

The draft test then failed alone before the draft handlers passed the changed unit, exit code 1:

```text
 ❯ tests/unit/foods-view.test.js (24 tests | 1 failed) 614ms
     × shows a duplicate unit name on the new row of a draft and keeps Create disabled 23ms
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
 FAIL  tests/unit/foods-view.test.js > food editor commit controls (Rules 1 and 3) > shows a duplicate unit name on 
the new row of a draft and keeps Create disabled
AssertionError: expected '' to contain 'Unit names must be unique'
 Test Files  1 failed (1)
      Tests  1 failed | 23 passed (24)
   Duration  1.78s (environment 44%, tests 38%, transform 10%, import 7%, setup 1%, worker 1%)
exit=1
```

### Green phase
`npx vitest run; node scripts/check-sw-version.mjs`, exit codes 0 and 0:

```text
 Test Files  95 passed (95)
      Tests  2805 passed (2805)
   Duration  62.18s (tests 58%, environment 30%, import 8%, transform 2%, setup 1%, worker 1%)
vitest=0
OK: 185 precached files match VERSION 2026-12-12.4.
sw=0
```

`npx eslint .`, exit code 0, no output.

`npx playwright test tests/e2e/foods.spec.js tests/e2e/quick-log-food.spec.js`, exit code 0:

```text
  ✓  33 [chromium] › tests\e2e\foods.spec.js:646:3 › shows a duplicate unit name on the new unit and saves nothing at 
1280px (1.3s)
[... 32 passing foods tests and 10 passing quick log tests omitted ...]

  44 passed (51.4s)
e2e=0
```

### Screenshots
The same temporary spec flow: Add unit, type `Piece`, Tab, `70`, Tab, on a food with `piece` at 50 kcal.
Before used the round-1 `foods.js`; both runs had HTTP 200 and no console, page, or network errors.

| Width   | Before                                                                                     | After                                                                                    |
| :------ | :----------------------------------------------------------------------------------------- | :--------------------------------------------------------------------------------------- |
| 390 px  | [light](before-duplicate-unit-390-light.png), [dark](before-duplicate-unit-390-dark.png)   | [light](after-duplicate-unit-390-light.png), [dark](after-duplicate-unit-390-dark.png)   |
| 1280 px | [light](before-duplicate-unit-1280-light.png), [dark](before-duplicate-unit-1280-dark.png) | [light](after-duplicate-unit-1280-light.png), [dark](after-duplicate-unit-1280-dark.png) |

Before shows no error on `Piece`; after shows "Unit names must be unique…" under it, and the row stays unsaved.

## Rework for Review Round 2: Unit Error Text Alignment

### Summary
- `.food-units` sets `--food-units-text-inset: calc(var(--space-3) + var(--border-width))`, the field text inset.
- Unit row `.field__error` lines take it as `padding-inline`, as `.field` message lines do; the column heads reuse it.
- **[Decided]** `--_field-text-inset` itself is not reused: the design-system conformance test rejects package internal tokens in app CSS.
- The units-wide line (`Provide 0 to 20 units.`) concerns the whole table, not one field, so it keeps its start.

### Red phase
`npx playwright test tests/e2e/foods.spec.js -g "duplicate unit name" | Select-String -Pattern "✓|✘|passed|failed|Expected|Received|Error:"`, exit code 1:

```text
  ✘  2 [chromium] › tests\e2e\foods.spec.js:646:3 › shows a duplicate unit name on the new unit and saves nothing at 
390px (2.1s)
  ✘  1 [chromium] › tests\e2e\foods.spec.js:646:3 › shows a duplicate unit name on the new unit and saves nothing at 
1280px (2.2s)
    Error: expect(received).toBeLessThanOrEqual(expected)
    Expected: <= 1
    Received:    13
    Error: expect(received).toBeLessThanOrEqual(expected)
    Expected: <= 1
    Received:    13
  2 failed
```

The first CSS attempt reused `--_field-text-inset`; `npx vitest run tests/unit/design-system.test.js` then failed, exit code 1:

```text
AssertionError: expected [ Array(1) ] to deeply equal []
- Expected
+   "src/css/views.css: package internal token --_field-text-inset",
```

### Green phase
`npx vitest run; npx eslint .; node scripts/check-sw-version.mjs; npx playwright test tests/e2e/foods.spec.js`, after the rename to `--food-units-text-inset`:

```text
 Test Files  96 passed (96)
      Tests  2826 passed (2826)
   Duration  82.56s (tests 54%, environment 35%, import 8%, transform 2%, worker 1%, setup 1%)
vitest=0
lint=0
  33 passed (26.1s)
e2e=0
```

The worker check then failed only because the hash file held the earlier CSS; regenerating it passed, exit code 0:

```text
OK: wrote 185 hashes for VERSION 2026-12-12.6 to C:\Dev-Projects\todos.webapp\.plan\work\T0449-make-food-unit-edits-save-on-change-and\scripts\sw-precache-hashes.json
OK: 185 precached files match VERSION 2026-12-12.6.
exit=0
```

`npx playwright test tests/e2e/foods.spec.js tests/e2e/quick-log-food.spec.js tests/e2e/editor-spacing.spec.js`, with the first CSS variant, exit code 0:

```text
  49 passed (1.1m)
e2e=0
```

### Screenshots
Add unit, type `Piece`, Tab, `-1`, Tab, on a food with `piece` at 50 kcal; the shots crop the units table.
Before used the round-2 CSS; after used the first variant, whose computed inset equals the final one.
Every run had HTTP 200 and no console, page, or network errors.

| Width   | Before                                                                               | After                                                                              |
| :------ | :----------------------------------------------------------------------------------- | :--------------------------------------------------------------------------------- |
| 390 px  | [light](before-unit-errors-390-light.png), [dark](before-unit-errors-390-dark.png)   | [light](after-unit-errors-390-light.png), [dark](after-unit-errors-390-dark.png)   |
| 1280 px | [light](before-unit-errors-1280-light.png), [dark](before-unit-errors-1280-dark.png) | [light](after-unit-errors-1280-light.png), [dark](after-unit-errors-1280-dark.png) |

Before, both error lines start at the field edge; after, they start under `Piece` and `-1`'s text inset.
