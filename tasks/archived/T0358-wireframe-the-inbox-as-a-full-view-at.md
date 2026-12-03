---
id: T0358
owner: "@claude-code"
needs: []
branch: —
worktree: —
status: completed
started_at: "2026-12-03T10:45:16Z"
ended_at: "2026-12-03T14:15:18Z"
review: none
preview: none
protocol: standard
review_status: approved
review_round: 6
review_requested_at: "2026-12-03T14:01:34Z"
reviewed_by: "@gpellicciotta"
completion-commit: 1e3b71364f2a2da65e4551c25b74e2e182f1e491
---
# T0358: Wireframe the inbox as a full view at #/inbox, with broadcast banners of every severity

## Goals
Wireframe the inbox as a full view at `#/inbox` in place of the bell popover, for the user to judge.
Show notifications of every type, selected rows, empty, and offline.
Wireframe error, warning, info, and several broadcast banners above a view.
Implement nothing in the app yet; T0359 builds the view once the user approves.
Completion check: `npx vitest run tests/unit/wireframes.test.js` and `npx playwright test tests/e2e/wireframes.spec.js -g "inbox|broadcast"` pass.
Size estimate: 5 files, 220 lines

### Screenshots
- After: Inbox [390](T0358-wireframe-the-inbox-as-a-full-view-at/after-inbox-unread-light-390.png) [1280](T0358-wireframe-the-inbox-as-a-full-view-at/after-inbox-unread-light-1280.png); Selected [390](T0358-wireframe-the-inbox-as-a-full-view-at/after-inbox-selected-light-390.png) [1280](T0358-wireframe-the-inbox-as-a-full-view-at/after-inbox-selected-light-1280.png); Empty [390](T0358-wireframe-the-inbox-as-a-full-view-at/after-inbox-empty-light-390.png) [1280](T0358-wireframe-the-inbox-as-a-full-view-at/after-inbox-empty-light-1280.png); Offline [390](T0358-wireframe-the-inbox-as-a-full-view-at/after-inbox-offline-dark-390.png) [1280](T0358-wireframe-the-inbox-as-a-full-view-at/after-inbox-offline-dark-1280.png); Error [390](T0358-wireframe-the-inbox-as-a-full-view-at/after-broadcast-banners-error-light-390.png) [1280](T0358-wireframe-the-inbox-as-a-full-view-at/after-broadcast-banners-error-light-1280.png); Warning [390](T0358-wireframe-the-inbox-as-a-full-view-at/after-broadcast-banners-warning-light-390.png) [1280](T0358-wireframe-the-inbox-as-a-full-view-at/after-broadcast-banners-warning-light-1280.png); Info [390](T0358-wireframe-the-inbox-as-a-full-view-at/after-broadcast-banners-info-light-390.png) [1280](T0358-wireframe-the-inbox-as-a-full-view-at/after-broadcast-banners-info-light-1280.png); Several [390](T0358-wireframe-the-inbox-as-a-full-view-at/after-broadcast-banners-several-dark-390.png) [1280](T0358-wireframe-the-inbox-as-a-full-view-at/after-broadcast-banners-several-dark-1280.png).
- Before, the app: panel [390](T0358-wireframe-the-inbox-as-a-full-view-at/before-inbox-panel-390.png) [1280](T0358-wireframe-the-inbox-as-a-full-view-at/before-inbox-panel-1280.png); banner [390](T0358-wireframe-the-inbox-as-a-full-view-at/before-broadcast-banner-390.png) [1280](T0358-wireframe-the-inbox-as-a-full-view-at/before-broadcast-banner-1280.png).

