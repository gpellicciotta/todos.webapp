## Technical Specifications

### Design
- **[Decided]** The inbox becomes a full view, `#/inbox`, titled "Inbox" in the top bar; the bell popover goes away.
- The bell keeps its place and badge, opens the view, and carries `aria-current="page"` while the view shows.
- The view holds no sidebar or bottom-nav entry; the bell is its only entry point, besides "View all N alerts".
- The view uses the package inbox markup without its own header, since the top bar names it.
  The unread and total summary opens the view, then Select all, the rows, and Clear all.
- Rows keep their type and Unread badges, message, relative time chip, and Open, Mark read, and Discard.
- Offline adds "Offline. Showing the last inbox." under the summary.
- Broadcast banners sit in `.app__banners > .app__broadcasts`, above the main column, as the app's layout places them.
  - Error: `.banner--danger`, `role="alert"`, alert icon; warning: `.banner--warning`; info: plain `.banner`.
  - Each holds the bold title, the message, Open for an action link, and Dismiss.
  - Several unread banners show only the most severe; "View all 3 alerts" opens `#/inbox`.

### Declared Files
- docs/design/ui-wireframes.html
- docs/specs/ui-design.md
- tests/e2e/wireframes.spec.js
- tests/unit/wireframes.test.js

### Tests
- Unit: `tests/unit/wireframes.test.js` lists the `inbox` and `broadcast-banners` screens, and ui-design.md links them.
- Integration: `tests/e2e/wireframes.spec.js` checks, at 390 and 1280 px:
  - every state draws in light and dark without errors, sideways scrolling, or unknown classes;
  - the inbox view fills the main column, wider than the old panel on a desktop, with the bell current;
  - the error banner is `role="alert"` with `.banner--danger`, above the main column and below the top bar;
  - "View all 3 alerts" shows only with several, and leads to the inbox screen.

Completion check: `npx vitest run tests/unit/wireframes.test.js` and `npx playwright test tests/e2e/wireframes.spec.js -g "inbox|broadcast"` pass.
