---
id: T0436
owner: "@gemini"
session: antigravity-20261211-356df8
needs: []
branch: task/T0436-research-and-wireframe-a-utility-view-close-control
worktree: .plan/work/T0436-research-and-wireframe-a-utility-view-close-control
status: completed
started_at: "2026-12-11T02:29:05Z"
ended_at: "2026-12-11T08:46:43Z"
review: human
preview: none
protocol: standard
usage:
  worker: {turns: 1, duration_s: 1146.9, input: 382883, output: 67108, cache_read: 17287540}
review_status: approved
review_round: 1
review_requested_at: "2026-12-11T02:48:23Z"
work_duration: 1159.4
reviewed_by: "@gpellicciotta"
completion-commit: a32a5cf913be91e88e2a9b4257e42352277c2cb3
---
# T0436: Research and wireframe a utility view close control that is easy to find, such as in the top bar

## Goals
The owner finds the close button of Help, Stats, Settings, and other utility views hard to spot.
Research how established web apps leave settings-like views, citing sources per the research-guidelines skill.
Compare a top bar close or back control, such as before the account button, with the in-view button.
Wireframe two or three options at 390 and 1280 px, with a recommendation.
Keep the Utility view exit behavior: return target, Escape, and accessible names.
Change no code; record the implementation as a follow-up task once approved.

### Declared Files
- docs/specs/ui-design.md
- docs/design/ui-wireframes.html

Completion check: the owner picks an option, and the wireframe tests pass.
Size estimate: 2 files, 150 lines

## Task Execution Steps
- [x] **[Read]**      Research close and back patterns in Material, Apple HIG, and common web apps.
- [x] **[Doc]**       Wireframe the options at phone and desktop widths, with findings and sources.
- [x] **[Decide]**    Recommend one option and update Utility view exit in ui-design.md.
- [x] **[Verify]**    Run the wireframe browser tests.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-11] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-11] **[Review]**
  Review raised from agent to human.

- [2026-12-11] **[Read]**
  Researched utility view exit patterns in Material 3, Apple HIG, NN/g, Primer, Carbon, and Google Calendar.

- [2026-12-11] **[Doc]**
  Wireframed Options A, B, and C across Settings, Help, Recycle bin, and Stats at 390 and 1280 px.

- [2026-12-11] **[Decided]**
  Recommended Option A (top-bar close icon before Account) and updated Utility view exit with findings and sources.

- [2026-12-11] **[Verify]**
  Verified wireframes and spec with browser, unit, and markdown checks; captured before and after screenshots.
  - 76 Playwright wireframe tests passed; 17 unit tests passed.
  - Before: [before-settings-light.png](T0436-research-and-wireframe-a-utility-view-close-control/before-settings-light.png).
  - After: [after-option-a-settings-light.png](T0436-research-and-wireframe-a-utility-view-close-control/after-option-a-settings-light.png), [option-b-settings-light.png](T0436-research-and-wireframe-a-utility-view-close-control/option-b-settings-light.png), [option-c-settings-light.png](T0436-research-and-wireframe-a-utility-view-close-control/option-c-settings-light.png).

- [2026-12-11] **[Verify]**
  Recorded task outcomes.
  - Files touched: 2.
  - Lines touched: 101.
  - Reopenings: 0.

- [2026-12-11] **[Review]**
  Round 1 requested (mode: human).

- [2026-12-11] **[Review]**
  Round 1 approved by @gpellicciotta.

- [2026-12-11] **[Complete]**
  Task completed successfully.

