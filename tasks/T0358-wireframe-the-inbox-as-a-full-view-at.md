---
id: T0358
owner: "@claude-code"
needs: []
branch: —
worktree: —
status: active
started_at: "2026-12-03T10:45:16Z"
ended_at: —
review: human
preview: none
protocol: standard
---
# T0358: Wireframe the inbox as a full view at #/inbox, with broadcast banners of every severity

## Goals
Wireframe the inbox as a full view at `#/inbox` in place of the bell popover, for the user to judge.
Show its states: notifications of every type, rows selected for bulk actions, empty, and offline.
Wireframe broadcast banners above a view: error, warning, info, and several with "View all 3 alerts".
Implement nothing in the app yet; T0359 builds the view once the user approves.
Completion check: `npx vitest run tests/unit/wireframes.test.js` and `npx playwright test tests/e2e/wireframes.spec.js -g "inbox|broadcast"` pass.
Size estimate: 5 files, 220 lines

## Task Execution Steps
- [x] **[Read]**      Read the inbox view, the notices package, and the wireframe page.
- [x] **[Implement]** Author failing e2e and unit tests for the inbox and broadcast banner screens.
- [x] **[Verify]**    Run the tests and confirm they fail.
- [ ] **[Implement]** Add the inbox and broadcast banner screens to the wireframe page.
- [ ] **[Doc]**       Link both screens from ui-design.md and note the change in CHANGELOG.md.
- [ ] **[Verify]**    Run the wireframe unit and e2e tests and lint.
- [ ] **[Visual]**    Screenshot the new screens at 390 and 1280 px in light and dark.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-03] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-03] **[Review]**
  Review raised from agent to human.

- [2026-12-03] **[Implement]**
  Added the Inbox view and Broadcast banners wireframe screens, tests, and ui-design.md links; full verification waits on a concurrent T0357 edit in the same files.

