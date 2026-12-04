---
id: T0373
owner: ~
needs: []
branch: —
worktree: —
status: ready
started_at: —
ended_at: —
review: agent
preview: none
protocol: standard
---
# T0373: Make backup export drop unchecked log flags, and import accept checked false, so synced backups import

## Goals
A backup of a synced store fails to import with "events[263].checked must be true when present."
The service sends `checked: false` on every unchecked log, the store keeps it, and export writes it.
Make export write `checked` only when true, and make import read `checked: false` as absent.
Backups already exported with `checked: false` then import unchanged.
See the companion technical specification for the cause, scope, and tests.

## Task Execution Steps
- [ ] **[Implement]** Add failing unit tests for exporting and importing a `log` with `checked: false`.
- [ ] **[Verify]**    Run the backup unit tests and record the failures in validation-proof.md.
- [ ] **[Implement]** Change `exportEvent` and `checkLogFields` in backup.js as the technical spec says.
- [ ] **[Verify]**    Pass the unit suite, the backup e2e spec, ESLint, and the service worker check.
- [ ] **[Doc]**       Update backup-format.md Events and Validation, and CHANGELOG.md.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-04] **[Doc]**
  Companion task file scaffolded at task creation.
