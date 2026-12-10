## Walkthrough & Validation

All runs below are on branch `task/T0427-started-food-entries-on-quantity-and-gave-every`.

### Failing First

`npx vitest run food-picker quick-log task-editor` exit code 1:

```text
 Test Files  3 failed (3)
      Tests  8 failed | 218 passed (226)
```

Review fixes, before changing the code:

`npx vitest run food-picker quick-log task-editor` exit code 1:

```text
 Test Files  2 failed | 1 passed (3)
      Tests  3 failed | 224 passed (227)
```

### Final Runs at Commit 7594d495

`npx vitest run` exit code 0:

```text
[... 3 lines omitted ...]

 Test Files  93 passed (93)
      Tests  2687 passed (2687)
   Start at  08:53:31
   Duration  37.69s (tests 51%, environment 37%, import 8%, transform 3%, worker 1%, setup 1%)

    Isolate  93 workers spawned · ~1.34s startup each (spawn + environment, per file)
             at least ~16.46s faster with isolate: false — reuses workers across files instead of one per file
```

`npx eslint .` exit code 0:

```text
(no output)
```

`npm run check:sw` exit code 0:

```text

> todos-webapp@1.4.0-pre check:sw
> node scripts/check-sw-version.mjs

OK: 183 precached files match VERSION 2026-12-10.7.
```

`npx playwright test --workers=2` exit code 0:

```text
[... 552 lines omitted ...]
  ok 540 [chromium] › tests\e2e\wireframes.spec.js:891:1 › the broadcast bar spans the screen under the top bar, with the most severe broadcast and View all for several (4.4s)
  ok 541 [chromium] › tests\e2e\wireframes.spec.js:939:1 › Stats tiles, chart, table, and rows align at a phone and a desktop width (3.4s)
  ok 542 [chromium] › tests\e2e\wireframes.spec.js:997:1 › People with access rows are one compact row, aligned and in proximity, at a phone and a desktop width (SHR-9) (12.1s)
  ok 544 [chromium] › tests\e2e\wireframes.spec.js:1140:1 › the Calendar day groups show due times, put tasks without a time last, and keep a gap between cards (VO-17) (1.2s)
  ok 543 [chromium] › tests\e2e\wireframes.spec.js:1101:1 › the Calendar day grouping draws one card per day in date order, aligned and in proximity, at a phone and a desktop width (VO-17) (12.6s)
  ok 545 [chromium] › tests\e2e\wireframes.spec.js:1168:1 › the view options offer Calendar day after Due date, keep Sort by on, and name the grouping on the info line (VO-9, VO-17) (1.2s)

  545 passed (10.6m)
```

### Timeouts Seen Earlier
Runs with three or more workers timed out one slow wireframe test at 30 seconds.
Both affected tests pass alone in 12 to 15 seconds; T0432 tracks them.
