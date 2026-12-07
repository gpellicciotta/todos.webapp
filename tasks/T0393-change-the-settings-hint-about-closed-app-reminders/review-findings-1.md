---
task: T0393
round: 1
verdict: approved
blocking: 0
reviewer: "@claude"
reviewed_at: 2026-12-07T11:34:12Z
reviewed_commit: "abdc96de"
base_commit: "701ce17"
branch: task/T0393-change-the-settings-hint-about-closed-app-reminders
session: claude-20261207-b4fadd
session_agent: claude-code
session_created_at: 2026-12-07T11:32:51Z
---
# Review Findings: Task T0393 (Round 1)

## Summary
The closed-app reminder hint now says "up to 1 hour" in Settings, the wireframes, the FAQ, `ui-design.md`, `requirements.md` (REM-12), and the CHANGELOG.
A repo-wide search finds no remaining "4 hours" lag wording.
A new e2e test asserts the exact connected-mode hint text, and the service worker VERSION and precache hashes were bumped consistently.
Checks I ran in the worktree:
- `npx vitest run`: 88 files, 2506 tests passed.
- `npx playwright test tests/e2e/reminders.spec.js`: 4 passed, including the new test.
- `npm run check:sw`: OK, 179 files match VERSION 2026-12-07.6.
- ESLint on `src` and `tests`: no output, so no findings.

## Defects
None.

## Process Gaps
- The Goals say to change this text only once todos.server T0340 and T0341 ship the hourly job. I cannot verify that from this repository. The owner approved the size and started the task, so I treat the precondition as met.
- The Execution Log says the implementer ran the Verify step and saw the new test fail before the change. I did not re-run that red state, since the working tree is the finished work.

## Required Rework
None.
