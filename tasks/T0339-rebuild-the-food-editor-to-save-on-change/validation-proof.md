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