## Task Execution Steps
- [x] **[Read]**      Read the inbox view, the notices package, and the wireframe page.
- [x] **[Implement]** Author failing e2e and unit tests for the inbox and broadcast banner screens.
- [x] **[Verify]**    Run the tests and confirm they fail.
- [x] **[Implement]** Add the inbox and broadcast banner screens to the wireframe page.
- [x] **[Doc]**       Link both screens from ui-design.md and note the change in CHANGELOG.md.
- [x] **[Verify]**    Run the wireframe unit and e2e tests and lint.
- [x] **[Visual]**    Screenshot the new screens at 390 and 1280 px in light and dark.
- [x] **[Implement]** Rework banners into a full-width broadcast bar under the top bar, tests first.
- [x] **[Implement]** Inset the banner so its edge lines up with the selected nav item's bar, tests first.

## Execution Log
- [2026-12-03] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-03] **[Review]**
  Review raised from agent to human.

- [2026-12-03] **[Implement]**
  Added the Inbox view and Broadcast banners wireframe screens, tests, and ui-design.md links; full verification waits on a concurrent T0357 edit in the same files.

- [2026-12-03] **[Decided]**
  Moved the task to a manual worktree and branch, since plan starts interactive tasks in place and another session was editing the same files.

- [2026-12-03] **[Verify]**
  Rebased onto T0357's 2d4fa30; wireframe unit and all 31 e2e tests and lint pass; see validation-proof.md.

- [2026-12-03] **[Review]**
  Open question: the neutral look sets the warning color to the danger color, so error and warning banners and badges look the same.

- [2026-12-03] **[Verify]**
  Recorded task outcomes.
  - Files touched: 4.
  - Lines touched: 161.
  - Reopenings: 0.

- [2026-12-03] **[Review]**
  Round 1 requested (mode: human).

- [2026-12-03] **[Review]**
  Round 1 rejected by @gpellicciotta: Broadcasts should span the whole screen, as a separate top-level bar under the header bar.

- [2026-12-03] **[Implement]**
  Moved the broadcast banner into .app__broadcast-bar, a full-width row under the top bar, with its icon and Dismiss on the top bar's edges.

- [2026-12-03] **[Verify]**
  Rebased on d094113; wireframe, shell, and inbox e2e (69), unit, lint, and service-worker checks pass.
  - Files touched: 7.
  - Lines touched: 236.
  - Reopenings: 0.

- [2026-12-03] **[Review]**
  Round 2 requested (mode: human).

- [2026-12-03] **[Review]**
  Round 2 rejected by @gpellicciotta: The banner's orange left bar should line up with the blue left bar of the selected All tasks item.

- [2026-12-03] **[Implement]**
  Inset the banner in the full-width bar: wide, its edge meets the current nav item's bar; on a phone, the title and list.

- [2026-12-03] **[Verify]**
  Wireframe, shell, and inbox e2e (69), unit, lint, and service-worker checks pass; one T0357 test timed out once under load.
  - Files touched: 7.
  - Lines touched: 242.
  - Reopenings: 0.

- [2026-12-03] **[Review]**
  Round 3 requested (mode: human).

- [2026-12-03] **[Review]**
  Round 3 approved by @giova.

- [2026-12-03] **[Review]**
  Round 4 approved by @gpellicciotta.

- [2026-12-03] **[Decided]**
  User keeps the neutral look's shared color for error and warning banners; role and wording tell them apart.

- [2026-12-03] **[Implement]**
  Rebased on f34d743, bumped the service worker to 2026-12-03.7, re-verified (69 e2e pass), and squash-merged as 76de81c.

- [2026-12-03] **[Review]**
  Approval bound to 7f8b16e; the merged 76de81c differs only by the rebase onto f34d743 and the service worker version 2026-12-03.7.

- [2026-12-03] **[Review]**
  Round 5 requested (mode: human); the work changed after the round 4 approval of commit 7f8b16e.

- [2026-12-03] **[Review]**
  Round 5 approved by @gpellicciotta.

- [2026-12-03] **[Review]**
  Round 6 approved by @gpellicciotta.

- [2026-12-03] **[Review]**
  Review lowered from human to none by @gpellicciotta: Approved in round 6; the squash merge 76de81c holds the approved tree, which plan's staleness check cannot match..

- [2026-12-03] **[Complete]**
  Task completed successfully.

