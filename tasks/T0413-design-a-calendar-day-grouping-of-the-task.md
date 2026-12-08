---
id: T0413
owner: "@claude"
needs: []
branch: task/T0413-design-a-calendar-day-grouping-of-the-task
worktree: .plan/work/T0413-design-a-calendar-day-grouping-of-the-task
status: active
started_at: "2026-12-08T16:07:54Z"
ended_at: —
review: human
preview: none
protocol: standard
---
# T0413: Design a Calendar day grouping of the task and list views as wireframes, spec text, and requirement

## Goals
Design a Calendar day option of Group by as wireframes, spec text, and a requirement, so a human can review it before any build task exists.
Tasks form one group per calendar day in date order, with tasks due on no day last; Sort by stays available and orders tasks inside each day.
Draw the task view and the view options at 390 and 1280 px, and record the design in ui-design.md.
Follow the proposal and open points in technical-spec.md.
Completion check: `npx vitest run tests/unit/wireframes.test.js; npx playwright test tests/e2e/wireframes.spec.js`
Size estimate: 5 files, 260 lines

## Task Execution Steps
- [ ] **[Read]**      Read technical-spec.md, the Grouping and View Options sections of ui-design.md, and the Layout and Alignment Rules.
- [ ] **[Implement]** Author failing wireframe tests for the Calendar day states, header geometry at 390 and 1280 px, and the requirement.
- [ ] **[Verify]**    Run the new tests and confirm they fail because the states and requirement are missing.
- [ ] **[Implement]** Draw the Calendar day states in the All tasks and view options wireframes, with proposal-only CSS.
- [ ] **[Visual]**    Screenshot every state in light and dark at 390 and 1280 px; check alignment and tooltips.
- [ ] **[Doc]**       Add the requirement, update Grouping and View Options in ui-design.md, and add a CHANGELOG.md entry.
- [ ] **[Verify]**    Run the wireframe unit and e2e tests and confirm they pass.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-08] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-08] **[Review]**
  Review raised from agent to human.

