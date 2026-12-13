## Walkthrough & Validation

The two `quick entry presents` tests became 20 tests, and the narrow phone test became 4. Assertions are unchanged.

### Failing check before the change
`npx playwright test wireframes.spec.js -g "quick entry presents|entry form" --timeout 6000`, exit code 1:

```text
Running 4 tests using 2 workers
  ✘  2 [chromium] › tests\e2e\wireframes.spec.js:74:3 › quick entry presents measure-specific fields and right-aligned Log (dark) (6.7s)
  ✘  1 [chromium] › tests\e2e\wireframes.spec.js:74:3 › quick entry presents measure-specific fields and right-aligned Log (light) (6.7s)
  ✓  3 [chromium] › tests\e2e\wireframes.spec.js:209:1 › entry form holds alignment at 200% text zoom and on narrow wireframe page widths (2.2s)
  ✘  4 [chromium] › tests\e2e\wireframes.spec.js:170:1 › entry form keeps labels unbroken and wraps duration parts with Log across narrow phone widths (6.4s)
[... 7 lines omitted ...]
  3 failed
  1 passed (16.7s)
```

### The same check after the change
Same command, exit code 0:

```text
Running 25 tests using 2 workers
[... 23 lines omitted ...]
  ✓  24 [chromium] › tests\e2e\wireframes.spec.js:172:3 › entry form keeps labels unbroken and wraps duration parts with Log on a 390px phone (4.9s)

  25 passed (37.5s)
```

### Four times the default load
`PW_WORKERS=8 npx playwright test wireframes.spec.js` on 8 cores, exit code 0. The slowest entry form test took 18.7 s.

```text
Running 76 tests using 8 workers
[... 24 lines omitted ...]
  ✓  21 [chromium] › tests\e2e\wireframes.spec.js:172:3 › entry form keeps labels unbroken and wraps duration parts with Log on a 340px phone (18.7s)
  76 passed (1.5m)
```

### Full browser suite
`npx playwright test --shard=1/2`, exit code 0:

```text
Running 282 tests using 2 workers, shard 1 of 2
  282 passed (6.7m)
```

`npx playwright test --shard=2/2`, exit code 0:

```text
  282 passed (10.4m)
```

### Lint and unit tests
`npm run lint`, exit code 0:

```text
> todos-webapp@1.4.0-pre lint
> eslint .
```

`npm test`, first run, exit code 1. The output filter dropped the failing test's name:

```text
 Test Files  1 failed | 92 passed (93)
      Tests  1 failed | 2682 passed (2683)
```

`npm test`, rerun, exit code 0. Four further runs also exited 0.

```text
 Test Files  93 passed (93)
      Tests  2683 passed (2683)
```
