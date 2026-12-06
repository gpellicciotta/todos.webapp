## Walkthrough & Validation

### Summary
- The Lists screen shows one Search or add a list bar at every list count: field, Add, Sort, then the info line.
- Add, Shift+Enter, and Alt+Enter create the list and open its editor; Enter adds while Make Enter add is on.
- Add is disabled for blank or taken names, ignoring case, accents, and repeated spaces; the info line says why.
- The floating New list button, the 12-list threshold, and the Create list offer are gone.

### Red Phase
Command: `npx vitest run tests/unit/lists.test.js tests/unit/lists-many-rows.test.js` (exit 1)

```text
[... 3 lines omitted ...]
 ❯ tests/unit/lists.test.js (38 tests | 14 failed) 2161ms
[... 1 lines omitted ...]
     × offers a Search or add a list bar with Add and Sort, and no floating button, even with an overlay layer (LST-10) 85ms
[... 1 lines omitted ...]
     × shows the bar in the action bar at every list count, also with no lists (LST-10) 4ms
     × filters names and descriptions after a 150 ms pause and shows the count 10ms
     × announces the matches politely 11ms
     × applies the search at once on Enter while Make Enter add is off, clears on Escape, and enters the rows on Down 14ms
     × adds the typed list on Enter while Make Enter add is on, its default, and opens its editor with the field and filter cleared (LST-11) 14ms
     × adds on the Add button, Shift+Enter, and Alt+Enter while Make Enter add is off (LST-11) 3ms
     × disables Add for a blank or taken name, ignoring case, accents, and repeated spaces, and says why (LST-11) 9ms
     × disables Add for the name of a list in the recycle bin, with the store reason (LST-11) 129ms
     × keeps the text and announces the reason when an add is refused 6ms
     × restores the text of the session memory 5ms
     × starts with the stored sort, and Reset clears the sort and the text 16ms
     × hides reordering while sorted or searching, and announces why on Alt+Up 14ms
     × drops Move to top and Move to bottom while searching or sorted, and announces why on Alt+Home and Alt+End (LST-13) 19ms
 ❯ tests/unit/lists-many-rows.test.js (15 tests | 2 failed) 5468ms
[... 1 lines omitted ...]
     × moves the tab stop to the first shown row when the filter hides the current one 302ms
     × enters the first list from the find field with Down, also after the window moved 291ms
[... 1 lines omitted ...]
⎯⎯⎯⎯⎯⎯ Failed Tests 16 ⎯⎯⎯⎯⎯⎯⎯
[... 2 lines omitted ...]
TypeError: Cannot set properties of null (setting 'value')
 ❯ tests/unit/lists-many-rows.test.js:219:17
[... 10 lines omitted ...]
TypeError: Cannot read properties of null (reading 'focus')
 ❯ tests/unit/lists-many-rows.test.js:233:11
[... 10 lines omitted ...]
TypeError: Cannot read properties of null (reading 'querySelector')
 ❯ tests/unit/lists.test.js:42:24
[... 10 lines omitted ...]
TypeError: Cannot read properties of null (reading 'hidden')
 ❯ tests/unit/lists.test.js:320:46
[... 10 lines omitted ...]
TypeError: Cannot set properties of null (setting 'value')
[... 7 lines omitted ...]
 ❯ tests/unit/lists.test.js:335:11
[... 4 lines omitted ...]
TypeError: Cannot set properties of null (setting 'value')
[... 145 lines omitted ...]
```

Command: `$env:E2E_PORT='8771'; npx playwright test tests/e2e/lists.spec.js tests/e2e/lists-find.spec.js tests/e2e/shell.spec.js --reporter=line` (exit 1)

