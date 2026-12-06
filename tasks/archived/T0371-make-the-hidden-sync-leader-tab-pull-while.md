---
id: T0371
owner: "@claude"
session: claude-20261204-787fc9
needs: []
branch: task/T0371-make-the-hidden-sync-leader-tab-pull-while
worktree: .plan/work/T0371-make-the-hidden-sync-leader-tab-pull-while
status: completed
started_at: "2026-12-04T07:55:35Z"
ended_at: "2026-12-04T08:29:43Z"
review: agent
preview: none
protocol: standard
usage:
  worker: {turns: 3, duration_s: 1538.6, input: 130, output: 47497, cache_read: 7523742, cache_write: 143601}
  review: {turns: 2, duration_s: 160.2, input: 59446, output: 4065, cache_read: 604800, cache_write: 0}
review_status: approved
review_round: 2
review_requested_at: "2026-12-04T08:22:53Z"
review_session: codex-20261204-1ffc28
work_duration: 1776.5
reviewed_by: "@codex"
completion-commit: 29931ad59c9f6f2cb684508e6bb7269bde9ef619
---
# T0371: Make the hidden sync leader tab pull while another tab is visible, so remote changes and roll-overs arrive

## Goals
Fix a production bug: a hidden leader tab holds `todos-sync`, so a visible follower tab never pulls the change feed.
Uploads continue, but remote changes and service roll-overs never arrive, and new logs stay with `occurrence: null`.
The leader pulls whenever it or any follower tab is visible, and a follower that becomes visible, focused, or online wakes it.
Keep `SYN-12`: one tab still holds the lock, uploads, and polls; no lock stealing or hand-over.
Completion check: `npx vitest run tests/unit/push.test.js tests/unit/engine.test.js` and `npx playwright test tests/e2e/sync.spec.js` pass.
Size estimate: 7 files, 260 lines

## Task Execution Steps
- [x] **[Read]**      Read the technical spec, [push.js](../../../src/js/sync/push.js), [engine.js](../../../src/js/sync/engine.js), and their unit tests.
- [x] **[Implement]** Author failing unit tests for follower visibility reports, hidden-leader pulls, and follower kicks.
- [x] **[Implement]** Author a failing two-tab e2e scenario where the hidden leader must pull for the visible follower.
- [x] **[Verify]**    Run the new tests and confirm they fail for the expected reason.
- [x] **[Implement]** Relay follower visibility and kicks over the `todos-sync` channel; pull when any tab is visible.
- [x] **[Verify]**    Run unit, e2e, lint, and service-worker checks; record outputs in validation-proof.md.
- [x] **[Doc]**       Update [local-store.md](../../../docs/specs/local-store.md), [implementor-faq.md](../../../docs/implementor-faq.md), and [CHANGELOG.md](../../../CHANGELOG.md).
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-04] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-04] **[Implement]**
  Relayed tab visibility, kicks, and follower Sync now over the todos-sync channel; the leader pulls while any tab is visible.

- [2026-12-04] **[Verify]**
  Unit, sync e2e, full e2e, lint, and worker checks pass; full vitest has one unrelated pre-existing failure.
  - Pre-existing failure: store-notes expects DB_VERSION 7, db.js has 8.
  - Backlog task T0372 tracks that fix.

- [2026-12-04] **[Implement]**
  Size note: 472 counted lines cross the typical line; 249 are tests that must merge with the fix, so it stays one task.

- [2026-12-04] **[Verify]**
  Recorded task outcomes.
  - Files touched: 8.
  - Lines touched: 472.
  - Reopenings: 0.

- [2026-12-04] **[Read]**
  Confirmed the root cause: only the lock holder drains, its pull needs its own page visible, and follower kicks were no-ops.

- [2026-12-04] **[Verify]**
  New push, engine, and two-tab e2e tests failed before the fix for the expected reasons; outputs are in validation-proof.md.

- [2026-12-04] **[Doc]**
  Documented the channel messages in local-store.md, rewrote the sync FAQ entry, and added a CHANGELOG bullet.

- [2026-12-04] **[Review]**
  Round 1 requested (mode: agent).

- [2026-12-04] **[Review]**
  Round 1 rejected by @codex: [Decided]** Reject: follower Sync now can sync outside the leader's lock.
  - Findings: [review-findings-1.md](T0371-make-the-hidden-sync-leader-tab-pull-while/review-findings-1.md).

- [2026-12-04] **[Implement]**
  Round 1 rework: a follower without a BroadcastChannel drains only when it gets the lock at once, else returns retry.
  - Regression test: shared locks, no BroadcastChannel, follower never drains.

- [2026-12-04] **[Verify]**
  Rework verified: push and engine units, sync e2e specs, lint, and worker check pass; outputs in validation-proof.md.

- [2026-12-04] **[Verify]**
  Recorded task outcomes after rework.
  - Files touched: 8.
  - Lines touched: 524.
  - Reopenings: 0.

- [2026-12-04] **[Review]**
  Round 2 requested (mode: agent).

- [2026-12-04] **[Review]**
  Round 2 approved by @codex: [Decided]** Approve: the rework prevents a follower from draining outside the lock without BroadcastChannel.
  - Findings: [review-findings-2.md](T0371-make-the-hidden-sync-leader-tab-pull-while/review-findings-2.md).

- [2026-12-04] **[Verify]**
  Merge retry blocked: main is unchanged, but the primary checkout holds an uncommitted implementor-faq.md edit that Git refuses to overwrite.
  - git merge main on the task branch: Already up to date.
  - Needs a human to commit or stash that FAQ edit.

- [2026-12-04] **[Complete]**
  Task completed successfully.

