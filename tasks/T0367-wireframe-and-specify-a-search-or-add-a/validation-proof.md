## Walkthrough & Validation

### Key Changes
- The Lists wireframes use one Search or add a list bar: the task and food add bar, with Sort after Add.
- Finding a list gained a Taken name state: Add disabled and "A list named "Home" exists." on the info line.
- Compact layouts keep the Lists info line, since Lists has no View options panel to hold Reset.
  The one CSS rule is inert in the app until T0368, since the app's find block has no `.add-bar` yet.
- ui-design.md no longer contradicts itself about the empty Lists screen.

### Red Phase
Codex's first draft nested the add bar inside the find bar, so Add wrapped under the field.
`npx playwright test tests/e2e/wireframes.spec.js -g "search and add bar"` exited 1 before the fix:
```text
    Error: Expected lists/rows Phone preview: field and Add within 2px, got 892.75px vs 940.75px (delta 48px).
```

`npx vitest run tests/unit/wireframes.test.js` exited 1 before the Taken name state existed:
```text
 FAIL  tests/unit/wireframes.test.js > the UI wireframe page > specifies the Lists search and add bar without a
floating action
AssertionError: expected '<!doctype html>\n<html lang="en">\n<h…' to contain 'state(\'taken\', \'Taken name\')'
```

With the compact info-line rule stashed, the same e2e test exited 1:
```text
    Error: expect(locator).toBeVisible() failed
    Expected: visible
    Received: hidden
  1 failed
```

### Green Phase, After Merging Main With T0363 and T0361
`npx vitest run tests/unit/wireframes.test.js` (exit 0):
```text
 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0367-wireframe-and-specify-a-search-or-add-a


 Test Files  1 passed (1)
      Tests  9 passed (9)
   Start at  00:10:24
   Duration  267ms (tests 52%, transform 15%, import 14%, setup 12%, worker 6%)
```

`npx playwright test tests/e2e/wireframes.spec.js --reporter=line` (exit 0):
```text
[... 69 lines omitted ...]
[32/33] [chromium] › tests\e2e\wireframes.spec.js:275:1 › the inbox fills the main column as a view of its own, which the bell opens
[33/33] [chromium] › tests\e2e\wireframes.spec.js:323:1 › the broadcast bar spans the screen under the top bar, with the most severe broadcast and View all for several
  33 passed (28.2s)
```

`npm run lint` (exit 0):
```text
> todos-webapp@1.2.0-pre lint
> eslint .
```

`npm run check:sw` (exit 0), after bumping VERSION for views.css:
```text
> todos-webapp@1.2.0-pre check:sw
> node scripts/check-sw-version.mjs

OK: 178 precached files match VERSION 2026-12-04.1.
```

`lint-markdown check docs/requirements.md docs/specs/ui-design.md docs/specs/visual-style-guide.md CHANGELOG.md` (exit 1).
All eight issues predate this task; the support.webapp link resolves from the primary checkout, not the worktree.
```text
CHANGELOG.md:4:38: MD018 [valid-external-links] External link 'https://github.com/gpellicciotta/dev-guidelines/blob/main/guidelines/change-management-guidelines.md' failed validation: HTTP 429
CHANGELOG.md:101:62: MD019 [file-references-as-links] Bare file path 'core/progress.js' names no existing file; format it as a code span
CHANGELOG.md:115:83: MD019 [file-references-as-links] Repository file reference 'playwright.browsers.config.js' in prose must be formatted as markdown link [filename](path)
CHANGELOG.md:147:73: MD019 [file-references-as-links] Repository file reference 'src/js/ui/dom.js' in prose must be formatted as markdown link [filename](path)
CHANGELOG.md:156:335: MD019 [file-references-as-links] Repository file reference 'NOTICE.md' in prose must be formatted as markdown link [filename](path)
docs\requirements.md:4:36: MD018 [valid-external-links] External link 'https://github.com/gpellicciotta/todos/blob/main/docs/specs/rest-api-spec.md' failed validation: HTTP 404
docs\requirements.md:348:74: MD018 [valid-external-links] External link 'https://github.com/gpellicciotta/family-portal' failed validation: HTTP 404
docs\specs\visual-style-guide.md:9:72: MD014 [valid-relative-links] Relative link '../../../support.webapp/README.md' does not resolve to an existing file on disk
**[WARN]**  Found 8 lint issues across 4 files.
**[ERROR]** Finished lint-markdown check in 1.2s with status: failed
```

