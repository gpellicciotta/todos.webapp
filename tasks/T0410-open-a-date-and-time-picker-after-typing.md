---
id: T0410
owner: "@claude"
needs: []
branch: task/T0410-open-a-date-and-time-picker-after-typing
worktree: .plan/work/T0410-open-a-date-and-time-picker-after-typing
status: active
started_at: "2026-12-08T20:55:08Z"
ended_at: —
review: human
preview: none
protocol: standard
---
# T0410: Open a date and time picker after typing a due tag in the add field

## Goals
Open a date and time picker under the add field after typing `[due: `, writing the chosen value into the tag.
Spec: [technical-spec.md](T0410-open-a-date-and-time-picker-after-typing/technical-spec.md).
Size estimate: 6 files, 350 lines

## Task Execution Steps
- [ ] **[Implement]** Author failing unit and Playwright tests for the due picker.
- [ ] **[Verify]**    Run the new tests and confirm they fail.
- [ ] **[Implement]** Build the due picker popup and wire it to the due tag.
- [ ] **[Visual]**    Capture screenshots and assert geometry at 390 and 1280 px.
- [ ] **[Doc]**       Add the wireframe, update the help docs and CHANGELOG.md.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-08] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-08] **[Review]**
  Review raised from agent to human.

