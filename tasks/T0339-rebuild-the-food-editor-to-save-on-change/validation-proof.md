## Walkthrough & Validation

`npx vitest run tests/unit/foods-view.test.js` — exit 1

```text
[... 9 lines omitted ...]
 FAIL  tests/unit/foods-view.test.js > foods screen > saves valid food changes without a save button
AssertionError: expected 'Apple' to be 'Pear' // Object.is equality

Expected: "Pear"
Received: "Apple"

 ❯ tests/unit/foods-view.test.js:16:38
     14|     name.value = 'Pear';
     15|     name.dispatchEvent(new Event('change'));
     16|     expect(listFoods()[0].food.name).toBe('Pear');
       |                                      ^
     17|     expect([...body.querySelectorAll('button')].some((button) => butto…
     18|   });
[... 6 lines omitted ...]
```

`npx playwright test tests/e2e/foods.spec.js -g 'saves a unit without submitting' --workers=1` — exit 1

```text
[... 13 lines omitted ...]
  1) [chromium] › tests\e2e\foods.spec.js:3:1 › saves a unit without submitting the food editor ────

    Test timeout of 30000ms exceeded.

    Error: locator.fill: Test timeout of 30000ms exceeded.
    Call log:
      - waiting for getByLabel('Unit name').first()


       8 |   await page.goto('/#/foods');
       9 |   await page.getByRole('link', { name: /Apple/ }).click();
    > 10 |   await page.getByLabel('Unit name').first().fill('piece');
         |                                              ^
      11 |   await page.getByLabel('kcal').first().fill('50');
      12 |   await page.getByLabel('kcal').first().blur();
      13 |   await expect(page.locator('.food-row__kcal')).toHaveText('50 kcal');
        at C:\Dev-Projects\todos.webapp\.plan\work\T0339-rebuild-the-food-editor-to-save-on-change\tests\e2e\foods.spec.js:10:46
[... 10 lines omitted ...]
```

`npx vitest run tests/unit/foods-view.test.js tests/unit/list-editor.test.js` — exit 0

```text

 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0339-rebuild-the-food-editor-to-save-on-change


 Test Files  2 passed (2)
      Tests  25 passed (25)
   Start at  13:40:27
   Duration  6.80s (environment 77%, tests 12%, transform 6%, import 4%, worker 1%)
```

`npx playwright test tests/e2e/foods.spec.js tests/e2e/list.spec.js tests/e2e/wireframes.spec.js --workers=2 --reporter=dot` — exit 0

```text
[... 13 lines omitted ...]
  59 passed (1.1m)
```

`npx eslint src/js/views/foods.js src/js/views/list-editor.js src/js/views/task-editor.js tests/unit/foods-view.test.js tests/unit/list-editor.test.js tests/e2e/foods.spec.js tests/e2e/list.spec.js` — exit 0

```text
```

`npm run check:sw` — exit 0

```text

> todos-webapp@0.7.3-pre check:sw
> node scripts/check-sw-version.mjs

OK: 172 precached files match VERSION 2026-12-01.20.
```

After the unit-limit error correction:

`npx vitest run tests/unit/foods-view.test.js tests/unit/list-editor.test.js` — exit 0

```text

 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0339-rebuild-the-food-editor-to-save-on-change


 Test Files  2 passed (2)
      Tests  25 passed (25)
   Start at  13:44:12
   Duration  1.61s (environment 63%, tests 20%, transform 8%, import 8%, setup 1%, worker 1%)
```

`npx playwright test tests/e2e/foods.spec.js --workers=2 --reporter=dot` — exit 0

```text
[... 13 lines omitted ...]
  12 passed (10.8s)
```

`npm run check:sw` — exit 0

```text

> todos-webapp@0.7.3-pre check:sw
> node scripts/check-sw-version.mjs

OK: 172 precached files match VERSION 2026-12-01.21.
```

## Review round 1 rework

`npx vitest run tests/unit/foods-view.test.js` — exit 1

```text
[... 8 lines omitted ...]
 FAIL  tests/unit/foods-view.test.js > foods screen > saves valid food changes without a save button
AssertionError: expected '+ Add unit' to be 'Add unit' // Object.is equality

Expected: "Add unit"
Received: "+ Add unit"

 ❯ tests/unit/foods-view.test.js:24:33
     22|     expect(listFoods()[0].food['info-url']).toBeNull();
     23|     const addUnit = body.querySelector('.food-units__header button');
     24|     expect(addUnit.textContent).toBe('Add unit');
       |                                 ^
     25|     expect(addUnit.querySelector('svg use').getAttribute('href')).toCo…
     26|     addUnit.click();

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯


 Test Files  1 failed (1)
      Tests  1 failed | 4 passed (5)
   Start at  13:51:27
   Duration  1.05s (environment 73%, transform 11%, tests 8%, import 7%, setup 1%, worker 1%)
```

