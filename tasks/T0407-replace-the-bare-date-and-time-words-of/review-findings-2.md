---
task: T0407
round: 2
verdict: approved
blocking: 0
reviewer: "@claude"
reviewed_at: 2026-12-08T17:12:47Z
reviewed_commit: "d8f48e9d"
base_commit: "8b70ea5"
branch: task/T0407-replace-the-bare-date-and-time-words-of
session: claude-20261208-25c824
session_agent: claude-code
session_created_at: 2026-12-08T17:12:09Z
---
# Review Findings: Task T0407 (Round 2)

## Summary
The round 1 defect is fixed. `readRecurrence` now reads the rules and units tables through `ownValue`, which uses `Object.hasOwn`.

Checks I ran in the working directory:
- `npx vitest run tests/unit/quick-add.test.js tests/unit/add-bar.test.js tests/unit/list.test.js` in PowerShell: 110 passed.
- `npx eslint` on `quick-add.js` and `quick-add.test.js`: clean.
- The new test covers `constructor`, `__proto__`, `toString`, `every constructor`, `every 2 __proto__`, and `every 2 hasOwnProperty`. Each stays in the description, gives `recurrence: null`, and warns `unreadable`.
- Other table lookups are safe: `indexOf`, `isWord` over arrays, and `Object.keys(WORDS.keywords)`.
- `validation-proof.md` records the failing run before the fix and the passing run after it.

## Defects
None

## Process Gaps
- Non-blocking, carried from round 1: the Playwright e2e run stays unexecuted; T0408 owns that scenario.

## Required Rework
None
