## Walkthrough & Validation

### Summary
- `src/js/ui/field-restore.js` remembers each field's on-focus value; Escape in a changed field restores it.
- The editor panel and Settings use it; the panel closes only from an unchanged field or a control.
- A value a change already saved during that focus saves again as restored, such as a digest time.
- Comboboxes keep their own Escape; the new-note field (`data-escape-keeps`) keeps its draft and closes.
- The panel's existing "Discard changes?" guard still asks on the Escape or Close that drops a dirty note edit.

### Red phase: new tests fail before implementation
`npx vitest run tests/unit/task-editor.test.js tests/unit/settings.test.js` (exit code 1)

```text
 ❯ tests/unit/settings.test.js (74 tests | 2 failed) 1536ms
     × restores the on-focus Server URL without saving it 7ms
     × restores a digest time whose change already saved it, and saves the restored time 13ms
 ❯ tests/unit/task-editor.test.js (190 tests | 4 failed) 14024ms
       × restores the on-focus value of a changed field without saving or closing, and closes on the next Escape 32ms
       × restores a date field whose change already saved it, firing change again so the restored value saves 5ms
       × restores without asking "Discard changes?", and asks on the Escape that closes a panel with changes 8ms
     × restores the on-focus description and due time on Escape without saving or closing (Rule 1) 20ms
 FAIL  tests/unit/task-editor.test.js > mountTaskEditor > restores the on-focus description and due time on Escape 
without saving or closing (Rule 1)
AssertionError: expected 'Buy blue paint' to be 'Buy paint' // Object.is equality
Expected: "Buy paint"
Received: "Buy blue paint"
 Test Files  2 failed (2)
      Tests  6 failed | 258 passed (264)
```

### Green phase: completion check, unit tests
`npx vitest run tests/unit/task-editor.test.js tests/unit/settings.test.js` (exit code 0)

```text
 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0442-restore-on-focus-field-values-on-escape-and
 Test Files  2 passed (2)
      Tests  264 passed (264)
   Start at  14:16:54
   Duration  15.73s (tests 87%, environment 9%, import 3%, transform 2%)
```

### Green phase: completion check, end-to-end tests
`npx playwright test tests/e2e/task-editor.spec.js` (exit code 0)

```text
Running 66 tests using 2 workers
[... 37 lines omitted ...]
  ✓  38 [chromium] › tests\e2e\task-editor.spec.js:1287:3 › Escape restores a changed field in the editors and Settings, and closes or asks only from an unchanged one (Rule 1) at 390px (3.4s)
  ✓  39 [chromium] › tests\e2e\task-editor.spec.js:1287:3 › Escape restores a changed field in the editors and Settings, and closes or asks only from an unchanged one (Rule 1) at 1280px (3.5s
[... 27 lines omitted ...]
  66 passed (2.2m)
```

An earlier run of the same spec timed out twice at about 30 s in header layout tests that press no Escape.
Both passed on rerun alone, and this full rerun passed.

### Full unit suite and lint
`npx vitest run` (exit code 0) and `npx eslint .` (exit code 0, no output)

```text
 Test Files  95 passed (95)
      Tests  2771 passed (2771)
   Start at  14:20:25
   Duration  79.89s (environment 49%, tests 38%, import 8%, transform 3%, worker 1%, setup 1%)
```

### Full end-to-end suite
`PW_WORKERS=4 npx playwright test` (exit code 1), then the failing test alone (exit code 0)

```text
  ✘  607 [chromium] › tests\e2e\wireframes.spec.js:1160:1 › the Calendar day grouping draws one card per day in date 
order, aligned and in proximity, at a phone and a desktop width (VO-17) (31.2s)
  1 failed
  611 passed (10.1m)

Running 1 test using 1 worker
  ✓  1 [chromium] › tests\e2e\wireframes.spec.js:1160:1 › the Calendar day grouping draws one card per day in date 
order, aligned and in proximity, at a phone and a desktop width (VO-17) (11.4s)
  1 passed (13.2s)
```

The wireframes failure was a 30 s timeout under four workers on a static wireframe page this task does not touch.

### Service worker precache
`node scripts/check-sw-version.mjs` (exit code 0)

```text
OK: 185 precached files match VERSION 2026-12-11.13.
```

### Screenshots
Captured with Playwright from the main checkout (before) and this branch (after); both runs logged no console errors or HTTP failures.

- Escape after typing "Buy blue paint": before it saved and closed; after it restores "Buy paint" and keeps the editor.
  [before 390](before-escape-390.png), [after 390](after-escape-390.png), [before 1280](before-escape-1280.png), [after 1280](after-escape-1280.png)
- Close with a dirty note edit asks "Discard changes?" on both, unchanged by this task (T0437 built it).
  [before 390](before-discard-390.png), [after 390](after-discard-390.png), [before 1280](before-discard-1280.png), [after 1280](after-discard-1280.png)
