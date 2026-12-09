## Technical Specifications

### Contract With the Service
- Defined by todos.server T0335; the web app only reads and writes the setting.
- The synced setting `todos.daily-digest` holds `{ "enabled": true, "time": "07:30" }`; `time` is a 24-hour `HH:MM`.
- The service sends the mail in the account's `timezone` setting (UTC when absent), within one hour after `time` (the job runs hourly), and sends nothing on a day with no overdue or upcoming tasks.
- Off by default; an existing user receives no mail until turning it on.

### Points to Decide and Record
- The web app writes no account-level `timezone` setting today; only recurring tasks carry one.
  Specify that turning the digest on stores the device time zone as the account `timezone`, shows it in the hint, and offers a way to change it, or record a better choice.
  Check that the sync can carry the unprefixed `timezone` name, which the synced list lacks.
- Local mode: show the section disabled with a hint to connect, or hide it; record the choice.
- The default time, suggested as 07:30, and whether the time control is a native time input or a select of half hours.
- The hint text names what the mail holds: overdue tasks and tasks due today, tomorrow, and within 7 days.

### Declared Files
- docs/requirements.md
- docs/specs/ui-design.md
- docs/design/ui-wireframes.html
- CHANGELOG.md

### Tests
- Unit: none (documentation and wireframe only)
- Integration: none (documentation and wireframe only)

Completion check: the wireframe renders at 390 and 1280 px, and the owner approves it.
