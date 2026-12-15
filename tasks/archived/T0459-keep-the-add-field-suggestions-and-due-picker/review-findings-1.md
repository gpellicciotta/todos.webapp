---
task: T0459
round: 1
verdict: approved
blocking: 0
reviewer: "@gemini"
reviewed_at: 2026-12-15T00:00:14Z
reviewed_commit: "e285ae77"
base_commit: "e4938396"
branch: task/T0459-keep-the-add-field-suggestions-and-due-picker
session: antigravity-20261215-3a9870
session_agent: antigravity
session_created_at: 2026-12-14T23:58:20Z
---
# Review Findings: Task T0459 (Round 1)

## Summary
Approved. The work meets the goal.

- `main` is clean. The work sits in commit `e285ae77` on `task/T0459-keep-the-add-field-suggestions-and-due-picker`, in the worktree `work/T0459-...`. I reviewed that diff against `e4938396`.
- Root cause is correct. Every list render calls `addBar.setViewer(viewer)` (`list.js:260`), which closed the suggestions and the due picker. `setViewer` now returns early when the role is unchanged.
- A real role change still closes both popups. The unit test covers this.
- `list.js` passes a boolean and `readOnly` defaults to `false`, so the strict comparison is safe.
- The unit test and the list view browser test at 390 and 1280 px cover the list names, `due:`, `repeat:`, and the due picker. They also check alignment and stacking. The red runs failed for the stated reason.

Checks I ran in the worktree, all green:
- `npx vitest run tests/unit/add-bar.test.js`: 60 passed.
- `npx playwright test tests/e2e/add-bar-lists.spec.js`: 14 passed, including both new tests.
- `npx eslint .`: exit 0.
- `node scripts/check-sw-version.mjs`: OK, 185 files match VERSION 2026-12-15.1.

I did not rerun the full unit suite or the other six browser specs listed in the proof. The change is one early return in `setViewer`, which `list.js` alone calls.

The ui-design.md and CHANGELOG.md updates are accurate, and the service worker version bump is consistent.

## Defects
None.

## Process Gaps
- Non-blocking. The task frontmatter shows `branch: —` and `worktree: —`, but the work ran on a task branch in a worktree. The reviewer prompt said "ran in place on main, no commits". The orchestrator may point later reviewers at the wrong place.
- Non-blocking. "Files touched: 4" in the log undercounts the diff, which has 7 files. The extra files are CHANGELOG.md and the service worker precache files.
- Non-blocking. The Declared Files list in technical-spec.md omits CHANGELOG.md.
- Non-blocking. Playwright's "already used" check fails when `http_proxy` is set in the environment. Setting `NO_PROXY=127.0.0.1,localhost` fixes it.

## Required Rework
None.
