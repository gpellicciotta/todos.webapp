---
id: T0342
owner: "@codex"
session: codex-20261201-0b477f
needs: []
branch: task/T0342-move-the-focus-to-the-first-field-of
worktree: .plan/work/T0342-move-the-focus-to-the-first-field-of
status: active
started_at: "2026-12-01T14:59:29Z"
ended_at: —
review: agent
preview: none
protocol: standard
usage:
  worker: {turns: 1, duration_s: 643.1, input: 94465, output: 12272, cache_read: 7029888, cache_write: 0}
review_status: pending
review_round: 1
review_requested_at: "2026-12-01T15:10:26Z"
---
# T0342: Move the focus to the first field of whatever an Add or + button adds, across every view

## Goals
Every Add, +, or New control moves the focus to the first or most important field of what it adds.
The owner set this rule on 2026-12-01 while reviewing T0339; AGENTS.md and the visual style guide record it.

## Task Execution Steps
- [x] **[Read]**      Read technical-spec.md and the Add-focus rule in the visual style guide.
- [x] **[Implement]** Audit every Add, +, and New control and list its focus target in validation-proof.md.
- [x] **[Implement]** Author failing unit and browser tests for each control that misses its target.
- [x] **[Verify]**    Run the new tests and record their failure output in validation-proof.md.
- [x] **[Implement]** Move the focus as technical-spec.md describes.
- [x] **[Verify]**    Run the affected unit tests and browser specs until they pass.
- [x] **[Doc]**       Update ui-design.md and CHANGELOG.md.
- [x] **[Verify]**    Bump the service worker VERSION, update its hashes, and confirm npm run check:sw passes.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-01] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-01] **[Verify]**
  Unit cases: note submission restores the composer; food creation focuses the first empty field. Browser scenarios cover each fixed view at 390 and 1280 pixels.

- [2026-12-01] **[Verify]**
  Unit suite passed 2,276 tests; affected browser specs passed 41 tests; consecutive-add regression passed three tests. Concurrent full-suite execution initially caused two unrelated timeouts; the isolated rerun passed.

- [2026-12-01] **[Decided]**
  No controls or layout changed; date and reminder fields already exist, and completion adds no editable field. Focus changes need no visual geometry assertions.

- [2026-12-01] **[Read]**
  Reviewed the technical specification and focus rule.

- [2026-12-01] **[Implement]**
  Audited add controls and recorded targets in validation proof.

- [2026-12-01] **[Implement]**
  Added failing unit and browser cases, then corrected note and food focus.

- [2026-12-01] **[Doc]**
  Updated design notes, changelog, and service worker cache hashes.

- [2026-12-01] **[Review]**
  Round 1 requested (mode: agent).

