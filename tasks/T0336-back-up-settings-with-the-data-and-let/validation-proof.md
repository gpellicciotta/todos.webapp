## Walkthrough & Validation

Command: `npx vitest run tests/unit/backup.test.js -t 'exports stored settings in format 4'` (exit 1)

```text

 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0336-back-up-settings-with-the-data-and-let

 ❯ tests/unit/backup.test.js (133 tests | 1 failed | 132 skipped) 53ms
   ❯ exportBackup (6)
     × exports stored settings in format 4 while excluding device state 50ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/unit/backup.test.js > exportBackup > exports stored settings in format 4 while excluding device state
AssertionError: expected 3 to be 4 // Object.is equality

- Expected
+ Received

- 4
+ 3

 ❯ tests/unit/backup.test.js:111:38
    109|     const storage = { get length() { return values.size; }, key: (i) =…
    110|     const backup = await exportBackup(store, { appVersion: '1', getSto…
    111|     expect(backup['format-version']).toBe(4);
       |                                      ^
    112|     expect(backup.settings).toEqual({ 'todos.enter-adds': false, 'todo…
    113|   });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯


 Test Files  1 failed (1)
      Tests  1 failed | 132 skipped (133)
   Start at  08:44:45
   Duration  597ms (import 52%, transform 23%, tests 16%, setup 6%, worker 4%)


```

Command: `npx vitest run tests/unit/backup.test.js tests/unit/backup-settings.test.js tests/unit/import-dialog.test.js tests/unit/settings.test.js tests/unit/modulepreload.test.js` (exit 0)

```text

 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0336-back-up-settings-with-the-data-and-let


 Test Files  5 passed (5)
      Tests  222 passed (222)
   Start at  10:12:23
   Duration  2.86s (tests 44%, environment 37%, import 9%, transform 8%, setup 1%, worker 1%)
```

Command: `npx playwright test tests/e2e/backup.spec.js tests/e2e/settings-sync.spec.js` (exit 0)

```text
[WebServer] (node:14368) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
[WebServer] (Use `node --trace-warnings ...` to show where the warning was created)

Running 16 tests using 4 workers

(node:30148) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:33380) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:32400) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:31864) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:30148) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:32400) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:33380) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:31864) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✓   2 [chromium] › tests\e2e\backup.spec.js:138:1 › on a compact layout Import backup fills the main view between the bars, and the bars still work (3.6s)
  ✓   4 [chromium] › tests\e2e\backup.spec.js:114:1 › settings only restores the exported list sort and theme (3.9s)
  ✓   1 [chromium] › tests\e2e\backup.spec.js:177:1 › on a compact layout the covered Settings stay out of reach, and Cancel returns focus to Import backup (4.5s)
  ✓   5 [chromium] › tests\e2e\backup.spec.js:198:1 › on a compact layout growing the window to a wide one cancels the in-view import (1.8s)
  ✓   6 [chromium] › tests\e2e\backup.spec.js:208:1 › on a wide layout Import backup stays a modal dialog (2.0s)
  ✓   7 [chromium] › tests\e2e\backup.spec.js:219:1 › Export backup downloads todos-backup-{{date}}.json holding the stored data, and a toast names it (2.5s)
  ✓   8 [chromium] › tests\e2e\backup.spec.js:239:1 › importing an export in Merge mode shows its counts, and Cancel changes nothing (2.4s)
  ✓   9 [chromium] › tests\e2e\backup.spec.js:259:1 › Overwrite updates the counts, and Import restores the missing task and bins the extra one (2.3s)
  ✓  10 [chromium] › tests\e2e\backup.spec.js:279:1 › a target-3 task with two completions shows 2/3 after an export and an import into an empty app (2.4s)
  ✓  11 [chromium] › tests\e2e\backup.spec.js:321:1 › a goal task with entries exports in format 3 and imports into an empty app with its goal, window, and entries (2.6s)
  ✓  12 [chromium] › tests\e2e\backup.spec.js:364:1 › progress beyond 10,000 missing checks is named in the dialog, before and after the import, and stays until Done (2.5s)
  ✓  13 [chromium] › tests\e2e\backup.spec.js:391:1 › an invalid file shows its reason, keeps Import disabled, and changes nothing (2.8s)
  ✓  14 [chromium] › tests\e2e\backup.spec.js:444:1 › connected, a merge import queues its changes, shows Syncing then Synced, and drains the queue (3.5s)
  ✓   3 [chromium] › tests\e2e\backup.spec.js:163:1 › on a compact layout Import backup imports a file, with the bars in view (14.3s)
  ✓  15 [chromium] › tests\e2e\settings-sync.spec.js:116:1 › view options, the list order, and Make Enter add set on one device appear on the other (SYN-13) (6.1s)
  ✓  16 [chromium] › tests\e2e\settings-sync.spec.js:153:1 › a food follows the account to another device (5.2s)

  16 passed (19.4s)
```

