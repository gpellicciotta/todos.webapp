---
id: T0381
owner: "@gemini"
session: antigravity-20261206-e9c35d
needs: []
branch: task/T0381-replace-the-status-log-form-with-an-add
worktree: .plan/work/T0381-replace-the-status-log-form-with-an-add
status: completed
started_at: "2026-12-06T19:55:59Z"
ended_at: "2026-12-07T09:04:58Z"
review: agent
preview: none
protocol: standard
usage:
  worker: {turns: 5, duration_s: 2583.1, input: 1013492, output: 175020, cache_read: 42760927}
  review: {turns: 3, duration_s: 1135.5, input: 545409, output: 41189, cache_read: 7368597, cache_write: 60309}
work_duration: 47338.1
review_status: approved
review_round: 2
review_requested_at: "2026-12-07T08:52:42Z"
review_session: antigravity-20261207-c226a3
reviewed_by: "@gemini"
completion-commit: 9028d9b75041f977fdb59a9e291981993795e75b
---
# T0381: Replace the Status Log form with an Add entry box holding When, the Times check box, and Time spent

## Goals
Build Status's Add entry box that T0375 specified, on the entry form of T0378.
It opens from a right-aligned Add entry button and is titled with the shown period.
It holds the measure's parts, Time spent, Comment, When, and on Times tasks "Counts as done" or "Counts as one".
Every entry carries a value, and Comment is always optional; there are no comment-only entries.
The owner decided this on 2026-12-07, resolving Round 1 Defect 1 without store, backup, or server changes.

## Rework Rules (Round 1 Defect 1)
- Times: a checked entry counts; an unchecked entry needs a Time spent and does not count.
- Time spent needs a time; Amount and Food need an amount; Reading needs a reading, where 0 is valid.
- Log stays disabled until the entry has its value, in Status and in quick entry.
- A free-form note belongs in the task's notes, not in an entry.
- In docs/specs/ui-design.md, drop "Status allows an entry with only a comment on Amount and Reading tasks".
- Reword "An unchecked entry can record time or a comment without counting" to require a time.
- Reword "Off logs only time and comment without counting" the same way.
- In docs/requirements.md TSK-21, drop the comment-only clause and require a time on unchecked Times entries.
- Replace the mocked comment-only unit test with tests that Log stays disabled for comment-only entries.
- Add a test through the real store.logEntry for each entry kind the form enables.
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
- [x] **[Review]**    Obtain review approval of the finished work before completion.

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

- [2026-12-06] **[Review]**
  Round 1 rejected by @gemini: Verdict: Rejected (2 blocking defects).**.
  - Findings: [review-findings-1.md](T0381-replace-the-status-log-form-with-an-add/review-findings-1.md).

- [2026-12-06] **[Implement]**
  Fixed Round 1 Defect #2 and process gaps (commit 7d04738): past-period Now switching, deferred viewedOccurrence update, one-off start validation, and JSDoc/CSS cleanup.
  - Unit (232 passed), E2E (45 passed), lint, and sw check (2026-12-06.11) passed.
  - Added undeclared tests/unit/store-tasks.test.js for logEntry custom timestamp clamping and validation.

- [2026-12-06] **[Review]**
  Suspended awaiting human decision on Round 1 Defect #1: Reading and unchecked-Times comment-only entries conflict with store, backup, and todos.server ADR-0006 requiring checked, time-spent-seconds, or amount.
  - Option A: allow label-only log events across local-store, store/tasks, backup, and todos.server.
  - Option B: scope comment-only to Amount (amount: 0) and disable Log on Reading/unchecked-Times.

- [2026-12-07] **[Decided]**
  Owner ruled out comment-only entries: every entry carries a check, time, amount, or reading, with an optional comment.
  - Notes cover free-form remarks; see Rework Rules.

- [2026-12-07] **[Verify]**
  Resolved Round 1 Defect 1 (commit e5911fec): disallowed comment-only entries in entry-form.js and task-editor.js, updated ui-design.md and requirements.md TSK-21, and added real-store entry tests.
  - Unit: 88 files, 2483 passed; E2E: 54 passed; lint and sw check (2026-12-07.1) passed.
  - Undeclared: docs/requirements.md (per Rework Rules); real-store test covers all enabled entry kinds.
  - Size note: Round 1 rework tests and spec updates added 263 lines.
  - Files touched: 11.
  - Lines touched: 1579.
  - Reopenings: 0.

- [2026-12-07] **[Review]**
  Round 2 requested (mode: agent).

- [2026-12-07] **[Review]**
  Round 2 approved by @gemini: Verdict: Approved (0 blocking defects).**.
  - Findings: [review-findings-2.md](T0381-replace-the-status-log-form-with-an-add/review-findings-2.md).

- [2026-12-07] **[Complete]**
  Task completed successfully.

