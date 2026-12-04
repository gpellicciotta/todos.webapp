---
id: T0371
owner: "@claude"
needs: []
branch: task/T0371-make-the-hidden-sync-leader-tab-pull-while
worktree: .plan/work/T0371-make-the-hidden-sync-leader-tab-pull-while
status: active
started_at: "2026-12-04T07:55:35Z"
ended_at: —
review: agent
preview: none
protocol: standard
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
- [ ] **[Read]**      Read the technical spec, [push.js](../../src/js/sync/push.js), [engine.js](../../src/js/sync/engine.js), and their unit tests.
- [ ] **[Implement]** Author failing unit tests for follower visibility reports, hidden-leader pulls, and follower kicks.
- [ ] **[Implement]** Author a failing two-tab e2e scenario where the hidden leader must pull for the visible follower.
- [ ] **[Verify]**    Run the new tests and confirm they fail for the expected reason.
- [ ] **[Implement]** Relay follower visibility and kicks over the `todos-sync` channel; pull when any tab is visible.
- [ ] **[Verify]**    Run unit, e2e, lint, and service-worker checks; record outputs in validation-proof.md.
- [ ] **[Doc]**       Update [local-store.md](../../docs/specs/local-store.md), [implementor-faq.md](../../docs/implementor-faq.md), and [CHANGELOG.md](../../CHANGELOG.md).
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-04] **[Doc]**
  Companion task file scaffolded at task creation.
