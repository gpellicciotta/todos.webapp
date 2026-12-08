---
id: T0411
owner: "@claude"
needs: []
branch: task/T0411-design-the-compact-people-with-access-row-of
worktree: .plan/work/T0411-design-the-compact-people-with-access-row-of
status: active
started_at: "2026-12-08T08:05:22Z"
ended_at: —
review: human
preview: none
protocol: standard
---
# T0411: Design the compact People with access row of the list Sharing section as wireframes, spec text, and requirement

## Goals
Design a one-row People with access entry for the list editor's Sharing section as wireframes, so a human can review it before any build task exists.
Each person shows email, role as plain text, then a pencil and an x. The pencil turns the role into a select and itself into Save; the x then cancels. Otherwise the x asks "Stop sharing" or "Keep" in the row.
Draw all states at 390 and 1280 px, record the design in ui-design.md, and add requirement SHR-9.
Follow the proposal and open points in technical-spec.md.
Completion check: `npx vitest run tests/unit/wireframes.test.js; npx playwright test tests/e2e/wireframes.spec.js`
Size estimate: 5 files, 220 lines

## Task Execution Steps
- [ ] **[Read]**      Read technical-spec.md, the Sharing Section of ui-design.md, sharing.js, and the Layout and Alignment Rules.
- [ ] **[Implement]** Author failing wireframe tests for the Sharing states, row geometry at 390 and 1280 px, and SHR-9.
- [ ] **[Verify]**    Run the new tests and confirm they fail because the states and requirement are missing.
- [ ] **[Implement]** Draw the Sharing states in the listEditor function of ui-wireframes.html, with proposal-only CSS.
- [ ] **[Visual]**    Screenshot every state in light and dark at 390 and 1280 px; check alignment and tooltips.
- [ ] **[Doc]**       Add SHR-9 to requirements.md, rewrite the Sharing Section of ui-design.md, and add a CHANGELOG.md entry.
- [ ] **[Verify]**    Run the wireframe unit and e2e tests and confirm they pass.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-08] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-08] **[Review]**
  Review raised from agent to human.

