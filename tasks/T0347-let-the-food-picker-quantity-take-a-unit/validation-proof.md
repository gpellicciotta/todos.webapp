## Walkthrough & Validation

### Second merge verification

`npm test -- --maxWorkers=1` (exit 0):

```text
 Test Files  86 passed (86)
      Tests  2359 passed (2359)
   Start at  09:21:47
   Duration  24.83s (tests 51%, environment 37%, import 8%, transform 3%, worker 1%, setup 1%)
```

`npm run test:e2e -- tests/e2e/quick-log-food.spec.js tests/e2e/editor-spacing.spec.js` (exit 0):

```text
  ✓  4 [chromium] › tests\e2e\editor-spacing.spec.js:53:3 › the list editor puts Create at the right, below the fields with room, at 390 px (3.6s)
  ✓  2 [chromium] › tests\e2e\editor-spacing.spec.js:53:3 › the list editor puts Create at the right, below the fields with room, at 1280 px (3.7s)
  ✓  3 [chromium] › tests\e2e\editor-spacing.spec.js:64:3 › the action bar and the History sections have room above and below at 390 px (5.0s)
  ✓  1 [chromium] › tests\e2e\editor-spacing.spec.js:34:1 › a task added through the add field opens its editor on Configuration, and a row click opens Status, at 1280 px (5.0s)
  ✓  5 [chromium] › tests\e2e\editor-spacing.spec.js:64:3 › the action bar and the History sections have room above and below at 1280 px (3.1s)
  ✓  7 [chromium] › tests\e2e\quick-log-food.spec.js:7:5 › Food suggestion pointer behavior › closes quick log food suggestions after a tap at 1280px (3.6s)
  ✓  6 [chromium] › tests\e2e\quick-log-food.spec.js:7:5 › Food suggestion pointer behavior › closes quick log food suggestions after a tap at 390px (5.0s)
  ✓  8 [chromium] › tests\e2e\quick-log-food.spec.js:77:1 › logs a food snapshot and shows it in history (6.9s)

  8 passed (16.7s)
```

`npm run lint` (exit 0):

```text
> todos-webapp@1.0.1-pre lint
> eslint .
```

`npm run check:sw` (exit 0):

```text
OK: 176 precached files match VERSION 2026-12-02.5.
```

### Merge verification

`npm test -- --maxWorkers=1` (exit 0):

```text
 Test Files  86 passed (86)
      Tests  2358 passed (2358)
   Start at  09:06:47
   Duration  48.23s (tests 49%, environment 38%, import 8%, transform 2%, worker 1%, setup 1%)
```

`npm run test:e2e -- tests/e2e/quick-log-food.spec.js tests/e2e/add-bar-lists.spec.js` (exit 0):

```text
  ✓  4 [chromium] › tests\e2e\quick-log-food.spec.js:7:5 › Food suggestion pointer behavior › closes quick log food suggestions after a tap at 390px (8.7s)
  ✓  3 [chromium] › tests\e2e\quick-log-food.spec.js:7:5 › Food suggestion pointer behavior › closes quick log food suggestions after a tap at 1280px (10.4s)
  ✓  1 [chromium] › tests\e2e\add-bar-lists.spec.js:5:3 › completes list names at 390px (22.4s)
  ✓  2 [chromium] › tests\e2e\add-bar-lists.spec.js:5:3 › completes list names at 1280px (23.0s)
  ✓  5 [chromium] › tests\e2e\quick-log-food.spec.js:77:1 › logs a food snapshot and shows it in history (23.7s)

  5 passed (1.2m)
```

`npm run lint` (exit 0):

```text
> todos-webapp@1.0.1-pre lint
> eslint .
```

`npm run check:sw` (exit 0):

```text
OK: 176 precached files match VERSION 2026-12-02.4.
```

### Review round 2 rework

`npx vitest run tests/unit/food-quantity.test.js tests/unit/food-picker.test.js` (exit 1), before the fix:

```text
 ❯ tests/unit/food-quantity.test.js (32 tests | 2 failed) 20ms
   × rounds the approximate equivalent for 1/3 l 8ms
   × rounds the approximate equivalent for ⅓ l 1ms
 ❯ tests/unit/food-picker.test.js (12 tests | 1 failed) 57ms
   × handles quantity 1/3 l for 100 g 10ms
Expected: "1/3 l ≈ 333.333 g ÷ 100 g × 77 kcal = 256.667 kcal"
Received: "1/3 l ≈ 333.3333333333333 g ÷ 100 g × 77 kcal = 256.667 kcal"
 Test Files  2 failed (2)
      Tests  3 failed | 41 passed (44)
```

