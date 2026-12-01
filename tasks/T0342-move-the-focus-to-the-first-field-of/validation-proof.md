# Validation proof

## Add control audit

| View | Control | Focus target | Already met |
| --- | --- | --- | --- |
| All tasks and list | Add or Add anyway | Add field | Yes |
| Lists | New list | Name | Yes |
| Lists | Create list from search | Name in list editor | Yes |
| List editor | Create | No new editable field; returns to list | Yes |
| Task editor | Add to list or Create list option | Add to list field; chip has no editable field | Yes |
| Task editor | Add a completion | No new editable field; stepper retains focus | Yes |
| Task editor | Add note | Cleared note field | No |
| Foods | Add from search | First empty food editor field | No |
| Foods | Add unit | New unit name | Yes |

Date and reminder fields are already present; they have no Add control. Import and invite actions do not add editable fields.

`npx playwright test tests/e2e/all-tasks.spec.js -g 'in the add field adds tasks in a row|on a compact screen, Enter adds task after task' --workers=2` (exit 0)

```text
[WebServer] (node:25652) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
[WebServer] (Use `node --trace-warnings ...` to show where the warning was created)

Running 3 tests using 2 workers

(node:17564) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:35148) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:17564) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:35148) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✓  2 [chromium] › tests\e2e\all-tasks.spec.js:778:3 › Alt+Enter in the add field adds tasks in a row, each opening in the editor (TSK-1, TSK-13) (2.0s)
  ✓  1 [chromium] › tests\e2e\all-tasks.spec.js:778:3 › Shift+Enter in the add field adds tasks in a row, each opening in the editor (TSK-1, TSK-13) (2.0s)
  ✓  3 [chromium] › tests\e2e\all-tasks.spec.js:801:1 › on a compact screen, Enter adds task after task, keeps the focus in the add field, and opens no editor (TSK-13) (1.5s)

  3 passed (5.2s)
```

`npx playwright test tests/e2e/foods.spec.js tests/e2e/task-editor.spec.js -g 'returns focus to the note field after adding|aligns food units and adds from search' --workers=2` (exit 0)

```text
[WebServer] (node:35112) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
[WebServer] (Use `node --trace-warnings ...` to show where the warning was created)

Running 4 tests using 2 workers

(node:25556) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:16016) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:16016) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:25556) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✓  1 [chromium] › tests\e2e\foods.spec.js:95:3 › aligns food units and adds from search at 1280px (2.4s)
  ✓  2 [chromium] › tests\e2e\foods.spec.js:95:3 › aligns food units and adds from search at 390px (2.5s)
  ✓  4 [chromium] › tests\e2e\task-editor.spec.js:103:3 › returns focus to the note field after adding at 1280px (2.0s)
  ✓  3 [chromium] › tests\e2e\task-editor.spec.js:103:3 › returns focus to the note field after adding at 390px (2.2s)

  4 passed (13.2s)
```

`npm run check:sw` (exit 0)

```text
> todos-webapp@0.7.3-pre check:sw
> node scripts/check-sw-version.mjs

OK: 172 precached files match VERSION 2026-12-01.24.
```

`npm run lint` (exit 0)

```text
> todos-webapp@0.7.3-pre lint
> eslint .
```

## Walkthrough & Validation

`npx vitest run tests/unit/foods-view.test.js tests/unit/task-editor.test.js` (exit 0)

```text
RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0342-move-the-focus-to-the-first-field-of


 Test Files  2 passed (2)
      Tests  146 passed (146)
   Start at  16:08:49
   Duration  15.73s (tests 85%, environment 12%, import 1%, transform 1%)
```

`npx playwright test tests/e2e/foods.spec.js tests/e2e/task-editor.spec.js -g 'returns focus to the note field after adding|aligns food units and adds from search' --workers=2` (exit 0)

