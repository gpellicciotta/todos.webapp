## Walkthrough & Validation

### Merge verification

`npm test` (exit 0):

```text

> todos-webapp@1.0.1-pre test
> vitest run


 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0345-let-connected-users-copy-create-rotate-and-remove


 Test Files  87 passed (87)
      Tests  2368 passed (2368)
   Start at  09:35:25
   Duration  75.22s (tests 52%, environment 36%, import 7%, transform 3%, worker 1%, setup 1%)

    Isolate  87 workers spawned · ~3.09s startup each (spawn + environment, per file)
             at least ~35.32s faster with isolate: false — reuses workers across files instead of one per file
```

`npx playwright test tests/e2e/calendar-feed.spec.js tests/e2e/wireframes.spec.js` (exit 0):

```text
[... 11 lines omitted ...]
(node:14024) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:16372) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:14660) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:38256) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:14024) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✓   4 [chromium] › tests\e2e\wireframes.spec.js:91:3 › all-tasks draws every state on a phone and a desktop, in light and dark (5.0s)
  ✓   1 [chromium] › tests\e2e\calendar-feed.spec.js:8:3 › manages both calendar feeds at 390px (10.1s)
  ✓   5 [chromium] › tests\e2e\wireframes.spec.js:91:3 › user-menu draws every state on a phone and a desktop, in light and dark (5.2s)
  ✓   2 [chromium] › tests\e2e\wireframes.spec.js:91:3 › first-launch draws every state on a phone and a desktop, in light and dark (10.2s)
  ✓   3 [chromium] › tests\e2e\calendar-feed.spec.js:8:3 › manages both calendar feeds at 1280px (12.1s)
  ✓   6 [chromium] › tests\e2e\wireframes.spec.js:91:3 › view-options draws every state on a phone and a desktop, in light and dark (3.2s)
  ✓   9 [chromium] › tests\e2e\wireframes.spec.js:91:3 › lists-many draws every state on a phone and a desktop, in light and dark (3.9s)
  ✓  10 [chromium] › tests\e2e\wireframes.spec.js:91:3 › lists-find draws every state on a phone and a desktop, in light and dark (3.2s)
  ✓   7 [chromium] › tests\e2e\wireframes.spec.js:91:3 › lists draws every state on a phone and a desktop, in light and dark (7.3s)
  ✓  12 [chromium] › tests\e2e\wireframes.spec.js:91:3 › task-editor-notes draws every state on a phone and a desktop, in light and dark (2.5s)
  ✓   8 [chromium] › tests\e2e\wireframes.spec.js:91:3 › list draws every state on a phone and a desktop, in light and dark (8.5s)
  ✓  13 [chromium] › tests\e2e\wireframes.spec.js:91:3 › task-editor-configuration draws every state on a phone and a desktop, in light and dark (3.5s)
  ✓  14 [chromium] › tests\e2e\wireframes.spec.js:91:3 › task-editor-history draws every state on a phone and a desktop, in light and dark (2.8s)
  ✓  17 [chromium] › tests\e2e\wireframes.spec.js:91:3 › list-editor draws every state on a phone and a desktop, in light and dark (3.3s)
  ✓  15 [chromium] › tests\e2e\wireframes.spec.js:91:3 › quick-log draws every state on a phone and a desktop, in light and dark (6.2s)
  ✓  11 [chromium] › tests\e2e\wireframes.spec.js:91:3 › task-editor draws every state on a phone and a desktop, in light and dark (10.3s)
  ✓  18 [chromium] › tests\e2e\wireframes.spec.js:91:3 › recycle-bin draws every state on a phone and a desktop, in light and dark (2.9s)
  ✓  20 [chromium] › tests\e2e\wireframes.spec.js:91:3 › help draws every state on a phone and a desktop, in light and dark (3.0s)
  ✓  21 [chromium] › tests\e2e\wireframes.spec.js:91:3 › sync-log draws every state on a phone and a desktop, in light and dark (3.6s)
  ✓  19 [chromium] › tests\e2e\wireframes.spec.js:91:3 › settings draws every state on a phone and a desktop, in light and dark (6.5s)
  ✓  22 [chromium] › tests\e2e\wireframes.spec.js:91:3 › connect draws every state on a phone and a desktop, in light and dark (4.1s)
  ✓  23 [chromium] › tests\e2e\wireframes.spec.js:91:3 › import draws every state on a phone and a desktop, in light and dark (2.7s)
  ✓  25 [chromium] › tests\e2e\wireframes.spec.js:122:1 › the page itself fits a phone and a desktop, and its size switch shows one preview (2.9s)
  ✓  16 [chromium] › tests\e2e\wireframes.spec.js:91:3 › foods draws every state on a phone and a desktop, in light and dark (15.8s)
  ✓  24 [chromium] › tests\e2e\wireframes.spec.js:91:3 › nav-rail draws every state on a phone and a desktop, in light and dark (5.2s)
  ✓  26 [chromium] › tests\e2e\wireframes.spec.js:139:1 › a link to a screen shows the top of the page on a desktop, and the screen itself on a phone (2.5s)
  ✓  27 [chromium] › tests\e2e\wireframes.spec.js:155:1 › links and tabs inside a preview move between the screens, like the app (3.0s)

  27 passed (1.1m)
```

