## Walkthrough & Validation

Command: `npx vitest run tests/unit/occurrences.test.js -t 'gives at-most periods a verdict at their end'`; exit code: 1

```text
RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0356-give-closed-recurring-at-most-periods-a-completed

 ❯ tests/unit/occurrences.test.js (55 tests | 1 failed | 54 skipped) 44ms
   ❯ recurring tasks (16)
     × gives at-most periods a verdict at their end 41ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/unit/occurrences.test.js > recurring tasks > gives at-most periods a verdict at their end
AssertionError: expected { occurrence: 1, …(10) } to match object { status: 'completed', …(1) }
(9 matching properties omitted from actual)

- Expected
+ Received

  {
    "close-time": "2026-06-21T22:00:00.000Z",
-   "status": "completed",
+   "status": "in-progress",
  }

 ❯ tests/unit/occurrences.test.js:304:86
    302|       const occurrence = { ...firstOccurrence(rules, CREATED), progres…
    303|       for (const type of ['roll-over', 'end-recurrence']) {
    304|         expect(applyEvent(occurrence, { type, 'creation-time': WEEK_1.…
       |                                                                                      ^
    305|       }
    306|     }

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯


 Test Files  1 failed (1)
      Tests  1 failed | 54 skipped (55)
   Start at  23:32:35
   Duration  313ms (tests 39%, import 25%, transform 19%, setup 11%, worker 6%)
```

Command: `npx vitest run tests/unit/occurrences.test.js tests/unit/task-editor.test.js`; exit code: 0

```text
RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0356-give-closed-recurring-at-most-periods-a-completed


 Test Files  2 passed (2)
      Tests  207 passed (207)
   Start at  23:33:42
   Duration  14.32s (tests 89%, environment 8%, transform 2%, import 1%)
```

Command: `npx playwright test tests/e2e/task-editor.spec.js -g 'History of a daily kcal task'`; exit code: 0

```text
[WebServer] (node:38512) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
[WebServer] (Use `node --trace-warnings ...` to show where the warning was created)

Running 2 tests using 2 workers

(node:6940) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:6444) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:6444) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:6940) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✓  1 [chromium] › tests\e2e\task-editor.spec.js:130:5 › History of a daily kcal task › shows how each day reached its total, with undone entries left out, at 390 px (3.8s)
  ✓  2 [chromium] › tests\e2e\task-editor.spec.js:130:5 › History of a daily kcal task › shows how each day reached its total, with undone entries left out, at 1280 px (4.1s)

  2 passed (6.3s)
```

Command: `npx eslint src/js/core/occurrences.js src/js/views/task-history.js tests/unit/occurrences.test.js tests/unit/task-editor.test.js`; exit code: 0

```text
(no output)
```

Command: `npx vitest run tests/unit/store-recurrence.test.js tests/unit/store-db.test.js -t 'fails missing readings|repairs old closed'`; exit code: 1

```text

 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0356-give-closed-recurring-at-most-periods-a-completed

 ❯ tests/unit/store-db.test.js (23 tests | 1 failed | 22 skipped) 23ms
   ❯ openStore connection handling (3)
     × repairs old closed at-most occurrences and the cached current occurrence on upgrade 21ms
 ❯ tests/unit/store-recurrence.test.js (16 tests | 1 failed | 15 skipped) 58ms
   ❯ local roll-over (8)
     × fails missing readings across skipped periods and carries an actual reading forward 56ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 2 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/unit/store-db.test.js > openStore connection handling > repairs old closed at-most occurrences and the cached current occurrence on upgrade
AssertionError: expected 'in-progress' to be 'failed' // Object.is equality

Expected: "failed"
Received: "in-progress"

 ❯ tests/unit/store-db.test.js:60:61
     58|     db.close();
     59|     const store = await open(factory);
     60|     expect((await store.occurrencesOfTask('t1'))[0].status).toBe('fail…
       |                                                             ^
     61|     expect((await store.getTask('t1'))['current-occurrence'].status).t…
     62|     store.close();

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/2]⎯

 FAIL  tests/unit/store-recurrence.test.js > local roll-over > fails missing readings across skipped periods and carries an actual reading forward
AssertionError: expected [ [ 'completed', +0 ], …(2) ] to deeply equal [ [ 'failed', null ], …(2) ]

- Expected
+ Received

  [
    [
-     "failed",
-     null,
+     "completed",
+     0,
```

```text
    ],
    [
-     "failed",
-     null,
+     "completed",
+     0,
    ],
    [
      "ready",
-     null,
+     0,
    ],
  ]

 ❯ tests/unit/store-recurrence.test.js:33:89
     31|     clock.tick(14 * DAY_MS);
     32|     await store.rollOverTask(task.id);
     33|     expect((await store.occurrencesOfTask(task.id)).map((o) => [o.stat…
       |                                                                                         ^
     34|       ['failed', null], ['failed', null], ['ready', null],
     35|     ]);

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/2]⎯


 Test Files  2 failed (2)
      Tests  2 failed | 37 skipped (39)
   Start at  23:37:24
   Duration  594ms (transform 52%, import 31%, tests 11%, setup 3%, worker 2%)

```

Command: `npx vitest run tests/unit/occurrences.test.js tests/unit/task-editor.test.js tests/unit/store-recurrence.test.js tests/unit/store-db.test.js`; exit code: 0

