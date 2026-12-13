---
id: T0456
owner: "@claude"
session: claude-20261213-32db11
needs: []
branch: task/T0456-show-the-app-icon-before-the-view-title
worktree: .plan/work/T0456-show-the-app-icon-before-the-view-title
status: completed
started_at: "2026-12-13T09:27:06Z"
ended_at: "2026-12-13T10:11:31Z"
review: agent
preview: none
protocol: standard
usage:
  worker: {turns: 2, duration_s: 1598.8, input: 38, output: 7476, cache_read: 2138091, cache_write: 38992}
  review: {turns: 2, duration_s: 551.9, input: 23766, output: 6864, cache_read: 935933, cache_write: 43661}
review_status: approved
review_round: 1
review_requested_at: "2026-12-13T09:54:01Z"
work_duration: 1901.6
reviewed_by: "@claude"
review_session: claude-20261213-94ce39
completion-commit: 2313163821e89f83804bc95fc820cec46d16fb80
---
# T0456: Show the app icon before the view title in the top bar

## Goals
Show the ToDo's app icon directly before the view title in the top bar, on every view and at every width.
This follows the owner's general rule that every app shows its icon beside its main title.
See the technical spec for the details and tests.

## Task Execution Steps
- [x] **[Read]**      Read the technical spec, `layout.js`, `app-chrome.css`, and the top bar rules of the style guide.
- [x] **[Implement]** Add the failing unit and e2e tests of the technical spec.
- [x] **[Verify]**    Run the new tests and confirm they fail.
- [x] **[Implement]** Add the icon to the top bar.
- [x] **[Verify]**    Run all unit and e2e tests and the service worker version check.
- [x] **[Visual]**    Compare before and after screenshots at 390 and 1280 px, light and dark.
- [x] **[Doc]**       Update the UI design, the style guide, the wireframes, the gallery, and `CHANGELOG.md`.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-13] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-13] **[Decided]**
  Kept the icon box, not the hexagon art, on the content column, as hiscores does; the art's own margin stays inside the box.

- [2026-12-13] **[Implement]**
  Added the icon to the top bar, wireframes, and gallery, bumped the service worker version, and updated the docs.
  - Undeclared file: src/demo/visual-style-gallery.css, one specimen rule.
  - Mechanical: check-sw-version.mjs --update rewrote sw-precache-hashes.json.

- [2026-12-13] **[Verify]**
  Unit, lint, service worker check, and the full e2e suite passed; see validation-proof.md.
  - Vitest: 2831 passed; Playwright: 638 passed.
  - Rerun after the gallery CSS rule: 210 passed.

- [2026-12-13] **[Visual]**
  Compared before and after screenshots at 390 and 1280 px, light and dark; see the [visual verification](T0456-show-the-app-icon-before-the-view-title/validation-proof.md#visual-verification).
  - Example: [before](T0456-show-the-app-icon-before-the-view-title/before-390-light.png), [after](T0456-show-the-app-icon-before-the-view-title/after-390-light.png).

- [2026-12-13] **[Doc]**
  Updated ui-design.md, the style guide, the wireframes, the gallery specimen, and CHANGELOG.md.

- [2026-12-13] **[Verify]**
  Recorded the task outcomes.
  - Files touched: 12.
  - Lines touched: 116.
  - Reopenings: 0.
  - Size note: 12 files, above the typical line; see technical-spec.md.

- [2026-12-13] **[Review]**
  Round 1 requested (mode: agent).

- [2026-12-13] **[Review]**
  Round 1 approved by @claude: Approved: the app icon now precedes the view title on every view and width, as the spec asks.
  - Findings: [review-findings-1.md](T0456-show-the-app-icon-before-the-view-title/review-findings-1.md).

- [2026-12-13] **[Complete]**
  Task completed successfully.

