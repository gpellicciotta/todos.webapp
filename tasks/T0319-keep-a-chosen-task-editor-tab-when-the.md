---
id: T0319
owner: "@codex"
needs: []
branch: task/T0319-keep-a-chosen-task-editor-tab-when-the
worktree: .plan/work/T0319-keep-a-chosen-task-editor-tab-when-the
status: active
started_at: "2026-11-30T17:33:18Z"
ended_at: —
review: agent
preview: none
protocol: standard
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
- [ ] **[Implement]** Implement required changes for T0319.
- [ ] **[Verify]**    Verify implementation with automated test suites.
- [ ] **[Doc]**       Update documentation and CHANGELOG.md.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-11-29] **[Doc]**
  Companion task file scaffolded at task creation.
