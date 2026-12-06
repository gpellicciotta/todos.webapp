---
id: T0384
owner: "@gemini"
needs: []
branch: task/T0384-add-an-edit-entries-button-to-each-history
worktree: .plan/work/T0384-add-an-edit-entries-button-to-each-history
status: active
started_at: "2026-12-06T21:38:17Z"
ended_at: —
review: agent
preview: none
protocol: standard
---
# T0384: Add an Edit entries button to each History occurrence that opens Status at that period

## Goals
Build History's Edit entries that T0375 specified.
Each occurrence fold offers a quiet Edit entries button beside its first group title.
It switches to the Status tab at that occurrence's period, with the focus on the period title.
Completion check: `npx vitest run tests/unit/task-editor.test.js` and `npx playwright test tests/e2e/task-editor.spec.js` pass.
Size estimate: 5 files, 200 lines

## Task Execution Steps
- [ ] **[Read]**      Read the approved T0375 History rules and wireframes, task-history.js, and the period navigation of T0380.
- [ ] **[Implement]** Author failing unit tests and an e2e scenario for Edit entries on a past occurrence.
- [ ] **[Verify]**    Run the new tests and confirm they fail for the expected reason.
- [ ] **[Implement]** Add Edit entries to each occurrence and open Status at its period.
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

