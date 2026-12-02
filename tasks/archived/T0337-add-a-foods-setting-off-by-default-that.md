---
id: T0337
owner: "@codex"
session: codex-20261201-0678ca
needs: []
branch: task/T0337-add-a-foods-setting-off-by-default-that
worktree: .plan/work/T0337-add-a-foods-setting-off-by-default-that
status: completed
started_at: "2026-12-01T09:18:53Z"
ended_at: "2026-12-01T09:49:15Z"
review: human
preview: none
protocol: standard
usage:
  worker: {turns: 1, duration_s: 629.4, input: 186829, output: 16268, cache_read: 5167744, cache_write: 0}
review_status: approved
review_round: 1
review_requested_at: "2026-12-01T09:29:33Z"
work_duration: 642.0
reviewed_by: "@giova"
completion-commit: fa97b22e133377417f16aa477a2a6341e9ab3904
---
# T0337: Add a Foods setting, off by default, that shows Foods in the sidebar and bottom bar instead of the account menu

## Goals
Add a Foods setting, off by default, that syncs across devices like Enter adds.
When on, Foods shows in the sidebar, under the lists, and in the phone bottom bar after Tasks and Lists.
The account menu no longer holds Foods; the Food catalogue screen keeps its title.
When off, the entries, the routes, and the quick log food picker hide, and the foods stay stored.
The design is foods-proposal.html in this task's folder; see technical-spec.md.

## Task Execution Steps
- [x] **[Read]**      Read technical-spec.md and the proposal screens it names.
- [x] **[Implement]** Author failing unit and browser tests for the behavior in technical-spec.md.
- [x] **[Verify]**    Run the new tests and record their failure output in validation-proof.md.
- [x] **[Implement]** Build the change and move its proposal styles into src/css.
- [x] **[Verify]**    Run the affected unit tests and browser specs, and wireframes.spec.js, until they pass.
- [x] **[Visual]**    Capture before and after screenshots in light and dark, at 390 and 1280 px.
- [x] **[Doc]**       Update the specs, the wireframe page, and CHANGELOG.md, as technical-spec.md lists.
- [x] **[Verify]**    Bump the service worker VERSION, update its hashes, and confirm npm run check:sw passes.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-01] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-01] **[Review]**
  Review raised from agent to human.

- [2026-12-01] **[Read]**
  Read the technical specification and proposal screens.

- [2026-12-01] **[Implement]**
  Added failing unit and browser coverage, then implemented the synced opt-in and navigation.

- [2026-12-01] **[Verify]**
  Recorded failing-first output and passing affected unit, browser, and service worker checks in validation-proof.md.

- [2026-12-01] **[Visual]**
  Captured and inspected before and after Settings screenshots at phone and desktop widths in both themes.

- [2026-12-01] **[Doc]**
  Updated requirements, UI specification, wireframes, and changelog.

- [2026-12-01] **[Verify]**
  Full unit suite exposed an existing CSS token violation; Markdown lint reported existing links and changelog references.

- [2026-12-01] **[Verify]**
  Recorded task outcomes and verification evidence.
  - Files touched: 19.
  - Lines touched: 248.
  - Reopenings: 0.

- [2026-12-01] **[Review]**
  Round 1 requested (mode: human).

- [2026-12-01] **[Review]**
  Round 1 approved by @giova.

- [2026-12-01] **[Complete]**
  Task completed successfully.

