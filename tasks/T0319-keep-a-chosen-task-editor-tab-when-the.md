---
id: T0319
owner: "@codex"
session: codex-20261130-984250
needs: []
branch: task/T0319-keep-a-chosen-task-editor-tab-when-the
worktree: .plan/work/T0319-keep-a-chosen-task-editor-tab-when-the
status: active
started_at: "2026-11-30T17:33:18Z"
ended_at: —
review: agent
preview: none
protocol: standard
usage:
  worker: {turns: 1, duration_s: 254.2, input: 43450, output: 6977, cache_read: 1796992, cache_write: 0}
review_status: pending
review_round: 1
review_requested_at: "2026-11-30T17:37:44Z"
---
# T0319: Keep a chosen task editor tab when the editor's first read finishes later

## Goals
Keep a chosen task editor tab when the editor's first read finishes later.

## Problem
- Observed on 2026-11-29 in the bundled web app 0.7.2, in headless Chromium, on a task with about 2,900 occurrences.
- The script clicked History right after the editor opened; History showed `Loading the history…`.
- About two seconds later the editor switched back to Status, while the history kept loading into the hidden tab.
- A stack trace named the focus call on `tabs.status` that ends the first read in `src/js/views/task-editor.js`.
- That focus activates the Status tab through the vendored `tabs.js`.

## Test Cases
- End to end: with a delayed first read, a tab chosen before it ends stays selected and keeps the focus.
- End to end: without an earlier choice, a newly opened editor still focuses Status, or Restore for a deleted task.

## Completion Check
A browser test that delays the first read and selects History ends with History still selected.

## Task Execution Steps
- [x] **[Implement]** Implement required changes for T0319.
- [x] **[Verify]**    Verify implementation with automated test suites.
- [x] **[Doc]**       Update documentation and CHANGELOG.md.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-11-29] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-11-30] **[Verify]**
  Confirmed the delayed-read regression failed before the fix; unit, browser, fast suite, and ESLint passed. Markdown lint reported seven existing issues.
  - Files touched: 5.
  - Lines touched: 62.
  - Reopenings: 0.

- [2026-11-30] **[Implement]**
  Tracked early tab interaction so the first read preserves the chosen tab and focus.

- [2026-11-30] **[Doc]**
  Updated the tab requirement and changelog.

- [2026-11-30] **[Review]**
  Round 1 requested (mode: agent).

