### Behavior
- A new view stays hidden until its first render; local reads take milliseconds.
- Server reads wait at most the T0430 bound, then local data shows.
- **[Decided]** The previous view is not kept; the main column stays blank while waiting.
- After 300 ms, the T0430 loading indicator shows at the top center of the blank main column.
  It hides when the view reveals or another route replaces it.
- Recycle bin shows its note and empty state only after reading the bin.
- Stats shows rows once, after its server reads or the bound.
- Inbox shows its empty state only after the first fetch settles.
- Check All tasks, a list, Lists, Settings, and the Sync log for placeholder content.
- Scroll restore and focus moves happen after reveal.

### Declared Files
- src/js/app.js
- src/js/ui/layout.js
- src/js/views/recycle-bin.js
- src/js/views/stats.js
- src/js/ui/inbox.js
- src/js/sync/inbox.js
- tests/unit/stats.test.js
- tests/unit/recycle-bin.test.js
- tests/unit/inbox-ui.test.js
- tests/unit/layout.test.js
- tests/e2e/shell.spec.js
- docs/specs/ui-design.md

### Tests
- Unit: the shell view stays hidden until the screen is ready.
- Unit: Recycle bin, Stats, and Inbox show no empty state before their first data.
- Unit: a view slower than 300 ms shows the indicator until revealed; a faster one never does.
- Integration: with delayed reads, opening Recycle bin and Stats never shows premature empty states.
- Integration: during that delay the indicator shows, centered at 390 and 1280 px per geometry.js.

Completion check: the affected unit tests and the shell end-to-end scenario pass.
Size estimate: 12 files, 250 lines
Size note: one reveal rule in the shell covers all views; per-view fixes depend on it.
