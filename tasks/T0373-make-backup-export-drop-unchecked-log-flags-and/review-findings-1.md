---
task: T0373
round: 1
verdict: rejected
blocking: 1
reviewer: "@codex"
reviewed_at: 2026-12-04T12:02:09Z
reviewed_commit: "8a6d407"
base_commit: "00b0293"
branch: main
session: codex-20261204-9268e7
session_agent: codex
session_created_at: 2026-12-04T11:59:43Z
---
# Review Findings: Task T0373 (Round 1)

## Summary

**[Decided]** Reject: export does not enforce the specified rule that checked is written only when true.
The backup unit suite passed (136 tests), the backup browser suite passed (15 tests), and the service worker check passed.
ESLint passed on the changed JavaScript files.

## Defects

- **Blocking:** `src/js/core/backup.js:169` and `:184` omit only `checked: false`.
  A stored event with `checked: "yes"` or `checked: 1` is exported with that value, contrary to the technical specification's true-only export rule.
  Import then rejects the resulting backup at `events[index].checked`.
  The added export test covers false but does not exercise other non-true values.

## Process Gaps

- **Non-blocking:** Full `npx eslint .` could not scan `.pytest_cache` due to sandbox access restrictions; linting changed JavaScript files passed.
- **Non-blocking:** The first browser run could not create profiles in the system temporary directory.
  The rerun passed with a workspace temporary directory. Its first-run server process resisted `processes kill` with access denied.

## Required Rework

- Make export include `checked` only when its value is `true` and add a regression test for another non-true value.
- Rerun the relevant backup tests and checks.
