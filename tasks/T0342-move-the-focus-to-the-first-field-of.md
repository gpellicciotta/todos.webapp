---
id: T0342
owner: "@codex"
needs: []
branch: task/T0342-move-the-focus-to-the-first-field-of
worktree: .plan/work/T0342-move-the-focus-to-the-first-field-of
status: active
started_at: "2026-12-01T14:59:29Z"
ended_at: —
review: agent
preview: none
protocol: standard
---
# T0342: Move the focus to the first field of whatever an Add or + button adds, across every view

## Goals
Every Add, +, or New control moves the focus to the first or most important field of what it adds.
The owner set this rule on 2026-12-01 while reviewing T0339; AGENTS.md and the visual style guide record it.

## Task Execution Steps
- [ ] **[Read]**      Read technical-spec.md and the Add-focus rule in the visual style guide.
- [ ] **[Implement]** Audit every Add, +, and New control and list its focus target in validation-proof.md.
- [ ] **[Implement]** Author failing unit and browser tests for each control that misses its target.
- [ ] **[Verify]**    Run the new tests and record their failure output in validation-proof.md.
- [ ] **[Implement]** Move the focus as technical-spec.md describes.
- [ ] **[Verify]**    Run the affected unit tests and browser specs until they pass.
- [ ] **[Doc]**       Update ui-design.md and CHANGELOG.md.
- [ ] **[Verify]**    Bump the service worker VERSION, update its hashes, and confirm npm run check:sw passes.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-01] **[Doc]**
  Companion task file scaffolded at task creation.
