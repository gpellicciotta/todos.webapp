---
id: T0323
owner: "@codex"
session: codex-20261130-d69d82
needs: []
branch: task/T0323-keep-the-desktop-add-bar-between-the-sidebars
worktree: .plan/work/T0323-keep-the-desktop-add-bar-between-the-sidebars
status: active
started_at: "2026-11-30T17:43:36Z"
ended_at: —
review: agent
preview: none
protocol: standard
---
# T0323: Keep the desktop add bar between the sidebars, and head the Sync log with the last sync and Sync now

## Goals
On wide layouts, keep the "Search or add a task" bar in the main column, between the sidebar and the side panel.
Head the Sync log with the sync state, the last sync time, and a Sync now button, also when it has no entries.
While a sync runs, the box reads "Syncing…" and the button is disabled.
The design is in T0320's proposal page; see technical-spec.md.

## Task Execution Steps
- [x] **[Read]**      Read technical-spec.md and the proposal page screens All tasks and Sync log.
- [x] **[Implement]** Author failing unit and browser tests for the add bar column and the Sync log status box.
- [x] **[Verify]**    Run the new tests and record their failure output in validation-proof.md.
- [ ] **[Implement]** Override the wide shell areas in views.css and build the Sync log status box.
- [ ] **[Verify]**    Run the affected unit tests, shell.spec.js, settings-sync.spec.js, and wireframes.spec.js until they pass.
- [ ] **[Visual]**    Capture before and after screenshots in light and dark, at 390 and 1280 px.
- [ ] **[Doc]**       Update ui-design.md, visual-style-guide.md, the wireframe page, and CHANGELOG.md.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-11-30] **[Doc]**
  Companion task file scaffolded at task creation.
