---
id: T0391
owner: "@gemini"
needs: []
branch: task/T0391-wireframe-and-specify-the-daily-email-digest-section
worktree: .plan/work/T0391-wireframe-and-specify-the-daily-email-digest-section
status: active
started_at: "2026-12-06T21:55:14Z"
ended_at: —
review: human
preview: none
protocol: standard
---
# T0391: Wireframe and specify the Daily email digest section of Settings: a switch, a local time, and the time zone it uses

## Goals
Wireframe a Daily email digest section in Settings and specify it in the requirements and the UI design.
The section has a switch, off by default, and a local time of day; it shows only while connected, since the service sends the mail.
It states the time zone the digest uses and how a user changes it.
Documentation and wireframe only; T0392 builds it.
Completion check: the wireframe renders at 390 and 1280 px, and the owner approves it.
Size estimate: 4 files, 120 lines

## Task Execution Steps
- [ ] **[Read]**      Read the Settings sections of ui-design.md and ui-wireframes.html, and REM-1 to REM-5.
- [ ] **[Decide]**    Choose where the section sits, how local mode and the time zone show, and record it.
- [ ] **[Doc]**       Add DIG- requirements to requirements.md for the switch, time, defaults, and connected-only rule.
- [ ] **[Visual]**    Add the Daily email digest block to the settings wireframe in its off, on, and local states.
- [ ] **[Doc]**       Specify the section in ui-design.md and add a CHANGELOG.md entry.
- [ ] **[Visual]**    Screenshot the wireframe at 390 and 1280 px in light and dark and link the screenshots.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-06] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-06] **[Doc]**
  Filed from the daily email digest plan in todos.server (T0335 to T0341), at the owner's request on 2026-12-06.

- [2026-12-06] **[Review]**
  Review raised from agent to human.