`npx vitest run tests/unit/foods-view.test.js tests/unit/list-editor.test.js` — exit 0

```text

 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0339-rebuild-the-food-editor-to-save-on-change


 Test Files  2 passed (2)
      Tests  25 passed (25)
   Start at  13:51:45
   Duration  1.98s (environment 69%, tests 16%, import 7%, transform 7%, setup 1%)
```

`npx playwright test tests/e2e/t0339-review-capture.spec.js tests/e2e/foods.spec.js tests/e2e/wireframes.spec.js --workers=2 --reporter=dot` — exit 0

```text
[WebServer] (node:21444) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
[WebServer] (Use `node --trace-warnings ...` to show where the warning was created)

Running 41 tests using 2 workers
(node:5696) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:35284) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:35284) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:5696) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
·········································
  41 passed (35.1s)
```

`npx eslint src/js/views/foods.js tests/unit/foods-view.test.js` — exit 0 (no output).

`npm run check:sw` — exit 0

```text

> todos-webapp@0.7.3-pre check:sw
> node scripts/check-sw-version.mjs

OK: 172 precached files match VERSION 2026-12-01.22.
```

## Review round 2 rework

`npx vitest run tests/unit/foods-view.test.js -t 'inserts a new unit first'` — exit 1

```text
[... 8 lines omitted ...]
 FAIL  tests/unit/foods-view.test.js > foods screen > inserts a new unit first and focuses its name
AssertionError: expected [ 'piece', '' ] to deeply equal [ '', 'piece' ]

- Expected
+ Received

  [
-   "",
    "piece",
+   "",
  ]

 ❯ tests/unit/foods-view.test.js:16:52
     14|     body.querySelector('.food-units__header button').click();
     15|     const names = body.querySelectorAll('input[aria-label="Unit name"]…
     16|     expect([...names].map((input) => input.value)).toEqual(['', 'piece…
       |                                                    ^
     17|     expect(document.activeElement).toBe(names[0]);
     18|     editor.destroy();

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯


 Test Files  1 failed (1)
      Tests  1 failed | 5 skipped (6)
   Start at  15:39:57
   Duration  1.09s (environment 77%, transform 12%, import 6%, tests 4%, setup 1%, worker 1%)
```

`npx playwright test tests/e2e/foods.spec.js -g 'adds and focuses the first unit' --workers=2 --reporter=dot` — exit 1

```text
[... 13 lines omitted ...]
FF

  1) [chromium] › tests\e2e\foods.spec.js:5:3 › adds and focuses the first unit at 390px ───────────

    Error: expect(locator).toBeFocused() failed

    Locator:  locator('.food-units__row').first().getByLabel('Unit name')
    Expected: focused
    Received: inactive
    Timeout:  5000ms
[... 25 lines omitted ...]
  2) [chromium] › tests\e2e\foods.spec.js:5:3 › adds and focuses the first unit at 1280px ──────────

    Error: expect(locator).toBeFocused() failed

    Locator:  locator('.food-units__row').first().getByLabel('Unit name')
    Expected: focused
    Received: inactive
    Timeout:  5000ms
[... 25 lines omitted ...]
  2 failed
    [chromium] › tests\e2e\foods.spec.js:5:3 › adds and focuses the first unit at 390px ────────────
    [chromium] › tests\e2e\foods.spec.js:5:3 › adds and focuses the first unit at 1280px ───────────
```

`npx vitest run tests/unit/foods-view.test.js tests/unit/list-editor.test.js` — exit 0

```text

 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0339-rebuild-the-food-editor-to-save-on-change


 Test Files  2 passed (2)
      Tests  26 passed (26)
   Start at  15:40:31
   Duration  1.64s (environment 61%, tests 21%, transform 9%, import 8%, setup 1%, worker 1%)
```

`npx playwright test tests/e2e/foods.spec.js --workers=2 --reporter=dot` — exit 0

```text
[WebServer] (node:20336) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
[WebServer] (Use `node --trace-warnings ...` to show where the warning was created)

Running 14 tests using 2 workers
(node:11416) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:32716) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:11416) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:32716) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
··············
  14 passed (17.6s)
```

`npx playwright test tests/e2e/t0339-focus-capture.spec.js --workers=1 --reporter=dot` — exit 0

```text
[WebServer] (node:10244) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
[WebServer] (Use `node --trace-warnings ...` to show where the warning was created)

Running 4 tests using 1 worker
(node:6200) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:6200) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
····
  4 passed (5.3s)
```

`npx eslint src/js/views/foods.js tests/unit/foods-view.test.js tests/e2e/foods.spec.js` — exit 0 (no output).

`npm run check:sw` — exit 0

```text

> todos-webapp@0.7.3-pre check:sw
> node scripts/check-sw-version.mjs

OK: 172 precached files match VERSION 2026-12-01.23.
```
