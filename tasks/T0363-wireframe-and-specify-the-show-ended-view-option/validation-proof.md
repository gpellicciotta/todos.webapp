## Walkthrough & Validation

Before implementation, `npx playwright test tests/e2e/wireframes.spec.js -g 'shows ended and empty-list choices'` exited 1:
```text
    Error: expect(locator).not.toBeChecked() failed

    Locator: locator('iframe[title="Phone preview"]').contentFrame().getByLabel('Show ended')
    Expected: not checked
    Timeout: 5000ms
    Error: element(s) not found
```

`npx vitest run tests/unit/wireframes.test.js` (exit 0):
```text
 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0363-wireframe-and-specify-the-show-ended-view-option


 Test Files  1 passed (1)
      Tests  8 passed (8)
   Start at  23:49:27
   Duration  424ms (tests 46%, import 18%, transform 17%, setup 11%, worker 8%)
```

`npx playwright test tests/e2e/wireframes.spec.js` (exit 0):
```text
[... 49 lines omitted ...]
  32 passed (31.2s)
```

`npm run lint` (exit 0):
```text
> todos-webapp@1.2.0-pre lint
> eslint .
```

`lint-markdown check docs/requirements.md docs/specs/ui-design.md CHANGELOG.md` (exit 1):
```text
CHANGELOG.md:4:38: MD018 [valid-external-links] External link 'https://github.com/gpellicciotta/dev-guidelines/blob/main/guidelines/change-management-guidelines.md' failed validation: HTTP 404
CHANGELOG.md:100:62: MD019 [file-references-as-links] Bare file path 'core/progress.js' names no existing file; format it as a code span
CHANGELOG.md:114:83: MD019 [file-references-as-links] Repository file reference 'playwright.browsers.config.js' in prose must be formatted as markdown link [filename](path)
CHANGELOG.md:146:73: MD019 [file-references-as-links] Repository file reference 'src/js/ui/dom.js' in prose must be formatted as markdown link [filename](path)
CHANGELOG.md:155:335: MD019 [file-references-as-links] Repository file reference 'NOTICE.md' in prose must be formatted as markdown link [filename](path)
docs\requirements.md:4:36: MD018 [valid-external-links] External link 'https://github.com/gpellicciotta/todos/blob/main/docs/specs/rest-api-spec.md' failed validation: HTTP 429
docs\requirements.md:348:74: MD018 [valid-external-links] External link 'https://github.com/gpellicciotta/family-portal' failed validation: HTTP 404
**[WARN]**  Found 7 lint issues across 3 files.
**[ERROR]** Finished lint-markdown check in 0.9s with status: failed
```
