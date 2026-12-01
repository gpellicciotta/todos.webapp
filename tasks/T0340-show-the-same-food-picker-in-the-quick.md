---
id: T0340
owner: "@codex"
session: codex-20261201-5b07d8
needs: []
branch: task/T0340-show-the-same-food-picker-in-the-quick
worktree: .plan/work/T0340-show-the-same-food-picker-in-the-quick
status: suspended
started_at: "2026-12-01T16:38:45Z"
ended_at: —
review: human
preview: none
protocol: standard
---
# T0340: Show the same food picker in the quick log and the task editor Log form of a kcal goal

## Goals
Give the quick log and the task editor's Log form of a kcal amount goal one shared food picker.
It holds Food, Unit, and Quantity and shows the sum; only its ↓ Add button adds that to Amount and Comment.
It shows only while the Foods setting is on, and suggests only foods with units.

## Task Execution Steps
- [x] **[Read]**      Read technical-spec.md and the proposal screens it names.
- [ ] **[Implement]** Author failing unit and browser tests for the behavior in technical-spec.md.
- [ ] **[Verify]**    Run the new tests and record their failure output in validation-proof.md.
- [ ] **[Implement]** Build the change and move its proposal styles into src/css.
- [ ] **[Verify]**    Run the affected unit tests and browser specs, and wireframes.spec.js, until they pass.
- [ ] **[Visual]**    Capture before and after screenshots in light and dark, at 390 and 1280 px.
- [ ] **[Doc]**       Update the specs, the wireframe page, and CHANGELOG.md, as technical-spec.md lists.
- [ ] **[Verify]**    Bump the service worker VERSION, update its hashes, and confirm npm run check:sw passes.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-01] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-01] **[Review]**
  Review raised from agent to human.

- [2026-12-01] **[Doc]**
  Held with a far date while the owner and Claude redesign the picker in food-picker-proposal.local.html.

- [2026-12-01] **[Doc]**
  Redesigned the picker with the owner: sum and Add button, adding per food, one-line Comment; released the hold.

- [2026-12-01] **[Doc]**
  Owner accepted the proposal, renaming the group From food catalogue and replacing its border with a shaded band.

- [2026-12-01] **[Doc]**
  Owner accepted the design after Add got the width of Quantity.

- [2026-12-01] **[Implement]**
  Shared picker and both form integrations are in progress. Visual captures, complete wireframes, and final verification remain.

