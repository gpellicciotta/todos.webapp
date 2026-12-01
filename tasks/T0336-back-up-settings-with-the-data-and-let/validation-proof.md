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
