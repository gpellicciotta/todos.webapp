---
id: T0404
owner: "@claude"
session: claude-20261208-294652
needs: []
branch: task/T0404-add-the-stats-icon-chart-tokens-and-stat
worktree: .plan/work/T0404-add-the-stats-icon-chart-tokens-and-stat
status: completed
started_at: "2026-12-07T22:21:48Z"
ended_at: "2026-12-08T07:16:26Z"
review: human
preview: none
protocol: standard
usage:
  worker: {turns: 3, duration_s: 843.6, input: 244547, output: 47273, cache_read: 12535172, cache_write: 29470}
review_status: approved
review_round: 1
review_requested_at: "2026-12-07T22:32:33Z"
work_duration: 32076.4
reviewed_by: "@gpellicciotta"
contributors: "@gemini"
completion-commit: 1fa4433b557357a0aeea671161d4a3f055cd59cd
---
# T0404: Add the stats icon, chart tokens, and stat tile, bar chart, and row components to the design system

## Goals
Give the design system what the Stats design needs, before any view uses it, so the two views that follow only compose it.
Add the `stats` app icon (three bars) to `src/img/icons.svg`, the chart size tokens, and the components: stat tile, outcome bar with Completed solid, Failed hatched and open outlined fills, target line, tooltip, legend, Chart/Table switch, and overview row with period dots.
Use semantic tokens only, in light and dark, and show each in the gallery and the style guide.
Match #task-editor-stats and #stats in ui-wireframes.html, whose proposal-only CSS is the `STATS_CSS` constant.
Completion check: `npx playwright test tests/e2e/gallery-app.spec.js tests/e2e/gallery.spec.js`
Size estimate: 7 files, 320 lines

## Task Execution Steps
- [x] **[Read]**      Read STATS_CSS and the Stats sections of ui-design.md, and the dataviz rules in visual-style-guide.md.
- [x] **[Implement]** Author failing gallery tests: specimens exist, no overflow at 390 and 1280 px, and geometry.js alignment holds.
- [x] **[Verify]**    Run the new gallery tests and confirm they fail because the specimens are missing.
- [x] **[Implement]** Add the stats icon, chart tokens, and the components to tokens.css, app-components.css, and icons.svg.
- [x] **[Implement]** Add the gallery specimens and the visual-style-guide.md entries, with the rejected alternatives.
- [x] **[Visual]**    Screenshot the gallery in light and dark at 390 and 1280 px; check contrast and the hatch cue.
- [x] **[Verify]**    Run the gallery tests, the raw-color search, and the full unit suite.
- [x] **[Doc]**       Add the CHANGELOG.md entry and the service-worker precache and hash updates.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-07] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-07] **[Verify]**
  Ran the new Stats gallery tests with NO_PROXY=127.0.0.1,localhost, since the sandbox proxy blocked the Playwright probe; 9 failed as expected because the specimens are missing.

- [2026-12-07] **[Verify]**
  Gallery tests 41 passed, unit suite 2517 passed, eslint clean, no raw colors; see validation-proof.md.

- [2026-12-07] **[Doc]**
  Added CHANGELOG bullet, bumped the service worker VERSION to 2026-12-07.12, refreshed the precache hashes, and synced the wireframe icons.

- [2026-12-07] **[Read]**
  Read STATS_CSS, the Stats Tab section of ui-design.md, and the style guide; it has no dataviz section, so the guide gets a Stats entry.

- [2026-12-07] **[Implement]**
  Added failing gallery tests for specimens, overflow, geometry.js alignment, outcome fills, and tokens at 390 and 1280 px.

- [2026-12-07] **[Implement]**
  Added the stats icon, four chart tokens, and the Stats CSS in app-components.css, taken from STATS_CSS with semantic tokens only.

- [2026-12-07] **[Implement]**
  Added the Stats gallery section and nav link, and the style guide entries with rejected alternatives.

- [2026-12-07] **[Visual]**
  Screenshotted the Stats section in light and dark at 390 and 1280 px; hatch, solid, and outline cues are distinct.

- [2026-12-07] **[Review]**
  Round 1 requested (mode: human).

- [2026-12-08] **[Implement]**
  Rework from review feedback: period dots are the status icons; Failed bar solid red; in-progress bar striped.
  - Gallery 41+, wireframe, unit suites green.

- [2026-12-08] **[Visual]**
  Retook the four after-stats screenshots (light and dark, 390 and 1280 px) after the rework.

- [2026-12-08] **[Review]**
  Round 1 approved by @gpellicciotta.

- [2026-12-08] **[Complete]**
  Task completed successfully.

