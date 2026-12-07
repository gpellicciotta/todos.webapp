---
id: T0391
owner: "@gemini"
session: antigravity-20261206-c11e72
needs: []
branch: task/T0391-wireframe-and-specify-the-daily-email-digest-section
worktree: .plan/work/T0391-wireframe-and-specify-the-daily-email-digest-section
status: completed
started_at: "2026-12-06T21:55:14Z"
ended_at: "2026-12-07T08:43:38Z"
review: human
preview: none
protocol: standard
usage:
  worker: {turns: 1, duration_s: 580.7, input: 275150, output: 41800, cache_read: 9333497}
review_status: approved
review_round: 1
review_requested_at: "2026-12-06T22:05:03Z"
work_duration: 590.9
reviewed_by: "@gpellicciotta"
completion-commit: 2d97e0812a957c2763de5dd315dd787162ddd2f7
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
- [x] **[Read]**      Read the Settings sections of ui-design.md and ui-wireframes.html, and REM-1 to REM-5.
- [x] **[Decide]**    Choose where the section sits, how local mode and the time zone show, and record it.
- [x] **[Doc]**       Add DIG- requirements to requirements.md for the switch, time, defaults, and connected-only rule.
- [x] **[Visual]**    Add the Daily email digest block to the settings wireframe in its off, on, and local states.
- [x] **[Doc]**       Specify the section in ui-design.md and add a CHANGELOG.md entry.
- [x] **[Visual]**    Screenshot the wireframe at 390 and 1280 px in light and dark and link the screenshots.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-06] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-06] **[Doc]**
  Filed from the daily email digest plan in todos.server (T0335 to T0341), at the owner's request on 2026-12-06.

- [2026-12-06] **[Review]**
  Review raised from agent to human.

- [2026-12-06] **[Read]**
  Read Settings in ui-design.md, ui-wireframes.html, REM-1 to REM-14, sync/settings.js, preferences.js, and todos.server T0335 specs.

- [2026-12-06] **[Decided]**
  Placed Daily email digest after Reminders; local mode shows hint and Connect link like Calendar feed.
  - Default time 07:30 via native time input.
  - Editable Time zone field initializes from device zone.
  - Noted sync NAME_RULE must allow unprefixed timezone.

- [2026-12-06] **[Doc]**
  Added DIG-1 through DIG-6 to docs/requirements.md and updated SYN-13 to include todos.daily-digest and timezone.

- [2026-12-06] **[Visual]**
  Added Daily email digest to docs/design/ui-wireframes.html Settings in local, connected (off), and digest-on states.

- [2026-12-06] **[Doc]**
  Specified Daily email digest in docs/specs/ui-design.md and added a v1.2.0-pre entry to CHANGELOG.md.

- [2026-12-06] **[Visual]**
  Captured before and after Settings wireframe screenshots at 390 and 1280 px in light and dark; unit and E2E wireframe checks passed.
  - Before: [390 light](T0391-wireframe-and-specify-the-daily-email-digest-section/before-settings-connected-390-light.png), [1280 dark](T0391-wireframe-and-specify-the-daily-email-digest-section/before-settings-connected-1280-dark.png).
  - After on: [390 light](T0391-wireframe-and-specify-the-daily-email-digest-section/after-settings-digest-on-390-light.png), [1280 dark](T0391-wireframe-and-specify-the-daily-email-digest-section/after-settings-digest-on-1280-dark.png).
  - After off and local: [390 off](T0391-wireframe-and-specify-the-daily-email-digest-section/after-settings-connected-390-light.png), [1280 local](T0391-wireframe-and-specify-the-daily-email-digest-section/after-settings-local-1280-light.png).

- [2026-12-06] **[Verify]**
  Recorded task outcomes; proof is in validation-proof.md.
  - Files touched: 3.
  - Lines touched: 60.
  - Reopenings: 0.

- [2026-12-06] **[Review]**
  Round 1 requested (mode: human).

- [2026-12-07] **[Review]**
  Round 1 approved by @gpellicciotta: Wireframes approved.

- [2026-12-07] **[Complete]**
  Task completed successfully.

