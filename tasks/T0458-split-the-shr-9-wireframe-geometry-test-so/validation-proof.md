# T0458 Validation Proof

## Walkthrough & Validation
The SHR-9 test now runs as two tests, one per preview width (phone, desktop).
Each keeps every assertion of the original for its width.
Both share the light and dark themes and all four states.

### Baseline: original test alone, before the split
Command: `npx playwright test tests/e2e/wireframes.spec.js -g "SHR-9"` (E2E_PORT=8871). Exit code: 0.

```text
Running 1 test using 1 worker

  ok 1 [chromium] › tests\e2e\wireframes.spec.js:1056:1 › People with access rows are one compact row, aligned and in proximity, at a phone and a desktop width (SHR-9) (10.8s)

  1 passed (12.8s)
exit=0
```

The machine was idle; the task reports 26 s for the same test on a loaded run.

### Completion check: split tests alone
Command: `npx playwright test tests/e2e/wireframes.spec.js -g "SHR-9"` (E2E_PORT=8871). Exit code: 0.

```text
Running 2 tests using 2 workers

  ok 1 [chromium] › tests\e2e\wireframes.spec.js:1058:3 › People with access rows are one compact row, aligned and in 
proximity, at a phone width (SHR-9) (8.0s)
  ok 2 [chromium] › tests\e2e\wireframes.spec.js:1058:3 › People with access rows are one compact row, aligned and in 
proximity, at a desktop width (SHR-9) (8.0s)

  2 passed (10.1s)
exit=0
```

### Lint
Command: `npx eslint tests/e2e/wireframes.spec.js` (ESLint v10.14.0). Exit code: 0, no output.

```text
eslint exit=0
```

### Full wireframes spec
Command: `npx playwright test tests/e2e/wireframes.spec.js` (E2E_PORT=8871, output filtered to SHR-9 and the summary). Exit code: 0.

```text
Running 80 tests using 2 workers
  ok 73 [chromium] › tests\e2e\wireframes.spec.js:1058:3 › People with access rows are one compact row, aligned and in 
proximity, at a phone width (SHR-9) (7.1s)
  ok 74 [chromium] › tests\e2e\wireframes.spec.js:1058:3 › People with access rows are one compact row, aligned and in 
proximity, at a desktop width (SHR-9) (7.0s)
  80 passed (2.1m)
exit=0 wall=129.7234388
```

### Stress: six workers, three repeats
Command: `npx playwright test tests/e2e/wireframes.spec.js -g "SHR-9" --repeat-each 3` (PW_WORKERS=6). Exit code: 0.

```text
Running 6 tests using 6 workers

  ok 1 [chromium] › tests\e2e\wireframes.spec.js:1058:3 › People with access rows are one compact row, aligned and in 
proximity, at a phone width (SHR-9) (14.6s)
  ok 2 [chromium] › tests\e2e\wireframes.spec.js:1058:3 › People with access rows are one compact row, aligned and in 
proximity, at a desktop width (SHR-9) (14.4s)
  ok 3 [chromium] › tests\e2e\wireframes.spec.js:1058:3 › People with access rows are one compact row, aligned and in 
proximity, at a phone width (SHR-9) (14.5s)
  ok 6 [chromium] › tests\e2e\wireframes.spec.js:1058:3 › People with access rows are one compact row, aligned and in 
proximity, at a desktop width (SHR-9) (14.5s)
  ok 4 [chromium] › tests\e2e\wireframes.spec.js:1058:3 › People with access rows are one compact row, aligned and in 
proximity, at a desktop width (SHR-9) (17.1s)
  ok 5 [chromium] › tests\e2e\wireframes.spec.js:1058:3 › People with access rows are one compact row, aligned and in 
proximity, at a phone width (SHR-9) (16.9s)

  6 passed (20.5s)
exit=0
```

Under six-way load each split test stays near half the 30 s timeout.
