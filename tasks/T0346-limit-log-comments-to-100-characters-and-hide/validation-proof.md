## Walkthrough & Validation

Command: `npx vitest run tests/unit/server-info.test.js tests/unit/quick-log.test.js`
Exit code: 1

```text

 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0346-limit-log-comments-to-100-characters-and-hide

 ❯ tests/unit/server-info.test.js (0 test)
 ❯ tests/unit/quick-log.test.js (28 tests | 1 failed) 360ms
   ❯ parseEntry (5)
     × uses the active server limit 11ms

⎯⎯⎯⎯⎯⎯ Failed Suites 1 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/unit/server-info.test.js [ tests/unit/server-info.test.js ]
Error: Cannot find module '../../src/js/sync/server-info.js' imported from C:/Dev-Projects/todos.webapp/.plan/work/T0346-limit-log-comments-to-100-characters-and-hide/tests/unit/server-info.test.js
 ❯ tests/unit/server-info.test.js:2:1
      1| import { describe, expect, it } from 'vitest';
      2| import { createServerInfo } from '../../src/js/sync/server-info.js';
       | ^
      3|
      4| describe('server capabilities', () => {

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/2]⎯


⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/unit/quick-log.test.js > parseEntry > uses the active server limit
TypeError: Cannot read properties of undefined (reading 'label')
 ❯ tests/unit/quick-log.test.js:9:86
      7| describe('parseEntry', () => {
      8|   it('uses the active server limit', () => {
      9|     expect(parseEntry({ ...EMPTY, minutes: '5', label: 'x'.repeat(101)…
       |                                                                                      ^
     10|       .toBe('Use at most 100 characters.');
     11|   });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/2]⎯


 Test Files  2 failed (2)
      Tests  1 failed | 27 passed (28)
   Start at  18:16:52
   Duration  1.89s (environment 71%, tests 22%, transform 3%, import 2%, setup 2%, worker 1%)
```
