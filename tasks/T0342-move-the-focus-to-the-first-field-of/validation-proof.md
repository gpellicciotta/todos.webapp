# Validation proof

## Add control audit

| View | Control | Focus target | Already met |
| --- | --- | --- | --- |
| All tasks and list | Add or Add anyway | Add field | Yes |
| Quick log | + More (removed on `main` in `004f80b`) | First newly revealed field (`Amount` for time goals; `Hours` for amount/reading goals) — dropped on merge | No |
| Lists | New list | Name in list editor | Yes |
| Lists | Create list from search | Name in list editor | No |
| List editor | Create | Draft submit; stays in list editor, hides Create, reveals Details, Sharing, and Danger zone | Yes |
| Task editor | Add to list or Create list option | Add to list field; chip has no editable field | Yes |
| Task editor | Add a completion | No new editable field; stepper retains focus | Yes |
| Task editor | Add note | Cleared note field | No |
| Foods | Add from search | First empty food editor field | No |
| Foods | Add unit | New unit name | Yes |

Date and reminder fields are already present; they have no Add control. Import and invite actions do not add editable fields.

## Walkthrough & Validation

### Red-phase proof (Round 2 rework)

`npx vitest run tests/unit/router.test.js tests/unit/quick-log.test.js` (exit 1)

```text
[... 72 lines omitted ...]
 FAIL  tests/unit/quick-log.test.js > createQuickLog > is titled after the task and shows the goal field first, with the other fields behind More
AssertionError: expected <body><form …(4)>…(8)</form></body> to be <input …(6)></input> // Object.is equality
[... 140 lines omitted ...]
 FAIL  tests/unit/quick-log.test.js > createQuickLog > focuses Hours when + More reveals fields for an amount or reading goal
AssertionError: expected <body><form …(4)>…(8)</form></body> to be <input …(7)></input> // Object.is equality
 ❯ tests/unit/quick-log.test.js:130:38
    128|       const quick = open(goal);
    129|       click(quick, 'more');
    130|       expect(document.activeElement).toBe(field(quick, 'hours'));
       |                                      ^
    131|     }
    132|   });

 FAIL  tests/unit/router.test.js > parseRoute and formatRoute > focuses main only when changing views without opening an editor
TypeError: shouldFocusMain is not a function
 ❯ tests/unit/router.test.js:116:12
    114|
    115|   it('focuses main only when changing views without opening an editor'…
    116|     expect(shouldFocusMain(null, parseRoute('#/tasks'))).toBe(false);
       |            ^
    117|     expect(shouldFocusMain('lists', parseRoute('#/lists'))).toBe(false…
    118|     expect(shouldFocusMain('lists', parseRoute('#/bin'))).toBe(true);

 Test Files  2 failed (2)
      Tests  3 failed | 57 passed (60)
   Start at  16:48:20
   Duration  1.45s (environment 63%, tests 25%, transform 7%, import 3%, setup 1%, worker 1%)
```

`npx playwright test tests/e2e/lists-find.spec.js -g 'focuses Name in the list editor at 390px' --workers=1` (exit 1)

```text
Running 1 test using 1 worker

  ✘  1 [chromium] › tests\e2e\lists-find.spec.js:59:3 › a no-match text offers Create list and focuses Name in the list editor at 390px (7.3s)

  1) [chromium] › tests\e2e\lists-find.spec.js:59:3 › a no-match text offers Create list and focuses Name in the list editor at 390px 

    Error: expect(locator).toBeFocused() failed

    Locator:  locator('[data-editor-slot] .editor-panel').getByRole('textbox', { name: 'Name', exact: true })
    Expected: focused
    Received: inactive
    Timeout:  5000ms
[... 14 lines omitted ...]
      65 |     const name = page.locator('[data-editor-slot] .editor-panel').getByRole('textbox', { name: 'Name', exact: true });
      66 |     await expect(name).toHaveValue('Garden');
    > 67 |     await expect(name).toBeFocused();
         |                        ^
      68 |   });
      69 | }
      70 |
[... 11 lines omitted ...]
  1 failed
    [chromium] › tests\e2e\lists-find.spec.js:59:3 › a no-match text offers Create list and focuses Name in the list editor at 390px
```

`npx playwright test tests/e2e/list.spec.js -g 'quick log \+ More focuses the first newly revealed field at 390px' --workers=1` (exit 1)

```text
Running 1 test using 1 worker

  ✘  1 [chromium] › tests\e2e\list.spec.js:606:3 › quick log + More focuses the first newly revealed field at 390px (6.1s)

  1) [chromium] › tests\e2e\list.spec.js:606:3 › quick log + More focuses the first newly revealed field at 390px 

    Error: expect(locator).toBeFocused() failed

    Locator:  locator('.list-view .task-row').filter({ hasText: 'Sport' }).locator('.quick-log').getByLabel('Amount')
    Expected: focused
    Received: inactive
    Timeout:  5000ms
[... 14 lines omitted ...]
      622 |     const sportQuick = sportRow.locator('.quick-log');
      623 |     await sportQuick.getByRole('button', { name: '+ More', exact: true }).click();
    > 624 |     await expect(sportQuick.getByLabel('Amount')).toBeFocused();
          |                                                   ^
      625 |     await sportQuick.getByRole('button', { name: 'Cancel', exact: true }).click();
[... 12 lines omitted ...]
  1 failed
    [chromium] › tests\e2e\list.spec.js:606:3 › quick log + More focuses the first newly revealed field at 390px
```

