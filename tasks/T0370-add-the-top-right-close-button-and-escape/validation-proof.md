## Walkthrough & Validation

The initial unit run failed before implementation.

Command: `npx vitest run tests/unit/layout.test.js` (exit 1)

```text
 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0370-add-the-top-right-close-button-and-escape

 ❯ tests/unit/layout.test.js (44 tests | 1 failed) 795ms
   ❯ renderShell navigation (9)
     × shows a labeled close control only on utility views 42ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/unit/layout.test.js > renderShell navigation > shows a labeled close control only on utility views
AssertionError: expected undefined to be 'Close Settings' // Object.is equality

- Expected:
"Close Settings"

+ Received:
undefined

 ❯ tests/unit/layout.test.js:51:83
     49|     for (const [view, label] of Object.entries({ settings: 'Close Sett…
     50|       shell.update({ view, viewKey: view, params: {}, editor: null }, …
     51|       expect(root.querySelector('.app__view button')?.getAttribute('ar…
       |                                                                                   ^
     52|     }
     53|     for (const view of ['tasks', 'lists', 'list', 'foods']) {

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯


 Test Files  1 failed (1)
      Tests  1 failed | 43 passed (44)
   Start at  07:26:46
   Duration  2.52s (environment 43%, tests 35%, transform 17%, import 5%)
```

Command: `npx playwright test tests/e2e/shell.spec.js tests/e2e/focus.spec.js --reporter=dot 2>&1 | Tee-Object -FilePath 'C:/Dev-Projects/todos.webapp/.plan/tasks/T0370-add-the-top-right-close-button-and-escape/e2e-output.txt'` (exit 0)

```text
[WebServer] (node:34476) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
[WebServer] (Use `node --trace-warnings ...` to show where the warning was created)

Running 43 tests using 4 workers
(node:38056) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:39224) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:28424) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:31560) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:39224) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:38056) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:28424) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:31560) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
···········································
  43 passed (33.4s)
```

Command: `npx vitest run tests/unit/layout.test.js` (exit 0)

```text
 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0370-add-the-top-right-close-button-and-escape


 Test Files  1 passed (1)
      Tests  44 passed (44)
   Start at  07:32:58
   Duration  3.00s (tests 50%, environment 39%, transform 6%, import 5%, setup 1%)
```

Command: `npm run check:sw` (exit 0)

```text
> todos-webapp@1.2.0-pre check:sw
> node scripts/check-sw-version.mjs

OK: 178 precached files match VERSION 2026-12-04.1.
```

Command: `npm run lint` (exit 0)

```text
> todos-webapp@1.2.0-pre lint
> eslint .
```

Command: `lint-markdown check docs/tutorial/faq.md` (exit 0)

```text
All 1 markdown files passed linting.
```

