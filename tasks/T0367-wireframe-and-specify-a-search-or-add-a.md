---
id: T0367
owner: "@claude-code"
needs: []
branch: task/T0367-wireframe-and-specify-a-search-or-add-a
worktree: .plan/work/T0367-wireframe-and-specify-a-search-or-add-a
status: completed
started_at: "2026-12-03T22:52:34Z"
ended_at: "2026-12-04T07:30:10Z"
review: agent
preview: none
protocol: standard
usage:
  worker: {turns: 1, duration_s: 189.2, input: 43149, output: 6282, cache_read: 1338880, cache_write: 0}
work_duration: 197.1
contributors: "@codex"
review_status: approved
review_round: 2
review_requested_at: "2026-12-04T07:21:20Z"
reviewed_by: "@codex"
review_session: codex-20261204-5c90b8
completion-commit: b6471b4b4c10a0754ec87fe8fcc692f1cf1f84a5
---
# T0367: Wireframe and specify a Search or add a list bar that replaces the floating New list button

## Goals
Wireframe and specify a Search or add a list bar for the Lists screen, like the task and food bars; implement nothing in the app.
It replaces the floating New list button, the 12-list find threshold, and the separate Create list button.
Update `LST-10` and `LST-11` in docs/requirements.md and the Lists rules in docs/specs/ui-design.md and visual-style-guide.md.
T0368 builds it; the technical specification holds the decisions taken with the user.
Completion check: `npx vitest run tests/unit/wireframes.test.js` and `npx playwright test tests/e2e/wireframes.spec.js` pass.
Size estimate: 6 files, 220 lines

## Task Execution Steps
- [x] **[Read]**      Read Search and Add, Lists Overview, and Many Lists in ui-design.md and the wireframe page.
- [x] **[Implement]** Author failing wireframe unit and e2e tests for the Search or add a list bar.
- [x] **[Verify]**    Run the tests and confirm they fail.
- [x] **[Implement]** Redraw the Lists, Lists with many lists, and Finding a list wireframes with the bar.
- [x] **[Doc]**       Update requirements, ui-design.md, visual-style-guide.md, and CHANGELOG.md.
- [x] **[Verify]**    Run the wireframe unit and e2e tests and lint.
- [x] **[Visual]**    Screenshot the changed wireframes at 390 and 1280 px in light and dark.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-03] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-03] **[Review]**
  Review raised from agent to human.

- [2026-12-03] **[Verify]**
  Visual screenshots, geometry assertions, review page, and complete verbatim verification evidence remain outstanding. Markdown lint reported eight pre-existing link and reference issues.

- [2026-12-04] **[Decided]**
  Took over from codex at the owner's request; kept Add and Sort on the field line and kept the Lists info line on phones.
  - Undeclared files: views.css, service-worker.js, precache hashes.

- [2026-12-04] **[Implement]**
  Drew the Taken name state, fixed the empty-screen contradiction, and merged main after T0363 landed.

- [2026-12-04] **[Verify]**
  Wireframe unit and e2e tests, lint, and the service-worker check pass; markdown lint shows only pre-existing issues.
  - Proof: validation-proof.md; review page: review.html.

- [2026-12-04] **[Verify]**
  Recorded task outcomes.
  - Files touched: 8.
  - Lines touched: 140.
  - Reopenings: 0.

- [2026-12-04] **[Review]**
  Round 1 requested (mode: human).

- [2026-12-04] **[Verify]**
  Added a clickable Sort menu and four sort orders to the F2 wireframe. Nine unit tests and two browser tests passed. F2 remains pending human review.

- [2026-12-04] **[Review]**
  Round 1 approved by @gpellicciotta.

- [2026-12-04] **[Review]**
  Review lowered from human to agent by @gpellicciotta: Initial UI review done; technical follow-up review can be done by agent.

- [2026-12-04] **[Suspended]**
  Completion refused after approval: task file validation failed (1 issue). Fix the cause, then run 'plan tasks stop T0367 --status completed'.
  - line 1: TF017 Completed UI task is missing a baseline before screenshot link.

- [2026-12-04] **[Visual]**
  Linked the baseline and updated Lists wireframes used in the approved review.
  - [Before, desktop](T0367-wireframe-and-specify-a-search-or-add-a/before-lists-rows-1280-light.png)
  - [After, desktop](T0367-wireframe-and-specify-a-search-or-add-a/after-lists-rows-1280-light.png)
  - [Before, phone](T0367-wireframe-and-specify-a-search-or-add-a/before-lists-rows-390-dark.png)
  - [After, phone](T0367-wireframe-and-specify-a-search-or-add-a/after-lists-rows-390-dark.png)

- [2026-12-04] **[Verify]**
  Restored and committed the reviewed Sort preview from the task checkpoint. All 34 wireframe browser tests and nine unit tests passed, along with lint and the service-worker check.

- [2026-12-04] **[Review]**
  Round 2 requested (mode: agent); the work changed after the round 1 approval of commit 8c185d0.

- [2026-12-04] **[Review]**
  Round 2 approved by @codex: Approved.
  - Findings: [review-findings-2.md](T0367-wireframe-and-specify-a-search-or-add-a/review-findings-2.md).

- [2026-12-04] **[Verify]**
  Merged current main, retained both wireframe test changes, and regenerated the cache manifest. All 35 browser tests, ten unit tests, and the service-worker check passed.

- [2026-12-04] **[Complete]**
  Task completed successfully.

