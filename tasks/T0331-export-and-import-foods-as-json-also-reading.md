---
id: T0331
owner: "@codex"
needs: []
branch: task/T0331-export-and-import-foods-as-json-also-reading
worktree: .plan/work/T0331-export-and-import-foods-as-json-also-reading
status: active
started_at: "2026-12-01T01:21:35Z"
ended_at: —
review: agent
preview: none
protocol: standard
---
# T0331: Export and import foods as JSON, also reading the food items of a counters data export

## Goals
Add Export foods and Import foods to the Foods screen header and its empty state.
Export downloads `todos-foods-{{yyyy-mm-dd}}.json` in the `todos-foods` version 1 format.
Import reads that format or a counters data export, previews the changes, and merges by name without deleting.
Follow `docs/specs/foods-format.md` and the Foods screen section of `docs/specs/ui-design.md`.
See [technical-spec.md](T0331-export-and-import-foods-as-json-also-reading/technical-spec.md) for rules and tests.

## Task Execution Steps
- [ ] **[Read]**      Read foods-format.md, foods.js, views/foods.js, core/backup.js, and import-dialog.js.
- [ ] **[Visual]**    Capture a before screenshot of the Foods screen header and empty state.
- [ ] **[Implement]** Author unit tests for parsing, merging, and export, and the e2e round trip.
- [ ] **[Verify]**    Run the new tests and confirm they fail.
- [ ] **[Implement]** Implement foods-file.js, the preview dialog, and the two buttons.
- [ ] **[Verify]**    Run npm test, npm run lint, and the Foods e2e spec.
- [ ] **[Visual]**    Capture after screenshots of the buttons and the import preview, light and dark.
- [ ] **[Doc]**       Update CHANGELOG.md.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-11-30] **[Doc]**
  Companion task file scaffolded at task creation.
