---
id: T0321
owner: "@codex"
session: codex-20261201-e317ab
needs: []
branch: task/T0321-show-every-log-field-with-compact-hours-and
worktree: .plan/work/T0321-show-every-log-field-with-compact-hours-and
status: suspended
started_at: "2026-12-01T01:31:25Z"
ended_at: —
review: agent
preview: none
protocol: standard
---
# T0321: Show every log field with compact hours and minutes, and simplify the Notes and Configuration fields of the task editor

## Goals
Show every Log form field at all times, the goal's own field first, and drop the "+ Time spent", "+ Amount", and "+ Check" buttons.
Enter time as hours and minutes side by side, each sized for two digits, aligned to the right edge; Target uses the same field.
Rename the Log form's "Label (optional)" to "Comment".
Drop the visible "Add note" label so the note field spans the editor.
Turn Goal and Recurrence into drop-downs labeled by their section headings.
Show the task's lists under Add to list as small removable chips.
The design is in T0320's proposal page; see technical-spec.md.

## Task Execution Steps
- [x] **[Read]**      Read technical-spec.md and the proposal page screens Status, Notes, and Configuration.
- [ ] **[Implement]** Author failing unit and browser tests for the log fields, duration field, drop-downs, note field, and chips.
- [ ] **[Verify]**    Run the new tests and record their failure output in validation-proof.md.
- [ ] **[Implement]** Build the form changes and move their draft styles into src/css.
- [ ] **[Verify]**    Run the affected unit tests, task-editor.spec.js, and wireframes.spec.js until they pass.
- [ ] **[Visual]**    Capture before and after screenshots in light and dark, at 390 and 1280 px.
- [ ] **[Doc]**       Update ui-design.md, the wireframe page, and CHANGELOG.md.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-11-30] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-01] **[Verify]**
  The first log-field regression test fails because the time field is hidden. Implementation and remaining verification are incomplete.

