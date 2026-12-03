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
