---
id: T0320
owner: "@codex"
session: codex-20261130-a07987
needs: []
branch: task/T0320-head-the-task-editor-with-a-status-icon
worktree: .plan/work/T0320-head-the-task-editor-with-a-status-icon
status: suspended
started_at: "2026-11-30T17:40:53Z"
ended_at: —
review: agent
preview: none
protocol: standard
---
# T0320: Head the task editor with a status icon, restyle its tab strip, and name days as today or with years

## Goals
Head the task editor with the row's status icon beside a medium-weight description, and the status in muted words under it.
Drop the status line from the Status tab, since the heading now shows it.
Set the tab strip apart on a sunken band that stays pinned while a tab scrolls.
Name days in every editor tab as Today, Yesterday, or Tomorrow, else with their year, such as 15 Nov 2026.
Show the exact date and time only in a tooltip.
The approved design is the proposal page in this task's folder; see technical-spec.md.

## Task Execution Steps
- [ ] **[Read]**      Read technical-spec.md and the proposal page screens Status, Notes, Configuration, and History.
- [ ] **[Implement]** Author failing unit and browser tests for the heading, the tab strip, and day names.
- [ ] **[Verify]**    Run the new tests and record their failure output in validation-proof.md.
- [ ] **[Implement]** Build the heading, the tab strip styles, and the shared day-name helper.
- [ ] **[Verify]**    Run the affected unit tests, task-editor.spec.js, and wireframes.spec.js until they pass.
- [ ] **[Visual]**    Capture before and after screenshots in light and dark, at 390 and 1280 px.
- [ ] **[Doc]**       Update ui-design.md, the wireframe page, and CHANGELOG.md.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-11-30] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-11-30] **[Verify]**
  The heading unit and browser checks failed as expected. Date tests, implementation, visual captures, and final verification remain incomplete.

