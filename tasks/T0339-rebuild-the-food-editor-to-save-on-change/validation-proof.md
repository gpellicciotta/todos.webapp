## Walkthrough & Validation

`npx vitest run tests/unit/foods-view.test.js` — exit 1

```text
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
```

`npx playwright test tests/e2e/foods.spec.js -g 'saves a unit without submitting' --workers=1` — exit 1

```text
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
```
