---
id: T0431
owner: ~
needs: [T0430]
branch: —
worktree: —
status: ready
started_at: —
ended_at: —
review: agent
preview: none
protocol: standard
---
# T0431: Show views only once their first data is ready, without premature empty states

## Goals
Apply the editor rule of T0430 to the views of the main column.
Show a view only once its first data is ready, so it never shows an empty state, note, or toolbar that the data then replaces.

Help keeps its specified per-card loading states.

## Task Execution Steps
- [ ] **[Implement]** Author the failing unit and end-to-end tests of the technical specification.
- [ ] **[Verify]**    Run the new tests and record that they fail.
- [ ] **[Implement]** Reveal each view only once ready, and bound its server reads.
- [ ] **[Verify]**    Run the affected tests, the integration scenario, and a slow-server browser check.
- [ ] **[Doc]**       Update ui-design.md and CHANGELOG.md.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-10] **[Doc]**
  Companion task file scaffolded at task creation.
