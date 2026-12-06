## Walkthrough & Validation

### Summary of Changes
- Rebuilt `src/js/views/food-picker.js` as the shared food parts: one `Food` combobox listing one option per food and unit, a plain-number kcal option (disabling `Quantity`), `Quantity`, and a live right-aligned kcal sum without a `From food catalogue` band, `Unit` select, or separate `Add` step.
- Integrated the food parts into `src/js/views/entry-form.js` (quick entry: `Food` + `Quantity` + `Log` with no `Amount` or `Comment`) and `src/js/views/task-editor.js` (Status Log form: hides separate `Amount (kcal)` while keeping optional `Time spent` and `Comment`).
- Replaced the old `.food-picker` band CSS in `src/css/app-components.css` with the `.food-parts` and `.entry-form__fields--food` container-query rules matching the T0374 wireframes.
- Updated `tests/unit/food-picker.test.js`, `tests/unit/quick-log.test.js`, `tests/e2e/quick-log-food.spec.js`, and `tests/e2e/task-editor.spec.js`, bumped `src/service-worker.js` to `2026-12-06.10`, updated `scripts/sw-precache-hashes.json`, and updated `CHANGELOG.md`.

### Verification Output

Command: `npx vitest run tests/unit/food-picker.test.js tests/unit/quick-log.test.js`
Exit code: `0`

```text
 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0379-replace-the-food-picker-with-one-food-field


 Test Files  2 passed (2)
      Tests  51 passed (51)
   Start at  20:52:48
   Duration  10.81s (environment 76%, tests 14%, transform 5%, setup 2%, import 2%, worker 2%)
```

Command: `npm test`
Exit code: `0`

```text
> todos-webapp@1.2.0-pre test
> vitest run


 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0379-replace-the-food-picker-with-one-food-field


 Test Files  88 passed (88)
      Tests  2482 passed (2482)
   Start at  20:51:29
   Duration  38.49s (tests 48%, environment 38%, import 7%, transform 5%, worker 1%, setup 1%)
```

Command: `npx playwright test tests/e2e/quick-log-food.spec.js tests/e2e/task-editor.spec.js tests/e2e/wireframes.spec.js`
Exit code: `0`

```text
Running 99 tests using 4 workers

  ok  3 [chromium] › tests\e2e\quick-log-food.spec.js:225:1 › shows the food parts of a synced kcal goal whose occurrence has no unit (6.6s)
  ok  1 [chromium] › tests\e2e\quick-log-food.spec.js:7:5 › Food suggestion pointer behavior › closes quick log food suggestions after a tap at 1280px (9.8s)
  ok  2 [chromium] › tests\e2e\quick-log-food.spec.js:7:5 › Food suggestion pointer behavior › closes quick log food suggestions after a tap at 390px (10.1s)
  ok  5 [chromium] › tests\e2e\quick-log-food.spec.js:292:5 › Times row clicks, Details toast, and long-press quick entry › logs a run with Details, unchecks a done to-do with Undo, and long-presses a to-do at 390px (6.8s)
  ok  7 [chromium] › tests\e2e\quick-log-food.spec.js:409:5 › Shared entry form quick entry for Time, Amount, and Reading › logs time and amount, lists period entries with Edit and Remove, and aligns at 390px (3.9s)
  ok  6 [chromium] › tests\e2e\quick-log-food.spec.js:292:5 › Times row clicks, Details toast, and long-press quick entry › logs a run with Details, unchecks a done to-do with Undo, and long-presses a to-do at 1280px (4.7s)
  ok  4 [chromium] › tests\e2e\quick-log-food.spec.js:77:1 › picks a food by click and by keyboard, logs it, logs a plain number, and aligns at 390px and 1280px (15.8s)
  ok  8 [chromium] › tests\e2e\quick-log-food.spec.js:409:5 › Shared entry form quick entry for Time, Amount, and Reading › logs time and amount, lists period entries with Edit and Remove, and aligns at 1280px (3.6s)
  ok  9 [chromium] › tests\e2e\quick-log-food.spec.js:547:1 › keeps entry values unbroken on one line with a 20-character unit and full-width comments at 360px and 1280px (3.5s)
  ok 10 [chromium] › tests\e2e\task-editor.spec.js:13:5 › Food suggestion pointer behavior › closes editor food suggestions after a tap at 390px (3.8s)
  ok 11 [chromium] › tests\e2e\task-editor.spec.js:13:5 › Food suggestion pointer behavior › closes editor food suggestions after a tap at 1280px (2.9s)
[... 87 lines omitted ...]
  ok 97 [chromium] › tests\e2e\wireframes.spec.js:757:1 › the task editor header names the task beside Close in one line over its status, on every tab (7.3s)

  99 passed (2.3m)
```

Command: `npm run lint ; npm run check:sw ; node src/vendor/design/bin/check.mjs`
Exit code: `0`

```text
> todos-webapp@1.2.0-pre lint
> eslint .


> todos-webapp@1.2.0-pre check:sw
> node scripts/check-sw-version.mjs

OK: 179 precached files match VERSION 2026-12-06.10.
integrity: PASS
conformance: PASS
src/css/views.css: fixed or sticky position outside shell
src/css/views.css: fixed or sticky position outside shell
```

### Visual Screenshots
- Quick entry before (390/1280, light/dark): [before-quick-entry-390-light.png](before-quick-entry-390-light.png), [before-quick-entry-390-dark.png](before-quick-entry-390-dark.png), [before-quick-entry-1280-light.png](before-quick-entry-1280-light.png), [before-quick-entry-1280-dark.png](before-quick-entry-1280-dark.png).
- Quick entry after (390/1280, light/dark): [after-quick-entry-390-light.png](after-quick-entry-390-light.png), [after-quick-entry-390-dark.png](after-quick-entry-390-dark.png), [after-quick-entry-1280-light.png](after-quick-entry-1280-light.png), [after-quick-entry-1280-dark.png](after-quick-entry-1280-dark.png).
- Status Log form before (390/1280, light/dark): [before-status-log-390-light.png](before-status-log-390-light.png), [before-status-log-390-dark.png](before-status-log-390-dark.png), [before-status-log-1280-light.png](before-status-log-1280-light.png), [before-status-log-1280-dark.png](before-status-log-1280-dark.png).
- Status Log form after (390/1280, light/dark): [after-status-log-390-light.png](after-status-log-390-light.png), [after-status-log-390-dark.png](after-status-log-390-dark.png), [after-status-log-1280-light.png](after-status-log-1280-light.png), [after-status-log-1280-dark.png](after-status-log-1280-dark.png).
