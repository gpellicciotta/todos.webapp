## Walkthrough & Validation

Command: `npx vitest run tests/unit/task-editor.test.js -t 'shows every log field with the goal measure first'`
Exit code: 1

```text

 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0321-show-every-log-field-with-compact-hours-and

 ❯ tests/unit/task-editor.test.js (130 tests | 1 failed | 129 skipped) 142ms
   ❯ mountTaskEditor status tab (TSK-21, TSK-22) (34)
     ❯ Log form (7)
       × shows every log field with the goal measure first 140ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/unit/task-editor.test.js > mountTaskEditor status tab (TSK-21, TSK-22) > Log form > shows every log field with the goal measure first
AssertionError: expected false to be true // Object.is equality

- Expected
+ Received

- true
+ false

 ❯ tests/unit/task-editor.test.js:1719:43
    1717|       expect(form.querySelector('label[for="' + field('log-amount').id…
    1718|       expect(field('log-label')).not.toBeNull();
    1719|       expect(visible(field('log-hours'))).toBe(true);
       |                                           ^
    1720|       expect(visible(field('log-checked'))).toBe(true);
    1721|       expect(form.querySelector('[data-action="add-time"]')).toBeNull(…


⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯

 Test Files  1 failed (1)
      Tests  1 failed | 129 skipped (130)
   Start at  02:32:56
   Duration  1.28s (environment 67%, tests 13%, import 10%, transform 8%, setup 1%, worker 1%)


```
