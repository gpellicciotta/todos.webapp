---
id: T0395
owner: "@gemini"
session: antigravity-20261206-1dd565
needs: []
branch: task/T0395-show-who-logged-each-entry-in-status-and
worktree: .plan/work/T0395-show-who-logged-each-entry-in-status-and
status: completed
started_at: "2026-12-06T20:55:15Z"
ended_at: "2026-12-07T08:46:24Z"
review: human
preview: none
protocol: standard
usage:
  worker: {turns: 2, duration_s: 1367.2, input: 911219, output: 86247, cache_read: 31186531}
review_status: approved
review_round: 1
review_requested_at: "2026-12-06T21:15:36Z"
work_duration: 1367.2
reviewed_by: "@gpellicciotta"
completion-commit: 4a7144622af075c913f984f9b7fb3da191d667d8
---
# T0395: Show who logged each entry in Status and quick entry on shared tasks, after the time as History does

## Goals
On a shared task, each entry in Status and in quick entry shows who logged it, after the time, as History does.
Examples: "09:00 · You" and "Mon 16, 19:10 · Collaborator"; tasks that are not shared keep the time alone.
The owner decided this on 2026-12-06, after T0380 dropped the author from Status entries.

## Rules
- A task is shared when any list it belongs to is shared with someone else; use the app's existing sharing check.
- Name authors as History does, with `recordAuthor` in src/js/views/records.js: You, Collaborator, or Former member.
- Pass the name through the `who` option of `entryItem`, the row that Status and quick entry share.
- The author stays on the time line and never wraps inside a name; a long name ends in an ellipsis.
- Update the Status Tab and Quick Entry rules in docs/specs/ui-design.md, and add one shared-task wireframe state.
- Follow the Layout and Alignment Rules; assert the time line with tests/e2e/geometry.js at 390 and 1280 px.

## Task Execution Steps
- [x] **[Read]**      Read entryItem and recordAuthor in records.js, Status entries in task-editor.js, and quick-log.js.
- [x] **[Implement]** Author failing unit tests for a shared and an unshared task, in Status and in quick entry.
- [x] **[Verify]**    Run the new tests and confirm they fail for the expected reason.
- [x] **[Implement]** Show the author on shared tasks in both places.
- [x] **[Verify]**    Run unit and affected e2e suites, geometry checks at 390 and 1280 px, lint, and the SW check.
- [x] **[Doc]**       Update ui-design.md, the wireframes, and CHANGELOG.md.
- [x] **[Visual]**    Screenshot Status and quick entry on a shared task, before and after, at 390 and 1280 px.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-06] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-06] **[Review]**
  Review raised from agent to human.

- [2026-12-06] **[Read]**
  Inspected entryItem and recordAuthor in records.js, Status entries in task-editor.js, quick-log.js, task-list.js, and permissions.js.

- [2026-12-06] **[Implement]**
  Rendered entry authors after time on shared tasks via entryItem, CSS truncation, and isSharedList checks in Status and quick entry.
  - Size note: single feature across shared row, callers, CSS, docs, tests.
  - Bumped service-worker VERSION to 2026-12-06.12 and refreshed precache hashes.

- [2026-12-06] **[Doc]**
  Updated Status Tab and Quick Entry rules in ui-design.md, added quick-entry/shared wireframe state, and added CHANGELOG.md bullet.

- [2026-12-06] **[Visual]**
  Captured and inspected before/after screenshots of Status and quick entry on a shared task at 390 and 1280 px.
  - Before: before-quick-entry-1280-light.png, before-status-390-light.png (and dark pairs).
  - After: after-quick-entry-1280-light.png, after-status-390-light.png (and dark pairs).

- [2026-12-06] **[Verify]**
  Passed 2486 unit tests, 112 affected e2e and geometry checks at 390/1280 px, ESLint, and SW version check.
  - Files touched: 13.
  - Lines touched: 450.
  - Reopenings: 0.

- [2026-12-06] **[Review]**
  Round 1 requested (mode: human).

- [2026-12-07] **[Review]**
  Round 1 approved by @gpellicciotta.

- [2026-12-07] **[Complete]**
  Task completed successfully.

