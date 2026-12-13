---
task: T0456
round: 1
verdict: approved
blocking: 0
reviewer: "@claude"
reviewed_at: 2026-12-13T10:11:28Z
reviewed_commit: "f0d3d716"
base_commit: "f170890"
branch: task/T0456-show-the-app-icon-before-the-view-title
session: claude-20261213-94ce39
session_agent: claude-code
session_created_at: 2026-12-13T10:06:35Z
---
# Review Findings: Task T0456 (Round 1)

## Summary
Approved: the app icon now precedes the view title on every view and width, as the spec asks.
- `renderShell` puts `<img class="app__brand-logo" src="img/todos-icon.svg" alt="">` between the nav toggle and `#app-title`.
  The icon is outside the `h1`, not a link, and has an empty `alt`.
- The vendored `.app__brand-logo` sets `flex: none` and `--space-7`; the title keeps `min-inline-size: 0` and its ellipsis.
  A long title therefore truncates without moving the icon or the account button.
- `img/todos-icon.svg` is already precached, so the icon also loads offline.
  The service worker VERSION was bumped, and the hash manifest was regenerated.
- The tests cover the spec: `layout.test.js` checks order, `alt`, the heading text, and that the sidebar has no logo.
  `shell.spec.js` checks 360, 390, and 1280 px for center line, gap, content-column start, truncation, and no overflow.
  The inbox and wireframes specs now check the banner against the icon.
- The docs, wireframe, gallery specimen, and changelog match the change.
  The screenshots at 390 and 1280 px, in light and dark, show the icon centered with the title.

Reviewer reruns on f0d3d716:
- `npx vitest run tests/unit/layout.test.js`: 63 passed, exit 0.
- `npx eslint .`: exit 0. `node scripts/check-sw-version.mjs`: "OK: 185 precached files match VERSION 2026-12-13.2.", exit 0.
- `npx playwright test shell.spec.js inbox.spec.js wireframes.spec.js gallery` (port 8957, 4 workers): 210 passed, exit 0.
- `plan tasks validate T0456 --completion`: passed.

## Defects
None.

## Process Gaps
- Non-blocking. **[Feedback Needed]** Optical edge of the icon: the tests and the compact banner line up with the 32 px box.
  The hexagon art spans 10.82 to 89.18 of the 100-unit viewBox, so the visible hexagon starts about 3.5 px inside the content column.
  AGENTS.md asks for optical icon edges; the worker logged a **[Decided]** entry to keep the box edge, as hiscores does.
  A human should confirm the box edge, or ask for the art edge to align (for example with a negative `margin-inline-start`).
- Non-blocking. The size estimate said 11 files; the diff touches 14, counting `CHANGELOG.md` and the regenerated hash manifest.
  The undeclared `visual-style-gallery.css` is logged and added to the Declared Files.

## Required Rework
None.
