---
id: T0346
owner: "@codex"
session: codex-20261201-3b34a0
needs: []
branch: task/T0346-limit-log-comments-to-100-characters-and-hide
worktree: .plan/work/T0346-limit-log-comments-to-100-characters-and-hide
status: active
started_at: "2026-12-01T17:15:04Z"
ended_at: —
review: agent
preview: none
protocol: standard
---
# T0346: Limit log comments to 100 characters and hide pending invitations while the server's schema is older than 0.23

## Goals
The owner decided on 2026-12-01 to release the webapp as v1.0.0 before todos.server 5.1.0 ships.
Production runs server 5.0.2 with schema 0.21.0: it keeps log labels at 100 characters and has no sharing-requests list.
Today the app would lose a logged entry whose comment exceeds 100 characters, since the server's 400 rolls it back.
This task makes the app follow the server it talks to, so v1.0.0 works with 5.0.2 now and with 5.1.0 later.

## Task Execution Steps
- [x] **[Read]**      Read technical-spec.md.
- [ ] **[Implement]** Author failing unit and browser tests for the behavior in technical-spec.md.
- [ ] **[Verify]**    Run the new tests and record their failure output in validation-proof.md.
- [ ] **[Implement]** Read the server's schema version and apply its limits.
- [ ] **[Verify]**    Run the affected unit tests and browser specs until they pass.
- [ ] **[Doc]**       Update the specs and CHANGELOG.md.
- [ ] **[Verify]**    Bump the service worker VERSION, update its hashes, and confirm npm run check:sw passes.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-01] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-01] **[Implement]**
  Added initial failing capability and quick-log regression tests; browser coverage and implementation remain outstanding.

