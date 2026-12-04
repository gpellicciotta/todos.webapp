---
id: T0373
owner: "@claude"
needs: []
branch: —
worktree: —
status: active
started_at: "2026-12-04T11:54:13Z"
ended_at: —
review: agent
preview: none
protocol: standard
review_status: pending
review_round: 2
review_requested_at: "2026-12-04T12:04:43Z"
review_session: codex-20261204-9268e7
---
# T0373: Make backup export drop unchecked log flags, and import accept checked false, so synced backups import

## Goals
A backup of a synced store fails to import with "events[263].checked must be true when present."
The service sends `checked: false` on every unchecked log, the store keeps it, and export writes it.
Make export write `checked` only when true, and make import read `checked: false` as absent.
Backups already exported with `checked: false` then import unchanged.
See the companion technical specification for the cause, scope, and tests.

## Task Execution Steps
- [x] **[Implement]** Add failing unit tests for exporting and importing a `log` with `checked: false`.
- [x] **[Verify]**    Run the backup unit tests and record the failures in validation-proof.md.
- [x] **[Implement]** Change `exportEvent` and `checkLogFields` in backup.js as the technical spec says.
- [x] **[Verify]**    Pass the unit suite, the backup e2e spec, ESLint, and the service worker check.
- [x] **[Doc]**       Update backup-format.md Events and Validation, and CHANGELOG.md.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-04] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-04] **[Verify]**
  Proved three unit tests and one e2e test fail, fixed backup.js, and passed every suite.
  - Unit: 2418 passed; backup e2e: 15 passed.
  - Proof in validation-proof.md.

- [2026-12-04] **[Verify]**
  Recorded task outcomes; the service worker bump and hashes were undeclared, now declared.
  - Files touched: 5.
  - Lines touched: 143.
  - Reopenings: 0.

- [2026-12-04] **[Review]**
  Round 1 requested (mode: agent).

- [2026-12-04] **[Review]**
  Round 1 rejected by @codex: [Decided]** Reject: export does not enforce the specified rule that checked is written only when true.
  - Findings: [review-findings-1.md](T0373-make-backup-export-drop-unchecked-log-flags-and/review-findings-1.md).

- [2026-12-04] **[Implement]**
  Fixed round 1: export now writes checked only when true; tests cover false, "yes", and 1.
  - Unit: 2420 passed; backup e2e: 15 passed.

- [2026-12-04] **[Review]**
  Round 2 requested (mode: agent).