`npm run lint` (exit 0):

```text

> todos-webapp@1.0.1-pre lint
> eslint .
```

`npm run check:sw` (exit 0):

```text

> todos-webapp@1.0.1-pre check:sw
> node scripts/check-sw-version.mjs

OK: 177 precached files match VERSION 2026-12-02.6.
```

`plan tasks validate T0345 --completion --verbose` (exit 0):

```text
Resolved worktree root: C:\Dev-Projects\todos.webapp\.plan
Task files being validated:
- **    OK** [T0345-let-connected-users-copy-create-rotate-and-remove.md]

All 1 task file passed validation.
```


`npx vitest run tests/unit/calendar-feed.test.js` (exit 1, before implementation):

```text
 ❯ tests/unit/calendar-feed.test.js (0 test)

⎯⎯⎯⎯⎯⎯ Failed Suites 1 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/unit/calendar-feed.test.js [ tests/unit/calendar-feed.test.js ]
Error: Failed to resolve import "../../src/js/views/calendar-feed.js" from "tests/unit/calendar-feed.test.js". Does the file exist?
  Plugin: vite:import-analysis
[... 16 lines omitted ...]
 Test Files  1 failed (1)
      Tests  no tests
```

`npx playwright test tests/e2e/calendar-feed.spec.js --workers=1 --timeout=10000` (exit 1, before implementation):

```text
    Error: expect(locator).toBeVisible() failed

    Locator: locator('#settings-calendar-feed').locator('..').getByText('Calendar feed')
    Expected: visible
    Timeout: 5000ms
    Error: element(s) not found
```

`lint-markdown check CHANGELOG.md docs/requirements.md docs/specs/ui-design.md` (exit 1; pre-existing references):

```text
CHANGELOG.md:4:38: MD018 [valid-external-links] External link 'https://github.com/gpellicciotta/dev-guidelines/blob/main/guidelines/change-management-guidelines.md' failed validation: HTTP 404
CHANGELOG.md:76:62: MD019 [file-references-as-links] Bare file path 'core/progress.js' names no existing file; format it as a code span
CHANGELOG.md:90:83: MD019 [file-references-as-links] Repository file reference 'playwright.browsers.config.js' in prose must be formatted as markdown link [filename](path)
CHANGELOG.md:122:73: MD019 [file-references-as-links] Repository file reference 'src/js/ui/dom.js' in prose must be formatted as markdown link [filename](path)
CHANGELOG.md:131:335: MD019 [file-references-as-links] Repository file reference 'NOTICE.md' in prose must be formatted as markdown link [filename](path)
docs\requirements.md:4:36: MD018 [valid-external-links] External link 'https://github.com/gpellicciotta/todos/blob/main/docs/specs/rest-api-spec.md' failed validation: HTTP 429
docs\requirements.md:341:74: MD018 [valid-external-links] External link 'https://github.com/gpellicciotta/family-portal' failed validation: HTTP 404
**[WARN]**  Found 7 lint issues across 3 files.
**[ERROR]** Finished lint-markdown check in 1.2s with status: failed
```

+`npm test` (exit 0):

```text

> todos-webapp@1.0.1-pre test
> vitest run


 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0345-let-connected-users-copy-create-rotate-and-remove


 Test Files  86 passed (86)
      Tests  2320 passed (2320)
   Start at  00:45:28
   Duration  55.51s (tests 51%, environment 39%, import 7%, transform 2%, worker 1%, setup 1%)

    Isolate  86 workers spawned · ~2.49s startup each (spawn + environment, per file)
             at least ~28.11s faster with isolate: false — reuses workers across files instead of one per file
```

+`npx playwright test tests/e2e/calendar-feed.spec.js tests/e2e/wireframes.spec.js` (exit 0):

