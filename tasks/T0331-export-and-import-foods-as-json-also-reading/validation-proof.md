## Walkthrough & Validation

`npx vitest run tests/unit/foods-file.test.js` — exit 1, before implementation:

```text
 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0331-export-and-import-foods-as-json-also-reading

 ❯ tests/unit/foods-file.test.js (0 test)

⎯⎯⎯⎯⎯⎯ Failed Suites 1 ⎯⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/unit/foods-file.test.js [ tests/unit/foods-file.test.js ]
Error: Failed to resolve import "../../src/js/core/foods-file.js" from "tests/unit/foods-file.test.js". Does the file exist?
[... 16 lines omitted ...]
 Test Files  1 failed (1)
      Tests  no tests
   Start at  02:22:38
   Duration  939ms (environment 93%, transform 5%, setup 1%, worker 1%)
```

`npm test` — exit 0:

```text
> todos-webapp@0.7.3-pre test
> vitest run

 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0331-export-and-import-foods-as-json-also-reading

 Test Files  80 passed (80)
      Tests  2244 passed (2244)
   Start at  02:26:47
   Duration  29.90s (tests 47%, environment 38%, import 8%, transform 5%, worker 1%, setup 1%)

    Isolate  80 workers spawned · ~1.21s startup each (spawn + environment, per file)
             at least ~12.62s faster with isolate: false — reuses workers across files instead of one per file
```

`npm run lint` — exit 0:

```text
> todos-webapp@0.7.3-pre lint
> eslint .
```

`npx playwright test tests/e2e/foods.spec.js` — exit 0:

```text
[WebServer] (node:16132) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
[WebServer] (Use `node --trace-warnings ...` to show where the warning was created)

Running 2 tests using 2 workers

(node:1404) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:30048) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:1404) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:30048) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✓  1 [chromium] › tests\e2e\foods.spec.js:27:1 › imports counters foods and exports a round trip (2.9s)
  ✓  2 [chromium] › tests\e2e\foods.spec.js:3:1 › manages foods from the user menu (3.9s)

  2 passed (9.6s)
```

`npm run check:sw` — exit 0:

```text
> todos-webapp@0.7.3-pre check:sw
> node scripts/check-sw-version.mjs

OK: 171 precached files match VERSION 2026-12-01.13.
```

The temporary Playwright visual harness checked HTTP status, console, exceptions, requests, and horizontal overflow.
It captured the [before screen](before.png), and these final screens:

- [Light mobile](after-light-390.png), [light desktop](after-light-1440.png).
- [Dark mobile](after-dark-390.png), [dark desktop](after-dark-1440.png).
- [Light mobile preview](preview-light-390.png), [light desktop preview](preview-light-1440.png).
- [Dark mobile preview](preview-dark-390.png), [dark desktop preview](preview-dark-1440.png).

`npx playwright test tests/e2e/foods-visual-temp.spec.js` — exit 0:

```text
[... 22 lines omitted ...]
  ✓  2 [chromium] › tests\e2e\foods-visual-temp.spec.js:5:5 › dark 1440 (2.8s)
  ✓  3 [chromium] › tests\e2e\foods-visual-temp.spec.js:5:5 › light 1440 (2.9s)
  ✓  1 [chromium] › tests\e2e\foods-visual-temp.spec.js:5:5 › light 390 (3.1s)
  ✓  4 [chromium] › tests\e2e\foods-visual-temp.spec.js:5:5 › dark 390 (3.0s)

  4 passed (5.0s)
```