`npx vitest run tests/unit/food-quantity.test.js tests/unit/food-picker.test.js` (exit 0):

```text
 Test Files  2 passed (2)
      Tests  44 passed (44)
   Start at  08:12:38
   Duration  2.12s (environment 81%, tests 7%, transform 6%, import 3%, setup 2%, worker 1%)
```

`npm test -- --maxWorkers=1` (exit 0):

```text
 Test Files  86 passed (86)
      Tests  2351 passed (2351)
   Start at  08:13:00
   Duration  33.76s (tests 49%, environment 40%, import 8%, transform 2%, worker 1%, setup 1%)
```

`npm run test:e2e -- tests/e2e/quick-log-food.spec.js` (exit 0):

```text
  ✓  1 [chromium] › tests\e2e\quick-log-food.spec.js:7:5 › Food suggestion pointer behavior › closes quick log food suggestions after a tap at 1280px (4.6s)
  ✓  3 [chromium] › tests\e2e\quick-log-food.spec.js:7:5 › Food suggestion pointer behavior › closes quick log food suggestions after a tap at 390px (4.1s)
  ✓  2 [chromium] › tests\e2e\quick-log-food.spec.js:77:1 › logs a food snapshot and shows it in history (7.4s)

  3 passed (9.6s)
```

`npm run lint` (exit 0):

```text
> todos-webapp@1.0.1-pre lint
> eslint .
```

`npm run check:sw` (exit 0):

```text
OK: 176 precached files match VERSION 2026-12-02.2.
```

`npx vitest run tests/unit/food-quantity.test.js tests/unit/food-picker.test.js` (exit 1):

```text
 ❯ tests/unit/food-quantity.test.js (0 test)
 ❯ tests/unit/food-picker.test.js (8 tests | 3 failed) 50ms
   × handles quantity 250g for 100g 11ms
   × handles quantity 120 kcal for 100g 3ms
   × handles quantity 250 g for 1 slice 3ms
[... failure details omitted ...]
 Test Files  2 failed (2)
      Tests  3 failed | 5 passed (8)
```

`npx vitest run tests/unit/food-quantity.test.js tests/unit/food-picker.test.js` (exit 0):

```text
 Test Files  2 passed (2)
      Tests  24 passed (24)
   Start at  23:44:19
   Duration  1.11s (environment 78%, transform 8%, tests 6%, import 4%, setup 2%, worker 2%)
```

`npm test` (exit 0):

```text
 Test Files  86 passed (86)
      Tests  2331 passed (2331)
   Start at  23:44:52
   Duration  62.32s (tests 44%, environment 40%, import 7%, transform 6%, worker 2%, setup 1%)
```

`npm run test:e2e -- tests/e2e/quick-log-food.spec.js` (exit 0):

```text
  ✓  1 [chromium] › tests\e2e\quick-log-food.spec.js:7:5 › Food suggestion pointer behavior › closes quick log food suggestions after a tap at 1280px (7.2s)
  ✓  3 [chromium] › tests\e2e\quick-log-food.spec.js:7:5 › Food suggestion pointer behavior › closes quick log food suggestions after a tap at 390px (8.0s)
  ✓  2 [chromium] › tests\e2e\quick-log-food.spec.js:77:1 › logs a food snapshot and shows it in history (12.5s)

  3 passed (49.8s)
```

`npm run lint` (exit 0):

```text
> todos-webapp@1.0.1-pre lint
> eslint .
```

`npm run check:sw` (exit 0):

```text
OK: 176 precached files match VERSION 2026-12-01.38.
```

Before and after captures: [before compact](before-quick-390-light.png), [after compact](review-2-after-quick-390-light.png),
[before wide](before-quick-1280-light.png), [after wide](review-2-after-quick-1280-light.png).
Dark captures are alongside them. The browser test checked console errors and failed requests.

## Review rework

`npx vitest run tests/unit/food-quantity.test.js tests/unit/food-picker.test.js` (exit 1), before the fix:

