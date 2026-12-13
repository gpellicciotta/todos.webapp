---
id: T0440
owner: "@claude"
session: claude-20261211-20232a
needs: []
branch: task/T0440-move-the-utility-view-close-button-into-the
worktree: .plan/work/T0440-move-the-utility-view-close-button-into-the
status: completed
started_at: "2026-12-11T09:04:14Z"
ended_at: "2026-12-11T11:22:04Z"
review: human
preview: none
protocol: standard
usage:
  worker: {turns: 1, duration_s: 1294.5, input: 164, output: 41768, cache_read: 9557726, cache_write: 146188}
review_status: approved
review_round: 1
review_requested_at: "2026-12-11T09:26:01Z"
work_duration: 1309.2
reviewed_by: "@gpellicciotta"
completion-commit: e7c98946c73f38dd8aede613334eb315cde29c88
---
# T0440: Move the utility view close button into the top bar before the account button (T0436 Option A)

## Goals
The owner chose Option A of T0436's [Exit Control Research and Options](../../../docs/specs/ui-design.md#exit-control-research-and-options) on 2026-12-11.
Utility views close from a borderless `×` icon button in the top bar, so the exit never scrolls away.

## Requirements
- Settings, Help, Recycle bin, Inbox, Sync log, and Stats show the close button in `.app__top-actions`.
  - It sits right before the account button, after the inbox bell, the sync indicator, and any view actions button.
  - It is an `.icon-button` with the `close` glyph, the same size as the other top bar icon buttons.
  - Primary views show no close button, as now.
- Remove the in-view `.utility-close` button and the room it took above the content.
- Keep what closing does: the return target, Escape, and every accessible name.
  - This includes T0422's per-task Stats names, `Back to the task` and `Back to Stats`.
  - The shell tooltip still uses the accessible name; omit `title`.
- Focus: after a utility view opens, focus goes where it goes today; the close button joins the top bar's tab order.
- Layout at 360, 390, and 1280 px: the title truncates before any top bar button moves or clips.
- Turn T0436's "pending owner approval" text into the decision, and drop the B and C wireframe states.

## Task Execution Steps
- [x] **[Doc]**       Record the decision in `ui-design.md` Utility view exit, and update the wireframes and style gallery.
- [x] **[Verify]**    Write failing e2e tests for the top bar close button of each utility view, at 390 and 1280 px.
- [x] **[Implement]** Move the close button into the top bar in `layout.js` and the stylesheet, and remove `.utility-close`.
- [x] **[Verify]**    Run the unit, lint, service worker, and full Playwright suites; assert alignment with `geometry.js`.
- [x] **[Doc]**       Update CHANGELOG.md, bump the service worker VERSION, and attach before and after screenshots.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Verification
- Each utility view at 390 and 1280 px, by pointer and keyboard:
  - The close button shares the top bar's center line with the account button, with the top bar's icon gap.
  - Its optical edge matches the other top bar icon buttons (`geometry.js`).
  - Activating it, or Escape, returns to the same place as today, including both per-task Stats targets.
- At 360 px, the Recycle bin top bar with bell, actions, close, and account does not overflow.
- No `.utility-close` remains in `src/`, the wireframes, or the gallery.

## Size
**[Estimation]** About 10 files and 300 lines: `layout.js`, `app.js`, the stylesheet, the views that held the close button, tests, specs, and wireframes.

## Execution Log
- [2026-12-11] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-11] **[Review]**
  Review raised from agent to human.

- [2026-12-11] **[Doc]**
  Recorded the Option A decision in ui-design.md, made the wireframes show it only, and added a gallery specimen.

- [2026-12-11] **[Verify]**
  Wrote utility-close.spec.js at 360, 390, and 1280 px; nine of eleven tests failed before the change.
  - Primary-view checks passed before and after.

- [2026-12-11] **[Implement]**
  Moved the close button into the top bar in layout.js and removed the .utility-close row and styles.

- [2026-12-11] **[Verify]**
  Unit, lint, service worker, and full Playwright suites passed; see validation-proof.md.
  - Vitest: 2738 passed.
  - Playwright: 605 passed.
  - Lint and check:sw exit 0.

- [2026-12-11] **[Doc]**
  Updated CHANGELOG.md, bumped VERSION to 2026-12-11.6, and stored before and after screenshots.
  - [Settings 390 before](T0440-move-the-utility-view-close-button-into-the/before-settings-390.png).
  - [Settings 390 after](T0440-move-the-utility-view-close-button-into-the/after-settings-390.png).
  - [Recycle bin 390 before](T0440-move-the-utility-view-close-button-into-the/before-bin-390.png).
  - [Recycle bin 390 after](T0440-move-the-utility-view-close-button-into-the/after-bin-390.png).

- [2026-12-11] **[Doc]**
  Size note: 12 counted files and 223 lines; the UI change, wireframes, specs, and tests cannot merge apart.

- [2026-12-11] **[Verify]**
  Recorded the task outcomes.
  - Files touched: 12.
  - Lines touched: 223.
  - Reopenings: 0.

- [2026-12-11] **[Review]**
  Round 1 requested (mode: human).

- [2026-12-11] **[Review]**
  Round 1 approved by @gpellicciotta: Utility close button moved into the top bar.

- [2026-12-11] **[Complete]**
  Task completed successfully.

