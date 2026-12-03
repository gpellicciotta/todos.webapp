---
id: T0357
owner: "@claude-code"
needs: []
branch: —
worktree: —
status: completed
started_at: "2026-12-03T10:17:24Z"
ended_at: "2026-12-03T11:14:49Z"
review: human
preview: none
protocol: standard
review_status: approved
review_round: 1
review_requested_at: "2026-12-03T10:30:07Z"
reviewed_by: "@gpellicciotta"
completion-commit: 2d4fa3003957e8dc8037367810cdd15fde88c455
---
# T0357: Wireframe a task editor header that shows the description and status instead of the Task title, moving the tabs up

## Goals
Wireframe a task editor header without the "Task" title.
The status icon, description, and status words take its place beside Close, so the tabs move up.
**[Decided]** The user chose two lines: the description in one line, ending in an ellipsis, over the status words.
The description never wraps; its tooltip holds the whole text. Every task editor wireframe shows this header.
T0360 implements it in task-editor.js.
Completion check: `npx vitest run tests/unit/wireframes.test.js` and `npx playwright test tests/e2e/wireframes.spec.js -g "task editor header"` pass.
Size estimate: 7 files, 150 lines

### Declared Files
- docs/design/ui-wireframes.html
- src/css/views.css
- docs/specs/ui-design.md
- tests/e2e/wireframes.spec.js
- tests/unit/wireframes.test.js

### Screenshots
- Before: [390 px](T0357-wireframe-a-task-editor-header-that-shows-the/before-header-over-390.png), [1280 px](T0357-wireframe-a-task-editor-header-that-shows-the/before-header-over-1280.png)
- After: [390 px](T0357-wireframe-a-task-editor-header-that-shows-the/after-header-short-390.png), [1280 px](T0357-wireframe-a-task-editor-header-that-shows-the/after-header-short-1280.png)
- After, long description: [390 px](T0357-wireframe-a-task-editor-header-that-shows-the/after-header-long-390.png), [1280 px](T0357-wireframe-a-task-editor-header-that-shows-the/after-header-long-1280.png)
- After, History tab: [390 px](T0357-wireframe-a-task-editor-header-that-shows-the/after-header-history-390.png), [1280 px](T0357-wireframe-a-task-editor-header-that-shows-the/after-header-history-1280.png)

## Task Execution Steps
- [x] **[Read]**      Read the task editor heading code, its CSS, and the wireframe page.
- [x] **[Implement]** Author a failing e2e test for the header proposal states.
- [x] **[Verify]**    Run the e2e test and confirm it fails.
- [x] **[Implement]** Add the header proposal screen with states A and B, and their styles.
- [x] **[Verify]**    Run the wireframe unit and e2e tests, lint, and the service-worker check.
- [x] **[Visual]**    Screenshot the current header and both alternatives at 390 and 1280 px.
- [x] **[Decided]**   User chose A with one description line; drop B and update the spec.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-03] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-03] **[Review]**
  Review raised from agent to human.

- [2026-12-03] **[Implement]**
  Added the header proposal wireframe screen with the current header, A (two lines), and B (one line).

- [2026-12-03] **[Verify]**
  Wireframe unit and e2e tests, lint, and the service-worker check pass; see validation-proof.md.

- [2026-12-03] **[Review]**
  Round 1 requested (mode: human).

- [2026-12-03] **[Decided]**
  User chose alternative A, with the description kept to one ellipsized line instead of wrapping.

- [2026-12-03] **[Implement]**
  Dropped alternative B; every task editor wireframe shows the one-line header; T0360 implements it.

- [2026-12-03] **[Verify]**
  Recorded task outcomes.
  - Files touched: 7.
  - Lines touched: 230.
  - Reopenings: 0.

- [2026-12-03] **[Review]**
  Round 1 approved by @gpellicciotta.

- [2026-12-03] **[Complete]**
  Task completed successfully.

