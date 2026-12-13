---
id: T0457
owner: "@claude"
session: claude-20261213-12213e
needs: []
branch: task/T0457-show-administrators-an-admin-console-item-in-the
worktree: .plan/work/T0457-show-administrators-an-admin-console-item-in-the
status: completed
started_at: "2026-12-13T08:51:34Z"
ended_at: "2026-12-13T10:20:06Z"
review: agent
preview: none
protocol: standard
usage:
  worker: {turns: 7, duration_s: 1945.0, input: 222, output: 49903, cache_read: 15390738, cache_write: 186792}
  review: {turns: 1, duration_s: 127.0, input: 20, output: 4371, cache_read: 485632, cache_write: 45165}
work_duration: 494.6
review_status: approved
review_round: 1
review_requested_at: "2026-12-13T10:17:52Z"
reviewed_by: "@claude"
review_session: claude-20261213-2d37a2
completion-commit: cdeb1e4a7230dd79f23c467d5bfbea7b73e8a553
---
# T0457: Show administrators an Admin Console item in the user menu

## Goals
Show signed-in administrators an Admin Console item in the user menu, directly above Help.
It opens the Admin Console of the server the account is connected to.
Nobody else sees the item.
See the technical spec for the details and tests.

## Task Execution Steps
- [x] **[Read]**      Read the technical spec, `user-menu.js`, `session.js`, `auth.js`, and the User Menu section of `ui-design.md`.
- [x] **[Implement]** Add the failing unit and e2e tests of the technical spec.
- [x] **[Verify]**    Run the new tests and confirm they fail.
- [x] **[Implement]** Keep the admin role in the session and show the menu item.
- [x] **[Verify]**    Run all unit and e2e tests and the service worker version check.
- [x] **[Visual]**    Take before and after screenshots of the menu at 390 and 1280 px, light and dark.
- [x] **[Doc]**       Update the requirements, the UI design, the wireframes, the gallery, and `CHANGELOG.md`.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-13] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-13] **[Decided]**
  Session keeps admin in its record; pull reads GET /api/users/me once when a live session lacks it, even with a known user-id.

- [2026-12-13] **[Decided]**
  New requirement CON-15 holds the item; HLP-1 now places Admin Console between Settings and Help.

- [2026-12-13] **[Visual]**
  Captured the menu of a seeded administrator at 390 and 1280 px, light and dark, with no console errors.
  - Before: [390 light](T0457-show-administrators-an-admin-console-item-in-the/before-menu-390-light.png), [390 dark](T0457-show-administrators-an-admin-console-item-in-the/before-menu-390-dark.png), [1280 light](T0457-show-administrators-an-admin-console-item-in-the/before-menu-1280-light.png), [1280 dark](T0457-show-administrators-an-admin-console-item-in-the/before-menu-1280-dark.png).
  - After: [390 light](T0457-show-administrators-an-admin-console-item-in-the/after-menu-390-light.png), [390 dark](T0457-show-administrators-an-admin-console-item-in-the/after-menu-390-dark.png), [1280 light](T0457-show-administrators-an-admin-console-item-in-the/after-menu-1280-light.png), [1280 dark](T0457-show-administrators-an-admin-console-item-in-the/after-menu-1280-dark.png).

- [2026-12-13] **[Read]**
  Read the technical spec, user-menu.js, session.js, auth.js, pull.js, and the User Menu section of ui-design.md.

- [2026-12-13] **[Implement]**
  Added failing session, user menu, and connect e2e tests, including geometry checks at 390 and 1280 px.

- [2026-12-13] **[Verify]**
  New tests failed as expected: 11 unit failures and 2 e2e failures; see validation-proof.md.

- [2026-12-13] **[Implement]**
  Kept the admin role in the session, read it once for older sessions on pull, and added the menu item and icon.

- [2026-12-13] **[Doc]**
  Updated requirements (CON-15, HLP-1), the UI design User Menu, the wireframes, the gallery specimen, and CHANGELOG.md.

- [2026-12-13] **[Implement]**
  Size note: 355 counted lines against a 200-line estimate; tests grew with geometry and older-session cases.
  - Files touched: 13.
  - Lines touched: 355.
  - Reopenings: 0.

- [2026-12-13] **[Verify]**
  Started the full e2e suite under plan tasks supervise; verification 20261213T092452-28488-8bfbc1, PID 28712.
  - Command: npx playwright test --reporter=line.

- [2026-12-13] **[Verify]**
  Supervised e2e run never started: npx is a .cmd shim, and CreateProcess raised WinError 2. Rerun through node and the Playwright CLI.

- [2026-12-13] **[Verify]**
  Reran the full e2e suite supervised through node and the Playwright CLI; verification 20261213T092624-10940-63feda, PID 17944.

- [2026-12-13] **[Verify]**
  Full e2e run: 639 passed, 1 failed; wireframes SHR-9 timed out on the sharing preview and passed when rerun alone.

- [2026-12-13] **[Verify]**
  Merged main with T0456, kept both changelog lines, and bumped the worker to 2026-12-13.3.
  - Lint and worker check passed.
  - 2,843 unit tests passed.
  - Connect, shell, inbox, and wireframes e2e: 149 passed.

- [2026-12-13] **[Review]**
  Round 1 requested (mode: agent).

- [2026-12-13] **[Review]**
  Round 1 approved by @claude: Approved: the work meets every goal and spec item, and the relevant tests pass.
  - Findings: [review-findings-1.md](T0457-show-administrators-an-admin-console-item-in-the/review-findings-1.md).

- [2026-12-13] **[Complete]**
  Task completed successfully.

