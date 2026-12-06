---
id: T0381
owner: "@gemini"
session: antigravity-20261206-e9c35d
needs: []
branch: task/T0381-replace-the-status-log-form-with-an-add
worktree: .plan/work/T0381-replace-the-status-log-form-with-an-add
status: active
started_at: "2026-12-06T19:55:59Z"
ended_at: —
review: agent
preview: none
protocol: standard
usage:
  worker: {turns: 2, duration_s: 1519.1, input: 617583, output: 112515, cache_read: 31200647}
  review: {turns: 1, duration_s: 208.0, input: 18, output: 3599, cache_read: 556735, cache_write: 60309}
work_duration: 1766.9
review_status: pending
review_round: 1
review_requested_at: "2026-12-06T20:21:53Z"
---
# T0381: Replace the Status Log form with an Add entry box holding When, the Times check box, and Time spent

## Goals
Build Status's Add entry box that T0375 specified, on the entry form of T0378.
It opens from a right-aligned Add entry button and is titled with the shown period.
It holds the measure's parts, Time spent, Comment, When, and on Times tasks "Counts as done" or "Counts as one".
Status allows an entry with only a comment on Amount and Reading tasks.
Completion check: `npx vitest run tests/unit/task-editor.test.js` and `npx playwright test tests/e2e/task-editor.spec.js` pass.
Size estimate: 6 files, 380 lines

## Task Execution Steps
- [x] **[Read]**      Read the approved T0375 Add entry rules and wireframes, entry-form.js, and task-editor.js.
- [x] **[Implement]** Author failing unit tests and e2e scenarios for adding into a past period, time-only work, and When.
- [x] **[Verify]**    Run the new tests and confirm they fail for the expected reason.
- [x] **[Implement]** Replace the Log form with the Add entry box.
- [x] **[Verify]**    Run unit and e2e suites, geometry checks at 390 and 1280 px, lint, and the service-worker check.
- [x] **[Doc]**       Update module headers, ui-design.md where the spec left gaps, and CHANGELOG.md.
- [x] **[Visual]**    Screenshot the changed screens before and after at 390 and 1280 px in light and dark.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-06] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-06] **[Review]**
  Review raised from agent to human.

- [2026-12-06] **[Review]**
  Review lowered from human to agent by @gpellicciotta: After UI design is finished, agent reviews are fine.

- [2026-12-06] **[Verify]**
  Confirmed red phase for Add entry unit and E2E tests.
  - 9 unit tests failed: old log-form still present.
  - 2 E2E tests failed at 390 and 1280 px.

- [2026-12-06] **[Implement]**
  Replaced Status Log form with Add entry box holding When, Times checkbox, optional Time spent, and comment-only support.
  - Added optional timestamp option to logEntry and postLogEvent in store/tasks.js.
  - Extended entry-form.js with When popover, Times checkbox, counter, and IME-safe Enter.
  - Replaced Log form in task-editor.js with Add entry toggle, period switching, and Undo.

- [2026-12-06] **[Doc]**
  Updated ui-design.md gaps, CHANGELOG.md, and bumped service worker to 2026-12-06.10.
  - Documented When past-period default, cross-period switch, and Amount comment-only rule.
  - Updated sw-precache-hashes.json via check-sw-version.mjs --update.

- [2026-12-06] **[Visual]**
  Captured and inspected before/after screenshots at 390 and 1280 px in light and dark themes.
  - Before: [before-status-390-light.png](T0381-replace-the-status-log-form-with-an-add/before-status-390-light.png) and 1280/dark variants.
  - After: [after-status-390-light.png](T0381-replace-the-status-log-form-with-an-add/after-status-390-light.png), [after-past-390-light.png](T0381-replace-the-status-log-form-with-an-add/after-past-390-light.png), [after-past-1280-dark.png](T0381-replace-the-status-log-form-with-an-add/after-past-1280-dark.png).

- [2026-12-06] **[Verify]**
  All tests, geometry checks, lint, and service-worker checks passed after final edits. Proof in [validation-proof.md](T0381-replace-the-status-log-form-with-an-add/validation-proof.md).
  - Unit: 88 files, 2479 passed; E2E: 54 passed; lint and sw check passed.
  - Undeclared: src/js/store/tasks.js, tests/e2e/quick-log-food.spec.js, docs/specs/ui-design.md.
  - Size note: removing old Log form and tests accounts for 341 deleted lines.
  - Files touched: 9.
  - Lines touched: 1316.
  - Reopenings: 0.

- [2026-12-06] **[Review]**
  Round 1 requested (mode: agent).