Command: `npm test` (exit 1)

```text
[... 3 lines omitted ...]

 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0336-back-up-settings-with-the-data-and-let

 ❯ tests/unit/tokens.test.js (220 tests | 1 failed) 377ms
   ❯ stylesheets outside tokens.css (6)
     × scale no token by a bare number in views.css, using size tokens instead 21ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/unit/tokens.test.js > stylesheets outside tokens.css > scale no token by a bare number in views.css, using size tokens instead
AssertionError: expected [ Array(1) ] to deeply equal []

- Expected
+ Received

- []
+ [
+   "inline-size: calc(4ch + var(--space-5) + var(--space-2) * 2);",
+ ]

 ❯ tests/unit/tokens.test.js:383:52
    381|       const lines = existsSync(path) ? stripComments(readFileSync(path…
    382|       const offenders = lines.filter((line) => line === 'missing' || /…
    383|       expect(offenders.map((line) => line.trim())).toEqual([]);
       |                                                    ^
    384|     });
    385|   }

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯


 Test Files  1 failed | 80 passed (81)
      Tests  1 failed | 2260 passed (2261)
   Start at  10:13:05
   Duration  27.15s (tests 51%, environment 37%, import 8%, transform 2%, worker 1%, setup 1%)

    Isolate  81 workers spawned · ~1.09s startup each (spawn + environment, per file)
             at least ~11.56s faster with isolate: false — reuses workers across files instead of one per file
```

Command: `npm run check:sw` (exit 0)

```text

> todos-webapp@0.7.3-pre check:sw
> node scripts/check-sw-version.mjs

OK: 172 precached files match VERSION 2026-12-01.15.
```

Command: `npx eslint src/js/core/backup.js src/js/core/backup-settings.js src/js/views/import-dialog.js src/js/views/settings.js tests/unit/backup.test.js tests/unit/backup-settings.test.js tests/unit/import-dialog.test.js tests/e2e/backup.spec.js` (exit 0)

```text

```

Command: `npx playwright test tests/e2e/backup.spec.js -g 'settings only restores'` (exit 1, before the theme selector fix)

```text
  ✘  1 [chromium] › tests\e2e\backup.spec.js:114:1 › settings only restores the exported list sort and theme (6.5s)


  1) [chromium] › tests\e2e\backup.spec.js:114:1 › settings only restores the exported list sort and theme 

    Error: expect(locator).toBeChecked() failed

    Locator:  getByRole('radio', { name: 'Dark', exact: true })
    Expected: checked
    Received: unchecked
    Timeout:  5000ms
```

Command: `npx vitest run tests/unit/backup-settings.test.js` (exit 1, before implementation)

```text
[... 3 lines omitted ...]

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 2 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/unit/backup-settings.test.js > rejects unknown and invalid settings before importing
AssertionError: expected [Function] to throw an error

- Expected:
null

+ Received:
undefined

 ❯ tests/unit/backup-settings.test.js:14:102
     12|
     13| it('rejects unknown and invalid settings before importing', () => {
     14|   expect(() => parseBackup(JSON.stringify({ ...fixture, settings: { 't…
       |                                                                                                      ^
     15|   expect(() => parseBackup(JSON.stringify({ ...fixture, settings: { 't…
     16| });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/2]⎯

 FAIL  tests/unit/backup-settings.test.js > imports only selected settings and counts changes
AssertionError: expected undefined to be 2 // Object.is equality

- Expected:
2

+ Received:
undefined

 ❯ tests/unit/backup-settings.test.js:21:88
     19|   const file = { ...fixture, settings: { 'todos.enter-adds': false, 't…
     20|   localStorage.setItem('todos.lists.order', '["keep"]');
     21|   expect((await previewImport(store, file, 'merge', { choice: 'setting…
       |                                                                                        ^
     22|   await importBackup(store, file, 'merge', { choice: 'data' });
     23|   expect(localStorage.getItem('todos.enter-adds')).toBeNull();
```


