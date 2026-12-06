## Walkthrough & Validation

### Key Changes
- Built `src/js/views/entry-form.js` as the shared entry form with a `36rem` container query (`@container entry-form (min-width: 36rem)`), measure-specific fields, disabled `Log` until the required value is filled (Times always valid), Reading latest-value prefill and selection, Enter-to-log in Comment (`Shift+Enter` for newlines), and Status reuse hooks (`showWhen`, `showCount`, `showExtraTime`).
- Rebuilt `src/js/views/quick-log.js` on `entry-form.js` with the current period's entries list (newest first, period progress heading, inline Edit opening the shared form read-only until T0382, and Remove with Undo).
- Wired `src/js/views/task-list.js` to pass current period entries, period heading, day options, latest reading, and `onRemove` with Undo toast, keeping quick entry live on re-renders.
- Updated `src/css/app-components.css`, added the `edit` icon to `src/img/icons.svg` (and synced wireframe icons), preloaded and precached `js/views/entry-form.js` in `src/index.html` and `src/service-worker.js`, and updated `docs/specs/ui-design.md` and `CHANGELOG.md`.

### Visual Verification
- Before (390 px, light): [before-quick-entry-time-390-light.png](before-quick-entry-time-390-light.png)
- Before (390 px, dark): [before-quick-entry-time-390-dark.png](before-quick-entry-time-390-dark.png)
- Before (1280 px, light): [before-quick-entry-time-1280-light.png](before-quick-entry-time-1280-light.png)
- Before (1280 px, dark): [before-quick-entry-time-1280-dark.png](before-quick-entry-time-1280-dark.png)
- After (390 px, light): [after-quick-entry-time-390-light.png](after-quick-entry-time-390-light.png)
- After (390 px, dark): [after-quick-entry-time-390-dark.png](after-quick-entry-time-390-dark.png)
- After (1280 px, light): [after-quick-entry-time-1280-light.png](after-quick-entry-time-1280-light.png)
- After (1280 px, dark): [after-quick-entry-time-1280-dark.png](after-quick-entry-time-1280-dark.png)

### Verification Evidence

Command: `npx vitest run tests/unit/quick-log.test.js` (exit code 0)

```text
 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0378-rebuild-quick-entry-on-the-shared-entry-form


 Test Files  1 passed (1)
      Tests  37 passed (37)
   Start at  17:47:07
   Duration  1.48s (environment 50%, tests 39%, transform 5%, import 4%, setup 1%)
```

Command: `npm test` (exit code 0)

```text
> todos-webapp@1.2.0-pre test
> vitest run


 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0378-rebuild-quick-entry-on-the-shared-entry-form


 Test Files  88 passed (88)
      Tests  2467 passed (2467)
   Start at  17:46:22
   Duration  38.48s (tests 45%, environment 42%, import 9%, transform 2%, worker 1%, setup 1%)

    Isolate  88 workers spawned · ~1.63s startup each (spawn + environment, per file)
             at least ~18.90s faster with isolate: false — reuses workers across files instead of one per file
```

Command: `npx playwright test tests/e2e/quick-log-food.spec.js` (exit code 0)

```text
Running 8 tests using 4 workers

  ok 2 [chromium] › tests\e2e\quick-log-food.spec.js:7:5 › Food suggestion pointer behavior › closes quick log food suggestions after a tap at 390px (4.2s)
  ok 3 [chromium] › tests\e2e\quick-log-food.spec.js:7:5 › Food suggestion pointer behavior › closes quick log food suggestions after a tap at 1280px (4.4s)
  ok 1 [chromium] › tests\e2e\quick-log-food.spec.js:211:1 › shows the unit and food pickers of a synced kcal goal whose occurrence has no unit (8.5s)
  ok 5 [chromium] › tests\e2e\quick-log-food.spec.js:285:5 › Times row clicks, Details toast, and long-press quick entry › logs a run with Details, unchecks a done to-do with Undo, and long-presses a to-do at 390px (4.8s)
  ok 6 [chromium] › tests\e2e\quick-log-food.spec.js:285:5 › Times row clicks, Details toast, and long-press quick entry › logs a run with Details, unchecks a done to-do with Undo, and long-presses a to-do at 1280px (6.0s)
  ok 4 [chromium] › tests\e2e\quick-log-food.spec.js:77:1 › logs a food snapshot and shows it in history (11.5s)
  ok 8 [chromium] › tests\e2e\quick-log-food.spec.js:402:5 › Shared entry form quick entry for Time, Amount, and Reading › logs time and amount, lists period entries with Edit and Remove, and aligns at 1280px (5.3s)
  ok 7 [chromium] › tests\e2e\quick-log-food.spec.js:402:5 › Shared entry form quick entry for Time, Amount, and Reading › logs time and amount, lists period entries with Edit and Remove, and aligns at 390px (6.2s)

  8 passed (23.2s)
```

Command: `npx playwright test tests/e2e/list.spec.js -g "quick-log|quick log|past an at-most"` (exit code 0)

```text
Running 3 tests using 3 workers

  ok 3 [chromium] › tests\e2e\list.spec.js:659:1 › logs from a row past an at-most limit, shows the marks, and undoes the entry from the toast (TSK-4, TSK-21, TSK-22) (2.8s)
  ok 2 [chromium] › tests\e2e\list.spec.js:603:1 › aligns quick-log amount and reading units with their controls (2.9s)
  ok 1 [chromium] › tests\e2e\list.spec.js:546:1 › the quick log fills only Log and Log anyway, and keeps its question buttons apart under the question (TSK-21) (3.6s)

  3 passed (5.1s)
```

Command: `npm run lint` (exit code 0)

```text
> todos-webapp@1.2.0-pre lint
> eslint .
```

Command: `npm run check:sw` (exit code 0)

```text
> todos-webapp@1.2.0-pre check:sw
> node scripts/check-sw-version.mjs

OK: 179 precached files match VERSION 2026-12-06.5.
```
