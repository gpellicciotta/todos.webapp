## Walkthrough & Validation

`npx vitest run tests/unit/settings.test.js` — exit 1, before implementation:

```text
 ❯ tests/unit/settings.test.js (62 tests | 1 failed) 1174ms
   ❯ Food catalogue setting (1)
     × starts off and stores the choice for sync 3ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/unit/settings.test.js > Food catalogue setting > starts off and stores the choice for sync
TypeError: Cannot read properties of null (reading 'parentElement')
 ❯ tests/unit/settings.test.js:882:58
    880|     const session = { state: () => 'local', account: () => null, serve…
    881|     mountSettings(view, { session, getStorage: () => storage });
    882|     const control = view.querySelector('#settings-foods').parentElemen…
       |                                                          ^
    883|     expect(control.checked).toBe(false);
    884|     control.click();
```

`npx playwright test tests/e2e/foods.spec.js -g 'requires the food catalogue setting' --workers=1` — exit 1, before implementation:

```text
    Error: expect(page).toHaveURL(expected) failed

    Expected pattern: /#\/tasks$/
    Received string:  "http://127.0.0.1:8754/#/foods"
    Timeout: 5000ms
```

`npx vitest run tests/unit/settings.test.js tests/unit/layout.test.js tests/unit/user-menu.test.js tests/unit/wireframes.test.js` — exit 0:

```text
 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0337-add-a-foods-setting-off-by-default-that


 Test Files  4 passed (4)
      Tests  131 passed (131)
   Start at  10:26:56
   Duration  3.75s (environment 60%, tests 29%, import 6%, transform 4%, setup 1%, worker 1%)
```

`npx playwright test tests/e2e/foods.spec.js tests/e2e/quick-log-food.spec.js tests/e2e/wireframes.spec.js --workers=2 --reporter=dot` — exit 0:

```text
[WebServer] (node:30252) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
[WebServer] (Use `node --trace-warnings ...` to show where the warning was created)

Running 29 tests using 2 workers
(node:31988) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:12812) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:31988) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:12812) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
·····························
  29 passed (28.8s)
```

`npm run check:sw` — exit 0:

```text
> todos-webapp@0.7.3-pre check:sw
> node scripts/check-sw-version.mjs

OK: 171 precached files match VERSION 2026-12-01.15.
```

`npm test` — exit 1: the existing `src/css/views.css` token-scaling violation predates this task. The icon synchronization failure was fixed and its test passed above.

```text
 Test Files  2 failed | 78 passed (80)
      Tests  2 failed | 2255 passed (2257)
```

`lint-markdown check CHANGELOG.md docs/requirements.md docs/specs/ui-design.md` — exit 1: existing links and historical changelog references failed validation.

```text
**[WARN]**  Found 7 lint issues across 3 files.
**[ERROR]** Finished lint-markdown check in 0.9s with status: failed
```

Screenshots: [before light phone](before-light-390.png), [after light phone](after-light-390.png), [before dark phone](before-dark-390.png), [after dark phone](after-dark-390.png), [before light desktop](before-light-1280.png), [after light desktop](after-light-1280.png), [before dark desktop](before-dark-1280.png), [after dark desktop](after-dark-1280.png). The local server returned HTTP 200; no console, page, or network errors occurred.