```text
[... 43 lines omitted ...]
  1) [chromium] › tests\e2e\lists-find.spec.js:46:1 › / and n focus the Search or add a list field ─
[... 1 lines omitted ...]
    Error: expect(locator).toBeFocused() failed
[... 4 lines omitted ...]
    Error: element(s) not found
[... 26 lines omitted ...]
  2) [chromium] › tests\e2e\lists-find.spec.js:69:3 › the bar keeps Add and Sort on the field line and disables Add for a taken name at 390px
[... 1 lines omitted ...]
    Error: expect(locator).toHaveCount(expected) failed
[... 51 lines omitted ...]
  3) [chromium] › tests\e2e\lists-find.spec.js:69:3 › the bar keeps Add and Sort on the field line and disables Add for a taken name at 1280px
[... 1 lines omitted ...]
    Error: expect(locator).toHaveCount(expected) failed
[... 43 lines omitted ...]
  4) [chromium] › tests\e2e\lists-find.spec.js:100:1 › compact layouts show Add and the sort button as icons that keep their names
[... 1 lines omitted ...]
    Error: expect(locator).toBeVisible() failed
[... 4 lines omitted ...]
    Error: element(s) not found
[... 35 lines omitted ...]
  5) [chromium] › tests\e2e\lists.spec.js:86:3 › Add in the Search or add a list bar creates the list and focuses Name in its editor at 1280px (LST-11)
[... 1 lines omitted ...]
    Error: expect(locator).toHaveCount(expected) failed
[... 38 lines omitted ...]
  6) [chromium] › tests\e2e\lists.spec.js:86:3 › Add in the Search or add a list bar creates the list and focuses Name in its editor at 390px (LST-11)
[... 1 lines omitted ...]
    Error: expect(locator).toHaveCount(expected) failed
[... 57 lines omitted ...]
  7) [chromium] › tests\e2e\lists-find.spec.js:36:1 › find filters the rows, names the count, and Reset clears it
[... 3 lines omitted ...]
    Error: locator.fill: Test timeout of 30000ms exceeded.
[... 48 lines omitted ...]
  8) [chromium] › tests\e2e\shell.spec.js:22:1 › list creation stays in the main Lists view ────────
[... 1 lines omitted ...]
    Error: expect(locator).toHaveCount(expected) failed
[... 55 lines omitted ...]
  9) [chromium] › tests\e2e\shell.spec.js:787:3 › the compact layout places the add bars, editor, and overlay layer in shell areas
[... 1 lines omitted ...]
    Error: expect(locator).toBeVisible() failed
[... 4 lines omitted ...]
    Error: element(s) not found
[... 26 lines omitted ...]
  10) [chromium] › tests\e2e\shell.spec.js:787:3 › the wide layout places the add bars, editor, and overlay layer in shell areas
[... 1 lines omitted ...]
    Error: expect(locator).toBeVisible() failed
[... 4 lines omitted ...]
    Error: element(s) not found
[... 26 lines omitted ...]
  10 failed
[... 10 lines omitted ...]
  43 passed (1.2m)
```

### Green Phase
Command: `npx vitest run tests/unit/lists.test.js tests/unit/lists-many-rows.test.js` (exit 0)

```text
[... 1 lines omitted ...]
 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0368-replace-the-floating-new-list-button-and-find
[... 2 lines omitted ...]
 Test Files  2 passed (2)
      Tests  53 passed (53)
[... 1 lines omitted ...]
   Duration  6.58s (tests 78%, environment 16%, import 3%, transform 2%)
[... 1 lines omitted ...]
```

Command: `$env:E2E_PORT='8771'; npx playwright test tests/e2e/lists.spec.js tests/e2e/lists-find.spec.js tests/e2e/shell.spec.js --reporter=line` (exit 0)

```text
[... 90 lines omitted ...]
[53/53] [chromium] › tests\e2e\shell.spec.js:787:3 › the wide layout places the add bars, editor, and overlay layer in shell areas
  53 passed (43.6s)
```

### Full Suites
The one unit failure is pre-existing on main and tracked as T0372; this task does not touch the store.

Command: `npx vitest run` (exit 1)

```text
[... 8 lines omitted ...]
     × upgrades version 1 with the notes store and positions, without losing lists, tasks, or memberships 37ms
[... 1 lines omitted ...]
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
[... 1 lines omitted ...]
 FAIL  tests/unit/store-notes.test.js > schema upgrade > upgrades version 1 with the notes store and positions, without losing lists, tasks, or memberships
AssertionError: expected 8 to be 7 // Object.is equality
[... 18 lines omitted ...]
 Test Files  1 failed | 86 passed (87)
      Tests  1 failed | 2403 passed (2404)
[... 6 lines omitted ...]
```

