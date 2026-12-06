## Technical Specifications

### Rules
- Setting name `todos.daily-digest`, JSON object with boolean `enabled` and string `time` matching `^([01]\d|2[0-3]):[0-5]\d$`.
  An unreadable stored value reads as off; the app never writes a value it would read as invalid.
- Add the name to `SYNCED_SETTINGS`, so the sync uploads and downloads it and a backup carries it (`backup-format.md` lists the allowed names).
- Turning the digest on stores the time, default as T0391 decides, and the account `timezone` from `Intl.DateTimeFormat().resolvedOptions().timeZone`, as T0391 specifies.
- The section works only while connected, as T0391 decides for local mode.
- Do not change reminders, the push subscription, or any other setting.

### Declared Files
- src/js/core/preferences.js
- src/js/views/settings.js
- src/js/sync/settings.js
- tests/unit/preferences.test.js
- tests/e2e/daily-digest.spec.js
- docs/specs/backup-format.md
- CHANGELOG.md

### Tests
- Unit: a valid value reads back; a missing, malformed, or out-of-range `time` reads as off.
- Unit: writing marks the setting pending for upload, and a downloaded value replaces the local one by edit time.
- Unit: turning the digest on stores the device time zone as the account `timezone`.
- Integration: e2e at 390 and 1280 px turns the digest on, picks a time, reloads, and finds both kept; local mode shows the connect hint.

Completion check: `npx vitest run` and `npx playwright test tests/e2e/daily-digest.spec.js` pass.
