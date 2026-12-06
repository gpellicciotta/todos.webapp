---
id: T0370
owner: "@codex"
session: codex-20261204-faeb36
needs: []
branch: task/T0370-add-the-top-right-close-button-and-escape
worktree: .plan/work/T0370-add-the-top-right-close-button-and-escape
status: completed
started_at: "2026-12-04T06:25:44Z"
ended_at: "2026-12-04T07:03:46Z"
review: agent
preview: none
protocol: standard
usage:
  worker: {turns: 1, duration_s: 755.7, input: 88522, output: 16427, cache_read: 7051648, cache_write: 0}
review_status: approved
review_round: 1
review_requested_at: "2026-12-04T06:38:30Z"
work_duration: 767.9
reviewed_by: "@gpellicciotta"
completion-commit: 3425a19e54e726c1aa02622c77bb817a844fda71
---
# T0370: Add the top-right close button and Escape exit to Settings, Help, Recycle bin, Inbox, and Sync log

## Goals
Build the top-right `.app__view` close button and `Escape` exit across all five utility views as T0369 approved them.
Settings, Help, Recycle bin, Inbox, and Sync log show the button; primary views including Foods do not.
Activating close or pressing `Escape` returns to the last primary view visited in the session, defaulting to `#/tasks`.
Update the `Escape` shortcut entry in [faq.md](../../../docs/tutorial/faq.md) and assert layout alignment at 390 and 1280 px.
Completion check: `npx vitest run tests/unit/layout.test.js` and `npx playwright test tests/e2e/shell.spec.js tests/e2e/focus.spec.js` pass.
Size estimate: 8 files, 240 lines

## Task Execution Steps
- [x] **[Read]**      Read the approved T0369 wireframes and rules, [app.js](../../../src/js/app.js), [layout.js](../../../src/js/ui/layout.js), and the five utility views.
- [x] **[Implement]** Author failing unit and e2e tests for close buttons, primary-view return targets, and `Escape` precedence.
- [x] **[Verify]**    Run the new tests and confirm they fail for the expected reason.
- [x] **[Implement]** Render the `.app__view` close button on utility views and wire close and `Escape` navigation.
- [x] **[Verify]**    Run unit and e2e suites, [geometry.js](../../../tests/e2e/geometry.js) checks at 390 and 1280 px, lint, and service-worker check.
- [x] **[Doc]**       Update [faq.md](../../../docs/tutorial/faq.md), [ui-design.md](../../../docs/specs/ui-design.md) if needed, and [CHANGELOG.md](../../../CHANGELOG.md).
- [x] **[Visual]**    Screenshot the five utility views before and after at 390 and 1280 px.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-04] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-04] **[Review]**
  Review raised from agent to human.

- [2026-12-04] **[Verify]**
  Captured before and after views in light and dark at 390 and 1280 pixels; inspected contact sheets.
  - Dark captures passed console and network checks.
  - See companion contact-sheet.png and dark-contact-sheet.png.

- [2026-12-04] **[Verify]**
  Unit, browser, geometry, lint, and service-worker checks passed; verification output is in validation-proof.md.

- [2026-12-04] **[Read]**
  Read the approved design, runtime routes, and utility view requirements.

- [2026-12-04] **[Implement]**
  Added failing unit and browser tests for close navigation and Escape handling.

- [2026-12-04] **[Implement]**
  Added utility close controls, primary route memory, and Escape precedence.

- [2026-12-04] **[Doc]**
  Updated the FAQ shortcut and changelog.

- [2026-12-04] **[Visual]**
  Inspected [before](T0370-add-the-top-right-close-button-and-escape/before-settings-390.png) and [after](T0370-add-the-top-right-close-button-and-escape/after-settings-390.png) captures; contact sheets cover all views and themes.

- [2026-12-04] **[Review]**
  Round 1 requested (mode: human).

- [2026-12-04] **[Review]**
  Round 1 approved by @gpellicciotta.

- [2026-12-04] **[Review]**
  Review lowered from human to agent by @gpellicciotta: Initial UI review done; technical follow-up review can be done by agent.

- [2026-12-04] **[Complete]**
  Task completed successfully.

