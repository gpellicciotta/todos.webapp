## Walkthrough & Validation

### Key Changes
- Added `DIG-1` through `DIG-6` and updated `SYN-13` in `docs/requirements.md`.
- Added the `Daily email digest` section to `docs/design/ui-wireframes.html` in `local`, `connected` (off), and `digest-on` (on) states, with `disabled` field support.
- Specified placement, local-mode link, `Send around` native time input (`07:30`), `Time zone` IANA input, and unprefixed `timezone` sync requirement in `docs/specs/ui-design.md`.
- Added a `Docs:` bullet under `v1.2.0-pre` in `CHANGELOG.md`.

### Screenshots
- Before (connected):
  - [before-settings-connected-390-light.png](before-settings-connected-390-light.png)
  - [before-settings-connected-1280-light.png](before-settings-connected-1280-light.png)
  - [before-settings-connected-390-dark.png](before-settings-connected-390-dark.png)
  - [before-settings-connected-1280-dark.png](before-settings-connected-1280-dark.png)
- After (digest on):
  - [after-settings-digest-on-390-light.png](after-settings-digest-on-390-light.png)
  - [after-settings-digest-on-1280-light.png](after-settings-digest-on-1280-light.png)
  - [after-settings-digest-on-390-dark.png](after-settings-digest-on-390-dark.png)
  - [after-settings-digest-on-1280-dark.png](after-settings-digest-on-1280-dark.png)
- After (connected, digest off):
  - [after-settings-connected-390-light.png](after-settings-connected-390-light.png)
  - [after-settings-connected-1280-light.png](after-settings-connected-1280-light.png)
  - [after-settings-connected-390-dark.png](after-settings-connected-390-dark.png)
  - [after-settings-connected-1280-dark.png](after-settings-connected-1280-dark.png)
- After (local):
  - [after-settings-local-390-light.png](after-settings-local-390-light.png)
  - [after-settings-local-1280-light.png](after-settings-local-1280-light.png)
  - [after-settings-local-390-dark.png](after-settings-local-390-dark.png)
  - [after-settings-local-1280-dark.png](after-settings-local-1280-dark.png)

### Verification Output

Command: `& "C:\Dev-Projects\todos.webapp\node_modules\.bin\vitest.cmd" run tests/unit/wireframes.test.js`
Exit code: `0`
```text
 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0391-wireframe-and-specify-the-daily-email-digest-section


 Test Files  1 passed (1)
      Tests  13 passed (13)
   Start at  23:02:38
   Duration  347ms (tests 43%, transform 37%, import 9%, setup 7%, worker 4%)
```

Command: `$env:NO_PROXY="127.0.0.1,localhost"; $env:E2E_PORT="18791"; & "C:\Dev-Projects\todos.webapp\node_modules\.bin\playwright.cmd" test tests/e2e/wireframes.spec.js -g "settings|connect|import|utility views|ended and empty-list"`
Exit code: `0`
```text
Running 5 tests using 4 workers

  ok 1 [chromium] › tests\e2e\wireframes.spec.js:646:1 › shows ended and empty-list choices in their review states (2.2s)
  ok 2 [chromium] › tests\e2e\wireframes.spec.js:668:3 › connect draws every state on a phone and a desktop, in light and dark (2.7s)
  ok 3 [chromium] › tests\e2e\wireframes.spec.js:668:3 › settings draws every state on a phone and a desktop, in light and dark (4.0s)
  ok 5 [chromium] › tests\e2e\wireframes.spec.js:668:3 › import draws every state on a phone and a desktop, in light and dark (1.9s)
  ok 4 [chromium] › tests\e2e\wireframes.spec.js:621:1 › utility views provide an aligned close control (5.5s)

  5 passed (8.3s)
```

Command: `lint-markdown check docs/specs/ui-design.md`
Exit code: `0`
```text
All 1 markdown files passed linting.
```

Command: `lint-markdown check docs/requirements.md docs/specs/ui-design.md CHANGELOG.md`
Exit code: `1` (pre-existing issues on untouched lines only: 404 private repo URLs on `docs/requirements.md` lines 7 and 386, and historical entries on `CHANGELOG.md` lines 4, 126, 140, 172, 181; 0 issues in added or edited lines)
```text
CHANGELOG.md:4:38: MD018 [valid-external-links] External link 'https://github.com/gpellicciotta/dev-guidelines/blob/main/guidelines/change-management-guidelines.md' failed validation: HTTP 404
CHANGELOG.md:126:62: MD019 [file-references-as-links] Bare file path 'core/progress.js' names no existing file; format it as a code span
CHANGELOG.md:140:83: MD019 [file-references-as-links] Repository file reference 'playwright.browsers.config.js' in prose must be formatted as markdown link [filename](path)
CHANGELOG.md:172:73: MD019 [file-references-as-links] Repository file reference 'src/js/ui/dom.js' in prose must be formatted as markdown link [filename](path)
CHANGELOG.md:181:335: MD019 [file-references-as-links] Repository file reference 'NOTICE.md' in prose must be formatted as markdown link [filename](path)
docs\requirements.md:7:36: MD018 [valid-external-links] External link 'https://github.com/gpellicciotta/todos/blob/main/docs/specs/rest-api-spec.md' failed validation: HTTP 404
docs\requirements.md:386:74: MD018 [valid-external-links] External link 'https://github.com/gpellicciotta/family-portal' failed validation: HTTP 404
**[WARN]**  Found 7 lint issues across 3 files.
**[ERROR]** Finished lint-markdown check in 1.2s with status: failed
```
