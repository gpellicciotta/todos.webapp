---
id: T0395
owner: "@gemini"
needs: []
branch: task/T0395-show-who-logged-each-entry-in-status-and
worktree: .plan/work/T0395-show-who-logged-each-entry-in-status-and
status: active
started_at: "2026-12-06T20:55:15Z"
ended_at: —
review: human
preview: none
protocol: standard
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
- [ ] **[Read]**      Read entryItem and recordAuthor in records.js, Status entries in task-editor.js, and quick-log.js.
- [ ] **[Implement]** Author failing unit tests for a shared and an unshared task, in Status and in quick entry.
- [ ] **[Verify]**    Run the new tests and confirm they fail for the expected reason.
- [ ] **[Implement]** Show the author on shared tasks in both places.
- [ ] **[Verify]**    Run unit and affected e2e suites, geometry checks at 390 and 1280 px, lint, and the SW check.
- [ ] **[Doc]**       Update ui-design.md, the wireframes, and CHANGELOG.md.
- [ ] **[Visual]**    Screenshot Status and quick entry on a shared task, before and after, at 390 and 1280 px.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-06] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-06] **[Review]**
  Review raised from agent to human.

