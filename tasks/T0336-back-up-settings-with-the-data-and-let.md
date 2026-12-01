---
id: T0336
owner: "@codex"
session: codex-20261201-59bd11
needs: []
branch: task/T0336-back-up-settings-with-the-data-and-let
worktree: .plan/work/T0336-back-up-settings-with-the-data-and-let
status: suspended
started_at: "2026-12-01T07:43:12Z"
ended_at: —
review: human
preview: none
protocol: standard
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
- [ ] **[Implement]** Author failing unit and browser tests for exporting settings and the three import choices.
- [ ] **[Verify]**    Run the new tests and record their failure output in validation-proof.md.
- [ ] **[Implement]** Export the settings part, validate it, and add the import choice with its preview counts.
- [ ] **[Verify]**    Run the affected unit tests, backup.spec.js, and settings-sync.spec.js until they pass.
- [ ] **[Visual]**    Capture before and after screenshots of the import dialog in light and dark, at 390 and 1280 px.
- [ ] **[Doc]**       Update requirements.md, backup-format.md, ui-design.md, the wireframe page, and CHANGELOG.md.
- [ ] **[Verify]**    Bump the service worker VERSION, update its hashes, and confirm npm run check:sw passes.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-01] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-01] **[Review]**
  Review raised from agent to human.

- [2026-12-01] **[Verify]**
  The first export regression fails as expected: the current backup version is 3. Remaining implementation and verification are incomplete.

