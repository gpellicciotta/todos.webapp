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
