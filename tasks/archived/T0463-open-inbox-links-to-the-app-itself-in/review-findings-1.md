---
task: T0463
round: 1
verdict: approved
blocking: 0
reviewer: "@claude"
reviewed_at: 2026-12-26T13:58:33Z
reviewed_commit: "08306c1d"
base_commit: "08306c1d"
branch: main
session: claude-20261226-f758c3
session_agent: claude-code
session_created_at: 2026-12-26T13:54:44Z
---
# Review Findings: Task T0463 (Round 1)

## Summary
The work meets every goal; approved.
- `setLinkTargets` rewrites a same-origin, same-path `#/` link to its hash.
  It does so in inbox rows and banners; other links keep `target="_blank"` and `rel="noopener noreferrer"`.
- The rewrite is idempotent across re-renders, since a hash `href` resolves back to the same absolute URL.
- `mountInvitation` gets `inbox` from the shared screen context in `src/js/app.js`.
  It calls `refresh()` after an accepted answer or a closed invitation, but not after a failed answer.
- `refresh()` never rejects, because `send` swallows errors, so the fire-and-forget call is safe.
- Banner hash links skip the package's `onNavigate` path (it handles `/` hrefs only), so the router follows `hashchange`.
- Docs add `NTF-8` and `SHR-13`, update `ui-design.md`, and add a CHANGELOG entry.

Reviewer runs, all on the working tree:
- `npx vitest run`: 99 files, 2987 tests passed.
- `npx eslint .`: exit 0.
- `npm run check:sw`: `OK: 188 precached files match VERSION 2026-12-26.4.`
- `npx playwright test tests/e2e/invitation.spec.js tests/e2e/inbox.spec.js`: 17 passed.
  This covers the new same-tab and refresh-after-deny scenario.
- The red-phase evidence in validation-proof.md shows the expected failures; the after capture at 390 px shows the inbox unchanged.

## Defects
None.

## Process Gaps
- Non-blocking: `refresh()` reuses an in-flight request (`pending ??=`).
  A poll that started before the answer can return the stale notification.
  It then stays until the next refresh, up to 2 minutes.
  A follow-up could chain one fresh request after a pending one.
- Non-blocking: matching requires `url.pathname === location.pathname`.
  An app opened at `/index.html` sends a `/#/...` action link to a new tab.
  This is acceptable for the documented deployment, but worth noting.
- Non-blocking: the first JSDoc line of `setLinkTargets` still reads "Make the matching links open in a new tab".
  The second line adds the exception; one combined sentence would read better.
- Non-blocking: the Execution Log reports 8 files and 102 lines.
  The diff touches 10 files (+95/−14), counting the mechanical `sw-precache-hashes.json` and `CHANGELOG.md`.

## Required Rework
None.
