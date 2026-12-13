---
task: T0456
round: 1
verdict: approved
blocking: 0
reviewer: "@claude"
reviewed_at: 2026-12-13T10:00:06Z
reviewed_commit: "f0d3d716"
base_commit: "f170890"
branch: task/T0456-show-the-app-icon-before-the-view-title
---
# Review Findings: Task T0456 (Round 1)

## Summary
Approved: the work meets every goal and spec item, and all relevant checks pass on f0d3d716.
- `renderShell` puts `img/todos-icon.svg` in `app__brand-logo` between the nav toggle and `#app-title`.
  It has an empty `alt`, sits outside the `h1`, and is not a link; the sidebar stays without a logo.
- The icon is precached (`service-worker.js` line 39); VERSION moved to `2026-12-13.2`, and the hashes file was regenerated.
- The banner alignment checks in `inbox.spec.js` and `wireframes.spec.js` now use the icon, as the spec asks.
- `shell.spec.js` checks the following at 360, 390, and 1280 px:
  - the icon size, center line, and proximity;
  - the compact gutter start;
  - long-title truncation with the icon and account button holding still;
  - no horizontal overflow.
- Docs, wireframes, gallery specimen, and `CHANGELOG.md` are updated and agree with the code.
- The after screenshots (390 light, 1280 dark) show the icon centered with the title, after the toggle when wide.

Checks rerun by the reviewer in the worktree:
- `npx vitest run tests/unit/layout.test.js`: 63 passed, exit 0.
- `npx eslint .`: exit 0.
- `node scripts/check-sw-version.mjs`: "OK: 185 precached files match VERSION 2026-12-13.2.", exit 0.
- `npx playwright test shell.spec.js inbox.spec.js wireframes.spec.js gallery` (E2E_PORT 8971, 4 workers): 210 passed, exit 0.
- `plan tasks validate T0456 --completion`: passed.
- The branch sits directly on the current `main` (f1708904); the merge base equals `main`.

## Defects
None.

## Process Gaps
- Non-blocking: AGENTS.md asks for `--review human` on tasks that add a UI element; this one runs in `agent` mode.
  The orchestrator or owner should decide whether a human look is still wanted before merge.
- Non-blocking: the icon *box* starts on the content column, so the hexagon art sits about 3.5 px inside it.
  The task logged this as a **[Decided]** entry that follows the hiscores precedent.
  The style guide's optical-edge rule covers borderless icon buttons, not images, so this breaks no rule.
- Non-blocking: the gallery specimen uses `<p class="app__title">` instead of an `h1`, which keeps the gallery's heading outline intact.
  This is acceptable for a specimen.

## Required Rework
None.
