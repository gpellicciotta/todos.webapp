---
id: T0383
owner: "@gemini"
needs: []
branch: task/T0383-replace-the-status-stepper-and-check-off-previous
worktree: .plan/work/T0383-replace-the-status-stepper-and-check-off-previous
status: active
started_at: "2026-12-06T21:15:56Z"
ended_at: —
review: agent
preview: none
protocol: standard
---
# T0383: Replace the Status stepper and Check off previous period with Log one and Mark not done

## Goals
Build the Status actions that T0375 specified.
An "at least N" Times task shows Log one; the checks stepper goes.
A done "at least 1" task shows Mark not done; Check off previous period goes, with its grace helpers if unused.
Completion check: `npx vitest run tests/unit/task-editor.test.js` and `npx playwright test tests/e2e/task-editor.spec.js` pass.
Size estimate: 5 files, 250 lines

## Task Execution Steps
- [ ] **[Read]**      Read the approved T0375 Status actions rules and wireframes, and the actions in task-editor.js.
- [ ] **[Implement]** Author failing unit tests and e2e scenarios for Log one, Mark not done, and the removed controls.
- [ ] **[Verify]**    Run the new tests and confirm they fail for the expected reason.
- [ ] **[Implement]** Replace the stepper and Check off previous period.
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

