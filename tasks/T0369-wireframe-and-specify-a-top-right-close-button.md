---
id: T0369
owner: "@codex"
session: codex-20261204-bad465
needs: []
branch: task/T0369-wireframe-and-specify-a-top-right-close-button
worktree: .plan/work/T0369-wireframe-and-specify-a-top-right-close-button
status: active
started_at: "2026-12-03T23:23:15Z"
ended_at: —
review: human
preview: none
protocol: standard
---
# T0369: Wireframe and specify a top-right close button and Escape exit for the five utility views

## Goals
Wireframe and specify a top-right close button inside `.app__view` for the five utility views; implement nothing in the app.
Cover Settings, Help, Recycle bin, Inbox, and Sync log, leaving primary navigation views like Foods unchanged.
Closing or pressing `Escape` returns to the last visited primary view, falling back to All tasks.
Update [requirements.md](../../docs/requirements.md), [ui-design.md](../../docs/specs/ui-design.md), and [visual-style-guide.md](../../docs/specs/visual-style-guide.md); T0370 builds the app behavior.
Completion check: `npx vitest run tests/unit/wireframes.test.js` and `npx playwright test tests/e2e/wireframes.spec.js` pass.
Size estimate: 8 files, 200 lines

## Task Execution Steps
- [x] **[Read]**      Read utility view rules in [ui-design.md](../../docs/specs/ui-design.md), [visual-style-guide.md](../../docs/specs/visual-style-guide.md), and [ui-wireframes.html](../../docs/design/ui-wireframes.html).
- [x] **[Implement]** Author failing wireframe unit and e2e tests for the five utility view close buttons.
- [x] **[Verify]**    Run the wireframe tests and confirm they fail for the expected reason.
- [x] **[Implement]** Draw and style the top-right `.app__view` close button on all five utility wireframes.
- [x] **[Doc]**       Update [requirements.md](../../docs/requirements.md), [ui-design.md](../../docs/specs/ui-design.md), [visual-style-guide.md](../../docs/specs/visual-style-guide.md), and [CHANGELOG.md](../../CHANGELOG.md).
- [x] **[Verify]**    Run wireframe unit and e2e tests, geometry checks, lint, and the service-worker check.
- [x] **[Visual]**    Screenshot the five changed utility wireframes at 390 and 1280 px in light and dark.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-04] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-04] **[Review]**
  Review raised from agent to human.

- [2026-12-04] **[Verify]**
  Unit and browser wireframe suites passed; ESLint and service-worker checks passed. Markdown lint reported eight existing link and reference issues.

- [2026-12-04] **[Visual]**
  Captured before and after screenshots for all five views at both widths and themes; inspected the contact sheet.
  - [Review page](T0369-wireframe-and-specify-a-top-right-close-button/review.html).
  - [Contact sheet](T0369-wireframe-and-specify-a-top-right-close-button/contact-sheet.png).

- [2026-12-04] **[Implement]**
  Added utility close wireframes and documented return targets and Escape precedence.

- [2026-12-04] **[Verify]**
  Recorded task outcomes.
  - Files touched: 8.
  - Lines touched: 70.
  - Reopenings: 0.

- [2026-12-04] **[Verify]**
  Corrected measured outcome: 8 counted files and 69 changed lines; generated hashes and changelog are excluded.

- [2026-12-04] **[Visual]**
  Compared [before](T0369-wireframe-and-specify-a-top-right-close-button/before-inbox-390-dark.png) and [after](T0369-wireframe-and-specify-a-top-right-close-button/after-inbox-390-dark.png) captures.

