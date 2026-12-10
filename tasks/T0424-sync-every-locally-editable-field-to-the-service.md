---
id: T0424
owner: "@claude-code"
needs: []
branch: —
worktree: —
status: completed
started_at: "2026-12-10T07:47:53Z"
ended_at: "2026-12-10T08:38:20Z"
review: agent
preview: none
protocol: standard
review_status: approved
review_round: 2
review_requested_at: "2026-12-10T08:31:49Z"
review_session: antigravity-20261210-968e94
reviewed_by: "@gemini"
completion-commit: da7ce0f7e82cecd95904ece2360572e00fa90a18
---
# T0424: Sync every locally editable field to the service, so no edit silently reverts

## Goals
Every field a user can edit reaches the service, so no edit silently reverts.
The fix covers each cause of this class, not only the goal measure of one task.
A test fails when a new rule field is added without sync.

## Task Execution Steps
- [x] **[Read]**      Audit every locally editable field against the queue, push, adopt, import, and merge paths.
- [x] **[Implement]** Author unit, upgrade, and contract tests that round-trip every editable field.
- [x] **[Verify]**    Run the new tests and record that they fail.
- [x] **[Implement]** Sync all rule fields, send `fail` for `cancel`, move occurrence 1, and resync stores.
- [x] **[Verify]**    Run the unit suite, the contract suite, lint, and the service worker check.
- [x] **[Doc]**       Update the local store spec, implementor FAQ, and CHANGELOG.md.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-10] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-10] **[Implement]**
  Synced every rule field, translated cancel to fail, moved occurrence 1 on start edits, and resynced stores at version 9.

- [2026-12-10] **[Verify]**
  Unit suite, lint, and service worker check passed; one invitation contract test fails on main too.

- [2026-12-10] **[Review]**
  Round 1 requested (mode: agent).

- [2026-12-10] **[Review]**
  Round 1 rejected by @gemini: Reviewed commit `38b429cc` on branch `task/T0424-sync-every-locally-editable-field-to-the-service` in worktree `work/T0424-sync-every-locally-editable-field-to-the-service` (the task file frontmatter lists `branch: —` and `worktree: —`, while.
  - Findings: [review-findings-1.md](T0424-sync-every-locally-editable-field-to-the-service/review-findings-1.md).

- [2026-12-10] **[Read]**
  Audited queue, push, adopt, import, merge, settings, and service limits; results are in the technical spec.

- [2026-12-10] **[Implement]**
  Fixed round 1 findings: replay and undo pass the creation time; the app caps the repeat end count at 32,767.

- [2026-12-10] **[Review]**
  Round 2 requested (mode: agent).

- [2026-12-10] **[Review]**
  Round 2 approved by @gemini: Reviewed Round 2 rework commit `a680fe46` (diff `38b429cc..a680fe46`) on branch `task/T0424-sync-every-locally-editable-field-to-the-service` in worktree `work/T0424-sync-every-locally-editable-field-to-the-service`.
  - Findings: [review-findings-2.md](T0424-sync-every-locally-editable-field-to-the-service/review-findings-2.md).

- [2026-12-10] **[Complete]**
  Task completed successfully.

