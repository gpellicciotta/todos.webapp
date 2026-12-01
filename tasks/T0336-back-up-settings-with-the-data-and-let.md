---
id: T0336
owner: "@codex"
session: codex-20261201-59bd11
needs: []
branch: task/T0336-back-up-settings-with-the-data-and-let
worktree: .plan/work/T0336-back-up-settings-with-the-data-and-let
status: completed
started_at: "2026-12-01T07:43:12Z"
ended_at: "2026-12-01T09:53:09Z"
review: human
preview: none
protocol: standard
usage:
  worker: {turns: 3, duration_s: 1255.0, input: 293569, output: 30224, cache_read: 15056512, cache_write: 0}
work_duration: 1058.1
review_status: approved
review_round: 1
review_requested_at: "2026-12-01T09:16:25Z"
reviewed_by: "@giova"
completion-commit: 17d751c2543f2c1ebf69e6391a44c2481dbf86dc
---
# T0336: Back up settings with the data, and let import choose data only, data and settings, or settings only

## Goals
Write the user's settings into every backup, beside the data, as backup format 4.
Let import choose Data only, the default, Data and settings, or Settings only.
Settings cover the synced settings and the theme; layouts and device-bound values stay out.
Older backup files still import, as data only.
The decisions are in technical-spec.md.

## Task Execution Steps
- [x] **[Read]**      Read technical-spec.md, backup.js, import-dialog.js, preferences.js, and backup-format.md.
- [x] **[Implement]** Author failing unit and browser tests for exporting settings and the three import choices.
- [x] **[Verify]**    Run the new tests and record their failure output in validation-proof.md.
- [x] **[Implement]** Export the settings part, validate it, and add the import choice with its preview counts.
- [x] **[Verify]**    Run the affected unit tests, backup.spec.js, and settings-sync.spec.js until they pass.
- [x] **[Visual]**    Capture before and after screenshots of the import dialog in light and dark, at 390 and 1280 px.
- [x] **[Doc]**       Update requirements.md, backup-format.md, ui-design.md, the wireframe page, and CHANGELOG.md.
- [x] **[Verify]**    Bump the service worker VERSION, update its hashes, and confirm npm run check:sw passes.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-01] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-01] **[Review]**
  Review raised from agent to human.

- [2026-12-01] **[Verify]**
  The first export regression fails as expected: the current backup version is 3. Remaining implementation and verification are incomplete.

- [2026-12-01] **[Blocked]**
  Resumed: unfinished work is not a blocker. Continue from where the last turn stopped; suspend only for a real external blocker.

- [2026-12-01] **[Implement]**
  Added failing export, settings validation, import choice, and browser regression coverage.

- [2026-12-01] **[Verify]**
  Confirmed red-phase export, validation, choice, and browser failures; recorded export output in validation-proof.md.

- [2026-12-01] **[Implement]**
  Added format 4 settings export, validation, selective import, preview counts, and immediate theme updates.

- [2026-12-01] **[Verify]**
  Focused unit tests and both affected browser suites pass. The full suite retains one pre-existing CSS token failure.

- [2026-12-01] **[Visual]**
  Inspected light and dark captures at 390 and 1280 pixels; HTTP and browser error checks passed.
  - [Before light 390](T0336-back-up-settings-with-the-data-and-let/before-light-390.png).
  - [After light 390](T0336-back-up-settings-with-the-data-and-let/after-light-390.png).
  - [Before dark 390](T0336-back-up-settings-with-the-data-and-let/before-dark-390.png).
  - [After dark 390](T0336-back-up-settings-with-the-data-and-let/after-dark-390.png).
  - [Before light 1280](T0336-back-up-settings-with-the-data-and-let/before-light-1280.png).
  - [After light 1280](T0336-back-up-settings-with-the-data-and-let/after-light-1280.png).
  - [Before dark 1280](T0336-back-up-settings-with-the-data-and-let/before-dark-1280.png).
  - [After dark 1280](T0336-back-up-settings-with-the-data-and-let/after-dark-1280.png).

- [2026-12-01] **[Doc]**
  Updated backup requirements, format, interface design, wireframe, and changelog. Markdown lint reports existing link and reference issues.

- [2026-12-01] **[Verify]**
  Updated service worker precache and hashes; npm run check:sw passes.

- [2026-12-01] **[Verify]**
  Recorded task outcomes and verification evidence.
  - Files touched: 16.
  - Lines touched: 446.
  - Reopenings: 0.

- [2026-12-01] **[Review]**
  Round 1 requested (mode: human).

- [2026-12-01] **[Review]**
  Round 1 approved by @giova.

- [2026-12-01] **[Verify]**
  Merged mainline changes and included the new synced food catalogue setting in backups. Focused and browser suites pass; the existing CSS token test still fails.

- [2026-12-01] **[Complete]**
  Task completed successfully.

