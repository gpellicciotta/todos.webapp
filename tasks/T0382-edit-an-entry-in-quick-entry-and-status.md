---
id: T0382
owner: "@gemini"
needs: []
branch: task/T0382-edit-an-entry-in-quick-entry-and-status
worktree: .plan/work/T0382-edit-an-entry-in-quick-entry-and-status
status: active
started_at: "2026-12-07T09:05:18Z"
ended_at: —
review: agent
preview: none
protocol: standard
---
# T0382: Edit an entry in quick entry and Status as a new log plus an undo, warning when a verdict changes

## Goals
Build entry editing that T0375 specified, in quick entry and in Status.
Edit opens the entry form in place with the entry's fields filled in, and Cancel and Save.
Save posts a new log at the original time, then an undo-log of the old entry, with an Undo toast.
A save that changes a past verdict says so first; food entries refill the food parts from the comment and amount.
Completion check: `npx vitest run tests/unit/task-editor.test.js tests/unit/quick-log.test.js` and `npx playwright test tests/e2e/task-editor.spec.js` pass.
Size estimate: 8 files, 400 lines

## Task Execution Steps
- [ ] **[Read]**      Read the approved T0375 editing rules and wireframes, entry-form.js, quick-log.js, and task-editor.js.
- [ ] **[Implement]** Author failing tests for editing a run, a food, an old food entry, and a verdict change.
- [ ] **[Verify]**    Run the new tests and confirm they fail for the expected reason.
- [ ] **[Implement]** Build Edit and Save on the entry rows of quick entry and Status.
- [ ] **[Verify]**    Run unit and e2e suites, geometry checks at 390 and 1280 px, lint, and the service-worker check.
- [ ] **[Doc]**       Update module headers, ui-design.md where the spec left gaps, and CHANGELOG.md.
- [ ] **[Visual]**    Screenshot the changed screens before and after at 390 and 1280 px in light and dark.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-06] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-06] **[Review]**
  Review raised from agent to human.

- [2026-12-06] **[Review]**
  Review lowered from human to agent by @gpellicciotta: After UI design is finished, agent reviews are fine.

