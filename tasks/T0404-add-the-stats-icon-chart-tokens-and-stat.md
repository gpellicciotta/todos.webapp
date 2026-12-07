---
id: T0404
owner: "@gemini"
needs: []
branch: task/T0404-add-the-stats-icon-chart-tokens-and-stat
worktree: .plan/work/T0404-add-the-stats-icon-chart-tokens-and-stat
status: active
started_at: "2026-12-07T22:21:48Z"
ended_at: —
review: human
preview: none
protocol: standard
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
- [ ] **[Read]**      Read STATS_CSS and the Stats sections of ui-design.md, and the dataviz rules in visual-style-guide.md.
- [ ] **[Implement]** Author failing gallery tests: specimens exist, no overflow at 390 and 1280 px, and geometry.js alignment holds.
- [ ] **[Verify]**    Run the new gallery tests and confirm they fail because the specimens are missing.
- [ ] **[Implement]** Add the stats icon, chart tokens, and the components to tokens.css, app-components.css, and icons.svg.
- [ ] **[Implement]** Add the gallery specimens and the visual-style-guide.md entries, with the rejected alternatives.
- [ ] **[Visual]**    Screenshot the gallery in light and dark at 390 and 1280 px; check contrast and the hatch cue.
- [ ] **[Verify]**    Run the gallery tests, the raw-color search, and the full unit suite.
- [ ] **[Doc]**       Add the CHANGELOG.md entry and the service-worker precache and hash updates.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-07] **[Doc]**
  Companion task file scaffolded at task creation.
