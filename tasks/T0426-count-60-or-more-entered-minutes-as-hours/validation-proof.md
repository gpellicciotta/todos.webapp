## Walkthrough & Validation

Red phase: the new tests without the `src/js/views` changes.

`npx vitest run tests/unit/quick-log.test.js tests/unit/task-editor.test.js` exited with code 1.

```text
[... 118 lines omitted ...]
 FAIL  tests/unit/quick-log.test.js > parseEntry > counts minutes above 59 as hours only while hours is blank
AssertionError: expected undefined to deeply equal { 'time-spent-seconds': 3600 }
 FAIL  tests/unit/quick-log.test.js > createQuickLog > moves each 60 committed minutes into a blank hours field
AssertionError: expected [ '', '135' ] to deeply equal [ '2', '15' ]
 FAIL  tests/unit/task-editor.test.js > mountTaskEditor > status actions and lifecycle rules > goal > takes hours and minutes for time, saved as seconds, and shows them split
AssertionError: expected 'Enter whole hours and minutes from 0 …' to be 'Enter whole hours and minutes, at lea…' // Object.is equality
 FAIL  tests/unit/task-editor.test.js > mountTaskEditor > status actions and lifecycle rules > goal > moves each 60 minutes into hours while hours reads ""
AssertionError: expected [ '', '135' ] to deeply equal [ '2', '15' ]
 FAIL  tests/unit/task-editor.test.js > mountTaskEditor > status actions and lifecycle rules > goal > moves each 60 minutes into hours while hours reads "0"
AssertionError: expected [ '0', '135' ] to deeply equal [ '2', '15' ]
 Test Files  2 failed (2)
      Tests  5 failed | 208 passed (213)
```

Unit tests.

`npx vitest run` exited with code 0.

```text
[... 2 lines omitted ...]
 Test Files  92 passed (92)
      Tests  2658 passed (2658)
   Start at  08:30:40
   Duration  63.69s (tests 51%, environment 39%, import 6%, transform 2%, worker 2%, setup 1%)
    Isolate  92 workers spawned · ~2.55s startup each (spawn + environment, per file)
             at least ~30.98s faster with isolate: false — reuses workers across files instead of one per file
```

Lint.

`npm run lint` exited with code 0.

```text
> todos-webapp@1.4.0-pre lint
> eslint .
```

Service worker check.

`node scripts/check-sw-version.mjs` exited with code 0.

```text
OK: 183 precached files match VERSION 2026-12-10.3.
```

First end-to-end run. `list.spec.js:546` failed on its selector, fixed afterwards.

`npx playwright test task-editor list.spec quick-log-food all-tasks sync wireframes` exited with code 1.

```text
[... 301 lines omitted ...]
Running 217 tests using 4 workers
  2 failed
    [chromium] › tests\e2e\list.spec.js:546:1 › the quick log fills only Log and Log anyway, and keeps its question buttons apart under the question (TSK-21)
    [chromium] › tests\e2e\wireframes.spec.js:170:1 › entry form keeps labels unbroken and wraps duration parts with Log across narrow phone widths
  215 passed (6.5m)
```

Rerun after the selector fix, under load from other sessions.

`npx playwright test list.spec wireframes` exited with code 1.

```text
[... 163 lines omitted ...]
Running 83 tests using 4 workers
  2 failed
    [chromium] › tests\e2e\long-list.spec.js:115:3 › rows taller than 48 px in a long list (TEC-16) › keeps the rows in view where they are while rows above them are measured
    [chromium] › tests\e2e\wireframes.spec.js:74:3 › quick entry presents measure-specific fields and right-aligned Log (light)
  81 passed (4.4m)
```

Rerun of the failed specs with two workers.

`npx playwright test wireframes long-list --workers=2` exited with code 0.

```text
[... 72 lines omitted ...]
Running 59 tests using 2 workers
  59 passed (4.9m)
```

### Screenshots

- Add entry at 390 px: [before](before-entry-390.png), [after](after-entry-390.png)
- Add entry at 1280 px: [before](before-entry-1280.png), [after](after-entry-1280.png)
- Time target at 390 px: [before](before-target-390.png), [after](after-target-390.png)
- Time target at 1280 px: [before](before-target-1280.png), [after](after-target-1280.png)
