---
id: T0392
owner: "@gemini"
needs: []
branch: task/T0392-add-the-daily-email-digest-section-to-settings
worktree: .plan/work/T0392-add-the-daily-email-digest-section-to-settings
status: active
started_at: "2026-12-07T10:37:29Z"
ended_at: —
review: human
preview: none
protocol: standard
---
# T0392: Add the Daily email digest section to Settings, stored in the synced todos.daily-digest setting with the device time zone

## Goals
Add the Daily email digest section of Settings as T0391 specifies: a switch, off by default, and a local time of day.
Store it in the synced setting `todos.daily-digest` as `{ "enabled": true, "time": "HH:MM" }`, and keep the account time zone the service uses.
It works only while connected; the todos.server digest tasks T0335 to T0341 send the mail.
Completion check: `npx vitest run` and `npx playwright test tests/e2e/daily-digest.spec.js` pass.
Size estimate: 7 files, 350 lines

## Task Execution Steps
- [ ] **[Read]**      Read T0391's spec, preferences.js, sync/settings.js, settings.js, and the settings tests.
- [ ] **[Implement]** Author failing unit tests for read, write, validation, defaults, and sync of the setting.
- [ ] **[Implement]** Author a failing e2e test for the section: switch, time, connected-only, and persistence.
- [ ] **[Verify]**    Run the new tests and confirm they fail for the expected reason.
- [ ] **[Implement]** Add the setting to SYNCED_SETTINGS and preferences, and the section and time zone handling to Settings.
- [ ] **[Verify]**    Run the unit suite, the affected e2e specs, lint, and the service-worker check.
- [ ] **[Visual]**    Screenshot the section before and after at 390 and 1280 px in light and dark.
- [ ] **[Doc]**       Update the Help tutorial and FAQ for the digest, the backup format notes, and CHANGELOG.md.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-06] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-06] **[Doc]**
  Filed from the daily email digest plan in todos.server (T0335 to T0341), at the owner's request on 2026-12-06. It needs the server's setting contract; test against a server that has T0338.

- [2026-12-06] **[Review]**
  Review raised from agent to human.