### Green-phase proof (final verification)

`npm run lint` (exit 0)

```text
> todos-webapp@0.7.3-pre lint
> eslint .
```

`npm run check:sw` (exit 0)

```text
> todos-webapp@0.7.3-pre check:sw
> node scripts/check-sw-version.mjs

OK: 172 precached files match VERSION 2026-12-01.25.
```

`npx vitest run` (exit 0)

```text
[... 180 lines omitted ...]
 ✓ tests/unit/quick-log.test.js (23 tests) 461ms
 ✓ tests/unit/router.test.js (37 tests) 54ms
 ✓ tests/unit/foods-view.test.js (7 tests) 227ms
 ✓ tests/unit/task-editor.test.js (139 tests) 21312ms

 Test Files  82 passed (82)
      Tests  2278 passed (2278)
   Start at  16:50:11
   Duration  32.84s (tests 48%, environment 39%, import 8%, transform 2%, worker 1%, setup 1%)

    Isolate  82 workers spawned · ~1.48s startup each (spawn + environment, per file)
             at least ~15.88s faster with isolate: false — reuses workers across files instead of one per file
```

`npx playwright test tests/e2e/lists-find.spec.js tests/e2e/list.spec.js -g 'focuses Name in the list editor|quick log \+ More focuses the first newly revealed field' --workers=2` (exit 0)

```text
Running 4 tests using 2 workers

  ✓  2 [chromium] › tests\e2e\list.spec.js:606:3 › quick log + More focuses the first newly revealed field at 390px (2.3s)
  ✓  1 [chromium] › tests\e2e\list.spec.js:606:3 › quick log + More focuses the first newly revealed field at 1280px (2.5s)
  ✓  3 [chromium] › tests\e2e\lists-find.spec.js:59:3 › a no-match text offers Create list and focuses Name in the list editor at 390px (1.3s)
  ✓  4 [chromium] › tests\e2e\lists-find.spec.js:59:3 › a no-match text offers Create list and focuses Name in the list editor at 1280px (1.6s)

  4 passed (6.5s)
```

`npx playwright test tests/e2e/foods.spec.js tests/e2e/task-editor.spec.js tests/e2e/lists-find.spec.js tests/e2e/all-tasks.spec.js tests/e2e/shell.spec.js -g 'returns focus to the note field after adding|aligns food units and adds from search|focuses Name in the list editor|in the add field adds tasks in a row|on a compact screen, Enter adds task after task|navigation marks the current route' --workers=2` (exit 0)

```text
Running 10 tests using 2 workers

  ✓   2 [chromium] › tests\e2e\all-tasks.spec.js:778:3 › Alt+Enter in the add field adds tasks in a row, each opening in the editor (TSK-1, TSK-13) (2.3s)
  ✓   1 [chromium] › tests\e2e\all-tasks.spec.js:778:3 › Shift+Enter in the add field adds tasks in a row, each opening in the editor (TSK-1, TSK-13) (2.7s)
  ✓   4 [chromium] › tests\e2e\foods.spec.js:95:3 › aligns food units and adds from search at 390px (1.5s)
  ✓   3 [chromium] › tests\e2e\all-tasks.spec.js:801:1 › on a compact screen, Enter adds task after task, keeps the focus in the add field, and opens no editor (TSK-13) (2.1s)
  ✓   5 [chromium] › tests\e2e\foods.spec.js:95:3 › aligns food units and adds from search at 1280px (1.6s)
  ✓   6 [chromium] › tests\e2e\lists-find.spec.js:59:3 › a no-match text offers Create list and focuses Name in the list editor at 390px (1.8s)
  ✓   7 [chromium] › tests\e2e\lists-find.spec.js:59:3 › a no-match text offers Create list and focuses Name in the list editor at 1280px (1.5s)
  ✓   8 [chromium] › tests\e2e\shell.spec.js:444:1 › navigation marks the current route, and back and forward move between routes (1.7s)
  ✓   9 [chromium] › tests\e2e\task-editor.spec.js:103:3 › returns focus to the note field after adding at 390px (1.6s)
  ✓  10 [chromium] › tests\e2e\task-editor.spec.js:103:3 › returns focus to the note field after adding at 1280px (1.8s)

  10 passed (12.5s)
```

### Post-merge verification (`main` `3de7537` merged into `fe4a305`)

`npm run lint` (exit 0)

```text
> todos-webapp@0.7.3-pre lint
> eslint .
```

`npm run check:sw` (exit 0)

```text
> todos-webapp@0.7.3-pre check:sw
> node scripts/check-sw-version.mjs

OK: 173 precached files match VERSION 2026-12-01.28.
```

