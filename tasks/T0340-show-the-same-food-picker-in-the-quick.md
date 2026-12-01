---
id: T0340
owner: "@codex"
session: codex-20261201-5b07d8
needs: []
branch: task/T0340-show-the-same-food-picker-in-the-quick
worktree: .plan/work/T0340-show-the-same-food-picker-in-the-quick
status: active
started_at: "2026-12-01T16:38:45Z"
ended_at: —
review: human
preview: none
protocol: standard
usage:
  worker: {turns: 1, duration_s: 480.8, input: 96513, output: 14272, cache_read: 4179584, cache_write: 0}
work_duration: 495.4
---
# T0340: Show the same food picker in the quick log and the task editor Log form of a kcal goal

## Goals
Give the quick log and the task editor's Log form of a kcal amount goal one shared food picker.
It holds Food, Unit, and Quantity and shows the sum; only its ↓ Add button adds that to Amount and Comment.
It shows only while the Foods setting is on, and suggests only foods with units.

## Task Execution Steps
- [x] **[Read]**      Read technical-spec.md and the proposal screens it names.
- [x] **[Implement]** Author failing unit and browser tests for the behavior in technical-spec.md.
- [x] **[Verify]**    Run the new tests and record their failure output in validation-proof.md.
- [x] **[Implement]** Build the change and move its proposal styles into src/css.
- [x] **[Verify]**    Run the affected unit tests and browser specs, and wireframes.spec.js, until they pass.
- [x] **[Visual]**    Capture before and after screenshots in light and dark, at 390 and 1280 px.
- [x] **[Doc]**       Update the specs, the wireframe page, and CHANGELOG.md, as technical-spec.md lists.
- [x] **[Verify]**    Bump the service worker VERSION, update its hashes, and confirm npm run check:sw passes.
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

- [2026-12-01] **[Implement]**
  Resumed after codex's incomplete suspension: finish visual verification and the wireframe states, then request review.

- [2026-12-01] **[Visual]**
  Inspected light and dark screenshots at phone and desktop widths; captures and network checks appear in validation proof.
  - [Before](T0340-show-the-same-food-picker-in-the-quick/before-quick-390-light.png) and [after](T0340-show-the-same-food-picker-in-the-quick/after-quick-390-light.png).

- [2026-12-01] **[Verify]**
  Unit and browser regressions failed against the baseline. Affected unit, browser, and wireframe suites passed; proof records output.

- [2026-12-01] **[Doc]**
  Updated wireframes, guide, gallery, design specification, and changelog. Markdown lint reports six pre-existing issues in unchanged lines.

- [2026-12-01] **[Verify]**
  Service worker version and precache hashes were updated; npm run check:sw passed.

- [2026-12-01] **[Implement]**
  Added the gallery stylesheet to the declared scope for the new surface swatch.

- [2026-12-01] **[Verify]**
  Recorded measured outcomes before review.
  - Files touched: 12.
  - Lines touched: 328.
  - Reopenings: 0.

- [2026-12-01] **[Verify]**
  The browser regression was authored after implementation, then verified against original assets; the unit regression preceded implementation.

