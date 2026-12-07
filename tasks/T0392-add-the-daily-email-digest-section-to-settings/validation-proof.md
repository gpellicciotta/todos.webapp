## Walkthrough & Validation

### Key Changes
- Added `todos.daily-digest` and unprefixed `timezone` to `SYNCED_SETTINGS` with validated readers/writers in `src/js/core/preferences.js`.
- Extended `NAME_RULE` in `src/js/sync/settings.js` to accept unprefixed `timezone` alongside `todos.*` keys.
- Added validation and import support for `todos.daily-digest` and `timezone` in `src/js/core/backup-settings.js`.
- Added the connected-only `Daily email digest` section (`#settings-daily-digest`) to `src/js/views/settings.js`, matching T0391's approved wireframe and `docs/specs/ui-design.md`.
- Bumped `VERSION` in `src/service-worker.js` to `2026-12-07.5` and updated `scripts/sw-precache-hashes.json`.
- Updated `docs/specs/backup-format.md`, `docs/tutorial/getting-started.md`, `docs/tutorial/faq.md`, and `CHANGELOG.md`.

### Screenshots
- Before (connected):
  - [before-settings-connected-390-light.png](before-settings-connected-390-light.png)
  - [before-settings-connected-390-dark.png](before-settings-connected-390-dark.png)
  - [before-settings-connected-1280-light.png](before-settings-connected-1280-light.png)
  - [before-settings-connected-1280-dark.png](before-settings-connected-1280-dark.png)
- After (digest on):
  - [after-settings-digest-on-390-light.png](after-settings-digest-on-390-light.png)
  - [after-settings-digest-on-390-dark.png](after-settings-digest-on-390-dark.png)
  - [after-settings-digest-on-1280-light.png](after-settings-digest-on-1280-light.png)
  - [after-settings-digest-on-1280-dark.png](after-settings-digest-on-1280-dark.png)
- After (connected, digest off):
  - [after-settings-connected-off-390-light.png](after-settings-connected-off-390-light.png)
  - [after-settings-connected-off-390-dark.png](after-settings-connected-off-390-dark.png)
  - [after-settings-connected-off-1280-light.png](after-settings-connected-off-1280-light.png)
  - [after-settings-connected-off-1280-dark.png](after-settings-connected-off-1280-dark.png)
- After (local):
  - [after-settings-local-390-light.png](after-settings-local-390-light.png)
  - [after-settings-local-390-dark.png](after-settings-local-390-dark.png)
  - [after-settings-local-1280-light.png](after-settings-local-1280-light.png)
  - [after-settings-local-1280-dark.png](after-settings-local-1280-dark.png)

### Red-Phase Proof

Command: `& "C:\Dev-Projects\todos.webapp\node_modules\.bin\vitest.cmd" run tests/unit/preferences.test.js tests/unit/settings-sync.test.js tests/unit/backup-settings.test.js tests/unit/settings.test.js`
Exit code: `1`
```text
 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0392-add-the-daily-email-digest-section-to-settings

 ❯ tests/unit/preferences.test.js (24 tests | 4 failed) 52ms
 ❯ tests/unit/settings-sync.test.js (19 tests | 3 failed) 241ms
 ❯ tests/unit/backup-settings.test.js (5 tests | 1 failed) 54ms
 ❯ tests/unit/settings.test.js (70 tests | 6 failed) 1223ms
[... 195 lines omitted ...]
 Test Files  4 failed (4)
      Tests  14 failed | 104 passed (118)
   Start at  11:46:26
   Duration  3.24s (environment 33%, transform 31%, tests 26%, import 10%, setup 1%, worker 1%)
```

Command: `$env:NO_PROXY="127.0.0.1,localhost"; $env:E2E_PORT="18792"; & "C:\Dev-Projects\todos.webapp\node_modules\.bin\playwright.cmd" test tests/e2e/daily-digest.spec.js`
Exit code: `1`
```text
Running 4 tests using 4 workers

  x  1 [chromium] › tests\e2e\daily-digest.spec.js:64:3 › shows local connect hint with no requests at 390px (7.1s)
  x  2 [chromium] › tests\e2e\daily-digest.spec.js:64:3 › shows local connect hint with no requests at 1280px (7.4s)
  x  4 [chromium] › tests\e2e\daily-digest.spec.js:89:3 › configures, validates, syncs, and persists the daily email digest at 390px (7.7s)
  x  3 [chromium] › tests\e2e\daily-digest.spec.js:89:3 › configures, validates, syncs, and persists the daily email digest at 1280px (8.2s)
[... 94 lines omitted ...]
  4 failed
    [chromium] › tests\e2e\daily-digest.spec.js:64:3 › shows local connect hint with no requests at 390px 
    [chromium] › tests\e2e\daily-digest.spec.js:89:3 › configures, validates, syncs, and persists the daily email digest at 390px 
    [chromium] › tests\e2e\daily-digest.spec.js:64:3 › shows local connect hint with no requests at 1280px 
    [chromium] › tests\e2e\daily-digest.spec.js:89:3 › configures, validates, syncs, and persists the daily email digest at 1280px 
```

### Green-Phase Verification

Command: `& "C:\Dev-Projects\todos.webapp\node_modules\.bin\vitest.cmd" run`
Exit code: `0`
```text
 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0392-add-the-daily-email-digest-section-to-settings


 Test Files  88 passed (88)
      Tests  2506 passed (2506)
   Start at  11:49:42
   Duration  29.41s (tests 51%, environment 36%, import 8%, transform 4%, worker 1%, setup 1%)
```

Command: `$env:NO_PROXY="127.0.0.1,localhost"; $env:E2E_PORT="18792"; & "C:\Dev-Projects\todos.webapp\node_modules\.bin\playwright.cmd" test tests/e2e/daily-digest.spec.js tests/e2e/bin-settings.spec.js tests/e2e/settings-sync.spec.js tests/e2e/calendar-feed.spec.js tests/e2e/help.spec.js tests/e2e/shell.spec.js`
Exit code: `0`
```text
Running 68 tests using 4 workers
[... 58 lines omitted ...]
  ok 14 [chromium] › tests\e2e\daily-digest.spec.js:64:3 › shows local connect hint with no requests at 390px (1.8s)
  ok 15 [chromium] › tests\e2e\daily-digest.spec.js:64:3 › shows local connect hint with no requests at 1280px (2.4s)
  ok 13 [chromium] › tests\e2e\daily-digest.spec.js:89:3 › configures, validates, syncs, and persists the daily email digest at 390px (4.6s)
  ok 16 [chromium] › tests\e2e\daily-digest.spec.js:89:3 › configures, validates, syncs, and persists the daily email digest at 1280px (4.6s)
  ok 68 [chromium] › tests\e2e\shell.spec.js:787:3 › the wide layout places the add bars, editor, and overlay layer in shell areas (1.9s)
  ok 67 [chromium] › tests\e2e\shell.spec.js:787:3 › the compact layout places the add bars, editor, and overlay layer in shell areas (2.2s)

  68 passed (1.1m)
```

Command: `& "C:\Dev-Projects\todos.webapp\node_modules\.bin\eslint.cmd" .; $ec=$LASTEXITCODE; node scripts/check-sw-version.mjs; if ($ec -ne 0) { exit $ec }`
Exit code: `0`
```text
OK: 179 precached files match VERSION 2026-12-07.5.
```

Command: `lint-markdown check docs/specs/backup-format.md docs/tutorial/faq.md`
Exit code: `0`
```text
All 2 markdown files passed linting.
```