`npx vitest run` (exit 0)

```text
[... 185 lines omitted ...]
 Test Files  83 passed (83)
      Tests  2291 passed (2291)
   Start at  17:10:05
   Duration  34.57s (tests 50%, environment 39%, import 8%, transform 2%, worker 1%, setup 1%)
```

`npx playwright test tests/e2e/foods.spec.js tests/e2e/lists-find.spec.js tests/e2e/task-editor.spec.js tests/e2e/all-tasks.spec.js tests/e2e/shell.spec.js -g 'returns focus to the note field after adding|aligns food units and adds from search|focuses Name in the list editor|in the add field adds tasks in a row|on a compact screen, Enter adds task after task|navigation marks the current route|reorders saved units' --workers=2` (exit 0)

```text
Running 10 tests using 2 workers

  ✓   1 [chromium] › tests\e2e\all-tasks.spec.js:778:3 › Alt+Enter in the add field adds tasks in a row, each opening in the editor (TSK-1, TSK-13) (2.7s)
  ✓   2 [chromium] › tests\e2e\all-tasks.spec.js:778:3 › Shift+Enter in the add field adds tasks in a row, each opening in the editor (TSK-1, TSK-13) (3.3s)
  ✓   3 [chromium] › tests\e2e\all-tasks.spec.js:801:1 › on a compact screen, Enter adds task after task, keeps the focus in the add field, and opens no editor (TSK-13) (2.0s)
  ✓   4 [chromium] › tests\e2e\foods.spec.js:200:3 › aligns food units and adds from search at 390px (2.3s)
  ✓   5 [chromium] › tests\e2e\foods.spec.js:200:3 › aligns food units and adds from search at 1280px (1.5s)
  ✓   6 [chromium] › tests\e2e\lists-find.spec.js:59:3 › a no-match text offers Create list and focuses Name in the list editor at 390px (2.4s)
  ✓   7 [chromium] › tests\e2e\lists-find.spec.js:59:3 › a no-match text offers Create list and focuses Name in the list editor at 1280px (1.8s)
  ✓   8 [chromium] › tests\e2e\shell.spec.js:444:1 › navigation marks the current route, and back and forward move between routes (1.7s)
  ✓   9 [chromium] › tests\e2e\task-editor.spec.js:103:3 › returns focus to the note field after adding at 390px (1.7s)
  ✓  10 [chromium] › tests\e2e\task-editor.spec.js:103:3 › returns focus to the note field after adding at 1280px (1.5s)

  10 passed (14.6s)
```

`npx playwright test tests/e2e/foods.spec.js tests/e2e/list.spec.js -g 'quick log|quick-log|food|unit' --workers=2` (exit 0)

```text
Running 21 tests using 2 workers
[... 19 lines omitted ...]
  ✓  20 [chromium] › tests\e2e\list.spec.js:535:1 › the quick log fills only Log and Log anyway, and keeps its question buttons apart under the question (TSK-21) (3.3s)
  ✓  21 [chromium] › tests\e2e\list.spec.js:597:1 › aligns quick-log amount and reading units with their controls (2.3s)

  21 passed (23.1s)
```

### Round 1 red-phase proof (notes and foods)

`npx vitest run tests/unit/task-editor.test.js -t 'returns focus to the note field after adding a note'` (exit 1)

```text
   ❯ mountTaskEditor (70)
     × returns focus to the note field after adding a note 1145ms

 FAIL  tests/unit/task-editor.test.js > mountTaskEditor > returns focus to the note field after adding a note
AssertionError: expected <button …(3)></button> to be <textarea …(4)></textarea> // Object.is equality
[... 20 lines omitted ...]
 ❯ tests/unit/task-editor.test.js:923:59
    921|     add.click();
    922|     await vi.waitFor(() => expect(store.addNote).toHaveBeenCalled());
    923|     await vi.waitFor(() => expect(document.activeElement).toBe(note));
       |                                                           ^
    924|   });

 Test Files  1 failed (1)
      Tests  1 failed | 138 skipped (139)
```

`npx vitest run tests/unit/foods-view.test.js -t 'focuses the first empty field when a food has a name'` (exit 1)

```text
 ❯ tests/unit/foods-view.test.js (7 tests | 1 failed | 6 skipped) 33ms
   ❯ foods screen (7)
     × focuses the first empty field when a food has a name 31ms

 FAIL  tests/unit/foods-view.test.js > foods screen > focuses the first empty field when a food has a name
AssertionError: expected <input class="field__control"></input> to be <input …(3)></input> // Object.is equality
[... 10 lines omitted ...]
 ❯ tests/unit/foods-view.test.js:14:36
     12|     const food = createFood({ name: 'Pear', units: [] });
     13|     mountFoodEditor({ body, document, setTitle: vi.fn() }, { params: {…
     14|     expect(document.activeElement).toBe(body.querySelectorAll('.editor…
       |                                    ^
     15|     body.remove();
     16|   });

 Test Files  1 failed (1)
      Tests  1 failed | 6 skipped (7)
```
