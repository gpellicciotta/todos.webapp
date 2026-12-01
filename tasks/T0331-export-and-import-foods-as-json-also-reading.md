---
id: T0331
owner: "@codex"
session: codex-20261201-585d9b
needs: []
branch: task/T0331-export-and-import-foods-as-json-also-reading
worktree: .plan/work/T0331-export-and-import-foods-as-json-also-reading
status: completed
started_at: "2026-12-01T01:21:35Z"
ended_at: "2026-12-01T01:31:07Z"
review: agent
preview: none
protocol: standard
usage:
  worker: {turns: 1, duration_s: 445.6, input: 70704, output: 12964, cache_read: 3945984, cache_write: 0}
  review: {turns: 1, duration_s: 111.7, input: 22, output: 5906, cache_read: 503266, cache_write: 43373}
review_status: approved
review_round: 1
review_requested_at: "2026-12-01T01:29:09Z"
reviewed_by: "@claude"
review_session: claude-20261201-1013f5
work_duration: 571.8
completion-commit: 3cb317894ad0def13e758903b0f2be818eb722cb
---
# T0331: Export and import foods as JSON, also reading the food items of a counters data export

## Goals
Add Export foods and Import foods to the Foods screen header and its empty state.
Export downloads `todos-foods-{{yyyy-mm-dd}}.json` in the `todos-foods` version 1 format.
Import reads that format or a counters data export, previews the changes, and merges by name without deleting.
Follow `docs/specs/foods-format.md` and the Foods screen section of `docs/specs/ui-design.md`.
See [technical-spec.md](T0331-export-and-import-foods-as-json-also-reading/technical-spec.md) for rules and tests.

## Task Execution Steps
- [x] **[Read]**      Read foods-format.md, foods.js, views/foods.js, core/backup.js, and import-dialog.js.
- [x] **[Visual]**    Capture a before screenshot of the Foods screen header and empty state.
- [x] **[Implement]** Author unit tests for parsing, merging, and export, and the e2e round trip.
- [x] **[Verify]**    Run the new tests and confirm they fail.
- [x] **[Implement]** Implement foods-file.js, the preview dialog, and the two buttons.
- [x] **[Verify]**    Run npm test, npm run lint, and the Foods e2e spec.
- [x] **[Visual]**    Capture after screenshots of the buttons and the import preview, light and dark.
- [x] **[Doc]**       Update CHANGELOG.md.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-11-30] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-01] **[Implement]**
  Added food exchange, preview, responsive actions, and offline precaching. Duplicate imported names are reported as invalid.

- [2026-12-01] **[Verify]**
  Unit, lint, Foods browser, and service worker checks passed; visual evidence is in validation-proof.md.

- [2026-12-01] **[Visual]**
  Captured before and light and dark mobile and desktop screens and previews; inspected responsive layouts.

- [2026-12-01] **[Implement]**
  Also changed index.html, service-worker.js, and sw-precache-hashes.json for offline availability.

- [2026-12-01] **[Read]**
  Read the exchange format, Foods design, store, view, backup, and import dialog.

- [2026-12-01] **[Doc]**
  Updated the active changelog entry for food exchange.

- [2026-12-01] **[Verify]**
  Recorded outcomes; generated hashes, new files, and changelog are excluded from size counts.
  - Files touched: 6.
  - Lines touched: 136.
  - Reopenings: 0.

- [2026-12-01] **[Review]**
  Round 1 requested (mode: agent).

- [2026-12-01] **[Review]**
  Round 1 approved by @claude: Approved.
  - Findings: [review-findings-1.md](T0331-export-and-import-foods-as-json-also-reading/review-findings-1.md).

- [2026-12-01] **[Complete]**
  Task completed successfully.