```text
[... 11 lines omitted ...]
(node:35196) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:12532) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:22464) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:29020) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:35196) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✓   3 [chromium] › tests\e2e\wireframes.spec.js:91:3 › first-launch draws every state on a phone and a desktop, in light and dark (6.0s)
  ✓   4 [chromium] › tests\e2e\wireframes.spec.js:91:3 › all-tasks draws every state on a phone and a desktop, in light and dark (7.2s)
  ✓   1 [chromium] › tests\e2e\calendar-feed.spec.js:8:3 › manages both calendar feeds at 1280px (8.9s)
  ✓   2 [chromium] › tests\e2e\calendar-feed.spec.js:8:3 › manages both calendar feeds at 390px (9.8s)
  ✓   5 [chromium] › tests\e2e\wireframes.spec.js:91:3 › user-menu draws every state on a phone and a desktop, in light and dark (4.9s)
  ✓   7 [chromium] › tests\e2e\wireframes.spec.js:91:3 › view-options draws every state on a phone and a desktop, in light and dark (4.5s)
  ✓   8 [chromium] › tests\e2e\wireframes.spec.js:91:3 › lists draws every state on a phone and a desktop, in light and dark (3.5s)
  ✓   9 [chromium] › tests\e2e\wireframes.spec.js:91:3 › lists-many draws every state on a phone and a desktop, in light and dark (3.0s)
  ✓  10 [chromium] › tests\e2e\wireframes.spec.js:91:3 › lists-find draws every state on a phone and a desktop, in light and dark (2.5s)
  ✓   6 [chromium] › tests\e2e\wireframes.spec.js:91:3 › list draws every state on a phone and a desktop, in light and dark (7.7s)
  ✓  12 [chromium] › tests\e2e\wireframes.spec.js:91:3 › task-editor-notes draws every state on a phone and a desktop, in light and dark (4.5s)
  ✓  13 [chromium] › tests\e2e\wireframes.spec.js:91:3 › task-editor-configuration draws every state on a phone and a desktop, in light and dark (3.9s)
  ✓  14 [chromium] › tests\e2e\wireframes.spec.js:91:3 › task-editor-history draws every state on a phone and a desktop, in light and dark (4.0s)
  ✓  11 [chromium] › tests\e2e\wireframes.spec.js:91:3 › task-editor draws every state on a phone and a desktop, in light and dark (6.9s)
  ✓  17 [chromium] › tests\e2e\wireframes.spec.js:91:3 › list-editor draws every state on a phone and a desktop, in light and dark (6.3s)
  ✓  15 [chromium] › tests\e2e\wireframes.spec.js:91:3 › quick-log draws every state on a phone and a desktop, in light and dark (8.6s)
  ✓  20 [chromium] › tests\e2e\wireframes.spec.js:91:3 › help draws every state on a phone and a desktop, in light and dark (3.8s)
  ✓  19 [chromium] › tests\e2e\wireframes.spec.js:91:3 › settings draws every state on a phone and a desktop, in light and dark (5.5s)
  ✓  18 [chromium] › tests\e2e\wireframes.spec.js:91:3 › recycle-bin draws every state on a phone and a desktop, in light and dark (11.6s)
  ✓  22 [chromium] › tests\e2e\wireframes.spec.js:91:3 › connect draws every state on a phone and a desktop, in light and dark (4.7s)
  ✓  21 [chromium] › tests\e2e\wireframes.spec.js:91:3 › sync-log draws every state on a phone and a desktop, in light and dark (8.2s)
  ✓  23 [chromium] › tests\e2e\wireframes.spec.js:91:3 › import draws every state on a phone and a desktop, in light and dark (7.0s)
  ✓  24 [chromium] › tests\e2e\wireframes.spec.js:91:3 › nav-rail draws every state on a phone and a desktop, in light and dark (4.4s)
  ✓  25 [chromium] › tests\e2e\wireframes.spec.js:122:1 › the page itself fits a phone and a desktop, and its size switch shows one preview (2.3s)
  ✓  26 [chromium] › tests\e2e\wireframes.spec.js:139:1 › a link to a screen shows the top of the page on a desktop, and the screen itself on a phone (2.7s)
  ✓  16 [chromium] › tests\e2e\wireframes.spec.js:91:3 › foods draws every state on a phone and a desktop, in light and dark (23.8s)
  ✓  27 [chromium] › tests\e2e\wireframes.spec.js:155:1 › links and tabs inside a preview move between the screens, like the app (2.7s)

  27 passed (52.8s)
```

`npx vitest run tests/unit/calendar-feed.test.js` (exit 0):

```text

 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0345-let-connected-users-copy-create-rotate-and-remove


 Test Files  1 passed (1)
      Tests  9 passed (9)
   Start at  00:46:36
   Duration  1.36s (environment 76%, tests 9%, transform 8%, import 6%, setup 1%, worker 1%)
```

`npm run lint` (exit 0):

```text

> todos-webapp@1.0.1-pre lint
> eslint .
```

`npm run check:sw` (exit 0):

```text

> todos-webapp@1.0.1-pre check:sw
> node scripts/check-sw-version.mjs

OK: 176 precached files match VERSION 2026-12-02.2.
```


