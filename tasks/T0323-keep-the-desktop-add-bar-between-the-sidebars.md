---
id: T0323
owner: "@claude"
session: claude-20261130-f22cd1
needs: []
branch: task/T0323-keep-the-desktop-add-bar-between-the-sidebars
worktree: .plan/work/T0323-keep-the-desktop-add-bar-between-the-sidebars
status: active
started_at: "2026-11-30T17:43:36Z"
ended_at: —
review: agent
preview: none
protocol: standard
usage:
  worker: {turns: 2, duration_s: 838.6, input: 132, output: 27985, cache_read: 5839352, cache_write: 110708}
work_duration: 142.7
contributors: "@codex"
review_status: pending
review_round: 1
review_requested_at: "2026-11-30T17:58:09Z"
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
- [x] **[Implement]** Override the wide shell areas in views.css and build the Sync log status box.
- [x] **[Verify]**    Run the affected unit tests, shell.spec.js, settings-sync.spec.js, and wireframes.spec.js until they pass.
- [x] **[Visual]**    Capture before and after screenshots in light and dark, at 390 and 1280 px.
- [x] **[Doc]**       Update ui-design.md, visual-style-guide.md, the wireframe page, and CHANGELOG.md.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-11-30] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-11-30] **[Implement]**
  Overrode the wide shell areas in views.css and built the Sync log status box from the sync indicator's strings.
  - Decided: Local only disables Sync now, as nothing can sync.
  - Decided: Sync now keeps its label while disabled, per the spec.

- [2026-11-30] **[Verify]**
  Unit, shell, settings-sync, and wireframe tests pass; lint is clean; see validation-proof.md.
  - Full unit suite: 2209 tests passed.
  - Affected browser specs: 58 tests passed.

- [2026-11-30] **[Visual]**
  Captured before and after shots of a list and the Sync log, light and dark, at 390 and 1280 px.
  - Links: validation-proof.md, Visual Verification table.
  - Example: [after-list-1280-light.png](T0323-keep-the-desktop-add-bar-between-the-sidebars/after-list-1280-light.png).

- [2026-11-30] **[Doc]**
  Updated ui-design.md, visual-style-guide.md with the shell deviation, the Sync log wireframe, and CHANGELOG.md.

- [2026-11-30] **[Verify]**
  Recorded task outcomes.
  - Files touched: 7.
  - Lines touched: 212.
  - Reopenings: 0.

- [2026-11-30] **[Read]**
  An earlier turn read technical-spec.md and the proposal screens All tasks and Sync log.

- [2026-11-30] **[Implement]**
  An earlier turn authored the failing Sync log status unit test and the add bar shell test; their red output is in validation-proof.md.

- [2026-11-30] **[Review]**
  Round 1 requested (mode: agent).

