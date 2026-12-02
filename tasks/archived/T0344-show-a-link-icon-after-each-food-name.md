---
id: T0344
owner: "@gemini"
session: antigravity-20261201-491ca1
needs: []
branch: task/T0344-show-a-link-icon-after-each-food-name
worktree: .plan/work/T0344-show-a-link-icon-after-each-food-name
status: completed
started_at: "2026-12-01T16:13:18Z"
ended_at: "2026-12-01T17:38:31Z"
review: human
preview: none
protocol: standard
usage:
  worker: {turns: 2, duration_s: 2317.7, input: 681500, output: 102732, cache_read: 32188013}
review_status: approved
review_round: 2
review_requested_at: "2026-12-01T17:01:10Z"
work_duration: 2317.7
reviewed_by: "@giova"
completion-commit: 22bc5184f171cb1d8fa4a9d64e6d4bf23e029818
---
# T0344: Show a link icon after each food name with an info link in the Food catalogue, opening that link

## Goals
The owner asked on 2026-12-01 for a link icon next to each food that has an info link, in the Food catalogue.
Clicking the icon follows the link; its tooltip shows the address, and the row still opens the editor.
The food editor shows a check when an entered link works, and still saves links that do not.

## Task Execution Steps
- [x] **[Read]**      Read technical-spec.md and the style guide rules it names.
- [x] **[Implement]** Author failing unit and browser tests for the behavior in technical-spec.md.
- [x] **[Verify]**    Run the new tests and record their failure output in validation-proof.md.
- [x] **[Implement]** Build the change from semantic tokens.
- [x] **[Verify]**    Run the affected unit tests and browser specs, and wireframes.spec.js, until they pass.
- [x] **[Visual]**    Capture before and after screenshots in light and dark, at 390 and 1280 px.
- [x] **[Doc]**       Update the specs, the wireframe page, and CHANGELOG.md, as technical-spec.md lists.
- [x] **[Verify]**    Bump the service worker VERSION, update its hashes, and confirm npm run check:sw passes.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-01] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-01] **[Implement]**
  Added link sprite icon, sibling food-row info link with wrapping tooltip, editor reachability probe, and SW passthrough. Size note: 10 files and 569 lines stay together as one cohesive UI feature with specs and tests.

- [2026-12-01] **[Visual]**
  Captured before and after screenshots at 390 and 1280 px in light and dark themes with zero console or HTTP errors.
  - Before: [390 light](T0344-show-a-link-icon-after-each-food-name/before-390-light.png), [390 dark](T0344-show-a-link-icon-after-each-food-name/before-390-dark.png), [1280 light](T0344-show-a-link-icon-after-each-food-name/before-1280-light.png), [1280 dark](T0344-show-a-link-icon-after-each-food-name/before-1280-dark.png).
  - After: [390 light](T0344-show-a-link-icon-after-each-food-name/after-390-light.png), [390 dark](T0344-show-a-link-icon-after-each-food-name/after-390-dark.png), [1280 light](T0344-show-a-link-icon-after-each-food-name/after-1280-light.png), [1280 dark](T0344-show-a-link-icon-after-each-food-name/after-1280-dark.png).
  - Editor: [1280 light](T0344-show-a-link-icon-after-each-food-name/after-editor-1280-light.png), [1280 dark](T0344-show-a-link-icon-after-each-food-name/after-editor-1280-dark.png).

- [2026-12-01] **[Verify]**
  Verified unit tests, Playwright foods and wireframes specs, ESLint, and service worker precache hashes.
  - Files touched: 10.
  - Lines touched: 569.
  - Reopenings: 0.

- [2026-12-01] **[Read]**
  Reviewed technical-spec.md, visual-style-guide.md layout rules, food catalogue views, tooltips, field status styles, and service worker fetch handling.

- [2026-12-01] **[Implement]**
  Authored failing unit tests in foods-view.test.js and Playwright browser tests in foods.spec.js for the info link icon, tooltip, and reachability probe.

- [2026-12-01] **[Verify]**
  Confirmed red-phase failures for all 3 new unit tests and 4 new browser tests and recorded verbatim output in validation-proof.md.

- [2026-12-01] **[Doc]**
  Updated visual-style-gallery.html, visual-style-guide.md, ui-design.md, ui-wireframes.html (with synced icons), and CHANGELOG.md under v0.7.3-pre.

- [2026-12-01] **[Verify]**
  Bumped service worker VERSION to 2026-12-01.29, updated precache hashes, and confirmed npm run check:sw passed.

- [2026-12-01] **[Review]**
  Round 1 requested (mode: human).

- [2026-12-01] **[Review]**
  Round 1 rejected by @giova: First review: the row's padding band no longer opens the editor; whole-row click must return.
  - Findings: [review-findings-1.md](T0344-show-a-link-icon-after-each-food-name/review-findings-1.md).

- [2026-12-01] **[Review]**
  Owner added a blocking rule: tooltips never break words; overlong words or links end in an ellipsis. See technical-spec.md.

- [2026-12-01] **[Review]**
  Owner moved the link icon to the row's top right at --icon-sm; see technical-spec.md Food Rows.

- [2026-12-01] **[Implement]**
  Addressed round 1 review: moved link icon to top right at --icon-sm, restored full-row click padding, added global non-breaking ellipsis tooltip rules, and updated docs.
  - Tooltip shots: [390](T0344-show-a-link-icon-after-each-food-name/after-tooltip-390-light.png), [1280](T0344-show-a-link-icon-after-each-food-name/after-tooltip-1280-light.png).

- [2026-12-01] **[Verify]**
  Re-verified unit tests, 54 Playwright specs (foods, gallery, wireframes), ESLint, and service worker VERSION 2026-12-01.30.
  - Files touched: 11.
  - Lines touched: 672.
  - Reopenings: 0.

- [2026-12-01] **[Review]**
  Round 2 requested (mode: human).

- [2026-12-01] **[Review]**
  Round 2 approved by @giova.

- [2026-12-01] **[Complete]**
  Task completed successfully.

