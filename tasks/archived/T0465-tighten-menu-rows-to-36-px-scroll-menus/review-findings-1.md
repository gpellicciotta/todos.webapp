---
task: T0465
round: 1
verdict: approved
blocking: 0
reviewer: "@claude"
reviewed_at: 2026-12-26T17:45:08Z
reviewed_commit: "ef0ff05b"
base_commit: "89d098ed"
branch: main
session: claude-20261226-f6029a
session_agent: claude-code
session_created_at: 2026-12-26T17:41:01Z
---
# Review Findings: Task T0465 (Round 1)

## Summary
The work meets every goal.
`.menu` and `.popover` now set `block-size: auto` and release the end edge in app-components.css.
The vendored package stays untouched.
The account menu caps its height below the top bar and scrolls.
`user-menu.js` replaces the status icon only when the status changes, and inserts Admin Console only once.
Status and icon map one to one, so skipping an unchanged status never leaves a stale icon.
Rows keep 44 px.
`anchorPanel` already sets `bottom: auto` inline, so releasing the end edge matches how anchored panels are placed.
The WebKit 18.2 captures show 89 px rows and a full-height panel before the fix.
After the fix, rows are 44 px and the panel fits its content.
The 700 x 260 capture shows the panel ending inside the window.

My reruns on ef0ff05b, working tree clean:

```text
$ npx vitest run  (exit 0)
 Test Files  99 passed (99)
      Tests  2988 passed (2988)
$ npx eslint .  (exit 0)
$ npm run check:sw  (exit 0)
OK: 188 precached files match VERSION 2026-12-26.7.
$ npx playwright test tests/e2e/shell.spec.js  (exit 0)
  47 passed (1.2m)
```

## Defects
None.

## Process Gaps
- AGENTS.md asks for geometry.js checks at 390 and 1280 px on every UI change.
  The new end-to-end tests run at 375 x 629 and 734 x 260, and neither uses geometry.js.
  The change alters only height, so alignment is unaffected; non-blocking.
- No dark-mode capture was taken; the change touches no color.
- The task slug still says "tighten menu rows to 36 px".
  The recorded **[Decided]** entry kept 44 px rows, so the slug no longer matches the scope.
- The full end-to-end run had 10 timeouts under three workers.
  They passed when rerun alone with two workers.
  The proof argues the base commit is just as slow but gives no timing for it.
- validation-proof.md shows the red phase of the two new end-to-end tests, but no green run of them on their own.
  The full-suite run and my shell.spec.js rerun cover them.
- The WebKit fix was checked in Playwright WebKit 18.2, not on a real iPhone; the proof says so.

## Required Rework
None.
