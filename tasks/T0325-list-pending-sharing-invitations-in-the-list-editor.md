---
id: T0325
owner: "@codex"
session: codex-20261130-74b286
needs: []
branch: task/T0325-list-pending-sharing-invitations-in-the-list-editor
worktree: .plan/work/T0325-list-pending-sharing-invitations-in-the-list-editor
status: completed
started_at: "2026-11-30T19:33:55Z"
ended_at: "2026-12-01T00:38:53Z"
review: agent
preview: none
protocol: standard
usage:
  worker: {turns: 3, duration_s: 975.3, input: 310285, output: 30140, cache_read: 16261120, cache_write: 0}
  review: {turns: 1, duration_s: 215.3, input: 52, output: 10443, cache_read: 1633639, cache_write: 61657}
work_duration: 18297.1
review_status: approved
review_round: 1
review_requested_at: "2026-12-01T00:32:35Z"
reviewed_by: "@claude"
review_session: claude-20261201-079b48
completion-commit: e7b1a87524d5951046805de5e703d28b502e4279
---
# T0325: List pending sharing invitations in the list editor, with Cancel invitation, once the service supports it

## Goals
Add a Pending invitations part under People with access in the list editor's Sharing section, for the list owner.
Show each open invitation's email, role, and sending day, with a Cancel invitation button.
Show "No pending invitations." when there are none.
A sent invitation appears there at once, and moves to People with access when accepted.
This uses the service routes to list and cancel a list's open sharing requests.
The design is in T0320's proposal page; see technical-spec.md.

## Task Execution Steps
- [x] **[Read]**      Confirm the service routes exist, then read technical-spec.md and the proposal page's List editor screen.
- [x] **[Implement]** Author failing unit and browser tests for listing, adding, and cancelling pending invitations.
- [x] **[Verify]**    Run the new tests and record their failure output in validation-proof.md.
- [x] **[Implement]** Build the Pending invitations part in sharing.js against the new routes and the fake service.
- [x] **[Verify]**    Run the affected unit tests, sharing.spec.js, the contract tests, and wireframes.spec.js until they pass.
- [x] **[Visual]**    Capture before and after screenshots in light and dark, at 390 and 1280 px.
- [x] **[Doc]**       Update ui-design.md, the wireframe page, and CHANGELOG.md.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-11-30] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-11-30] **[Verify]**
  Unit tests passed (17 tests); sharing and wireframe browser tests passed (33 tests). Contract and visual verification remain incomplete.

- [2026-11-30] **[Blocked]**
  Contract harness recursively deletes its temporary directory outside the workspace; safe execution requires adapting the harness. Visual evidence and remaining coverage are incomplete.

- [2026-12-01] **[Blocked]**
  Unblocked: T0333 on main keeps contract scratch files in the ignored .tmp folder, with no recursive delete. Merge main before running the contract and full checks.
  - T0332 on main also fixed the service worker manifest mismatch.

- [2026-12-01] **[Verify]**
  Contract check launched Java server PID 17616 using the command recorded in validation evidence; the older jar failed the new list route.

- [2026-12-01] **[Verify]**
  Contract command launched Java server PID 22200. Its invitation test passed; a shared account polluted another test, so the test now uses an isolated account.

- [2026-12-01] **[Visual]**
  Captured baseline screenshots with Playwright server PID 24304, using the capture command recorded in validation evidence.

- [2026-12-01] **[Verify]**
  Baseline browser regression used Playwright server PID 18356 and failed because the pending heading was absent.

- [2026-12-01] **[Visual]**
  Captured after screenshots with Playwright server PID 11872; the capture checked console errors, exceptions, and failed requests.

- [2026-12-01] **[Visual]**
  Inspected before and after screenshots in light and dark at both requested widths.
  - [Before light 390](T0325-list-pending-sharing-invitations-in-the-list-editor/before-light-390.png), [after](T0325-list-pending-sharing-invitations-in-the-list-editor/after-light-390.png).
  - [Before dark 390](T0325-list-pending-sharing-invitations-in-the-list-editor/before-dark-390.png), [after](T0325-list-pending-sharing-invitations-in-the-list-editor/after-dark-390.png).
  - [Before light 1280](T0325-list-pending-sharing-invitations-in-the-list-editor/before-light-1280.png), [after](T0325-list-pending-sharing-invitations-in-the-list-editor/after-light-1280.png).
  - [Before dark 1280](T0325-list-pending-sharing-invitations-in-the-list-editor/before-dark-1280.png), [after](T0325-list-pending-sharing-invitations-in-the-list-editor/after-dark-1280.png).

- [2026-12-01] **[Verify]**
  Affected browser checks passed 33 tests; Playwright server PID 5600 exited with the test run.

- [2026-12-01] **[Decided]**
  Size note: Contract safety and offline cache invalidation require additional files; these changes cannot be verified or shipped independently.

- [2026-12-01] **[Verify]**
  Baseline unit and browser regressions failed as expected; browser failure was reproduced retrospectively. Current checks passed: 21 unit, 33 browser, 29 contract, and 5 precache tests.

- [2026-12-01] **[Verify]**
  Contract tests used current service sources compiled into a workspace-local copy of the installed distribution. Markdown lint found five pre-existing changelog issues; UI specification lint passed.

- [2026-12-01] **[Verify]**
  Recorded outcomes and verification evidence.
  - Files touched: 10.
  - Lines touched: 237.
  - Reopenings: 0.

- [2026-12-01] **[Review]**
  Round 1 requested (mode: agent).

- [2026-12-01] **[Review]**
  Round 1 approved by @claude: Approved: the Pending invitations part meets every goal and passes its checks.
  - Findings: [review-findings-1.md](T0325-list-pending-sharing-invitations-in-the-list-editor/review-findings-1.md).

- [2026-12-01] **[Verify]**
  Merged main into the task branch; the full unit suite passed 2,223 tests, and 34 browser tests passed with Playwright server PID 28876.

- [2026-12-01] **[Complete]**
  Task completed successfully.

