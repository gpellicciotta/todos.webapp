---
id: T0430
owner: "@claude"
session: claude-20261210-aaf5ec
needs: []
branch: task/T0430-show-editor-panels-only-once-fully-initialized-without
worktree: .plan/work/T0430-show-editor-panels-only-once-fully-initialized-without
status: completed
started_at: "2026-12-10T21:10:18Z"
ended_at: "2026-12-10T23:14:13Z"
review: human
preview: none
protocol: standard
usage:
  worker: {turns: 2, duration_s: 2205.0, input: 116, output: 80742, cache_read: 13352455, cache_write: 594942}
review_status: approved
review_round: 1
review_requested_at: "2026-12-10T21:36:40Z"
work_duration: 640.9
reviewed_by: "@gpellicciotta"
completion-commit: 69528f6b1a6bb438e8de6a4877e9d61c67352ec1
---
# T0430: Show editor panels only once fully initialized, without placeholder banners, empty entries, or late content

## Goals
Opening the task editor shows "This task is in the recycle bin." and no entries for one or two seconds.
Show every editor panel only once it is fully initialized: task, list, food, and view options.
Show a small loading indicator when that takes longer than 300 ms.

Cause: [task-editor.js](../../../src/js/views/task-editor.js) creates the recycle bin banner visible and hides it only in `fill()`.
`fill()` waits in `refresh()` for the server events of the task, and [editor-panel.js](../../../src/js/views/editor-panel.js) shows the panel at once.

## Task Execution Steps
- [x] **[Implement]** Author the failing unit and end-to-end tests of the technical specification.
- [x] **[Verify]**    Run the new tests and record that they fail.
- [x] **[Implement]** Reveal each editor panel only once ready, with a delayed loading indicator and bounded server reads.
- [x] **[Verify]**    Run the affected tests, the integration scenario, and a slow-server browser check.
- [x] **[Doc]**       Update ui-design.md and CHANGELOG.md.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-10] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-10] **[Review]**
  Review raised from agent to human.

- [2026-12-10] **[Doc]**
  Added a loading indicator after 300 ms to the specification and required human review.

- [2026-12-10] **[Decided]**
  Editors report ready and reveal; pending panels mount outside the slot. A tab cannot be chosen before reveal, so that behavior and its tests were replaced.

- [2026-12-10] **[Implement]**
  Touched undeclared files beyond the specification.
  - task-stats.js: bounds the reads of an initial Stats tab.
  - all-tasks.spec.js and list.spec.js: queries scoped to the slot.
  - service-worker.js and sw-precache-hashes.json: precache version bump.

- [2026-12-10] **[Verify]**
  Unit tests, lint, changed browser specs, and precache check pass; evidence in [validation-proof.md](T0430-show-editor-panels-only-once-fully-initialized-without/validation-proof.md).
  - Before: [390](T0430-show-editor-panels-only-once-fully-initialized-without/before-loading-390.png), [1280](T0430-show-editor-panels-only-once-fully-initialized-without/before-loading-1280.png).
  - After: [390](T0430-show-editor-panels-only-once-fully-initialized-without/after-loading-390.png), [1280](T0430-show-editor-panels-only-once-fully-initialized-without/after-loading-1280.png).
  - Switching: [390](T0430-show-editor-panels-only-once-fully-initialized-without/after-switching-390.png), [1280](T0430-show-editor-panels-only-once-fully-initialized-without/after-switching-1280.png).

- [2026-12-10] **[Verify]**
  Size note: 17 counted files and 885 lines exceed the estimate; one panel contract spans all editors and their tests.
  - Files touched: 17.
  - Lines touched: 885.
  - Reopenings: 0.

- [2026-12-10] **[Review]**
  Round 1 requested (mode: human).

- [2026-12-11] **[Review]**
  Round 1 approved by @gpellicciotta.

- [2026-12-11] **[Verify]**
  Merged main, resolving the service worker version as 2026-12-11.1; 2701 unit tests, lint, and 570 browser tests pass.

- [2026-12-11] **[Complete]**
  Task completed successfully.

