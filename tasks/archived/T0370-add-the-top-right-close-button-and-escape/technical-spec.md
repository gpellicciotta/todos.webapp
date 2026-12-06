## Technical Specifications

### Design Source
- Follow the `.app__view` close button markup, styling, accessible labels, and rules approved in T0369.
- User decisions live in T0369's technical specification; this specification covers runtime wiring and edge cases.

### Behavior
- Utility views are `settings` (including `#/connect`), `help`, `bin`, `inbox`, and `sync-log`.
- Primary views are `tasks`, `lists`, `list`, and `foods`; none of them render a view close button.
- Render the `.app__view` close button in [layout.js](../../../../src/js/ui/layout.js) (or a shared `ui/` helper) so screen `replaceChildren` calls preserve it.
  - Note that [help.js](../../../../src/js/views/help.js), [recycle-bin.js](../../../../src/js/views/recycle-bin.js), [settings.js](../../../../src/js/views/settings.js), and [sync-log.js](../../../../src/js/views/sync-log.js) replace their view container's children on render.
  - Give screens an inner slot or re-attach the close header cleanly without losing focus when panels reload.
- Track the last visited primary route in [app.js](../../../../src/js/app.js) as `formatRoute(route.view, route.params)`, stripping any editor sub-route.
  - Direct entry on a utility route defaults the return target to `#/tasks` (`DEFAULT_HASH`).
  - Moving from one utility view to another preserves the remembered primary route.
  - Fall back to `#/tasks` when the remembered route is `#/foods` and `readFoodCatalogue()` is now false.
  - Closing navigates to the return target, moving focus to `.app__main` through `shouldFocusMain`.
- Bind `Escape` in [app.js](../../../../src/js/app.js) to close the active utility view when nothing more local handles it:
  - Skip when `event.defaultPrevented`, so inline confirmations, non-empty search fields, and tooltips keep priority.
  - Skip while any `dialog[open]` or `.menu:popover-open, .popover:popover-open, .app__sidebar:popover-open` is open.
  - Skip inside text-entry controls (`textarea`, `select`, editable elements, and text-like `input` types), allowing `checkbox` and `radio` controls.
- Assert top alignment, optical right-edge icon alignment, and item proximity at `390` and `1280` px with [geometry.js](../../../../tests/e2e/geometry.js).
- Update the `Escape` row of the keyboard shortcuts table in [faq.md](../../../../docs/tutorial/faq.md).

### Declared Files
- src/js/app.js
- src/js/ui/layout.js
- src/css/views.css
- src/service-worker.js
- docs/tutorial/faq.md
- tests/unit/layout.test.js
- tests/e2e/shell.spec.js
- tests/e2e/focus.spec.js

Mechanical command: node scripts/check-sw-version.mjs --update
Mechanical files: scripts/sw-precache-hashes.json

### Tests
- Unit: [layout.test.js](../../../../tests/unit/layout.test.js) renders the labeled close button on all five utility views and omits it on primary views.
- Integration: [shell.spec.js](../../../../tests/e2e/shell.spec.js) closes utility views to the last list or `#/tasks` fallback, and checks geometry at `390` and `1280` px.
- Integration: [focus.spec.js](../../../../tests/e2e/focus.spec.js) closes utility views on `Escape` from switches while preserving dialog, popover, inline-confirm, and text-field `Escape` handlers.

Completion check: `npx vitest run tests/unit/layout.test.js` and `npx playwright test tests/e2e/shell.spec.js tests/e2e/focus.spec.js` pass.
