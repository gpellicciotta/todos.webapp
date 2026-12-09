## Walkthrough & Validation

### Summary of Changes
- Removed the `focus` listener in `src/js/views/food-picker.js` and required non-empty trimmed input unless `ArrowDown` explicitly opens the full catalogue (`allowEmpty: true`).
- Cleared stale `aria-activedescendant` when rebuilding or closing options and kept `ArrowUp` from opening a closed list.
- Added unit tests in `tests/unit/food-picker.test.js` and updated `tests/unit/quick-log.test.js`, `tests/e2e/quick-log-food.spec.js`, and `tests/e2e/task-editor.spec.js`.
- Documented the rule in `docs/specs/ui-design.md` (Food Parts), updated `CHANGELOG.md`, bumped `src/service-worker.js` `VERSION` to `2026-12-06.11`, and updated `scripts/sw-precache-hashes.json`.

### Visual Verification (Before and After)
Captured quick entry immediately after opening on a Calories task with two logged entries at 390 px and 1280 px in light and dark themes (HTTP 200, zero console/page/network errors):
- Before (suggestions open immediately on focus, covering Quantity and entries):
  - [before-quick-entry-390-light.png](before-quick-entry-390-light.png)
  - [before-quick-entry-390-dark.png](before-quick-entry-390-dark.png)
  - [before-quick-entry-1280-light.png](before-quick-entry-1280-light.png)
  - [before-quick-entry-1280-dark.png](before-quick-entry-1280-dark.png)
- After (Food is focused with no suggestions open; Quantity and entries remain visible):
  - [after-quick-entry-390-light.png](after-quick-entry-390-light.png)
  - [after-quick-entry-390-dark.png](after-quick-entry-390-dark.png)
  - [after-quick-entry-1280-light.png](after-quick-entry-1280-light.png)
  - [after-quick-entry-1280-dark.png](after-quick-entry-1280-dark.png)

### Red-Phase Proof
Command: `npx vitest run tests/unit/food-picker.test.js`
Exit code: `1`
```text
 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0396-show-food-suggestions-only-once-something-is-typed

 ❯ tests/unit/food-picker.test.js (13 tests | 1 failed) 99ms
   × shows suggestions only after typing or ArrowDown, not on focus 11ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/unit/food-picker.test.js > shows suggestions only after typing or ArrowDown, not on focus
AssertionError: expected [ false, 'true' ] to deeply equal [ true, 'false' ]

- Expected
+ Received

  [
-   true,
-   "false",
+   false,
+   "true",
  ]

 ❯ tests/unit/food-picker.test.js:105:61
    103|   // Focusing an empty field shows no suggestions, and ArrowUp keeps t…
    104|   food.focus();
    105|   expect([list.hidden, food.getAttribute('aria-expanded')]).toEqual([t…
       |                                                             ^
    106|   food.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bu…
    107|   expect([list.hidden, food.getAttribute('aria-expanded')]).toEqual([t…

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯


 Test Files  1 failed (1)
      Tests  1 failed | 12 passed (13)
   Start at  21:46:10
   Duration  1.09s (environment 74%, tests 11%, transform 11%, import 3%, setup 1%, worker 1%)
```

### Green-Phase Verification
Command: `npx vitest run tests/unit/food-picker.test.js tests/unit/quick-log.test.js`
Exit code: `0`
```text
 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0396-show-food-suggestions-only-once-something-is-typed


 Test Files  2 passed (2)
      Tests  52 passed (52)
   Start at  21:49:33
   Duration  1.72s (environment 67%, tests 21%, transform 6%, import 4%, setup 1%, worker 1%)
```

Command: `npm test`
Exit code: `0`
```text
> todos-webapp@1.2.0-pre test
> vitest run


 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0396-show-food-suggestions-only-once-something-is-typed


 Test Files  88 passed (88)
      Tests  2483 passed (2483)
   Start at  21:49:50
   Duration  41.73s (environment 44%, tests 41%, import 7%, transform 5%, worker 1%, setup 1%)

    Isolate  88 workers spawned · ~1.88s startup each (spawn + environment, per file)
             at least ~21.79s faster with isolate: false — reuses workers across files instead of one per file
```

Command: `$env:NO_PROXY='127.0.0.1,localhost'; $env:no_proxy='127.0.0.1,localhost'; npx playwright test tests/e2e/quick-log-food.spec.js tests/e2e/task-editor.spec.js --grep "Food suggestion pointer behavior|picks a food|shows the food parts|Times row clicks|Shared entry form|keeps entry values"`
Exit code: `0`
```text
Running 11 tests using 4 workers

  ok  3 [chromium] › tests\e2e\quick-log-food.spec.js:7:5 › Food suggestion pointer behavior › closes quick log food suggestions after a tap at 390px (4.7s)
  ok  1 [chromium] › tests\e2e\quick-log-food.spec.js:99:1 › picks a food by click and by keyboard, logs it, logs a plain number, and aligns at 390px and 1280px (6.4s)
  ok  4 [chromium] › tests\e2e\quick-log-food.spec.js:247:1 › shows the food parts of a synced kcal goal whose occurrence has no unit (5.9s)
  ok  5 [chromium] › tests\e2e\quick-log-food.spec.js:314:5 › Times row clicks, Details toast, and long-press quick entry › logs a run with Details, unchecks a done to-do with Undo, and long-presses a to-do at 390px (4.5s)
  ok  7 [chromium] › tests\e2e\quick-log-food.spec.js:431:5 › Shared entry form quick entry for Time, Amount, and Reading › logs time and amount, lists period entries with Edit and Remove, and aligns at 390px (3.9s)
  ok  6 [chromium] › tests\e2e\quick-log-food.spec.js:314:5 › Times row clicks, Details toast, and long-press quick entry › logs a run with Details, unchecks a done to-do with Undo, and long-presses a to-do at 1280px (5.3s)
  ok  2 [chromium] › tests\e2e\quick-log-food.spec.js:7:5 › Food suggestion pointer behavior › closes quick log food suggestions after a tap at 1280px (13.1s)
  ok  8 [chromium] › tests\e2e\quick-log-food.spec.js:431:5 › Shared entry form quick entry for Time, Amount, and Reading › logs time and amount, lists period entries with Edit and Remove, and aligns at 1280px (4.9s)
  ok  9 [chromium] › tests\e2e\quick-log-food.spec.js:569:1 › keeps entry values unbroken on one line with a 20-character unit and full-width comments at 360px and 1280px (4.3s)
  ok 10 [chromium] › tests\e2e\task-editor.spec.js:13:5 › Food suggestion pointer behavior › closes editor food suggestions after a tap at 390px (4.4s)
  ok 11 [chromium] › tests\e2e\task-editor.spec.js:13:5 › Food suggestion pointer behavior › closes editor food suggestions after a tap at 1280px (3.5s)

  11 passed (27.0s)
```

Command: `npm run lint`
Exit code: `0`
```text
> todos-webapp@1.2.0-pre lint
> eslint .
```

Command: `npm run check:sw`
Exit code: `0`
```text
> todos-webapp@1.2.0-pre check:sw
> node scripts/check-sw-version.mjs

OK: 179 precached files match VERSION 2026-12-06.11.
```
