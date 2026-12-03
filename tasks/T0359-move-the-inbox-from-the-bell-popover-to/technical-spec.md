## Technical Specifications

### Design
- Design source: the `inbox` and `broadcast-banners` screens of docs/design/ui-wireframes.html, approved in T0358.
- Route `#/inbox` (name and view `inbox`, no editor), titled "Inbox"; no sidebar or bottom-nav destination.
- **[Decided]** Outside the connected state, `#/inbox` replaces itself with All tasks and sends no request (`LOC-3`, `NTF-6`).
- The bell is the package's `createUnreadButton` with `href` `{{pathname}}#/inbox`; it carries `aria-current="page"` on the view.
- The view mounts the package `createInbox` with `showHeader: false`; the summary, Select all, rows, bulk bar, and Clear all follow.
  - The offline note, `.inbox-view__note`, follows the summary.
  - Row and bulk actions, toasts on refusal, focus restore, and new-tab Open links keep their current behavior.
- The popover panel, its `attachPopover` and `anchorPanel` use, and the `.inbox-panel` styles go away.
- The broadcast slot becomes `<div class="app__broadcast-bar" hidden>` after the top bar, out of `.app__banners`.
  - The bar shows only while it holds a banner; its grid row applies only while it is shown.
  - "View all N alerts" links to `{{pathname}}#/inbox`; a plain click opens the route in place.

### Declared Files
- src/js/ui/inbox.js
- src/js/ui/layout.js
- src/js/ui/router.js
- src/js/app.js
- src/css/app-chrome.css
- docs/design/ui-wireframes.html
- docs/specs/ui-design.md
- docs/specs/visual-style-guide.md
- tests/unit/inbox-ui.test.js
- tests/unit/layout.test.js
- tests/unit/router.test.js
- tests/e2e/inbox.spec.js
- tests/e2e/wireframes.spec.js
- src/service-worker.js

Mechanical command: node scripts/check-sw-version.mjs --update
Mechanical files: scripts/sw-precache-hashes.json

### Tests
- Unit: `tests/unit/inbox-ui.test.js` covers the bell link and its current state, the view's rows, actions, empty and offline states, and the banner's View all link.
- Unit: `tests/unit/layout.test.js` covers the broadcast bar after the top bar, hidden while empty; `tests/unit/router.test.js` the `#/inbox` route.
- Integration: `tests/e2e/inbox.spec.js` clicks the bell into `#/inbox`, acts on rows, follows View all from an error broadcast in the full-width bar, and checks local mode redirects without requests, at 390 and 1280 px.

Completion check: `npx vitest run tests/unit/inbox-ui.test.js tests/unit/layout.test.js tests/unit/router.test.js` and `npx playwright test tests/e2e/inbox.spec.js tests/e2e/wireframes.spec.js` pass.
