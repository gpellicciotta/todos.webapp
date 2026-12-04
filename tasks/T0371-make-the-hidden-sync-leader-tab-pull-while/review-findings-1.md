---
task: T0371
round: 1
verdict: rejected
blocking: 1
reviewer: "@codex"
reviewed_at: 2026-12-04T08:19:16Z
reviewed_commit: "4b7316a"
base_commit: "1e197da"
branch: task/T0371-make-the-hidden-sync-leader-tab-pull-while
session: codex-20261204-932eba
session_agent: codex
session_created_at: 2026-12-04T08:17:38Z
---
# Review Findings: Task T0371 (Round 1)

## Summary
**[Decided]** Reject: follower Sync now can sync outside the leader's lock.
The targeted unit tests, sync browser tests, lint, and service-worker check passed.
The browser tests passed on port 8872 after the default port was occupied.

## Defects
- **Blocking:** src/js/sync/push.js:553 calls drainOnce when the channel is unavailable, even if another tab holds todos-sync.
  With Web Locks available but BroadcastChannel unavailable, follower Sync now uploads and pulls concurrently with the leader.
  This violates the specification requiring follower Sync now to run through the leader and preserve SYN-12.

## Process Gaps
None.

## Required Rework
- Keep follower Sync now from draining outside the lock when BroadcastChannel is unavailable.
  Add a regression test with shared locks and no BroadcastChannel that verifies only the lock holder syncs.
