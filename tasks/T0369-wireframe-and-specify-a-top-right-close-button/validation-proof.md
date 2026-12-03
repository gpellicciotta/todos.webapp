## Walkthrough & Validation

`npx vitest run tests/unit/wireframes.test.js` (red phase, exit 1):
```text
 FAIL  tests/unit/wireframes.test.js > the UI wireframe page > defines close controls only for the five utility view types
AssertionError: expected '<!doctype html>\n<html lang="en">\n<h…' to contain 'Close Settings'
```

`npx playwright test tests/e2e/wireframes.spec.js --grep 'utility views provide' --reporter=line` (red phase, exit 1):
```text
    Error: expect(locator).toBeVisible() failed

    Locator: locator('iframe[title="Phone preview"]').contentFrame().getByRole('button', { name: 'Close Settings' })
    Expected: visible
    Timeout: 5000ms
    Error: element(s) not found
```

`npx vitest run tests/unit/wireframes.test.js` (exit 0):
```text
 Test Files  1 passed (1)
      Tests  9 passed (9)
```

`npx playwright test tests/e2e/wireframes.spec.js` (exit 0):
```text
  33 passed (26.7s)
```

`npm run lint` (exit 0):
```text
> todos-webapp@1.2.0-pre lint
> eslint .
```

`npm run check:sw` (exit 0):
```text
> todos-webapp@1.2.0-pre check:sw
> node scripts/check-sw-version.mjs

OK: 178 precached files match VERSION 2026-12-03.22.
```

`lint-markdown check docs/requirements.md docs/specs/ui-design.md docs/specs/visual-style-guide.md CHANGELOG.md` (exit 1):
```text
CHANGELOG.md:4:38: MD018 [valid-external-links] External link 'https://github.com/gpellicciotta/dev-guidelines/blob/main/guidelines/change-management-guidelines.md' failed validation: HTTP 404
CHANGELOG.md:102:62: MD019 [file-references-as-links] Bare file path 'core/progress.js' names no existing file; format it as a code span
CHANGELOG.md:116:83: MD019 [file-references-as-links] Repository file reference 'playwright.browsers.config.js' in prose must be formatted as markdown link [filename](path)
CHANGELOG.md:148:73: MD019 [file-references-as-links] Repository file reference 'src/js/ui/dom.js' in prose must be formatted as markdown link [filename](path)
CHANGELOG.md:157:335: MD019 [file-references-as-links] Repository file reference 'NOTICE.md' in prose must be formatted as markdown link [filename](path)
docs\requirements.md:7:36: MD018 [valid-external-links] External link 'https://github.com/gpellicciotta/todos/blob/main/docs/specs/rest-api-spec.md' failed validation: HTTP 429
docs\requirements.md:351:74: MD018 [valid-external-links] External link 'https://github.com/gpellicciotta/family-portal' failed validation: HTTP 404
docs\specs\visual-style-guide.md:9:72: MD014 [valid-relative-links] Relative link '../../../support.webapp/README.md' does not resolve to an existing file on disk
**[WARN]**  Found 8 lint issues across 4 files.
**[ERROR]** Finished lint-markdown check in 1.2s with status: failed
```