```text
 ❯ tests/unit/food-quantity.test.js (30 tests | 11 failed) 23ms
   × converts 1/2 against piece 6ms
   × converts 1 1/2 against piece 1ms
   × converts 1 / 2 against piece 1ms
   × converts ½ against piece 1ms
   × converts 1½ kg against 100g 1ms
   × converts 1/3 against piece 1ms
   × converts ¼ against piece 1ms
   × converts ¾ against piece 1ms
   × converts ⅓ against piece 1ms
   × converts ⅔ against piece 1ms
   × converts ⅛ against piece 0ms
 ❯ tests/unit/food-picker.test.js (11 tests | 2 failed) 124ms
   × handles quantity 1/2 for piece 21ms
   × handles quantity 1  1/2 kg for 100g 5ms
```

`npx vitest run tests/unit/food-quantity.test.js tests/unit/food-picker.test.js` (exit 0):

```text
 Test Files  2 passed (2)
      Tests  41 passed (41)
   Start at  00:04:32
   Duration  2.30s (environment 77%, tests 8%, transform 7%, import 4%, worker 2%, setup 2%)
```

`npm run test:e2e -- tests/e2e/quick-log-food.spec.js` (exit 0):

```text
  ✓  2 [chromium] › tests\e2e\quick-log-food.spec.js:7:5 › Food suggestion pointer behavior › closes quick log food suggestions after a tap at 390px (7.8s)
  ✓  3 [chromium] › tests\e2e\quick-log-food.spec.js:7:5 › Food suggestion pointer behavior › closes quick log food suggestions after a tap at 1280px (10.5s)
  ✓  1 [chromium] › tests\e2e\quick-log-food.spec.js:77:1 › logs a food snapshot and shows it in history (14.3s)

  3 passed (1.0m)
```

`npm run lint` (exit 0):

```text
> todos-webapp@1.0.1-pre lint
> eslint .
```

`npm run check:sw` (exit 0):

```text
OK: 176 precached files match VERSION 2026-12-02.1.
```

`npm test` (exit 1), concurrent with browser tests and lint:

```text
 ❯ tests/unit/serve.test.js (32 tests | 1 failed) 7142ms
   ❯ the pid file and the stop file (1)
     × writes the pid, exits cleanly when the stop file appears, and removes both files 5123ms
 ❯ tests/unit/stage-site.test.js (11 tests | 2 failed) 55581ms
   ❯ stageSite (4)
     × copies src/ and each help file to its served path 6006ms
     × accepts an existing empty output folder 8609ms
```

`npm test` (exit 1), run alone:

```text
 ❯ tests/unit/stage-site.test.js (11 tests | 2 failed) 19156ms
   ❯ stageSite (4)
     × copies src/ and each help file to its served path 5654ms
     × accepts an existing empty output folder 7160ms
 Test Files  1 failed | 85 passed (86)
      Tests  2 failed | 2346 passed (2348)
```

`npm test -- --maxWorkers=4` (exit 1):

```text
 ❯ tests/unit/stage-site.test.js (11 tests | 2 failed) 37876ms
   ❯ stageSite (4)
     × copies src/ and each help file to its served path 6543ms
     × accepts an existing empty output folder 5372ms
 Test Files  1 failed | 85 passed (86)
      Tests  2 failed | 2346 passed (2348)
```

`npm test -- --maxWorkers=4 --testTimeout=30000` (exit 1):

```text
 ❯ tests/unit/stage-site.test.js (11 tests | 1 failed) 30859ms
   ❯ stageSite (4)
     × copies src/ and each help file to its served path 5891ms
 Test Files  1 failed | 85 passed (86)
      Tests  1 failed | 2347 passed (2348)
```

The failure still reported a 5000ms test timeout.

`npx vitest run tests/unit/stage-site.test.js` (exit 0):

```text
 Test Files  1 passed (1)
      Tests  11 passed (11)
   Start at  00:08:25
   Duration  2.29s (tests 97%, import 1%, transform 1%, setup 1%)
```

`npm test -- --maxWorkers=1` (exit 1):

```text
 ❯ tests/unit/query.test.js (67 tests | 1 failed) 300ms
   ❯ performance (1)
     × filters and sorts 5000 tasks in under 50 ms 138ms
AssertionError: took 50.4 ms: expected 50.44749999999999 to be less than 50
 Test Files  1 failed | 85 passed (86)
      Tests  1 failed | 2347 passed (2348)
```

`npm test -- --maxWorkers=1` (exit 0):

```text
 Test Files  86 passed (86)
      Tests  2348 passed (2348)
   Start at  00:09:16
   Duration  37.91s (tests 46%, environment 41%, import 8%, worker 2%, transform 2%, setup 1%)
```
