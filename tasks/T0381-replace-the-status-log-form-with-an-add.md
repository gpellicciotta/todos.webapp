---
id: T0381
owner: "@gemini"
needs: []
branch: task/T0381-replace-the-status-log-form-with-an-add
worktree: .plan/work/T0381-replace-the-status-log-form-with-an-add
status: active
started_at: "2026-12-06T19:55:59Z"
ended_at: —
review: agent
preview: none
protocol: standard
---
# T0381: Replace the Status Log form with an Add entry box holding When, the Times check box, and Time spent

## Goals
Build Status's Add entry box that T0375 specified, on the entry form of T0378.
It opens from a right-aligned Add entry button and is titled with the shown period.
It holds the measure's parts, Time spent, Comment, When, and on Times tasks "Counts as done" or "Counts as one".
Status allows an entry with only a comment on Amount and Reading tasks.
Completion check: `npx vitest run tests/unit/task-editor.test.js` and `npx playwright test tests/e2e/task-editor.spec.js` pass.
Size estimate: 6 files, 380 lines

## Task Execution Steps
- [ ] **[Read]**      Read the approved T0375 Add entry rules and wireframes, entry-form.js, and task-editor.js.
- [ ] **[Implement]** Author failing unit tests and e2e scenarios for adding into a past period, time-only work, and When.
- [ ] **[Verify]**    Run the new tests and confirm they fail for the expected reason.
- [ ] **[Implement]** Replace the Log form with the Add entry box.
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

