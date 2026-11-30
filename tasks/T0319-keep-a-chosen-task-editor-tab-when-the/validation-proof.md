## Walkthrough & Validation

Red phase: `npx vitest run tests/unit/task-editor.test.js -t 'keeps a tab chosen before the first read finishes'` (exit 1):

```text
[... 9 lines omitted ...]
 FAIL  tests/unit/task-editor.test.js > mountTaskEditor > keeps a tab chosen before the first read finishes
AssertionError: expected 'false' to be 'true' // Object.is equality

Expected: "true"
Received: "false"

 ❯ tests/unit/task-editor.test.js:178:51
    176|     release();
    177|     await editor.idle();
    178|     expect(history.getAttribute('aria-selected')).toBe('true');
       |                                                   ^
    179|     expect(document.activeElement).toBe(history);
    180|   });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯


 Test Files  1 failed (1)
      Tests  1 failed | 125 skipped (126)
   Start at  18:34:39
   Duration  2.04s (environment 52%, transform 23%, tests 17%, import 6%, setup 1%)
```

Red phase: `npx playwright test tests/e2e/task-editor.spec.js -g 'keeps History selected and focused'` (exit 1):

```text
[... 11 lines omitted ...]
    Error: expect(locator).toHaveAttribute(expected) failed

    Locator:  locator('[data-editor-slot] .editor-panel').getByRole('tab', { name: 'History' })
    Expected: "true"
    Received: "false"
    Timeout:  5000ms
[... 26 lines omitted ...]
```

`npx vitest run tests/unit/task-editor.test.js` (exit 0):

```text
 Test Files  1 passed (1)
      Tests  126 passed (126)
   Start at  18:35:24
   Duration  15.86s (tests 86%, environment 9%, transform 3%, import 1%)
```

`npx playwright test tests/e2e/task-editor.spec.js -g 'keeps History selected and focused|opens from a row on Status|Delete task moves'` (exit 0):

```text
  ✓  1 [chromium] › tests\e2e\task-editor.spec.js:209:3 › the editor opens from a row on Status with focus on its tab, and Escape returns to the row at 390 px (4.8s)
  ✓  3 [chromium] › tests\e2e\task-editor.spec.js:97:1 › keeps History selected and focused when the first task read finishes (4.9s)
  ✓  2 [chromium] › tests\e2e\task-editor.spec.js:685:1 › Delete task moves it to the recycle bin with an Undo toast, and a deleted task opens read-only (TSK-11, BIN-6) (5.3s)
  ✓  4 [chromium] › tests\e2e\task-editor.spec.js:209:3 › the editor opens from a row on Status with focus on its tab, and Escape returns to the row at 1440 px (5.3s)

  4 passed (9.5s)
```

`npx eslint src/js/views/task-editor.js tests/unit/task-editor.test.js tests/e2e/task-editor.spec.js` (exit 0): no output.

`npm test` (exit 0):

```text
[... 5 lines omitted ...]
 Test Files  77 passed (77)
      Tests  2207 passed (2207)
   Start at  18:35:49
   Duration  25.47s (tests 49%, environment 36%, import 8%, transform 5%, worker 1%, setup 1%)

    Isolate  77 workers spawned · ~994ms startup each (spawn + environment, per file)
             at least ~9.94s faster with isolate: false — reuses workers across files instead of one per file
```

`lint-markdown check CHANGELOG.md docs/requirements.md` (exit 1):

```text
CHANGELOG.md:4:38: MD018 [valid-external-links] External link 'https://github.com/gpellicciotta/dev-guidelines/blob/main/guidelines/change-management-guidelines.md' failed validation: HTTP 404
CHANGELOG.md:47:62: MD019 [file-references-as-links] Bare file path 'core/progress.js' names no existing file; format it as a code span
CHANGELOG.md:61:83: MD019 [file-references-as-links] Repository file reference 'playwright.browsers.config.js' in prose must be formatted as markdown link [filename](path)
CHANGELOG.md:93:73: MD019 [file-references-as-links] Repository file reference 'src/js/ui/dom.js' in prose must be formatted as markdown link [filename](path)
CHANGELOG.md:102:335: MD019 [file-references-as-links] Repository file reference 'NOTICE.md' in prose must be formatted as markdown link [filename](path)
docs\requirements.md:4:36: MD018 [valid-external-links] External link 'https://github.com/gpellicciotta/todos/blob/main/docs/specs/rest-api-spec.md' failed validation: HTTP 404
docs\requirements.md:326:74: MD018 [valid-external-links] External link 'https://github.com/gpellicciotta/family-portal' failed validation: HTTP 404
**[WARN]**  Found 7 lint issues across 2 files.
**[ERROR]** Finished lint-markdown check in 1.2s with status: failed
```
