---
id: T0338
owner: "@codex"
session: codex-20261201-7a4a4d
needs: []
branch: task/T0338-rebuild-the-food-catalogue-screen-with-aligned-unit
worktree: .plan/work/T0338-rebuild-the-food-catalogue-screen-with-aligned-unit
status: completed
started_at: "2026-12-01T09:53:30Z"
ended_at: "2026-12-01T12:27:25Z"
review: human
preview: none
protocol: standard
usage:
  worker: {turns: 3, duration_s: 1261.4, input: 158198, output: 33225, cache_read: 19261056, cache_write: 0}
review_status: approved
review_round: 2
review_requested_at: "2026-12-01T11:54:13Z"
work_duration: 1261.4
reviewed_by: "@giova"
completion-commit: 02c6eccd9381b598b8bd4561f24ae58edc92b99a
---
# T0338: Rebuild the Food catalogue screen with aligned unit rows, Search or add a food, and a three-dot menu

## Goals
Rebuild the Food catalogue screen in the patterns of the task and list views.
Each food is a row with its name and one line per unit, in kcal, unit, and note columns aligned over all foods.
Search or add a food, with + Add, replaces Add food; the count sits in the add bar's info line.
Export foods and Import foods move into the top bar's three-dot menu, the only place they appear.
A food may have no units yet, so Add can create it from its name alone.

## Task Execution Steps
- [x] **[Read]**      Read technical-spec.md and the proposal screens it names.
- [x] **[Implement]** Author failing unit and browser tests for the behavior in technical-spec.md.
- [x] **[Verify]**    Run the new tests and record their failure output in validation-proof.md.
- [x] **[Implement]** Build the change and move its proposal styles into src/css.
- [x] **[Verify]**    Run the affected unit tests and browser specs, and wireframes.spec.js, until they pass.
- [x] **[Visual]**    Capture before and after screenshots in light and dark, at 390 and 1280 px.
- [x] **[Doc]**       Update the specs, the wireframe page, and CHANGELOG.md, as technical-spec.md lists.
- [x] **[Verify]**    Bump the service worker VERSION, update its hashes, and confirm npm run check:sw passes.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-01] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-01] **[Review]**
  Review raised from agent to human.

- [2026-12-01] **[Visual]**
  Captured and inspected catalogue screenshots in both themes and widths.
  - [Before light 390](T0338-rebuild-the-food-catalogue-screen-with-aligned-unit/before-light-390.png), [after](T0338-rebuild-the-food-catalogue-screen-with-aligned-unit/after-light-390.png).
  - [Before dark 390](T0338-rebuild-the-food-catalogue-screen-with-aligned-unit/before-dark-390.png), [after](T0338-rebuild-the-food-catalogue-screen-with-aligned-unit/after-dark-390.png).
  - [Before light 1280](T0338-rebuild-the-food-catalogue-screen-with-aligned-unit/before-light-1280.png), [after](T0338-rebuild-the-food-catalogue-screen-with-aligned-unit/after-light-1280.png).
  - [Before dark 1280](T0338-rebuild-the-food-catalogue-screen-with-aligned-unit/before-dark-1280.png), [after](T0338-rebuild-the-food-catalogue-screen-with-aligned-unit/after-dark-1280.png).

- [2026-12-01] **[Verify]**
  Fast tests, affected browser tests, ESLint, and service-worker checks passed. Markdown lint reported five pre-existing changelog issues.
  - Files touched: 10.
  - Lines touched: 330.
  - Reopenings: 0.

- [2026-12-01] **[Decided]**
  Size note: catalogue rows, search, and zero-unit storage must ship together to make name-only creation work.

- [2026-12-01] **[Read]**
  Reviewed the technical specification and approved catalogue proposal.

- [2026-12-01] **[Implement]**
  Added aligned rows, search and creation, action menu, and zero-unit validation.

- [2026-12-01] **[Doc]**
  Updated catalogue specifications, wireframe states, and the changelog.

- [2026-12-01] **[Review]**
  Round 1 requested (mode: human).

- [2026-12-01] **[Review]**
  Round 1 rejected by @giova: Four defects: solid black empty icon, icon in the no-match state, a search field unlike the task add bar, and the count showing on phones.
  - Review by Claude at the owner's request.
  - Findings: [review-findings-1.md](T0338-rebuild-the-food-catalogue-screen-with-aligned-unit/review-findings-1.md).

- [2026-12-01] **[Visual]**
  Inspected Foods after review rework in both themes and widths.
  - [Light 390](T0338-rebuild-the-food-catalogue-screen-with-aligned-unit/review-foods-light-390.png).
  - [Dark 390](T0338-rebuild-the-food-catalogue-screen-with-aligned-unit/review-foods-dark-390.png).
  - [Light 1280](T0338-rebuild-the-food-catalogue-screen-with-aligned-unit/review-foods-light-1280.png).
  - [Dark 1280](T0338-rebuild-the-food-catalogue-screen-with-aligned-unit/review-foods-dark-1280.png).

- [2026-12-01] **[Visual]**
  Inspected No match after review rework in both themes and widths.
  - [Light 390](T0338-rebuild-the-food-catalogue-screen-with-aligned-unit/review-no-match-light-390.png).
  - [Dark 390](T0338-rebuild-the-food-catalogue-screen-with-aligned-unit/review-no-match-dark-390.png).
  - [Light 1280](T0338-rebuild-the-food-catalogue-screen-with-aligned-unit/review-no-match-light-1280.png).
  - [Dark 1280](T0338-rebuild-the-food-catalogue-screen-with-aligned-unit/review-no-match-dark-1280.png).

- [2026-12-01] **[Visual]**
  Inspected Empty after review rework in both themes and widths.
  - [Light 390](T0338-rebuild-the-food-catalogue-screen-with-aligned-unit/review-empty-light-390.png).
  - [Dark 390](T0338-rebuild-the-food-catalogue-screen-with-aligned-unit/review-empty-dark-390.png).
  - [Light 1280](T0338-rebuild-the-food-catalogue-screen-with-aligned-unit/review-empty-light-1280.png).
  - [Dark 1280](T0338-rebuild-the-food-catalogue-screen-with-aligned-unit/review-empty-dark-1280.png).

- [2026-12-01] **[Implement]**
  Fixed all four review findings and added failing-first unit and browser coverage.

- [2026-12-01] **[Verify]**
  Fast tests, affected browser tests, ESLint, service-worker check, and updated specification lint passed.

- [2026-12-01] **[Review]**
  Round 2 requested (mode: human).

- [2026-12-01] **[Review]**
  Round 2 approved by @giova.

- [2026-12-01] **[Verify]**
  Resolved the mainline changelog conflict; fast tests, affected browser tests, lint, and service-worker checks passed.

- [2026-12-01] **[Complete]**
  Task completed successfully.

