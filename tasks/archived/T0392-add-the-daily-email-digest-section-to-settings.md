---
id: T0392
owner: "@gemini"
session: antigravity-20261207-dbda74
needs: []
branch: task/T0392-add-the-daily-email-digest-section-to-settings
worktree: .plan/work/T0392-add-the-daily-email-digest-section-to-settings
status: completed
started_at: "2026-12-07T10:37:29Z"
ended_at: "2026-12-07T11:29:40Z"
review: human
preview: none
protocol: standard
usage:
  worker: {turns: 1, duration_s: 916.2, input: 338337, output: 54091, cache_read: 10233101}
review_status: approved
review_round: 1
review_requested_at: "2026-12-07T10:52:57Z"
work_duration: 929.5
reviewed_by: "@gpellicciotta"
completion-commit: 701ce17c50c998a3f05d3508f3f555451c513b4c
---
# T0392: Add the Daily email digest section to Settings, stored in the synced todos.daily-digest setting with the device time zone

## Goals
Add the Daily email digest section of Settings as T0391 specifies: a switch, off by default, and a local time of day.
Store it in the synced setting `todos.daily-digest` as `{ "enabled": true, "time": "HH:MM" }`, and keep the account time zone the service uses.
It works only while connected; the todos.server digest tasks T0335 to T0341 send the mail.
Completion check: `npx vitest run` and `npx playwright test tests/e2e/daily-digest.spec.js` pass.
Size estimate: 7 files, 350 lines

## Task Execution Steps
- [x] **[Read]**      Read T0391's spec, preferences.js, sync/settings.js, settings.js, and the settings tests.
- [x] **[Implement]** Author failing unit tests for read, write, validation, defaults, and sync of the setting.
- [x] **[Implement]** Author a failing e2e test for the section: switch, time, connected-only, and persistence.
- [x] **[Verify]**    Run the new tests and confirm they fail for the expected reason.
- [x] **[Implement]** Add the setting to SYNCED_SETTINGS and preferences, and the section and time zone handling to Settings.
- [x] **[Verify]**    Run the unit suite, the affected e2e specs, lint, and the service-worker check.
- [x] **[Visual]**    Screenshot the section before and after at 390 and 1280 px in light and dark.
- [x] **[Doc]**       Update the Help tutorial and FAQ for the digest, the backup format notes, and CHANGELOG.md.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-06] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-06] **[Doc]**
  Filed from the daily email digest plan in todos.server (T0335 to T0341), at the owner's request on 2026-12-06. It needs the server's setting contract; test against a server that has T0338.

- [2026-12-06] **[Review]**
  Review raised from agent to human.

- [2026-12-07] **[Read]**
  Read T0391 specs, wireframe, preferences.js, backup-settings.js, sync/settings.js, settings.js, and unit/e2e settings tests.

- [2026-12-07] **[Verify]**
  Confirmed red-phase failures: 14 unit tests and 4 e2e tests failed as expected before implementation.

- [2026-12-07] **[Implement]**
  Added todos.daily-digest and timezone sync, backup validation, Daily email digest Settings section, and SW version bump.
  - Added backup-settings.js, service-worker.js, and unit test files.
  - Size note: crosses typical line with cohesive feature, tests, and docs.

- [2026-12-07] **[Visual]**
  Captured before and after Settings screenshots at 390 and 1280 px in light and dark.
  - Before: [390 light](T0392-add-the-daily-email-digest-section-to-settings/before-settings-connected-390-light.png), [1280 dark](T0392-add-the-daily-email-digest-section-to-settings/before-settings-connected-1280-dark.png).
  - After on: [390 light](T0392-add-the-daily-email-digest-section-to-settings/after-settings-digest-on-390-light.png), [1280 dark](T0392-add-the-daily-email-digest-section-to-settings/after-settings-digest-on-1280-dark.png).
  - After off/local: [390 off](T0392-add-the-daily-email-digest-section-to-settings/after-settings-connected-off-390-light.png), [1280 local](T0392-add-the-daily-email-digest-section-to-settings/after-settings-local-1280-light.png).

- [2026-12-07] **[Doc]**
  Updated Help tutorial, FAQ, backup-format.md, and CHANGELOG.md for the daily email digest.

- [2026-12-07] **[Verify]**
  Verified 2506 unit tests, 68 e2e tests, ESLint, SW check, and markdown lint; proof in validation-proof.md.
  - Files touched: 12.
  - Lines touched: 606.
  - Reopenings: 0.

- [2026-12-07] **[Review]**
  Round 1 requested (mode: human).

- [2026-12-07] **[Review]**
  Round 1 approved by @gpellicciotta.

- [2026-12-07] **[Complete]**
  Task completed successfully.