### Screenshots
Each state at 390 and 1280 px, light and dark, captured from the preview frames with no console errors, page errors, or failed requests.
- Before: `before-lists-rows-*`, `before-lists-many-many-*`, `before-lists-find-none-*`.
- After: the same states plus `after-lists-find-taken-*`.
- [after-lists-rows-1280-light.png](after-lists-rows-1280-light.png), [after-lists-find-taken-390-dark.png](after-lists-find-taken-390-dark.png), [after-lists-find-none-390-light.png](after-lists-find-none-390-light.png).


### Sort preview follow-up

Browser check at 390 and 1280 px. The menu closes after selection, reopening
shows the current choice, the rows change order, and Reset restores Manual order.

`$env:E2E_PORT=8762; npx playwright test tests/e2e/wireframes.spec.js -g 'Lists Sort wireframe|Lists wireframes' --workers=1` (exit 0)

```text
  ok 1 [chromium] › tests\e2e\wireframes.spec.js:12:1 › Lists Sort wireframe opens the menu and previews each order (4.5s)
  ok 2 [chromium] › tests\e2e\wireframes.spec.js:48:1 › Lists wireframes show a search and add bar with Add and Sort on the field line (2.0s)

  2 passed (8.4s)
```

`npx vitest run tests/unit/wireframes.test.js` (exit 0)

```text
 [... 1 lines omitted ...]

 Test Files  1 passed (1)
      Tests  9 passed (9)
   Start at  07:47:39
   Duration  384ms (tests 49%, transform 22%, import 13%, worker 5%)
```

The [review page](review.html) links the menu screenshots for both widths and themes.


### Completion retry

`$env:E2E_PORT=8767; npx playwright test tests/e2e/wireframes.spec.js --workers=2` (exit 0)

```text
[... 40 lines omitted ...]
ok 33 [chromium] › tests\e2e\wireframes.spec.js:311:1 › the inbox fills the main column as a view of its own, which the bell opens (3.8s)
  ok 32 [chromium] › tests\e2e\wireframes.spec.js:260:1 › the task editor header names the task beside Close in one line over its status, on every tab (6.6s)
  ok 34 [chromium] › tests\e2e\wireframes.spec.js:359:1 › the broadcast bar spans the screen under the top bar, with the most severe broadcast and View all for several (4.0s)

  34 passed (42.7s)
```

`npx vitest run tests/unit/wireframes.test.js` (exit 0)

```text
 Test Files  1 passed (1)
      Tests  9 passed (9)
   Start at  08:20:12
   Duration  355ms (tests 46%, transform 19%, import 14%, setup 13%, worker 8%)
```

`npm run lint` and `npm run check:sw` (exit 0)

```text
> todos-webapp@1.2.0-pre lint
> eslint .

> todos-webapp@1.2.0-pre check:sw
> node scripts/check-sw-version.mjs

OK: 178 precached files match VERSION 2026-12-04.1.
```


### Verification after merging main

`$env:E2E_PORT=8768; npx playwright test tests/e2e/wireframes.spec.js --workers=2` (exit 0)

```text
[... 43 lines omitted ...]
  ok 35 [chromium] › tests\e2e\wireframes.spec.js:384:1 › the broadcast bar spans the screen under the top bar, with the most severe broadcast and View all for several (3.8s)

  35 passed (37.3s)
```

`npx vitest run tests/unit/wireframes.test.js` (exit 0)

```text
[... 3 lines omitted ...]
 Test Files  1 passed (1)
      Tests  10 passed (10)
   Start at  08:29:01
   Duration  344ms (tests 41%, transform 30%, import 13%, setup 10%, worker 6%)
```

`npm run check:sw` (exit 0)

```text
> todos-webapp@1.2.0-pre check:sw
> node scripts/check-sw-version.mjs

OK: 178 precached files match VERSION 2026-12-04.5.
```
