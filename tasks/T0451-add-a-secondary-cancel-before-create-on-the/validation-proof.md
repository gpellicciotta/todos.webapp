## Walkthrough & Validation

### Key Changes
- `list-editor.js`: the draft shows a secondary `Cancel` before the primary `Create` in `.list-editor__actions`.
- `Cancel` calls `panel.close()`, which drops the draft without asking.
- The editor reports `hasChanges` for a draft with a non-blank name or description, so Close and Escape ask "Discard changes?".
- `views.css`: `.list-editor__actions` right-aligns the pair with a `--space-3` gap, below the rule under the fields.
- A URL-opened draft has no opener, so `Cancel` and Close both return focus to `#main`.

### Red Phase
Command (PowerShell, output filtered with `Select-String` to results and errors), exit code 1:
`npx vitest run tests/unit/list-editor.test.js`

```text
 ❯ tests/unit/list-editor.test.js (25 tests | 3 failed) 748ms
     × shows a secondary Cancel before Create that drops the draft and closes the panel (Rule 3) 11ms
     × hides Cancel and Create once the draft is created, and shows neither for an existing list 9ms
     × reports unsaved changes only for a changed draft that is not created yet (Rule 2) 3ms
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 3 ⎯⎯⎯⎯⎯⎯⎯
 FAIL  tests/unit/list-editor.test.js > mountListEditor > shows a secondary Cancel before Create that drops the draft 
and closes the panel (Rule 3)
AssertionError: expected null not to be null
 FAIL  tests/unit/list-editor.test.js > mountListEditor > hides Cancel and Create once the draft is created, and shows 
neither for an existing list
TypeError: Cannot read properties of null (reading 'hidden')
 FAIL  tests/unit/list-editor.test.js > mountListEditor > reports unsaved changes only for a changed draft that is not 
created yet (Rule 2)
TypeError: editor.hasChanges is not a function
 Test Files  1 failed (1)
      Tests  3 failed | 22 passed (25)
```

Command (PowerShell, output filtered with `Select-String`), exit code 1:
`npx playwright test tests/e2e/lists.spec.js -g "New list"`

```text
  ✘  2 [chromium] › tests\e2e\lists.spec.js:186:3 › New list shows Cancel before Create, and Cancel closes without a 
list or a question at 390px (Rule 3) (6.7s)
  ✘  1 [chromium] › tests\e2e\lists.spec.js:116:1 › New list creates only through Create and discards drafts on close 
(LST-1, LST-3) (6.9s)
  ✓  4 [chromium] › tests\e2e\lists.spec.js:256:1 › Alt+Up and Alt+Down reorder lists by keyboard, announce the move, 
and keep new lists last (1.6s)
  ✓  5 [chromium] › tests\e2e\lists.spec.js:390:1 › Enter in the new list name creates the draft (682ms)
  ✘  3 [chromium] › tests\e2e\lists.spec.js:186:3 › New list shows Cancel before Create, and Cancel closes without a 
list or a question at 1280px (Rule 3) (6.4s)
    Error: expect(locator).toBeVisible() failed
    Expected: visible
    Error: element(s) not found
    Error: expect(locator).toHaveText(expected) failed
    - Expected  - 4
    + Received  + 1
    Error: expect(locator).toHaveText(expected) failed
    - Expected  - 4
    + Received  + 1
  3 failed
  2 passed (16.2s)
```

### Green Phase
Command, exit code 0:
`npx vitest run tests/unit/list-editor.test.js`

```text
 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0451-add-a-secondary-cancel-before-create-on-the


 Test Files  1 passed (1)
      Tests  25 passed (25)
   Start at  09:59:01
   Duration  2.00s (environment 43%, tests 40%, import 9%, transform 7%, setup 1%)
```

Command, exit code 0. The two Rule 3 tests run at 390 and 1280 px with `geometry.js` checks:
`npx playwright test tests/e2e/lists.spec.js`

```text
Running 17 tests using 2 workers

  ✓   1 [chromium] › tests\e2e\lists.spec.js:69:1 › the overview shows each list with its description and counts, which follow task changes (LST-5) (1.6s)
  ✓   2 [chromium] › tests\e2e\lists.spec.js:89:3 › Add in the Search or add a list bar creates the list and focuses Name in its editor at 390px (LST-11) (2.4s)
  ✓   3 [chromium] › tests\e2e\lists.spec.js:89:3 › Add in the Search or add a list bar creates the list and focuses Name in its editor at 1280px (LST-11) (1.6s)
  ✓   4 [chromium] › tests\e2e\lists.spec.js:116:1 › New list creates only through Create and discards drafts on close (LST-1, LST-3) (2.3s)
  ✓   5 [chromium] › tests\e2e\lists.spec.js:186:3 › New list shows Cancel before Create, and Cancel closes without a list or a question at 390px (Rule 3) (1.5s)
  ✓   6 [chromium] › tests\e2e\lists.spec.js:186:3 › New list shows Cancel before Create, and Cancel closes without a list or a question at 1280px (Rule 3) (1.5s)
[... 11 passing test lines omitted ...]

  17 passed (17.8s)
```

Command, filtered to totals with `Select-String`, exit code 0:
`npx vitest run`

```text
 Test Files  95 passed (95)
      Tests  2789 passed (2789)
```

Commands, exit code 0 each: `npx eslint .` printed nothing; then `node scripts/check-sw-version.mjs`:

```text
OK: 185 precached files match VERSION 2026-12-12.1.
```

Command (PowerShell, output filtered with `Select-String`), exit code 0:
`npx playwright test tests/e2e/lists.spec.js tests/e2e/editor-spacing.spec.js tests/e2e/list.spec.js tests/e2e/sharing.spec.js tests/e2e/shell.spec.js tests/e2e/wireframes.spec.js`

```text
  ✓  139 [chromium] › tests\e2e\wireframes.spec.js:671:1 › the view options wireframe draws a curly brace from 
Completed, Failed, and Cancelled to Finished today only (TV-14) (1.4s)
  182 passed (3.5m)
```

### Screenshots
A temporary Playwright spec captured the draft with Name "Garden" at 390 and 1280 px in both themes.
It also failed on any console error or page error; all four captures passed.

| Width   | Before                                                       | After                                                      |
| :------ | :----------------------------------------------------------- | :--------------------------------------------------------- |
| 390 px  | [light](before-390-light.png), [dark](before-390-dark.png)   | [light](after-390-light.png), [dark](after-390-dark.png)   |
| 1280 px | [light](before-1280-light.png), [dark](before-1280-dark.png) | [light](after-1280-light.png), [dark](after-1280-dark.png) |

The new List editor wireframe state "New list draft": [wireframe-draft.png](wireframe-draft.png), with no console errors.