```text

 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0356-give-closed-recurring-at-most-periods-a-completed


 Test Files  4 passed (4)
      Tests  246 passed (246)
   Start at  23:39:28
   Duration  12.27s (tests 82%, environment 8%, import 5%, transform 4%)

```

Command: `npx playwright test tests/e2e/task-editor.spec.js -g 'History of a daily kcal task'`; exit code: 0

```text
[WebServer] (node:29028) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
[WebServer] (Use `node --trace-warnings ...` to show where the warning was created)

Running 2 tests using 2 workers

(node:27180) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:13648) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:27180) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:13648) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✓  2 [chromium] › tests\e2e\task-editor.spec.js:130:5 › History of a daily kcal task › shows how each day reached its total, with undone entries left out, at 390 px (3.3s)
  ✓  1 [chromium] › tests\e2e\task-editor.spec.js:130:5 › History of a daily kcal task › shows how each day reached its total, with undone entries left out, at 1280 px (3.5s)

  2 passed (5.4s)
```

Command: `npx eslint src/js/core/occurrences.js src/js/store/db.js src/js/store/migrate.js tests/unit/store-db.test.js tests/unit/store-recurrence.test.js`; exit code: 0

```text
(no output)
```

Command: `npx vitest run tests/unit/store-recurrence.test.js tests/unit/store-db.test.js -t 'restores a carried reading|repairs carried at-most'`; exit code: 1

```text

 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0356-give-closed-recurring-at-most-periods-a-completed

stdout | tests/unit/store-db.test.js > the version 6 upgrade > repairs carried at-most reading verdicts when upgrading directly from version 5
Store upgrade to version 6: 2 occurrences refolded, 0 events converted, 0 uncompletes dropped, 2 occurrences refolded differently.

 ❯ tests/unit/store-db.test.js (24 tests | 1 failed | 23 skipped) 37ms
   ❯ the version 6 upgrade (3)
     × repairs carried at-most reading verdicts when upgrading directly from version 5 35ms
 ❯ tests/unit/store-recurrence.test.js (17 tests | 1 failed | 16 skipped) 64ms
   ❯ local roll-over (9)
     × restores a carried reading after undo and closes within the limit 62ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 2 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/unit/store-db.test.js > the version 6 upgrade > repairs carried at-most reading verdicts when upgrading directly from version 5
AssertionError: expected { 'task-id': 'reading', …(11) } to match object { progress: 2, status: 'completed' }
(10 matching properties omitted from actual)

- Expected
+ Received

  {
-   "progress": 2,
-   "status": "completed",
+   "progress": 0,
+   "status": "failed",
  }

 ❯ tests/unit/store-db.test.js:417:59
    415|     db.close();
    416|     const store = await open(factory);
    417|     expect((await store.occurrencesOfTask('reading'))[1]).toMatchObjec…
       |                                                           ^
    418|     store.close();
    419|   });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/2]⎯

 FAIL  tests/unit/store-recurrence.test.js > local roll-over > restores a carried reading after undo and closes within the limit
```

```text
AssertionError: expected { occurrence: 2, …(11) } to match object { progress: 2, status: 'ready' }
(10 matching properties omitted from actual)

- Expected
+ Received

  {
-   "progress": 2,
+   "progress": null,
    "status": "ready",
  }

 ❯ tests/unit/store-recurrence.test.js:36:66
     34|     const { event } = await store.logEntry(task.id, { amount: 4 });
     35|     await store.undoLog(task.id, event.id);
     36|     expect((await store.getTask(task.id))['current-occurrence']).toMat…
       |                                                                  ^
     37|     clock.tick(7 * DAY_MS);
     38|     await store.rollOverTask(task.id);

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/2]⎯


 Test Files  2 failed (2)
      Tests  2 failed | 39 skipped (41)
   Start at  23:42:30
   Duration  588ms (import 40%, transform 35%, tests 18%, setup 4%, worker 3%)

```

Command: `npx vitest run tests/unit/occurrences.test.js tests/unit/task-editor.test.js tests/unit/store-recurrence.test.js tests/unit/store-db.test.js tests/unit/store-tasks.test.js`; exit code: 0

```text

 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0356-give-closed-recurring-at-most-periods-a-completed


 Test Files  5 passed (5)
      Tests  312 passed (312)
   Start at  23:43:13
   Duration  15.26s (tests 85%, environment 7%, import 4%, transform 3%)

```

Command: `npx playwright test tests/e2e/task-editor.spec.js -g 'History of a daily kcal task'`; exit code: 0

```text
[WebServer] (node:21756) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
[WebServer] (Use `node --trace-warnings ...` to show where the warning was created)

Running 2 tests using 2 workers

(node:15040) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:35324) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:15040) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:35324) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✓  1 [chromium] › tests\e2e\task-editor.spec.js:130:5 › History of a daily kcal task › shows how each day reached its total, with undone entries left out, at 390 px (3.9s)
  ✓  2 [chromium] › tests\e2e\task-editor.spec.js:130:5 › History of a daily kcal task › shows how each day reached its total, with undone entries left out, at 1280 px (3.8s)

  2 passed (6.2s)
```

Command: `npx eslint src/js/core/occurrences.js src/js/store/tasks.js src/js/store/db.js src/js/store/migrate.js tests/unit/store-db.test.js tests/unit/store-recurrence.test.js`; exit code: 0

```text
(no output)
```
