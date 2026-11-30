---
task: T0319
round: 1
verdict: approved
blocking: 0
reviewer: "@claude"
reviewed_at: 2026-11-30T17:40:32Z
reviewed_commit: "f471ab5"
base_commit: "cb61e24"
branch: task/T0319-keep-a-chosen-task-editor-tab-when-the
session: claude-20261130-110018
session_agent: claude-code
session_created_at: 2026-11-30T17:37:45Z
---
# Review Findings: Task T0319 (Round 1)

## Summary
Approved.
The fix meets the goal and the completion check.
A `click` or `focusin` on a tab before the first read sets `tabChosen`.
The first read then skips its default focus on Status or Restore.
Nothing else focuses or clicks a tab before the first read finishes.
The editor panel sets no focus on open.
The error path at line 1133 and the undelete path at line 1626 run only after a fill.
Both test cases are covered:
- The new unit and e2e tests gate the first read, choose History, and assert selection and focus.
- The existing Status-focus e2e test and the new Restore-focus assertion cover default focus.

Reviewer reruns on `f471ab5`, all exit 0:
- `npx vitest run tests/unit/task-editor.test.js`: 126 passed.
- `npx playwright test tests/e2e/task-editor.spec.js`: all 23 passed, including the new test.
- `npm test`: 77 files, 2207 tests passed.
- `npx eslint` on the three changed JS files: no output.
- `plan tasks validate T0319 --completion`: passed.

The reviewer did not rerun the red phase.
Code reading confirms it would fail: without `!tabChosen`, `tabs.status.focus()` activates Status.

## Defects
None.

## Process Gaps
- Non-blocking: The validation proof lists e2e tests at lines 209 and 685.
  The committed file has them at 211 and 687.
  So the proof ran on an earlier copy of the spec, edited before the commit.
  The reviewer's rerun on the committed file passes.
- Non-blocking: The e2e test patches `task-editor.js` with a string `replace`.
  If that source line changes, the replace does nothing and the gate disappears.
  The test would then pass without testing the race.
  Asserting that the source contains the target string would prevent a silent pass.
- Non-blocking: `lint-markdown` reports seven issues in `CHANGELOG.md` and `docs/requirements.md`.
  All are on lines this task did not change.

## Required Rework
None.