```text
[WebServer] (node:32916) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
[WebServer] (Use `node --trace-warnings ...` to show where the warning was created)

Running 4 tests using 2 workers

(node:32856) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:28272) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:32856) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:28272) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✓  1 [chromium] › tests\e2e\foods.spec.js:95:3 › aligns food units and adds from search at 390px (2.0s)
  ✓  2 [chromium] › tests\e2e\foods.spec.js:95:3 › aligns food units and adds from search at 1280px (1.9s)
  ✓  3 [chromium] › tests\e2e\task-editor.spec.js:103:3 › returns focus to the note field after adding at 390px (1.5s)
  ✓  4 [chromium] › tests\e2e\task-editor.spec.js:103:3 › returns focus to the note field after adding at 1280px (1.8s)

  4 passed (5.7s)
```

`npm run check:sw` (exit 0)

```text
> todos-webapp@0.7.3-pre check:sw
> node scripts/check-sw-version.mjs

OK: 172 precached files match VERSION 2026-12-01.24.
```

`npx playwright test tests/e2e/task-editor.spec.js -g 'returns focus to the note field after adding at 390px' --workers=1` (exit 1)

[... 9 lines omitted ...]

```text
  ✘  1 [chromium] › tests\e2e\task-editor.spec.js:103:3 › returns focus to the note field after adding at 390px (6.1s)


  1) [chromium] › tests\e2e\task-editor.spec.js:103:3 › returns focus to the note field after adding at 390px 

    Error: expect(locator).toBeFocused() failed

    Locator:  locator('[data-editor-slot] .editor-panel').getByRole('textbox', { name: 'Add or search notes' })
    Expected: focused
    Received: inactive
    Timeout:  5000ms

    Call log:
      - Expect "toBeFocused" locator('[data-editor-slot] .editor-panel').getByRole('textbox', { name: 'Add or search notes' }) with timeout 5000ms
      - waiting for locator('[data-editor-slot] .editor-panel').getByRole('textbox', { name: 'Add or search notes' })
        14 × locator resolved to <textarea id="field-21" name="new-note" class="field__control" placeholder="Add or search notes"></textarea>
           - unexpected value "inactive"


      109 |     await note.fill('A note');
      110 |     await panel.getByRole('button', { name: 'Add note' }).click();
    > 111 |     await expect(note).toBeFocused();
          |                        ^
      112 |   });
      113 | }
      114 |
        at C:\Dev-Projects\todos.webapp\.plan\work\T0342-move-the-focus-to-the-first-field-of\tests\e2e\task-editor.spec.js:111:24

    Error Context: test-results\task-editor-returns-focus--cefcf-field-after-adding-at-390px-chromium\error-context.md

    attachment #2: trace (application/zip) ─────────────────────────────────────────────────────────
    test-results\task-editor-returns-focus--cefcf-field-after-adding-at-390px-chromium\trace.zip
    Usage:

        npx playwright show-trace test-results\task-editor-returns-focus--cefcf-field-after-adding-at-390px-chromium\trace.zip

    ────────────────────────────────────────────────────────────────────────────────────────────────

  1 failed
    [chromium] › tests\e2e\task-editor.spec.js:103:3 › returns focus to the note field after adding at 390px
```

`npx playwright test tests/e2e/foods.spec.js -g 'aligns food units and adds from search at 390px' --workers=1` (exit 1)

[... 9 lines omitted ...]

