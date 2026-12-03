## Technical Specifications

### Behavior
- Design source: the Settings and sidebar wireframes and the rules approved in T0363, including the user's answers on sync and the hidden count.
- A Sidebar section in Settings holds the "Hide lists without open tasks" switch, off by default.
- With the switch on, src/js/ui/layout.js leaves out sidebar rows whose open count from src/js/core/list-counts.js is 0.
  - The current list's row always shows.
  - The find field matches hidden lists too, so typing still reaches them.
  - Rows patch in place: a list that gains an open task joins at its place in the manual order, and focus and scroll survive.
  - The roving tab stop and arrow keys move only between shown rows (`LST-15`).
- While lists hide, a muted line after the rows reads "3 lists hidden", or "1 list hidden"; it leaves at 0.
- While connected, the switch follows the account (`SYN-13`); a download updates the switch and the sidebar at once.
  Its key, such as `todos.sidebar.hide-empty`, joins `SYNCED_SETTINGS` in src/js/core/preferences.js and the settings backup.
- The Lists screen and the compact layout's Lists screen always show every list.
- A choice the browser cannot store shows a toast and the switch turns back, as Make Enter add does.

### Declared Files
- src/js/ui/layout.js
- src/js/views/settings.js
- src/js/core/preferences.js
- src/js/core/backup-settings.js
- docs/specs/ui-design.md
- tests/unit/layout.test.js
- tests/unit/settings.test.js
- tests/unit/preferences.test.js
- tests/e2e/sidebar-find.spec.js
- src/service-worker.js

Mechanical command: node scripts/check-sw-version.mjs --update
Mechanical files: scripts/sw-precache-hashes.json

### Tests
- Unit: `tests/unit/layout.test.js` hides rows with open count 0 only while on, keeps the current list, finds hidden lists, restores a list that gains an open task, and shows the hidden count line.
- Unit: `tests/unit/settings.test.js` covers the switch, its default, persistence, account sync, and the storage-failure toast.
- Integration: `tests/e2e/sidebar-find.spec.js` turns the switch on in Settings, sees an empty list leave the sidebar but stay on the Lists screen, at 1280 px.

Completion check: `npx vitest run tests/unit/layout.test.js tests/unit/settings.test.js` and `npx playwright test tests/e2e/sidebar-find.spec.js` pass.
