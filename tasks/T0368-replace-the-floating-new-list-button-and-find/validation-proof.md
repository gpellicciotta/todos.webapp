## Walkthrough & Validation

Command: `npx vitest run tests/unit/lists.test.js -t 'always offers a search and add bar'` (exit 1)

```text

 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0368-replace-the-floating-new-list-button-and-find

 ❯ tests/unit/lists.test.js (38 tests | 1 failed | 37 skipped) 41ms
   ❯ mountLists (21)
     × always offers a search and add bar without a floating button 39ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/unit/lists.test.js > mountLists > always offers a search and add bar without a floating button
AssertionError: expected null not to be null
 ❯ tests/unit/lists.test.js:17:81
     15|   it('always offers a search and add bar without a floating button', a…
     16|     const view = await mount();
     17|     expect(view.querySelector('input[placeholder="Search or add a list…
       |                                                                                 ^
     18|     expect(view.querySelector('form.add-bar button[type="submit"]')).n…
     19|     expect(view.querySelector('.fab')).toBeNull();

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯


 Test Files  1 failed (1)
      Tests  1 failed | 37 skipped (38)
   Start at  08:39:43
   Duration  1.26s (environment 69%, import 14%, transform 12%, tests 4%, setup 1%, worker 1%)

```