The full e2e run timed out once in settings-sync.spec.js under load; the spec passes alone.

Command: `$env:E2E_PORT='8771'; npx playwright test --reporter=line` (exit 1)

```text
[... 335 lines omitted ...]
  1) [chromium] › tests\e2e\settings-sync.spec.js:116:1 › view options, the list order, and Make Enter add set on one device appear on the other (SYN-13)
[... 1 lines omitted ...]
    Test timeout of 30000ms exceeded.
[... 1 lines omitted ...]
    Error: End of central directory record signature not found. Either not a zip file, or file is truncated.
[... 138 lines omitted ...]
  1 failed
[... 1 lines omitted ...]
  422 passed (8.6m)
```

Command: `$env:E2E_PORT='8771'; npx playwright test tests/e2e/settings-sync.spec.js --reporter=line` (exit 0)

```text
[... 24 lines omitted ...]
  2 passed (6.9s)
```

### Service Worker and Lint
Command: `node scripts/check-sw-version.mjs; npx eslint .` (exit 0)

```text
OK: 178 precached files match VERSION 2026-12-04.6.
eslint exit 0
```

### Screenshots
Light theme, 390 and 1280 px, with 3 and 14 lists; no console errors, page errors, or failed responses.

| State                  | Before                                         | After                                              |
| :--------------------- | :--------------------------------------------- | :------------------------------------------------- |
| 3 lists, 390 px        | ![before](before-few-390.png)                  | ![after](after-few-390.png)                        |
| 3 lists, 1280 px       | ![before](before-few-1280.png)                 | ![after](after-few-1280.png)                       |
| 14 lists, 390 px       | ![before](before-many-390.png)                 | ![after](after-many-390.png)                       |
| 14 lists, 1280 px      | ![before](before-many-1280.png)                | ![after](after-many-1280.png)                      |
| Taken name, 390 px     | —                                              | ![after](after-many-typed-390.png)                 |
| Taken name, 1280 px    | —                                              | ![after](after-many-typed-1280.png)                |

### Review Round 1 Rework
The info line now returns to the count once a refused name is freed; the stale views.css comment is gone.

Command: `npx vitest run tests/unit/lists.test.js -t 'once a taken name is freed'` (exit 1)

```text
[... 5 lines omitted ...]
     × enables Add and restores the count on the info line once a taken name is freed, such as by a rename (LST-11) 345ms
[... 1 lines omitted ...]
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
[... 2 lines omitted ...]
AssertionError: expected 'A list named "List 2" exists.' to be '0 of 13 lists' // Object.is equality
[... 1 lines omitted ...]
Expected: "0 of 13 lists"
Received: "A list named "List 2" exists."
[... 13 lines omitted ...]
      Tests  1 failed | 38 skipped (39)
[... 3 lines omitted ...]
```

Command: `npx vitest run tests/unit/lists.test.js tests/unit/lists-many-rows.test.js` (exit 0)

```text
[... 1 lines omitted ...]
 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0368-replace-the-floating-new-list-button-and-find
[... 2 lines omitted ...]
 Test Files  2 passed (2)
      Tests  54 passed (54)
[... 1 lines omitted ...]
   Duration  6.95s (tests 80%, environment 15%, import 3%, transform 2%)
[... 1 lines omitted ...]
```

Command: `$env:E2E_PORT='8771'; npx playwright test tests/e2e/lists.spec.js tests/e2e/lists-find.spec.js tests/e2e/shell.spec.js --reporter=line` (exit 0)

```text
[... 90 lines omitted ...]
[53/53] [chromium] › tests\e2e\shell.spec.js:787:3 › the wide layout places the add bars, editor, and overlay layer in shell areas
  53 passed (46.7s)
```

Command: `node scripts/check-sw-version.mjs; npx eslint .` (exit 0)

```text
OK: 178 precached files match VERSION 2026-12-04.7.
eslint exit 0
```
