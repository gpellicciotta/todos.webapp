---
id: T0357
owner: "@claude-code"
needs: []
branch: —
worktree: —
status: suspended
started_at: "2026-12-03T10:17:24Z"
ended_at: —
review: human
preview: none
protocol: standard
review_status: pending
review_round: 1
review_requested_at: "2026-12-03T10:30:07Z"
---
# T0357: Wireframe a task editor header that shows the description and status instead of the Task title, moving the tabs up

## Goals
Wireframe a task editor header without the "Task" title, for the user to judge.
The status icon, description, and status words take its place beside Close, so the tabs move up.
Alternative A wraps the description up to three lines; B keeps one line and an ellipsis.
Keep the current header as a state to compare against; implement nothing in task-editor.js yet.
Completion check: `npx vitest run tests/unit/wireframes.test.js` and `npx playwright test tests/e2e/wireframes.spec.js -g "header proposals|task-editor-header"` pass.
Size estimate: 7 files, 150 lines

### Declared Files
- docs/design/ui-wireframes.html
- src/css/views.css
- docs/specs/ui-design.md
- tests/e2e/wireframes.spec.js
- tests/unit/wireframes.test.js

### Screenshots
- Before: [390 px](T0357-wireframe-a-task-editor-header-that-shows-the/before-header-over-390.png), [1280 px](T0357-wireframe-a-task-editor-header-that-shows-the/before-header-over-1280.png)
- After, A: [390 px](T0357-wireframe-a-task-editor-header-that-shows-the/after-header-two-lines-390.png), [1280 px](T0357-wireframe-a-task-editor-header-that-shows-the/after-header-two-lines-1280.png)
- After, A long: [390 px](T0357-wireframe-a-task-editor-header-that-shows-the/after-header-two-lines-long-390.png), [1280 px](T0357-wireframe-a-task-editor-header-that-shows-the/after-header-two-lines-long-1280.png)
- After, B: [390 px](T0357-wireframe-a-task-editor-header-that-shows-the/after-header-one-line-390.png), [1280 px](T0357-wireframe-a-task-editor-header-that-shows-the/after-header-one-line-1280.png)
- After, B long: [390 px](T0357-wireframe-a-task-editor-header-that-shows-the/after-header-one-line-long-390.png), [1280 px](T0357-wireframe-a-task-editor-header-that-shows-the/after-header-one-line-long-1280.png)

## Task Execution Steps
- [x] **[Read]**      Read the task editor heading code, its CSS, and the wireframe page.
- [x] **[Implement]** Author a failing e2e test for the header proposal states.
- [x] **[Verify]**    Run the e2e test and confirm it fails.
- [x] **[Implement]** Add the header proposal screen with states A and B, and their styles.
- [x] **[Verify]**    Run the wireframe unit and e2e tests, lint, and the service-worker check.
- [x] **[Visual]**    Screenshot the current header and both alternatives at 390 and 1280 px.
- [ ] **[Review]**    Ask the user to choose an alternative or keep the current header.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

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