```text
  ✘  1 [chromium] › tests\e2e\foods.spec.js:95:3 › aligns food units and adds from search at 390px (6.1s)


  1) [chromium] › tests\e2e\foods.spec.js:95:3 › aligns food units and adds from search at 390px ───

    Error: expect(locator).toBeFocused() failed

    Locator:  getByLabel('Info link')
    Expected: focused
    Received: inactive
    Timeout:  5000ms

    Call log:
      - Expect "toBeFocused" getByLabel('Info link') with timeout 5000ms
      - waiting for getByLabel('Info link')
        14 × locator resolved to <input type="url" class="field__control" placeholder="Optional"/>
           - unexpected value "inactive"


      113 |     await page.getByRole('button', { name: 'Add', exact: true }).click();
      114 |     await expect(page.getByLabel('Name', { exact: true })).toHaveValue('Plum');
    > 115 |     await expect(page.getByLabel('Info link')).toBeFocused();
          |                                                ^
      116 |   });
      117 | }
      118 |
        at C:\Dev-Projects\todos.webapp\.plan\work\T0342-move-the-focus-to-the-first-field-of\tests\e2e\foods.spec.js:115:48

    Error Context: test-results\foods-aligns-food-units-and-adds-from-search-at-390px-chromium\error-context.md

    attachment #2: trace (application/zip) ─────────────────────────────────────────────────────────
    test-results\foods-aligns-food-units-and-adds-from-search-at-390px-chromium\trace.zip
    Usage:

        npx playwright show-trace test-results\foods-aligns-food-units-and-adds-from-search-at-390px-chromium\trace.zip

    ────────────────────────────────────────────────────────────────────────────────────────────────

  1 failed
    [chromium] › tests\e2e\foods.spec.js:95:3 › aligns food units and adds from search at 390px ────
```

`npx vitest run tests/unit/task-editor.test.js -t 'returns focus to the note field after adding a note'` (exit 1)

[... 3 lines omitted ...]

```text
   ❯ mountTaskEditor (70)
     × returns focus to the note field after adding a note 1145ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/unit/task-editor.test.js > mountTaskEditor > returns focus to the note field after adding a note
AssertionError: expected <button …(3)></button> to be <textarea …(4)></textarea> // Object.is equality

- Expected
+ Received

- <textarea
-   class="field__control"
-   id="field-21"
-   name="new-note"
-   placeholder="Add or search notes"
- />
+ <button
+   class="button button--secondary"
+   data-role="add"
+   type="button"
+ >
+   Add note
+ </button>

 ❯ tests/unit/task-editor.test.js:923:59
    921|     add.click();
    922|     await vi.waitFor(() => expect(store.addNote).toHaveBeenCalled());
    923|     await vi.waitFor(() => expect(document.activeElement).toBe(note));
       |                                                           ^
    924|   });
    925|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯


 Test Files  1 failed (1)
      Tests  1 failed | 138 skipped (139)
   Start at  16:03:02
   Duration  2.32s (tests 54%, environment 35%, import 5%, transform 5%)
```

`npx vitest run tests/unit/foods-view.test.js -t 'focuses the first empty field when a food has a name'` (exit 1)

```text
RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0342-move-the-focus-to-the-first-field-of

 ❯ tests/unit/foods-view.test.js (7 tests | 1 failed | 6 skipped) 33ms
   ❯ foods screen (7)
     × focuses the first empty field when a food has a name 31ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/unit/foods-view.test.js > foods screen > focuses the first empty field when a food has a name
AssertionError: expected <input class="field__control"></input> to be <input …(3)></input> // Object.is equality

- Expected
+ Received

  <input
    class="field__control"
-   placeholder="Optional"
-   type="url"
  />

 ❯ tests/unit/foods-view.test.js:14:36
     12|     const food = createFood({ name: 'Pear', units: [] });
     13|     mountFoodEditor({ body, document, setTitle: vi.fn() }, { params: {…
     14|     expect(document.activeElement).toBe(body.querySelectorAll('.editor…
       |                                    ^
     15|     body.remove();
     16|   });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯


 Test Files  1 failed (1)
      Tests  1 failed | 6 skipped (7)
   Start at  16:03:02
   Duration  1.12s (environment 80%, transform 8%, import 6%, tests 4%, setup 1%, worker 1%)
```
`npx vitest run` (exit 0)

```text
Test Files  82 passed (82)
      Tests  2276 passed (2276)
   Start at  16:05:50
   Duration  34.62s (tests 46%, environment 42%, import 9%, transform 2%, worker 1%, setup 1%)

    Isolate  82 workers spawned · ~1.63s startup each (spawn + environment, per file)
             at least ~17.46s faster with isolate: false — reuses workers across files instead of one per file
```
