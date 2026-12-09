## Technical Specifications

### Rules
- Current text: "While you are connected, reminders also arrive on this device with ToDo's closed, up to 4 hours before they are due."
- New text: the same sentence with "up to 1 hour before they are due".
- Search `src/`, `tests/`, and `docs/` for other mentions of the lag, such as "4 hours" or "every 4".

### Declared Files
- src/js/views/settings.js
- tests/e2e/reminders.spec.js
- docs/design/ui-wireframes.html
- CHANGELOG.md

### Tests
- Unit: none (text only; the e2e check covers it, since no test reads this hint today)
- Integration: the reminders e2e spec finds the new hint text while connected.

Completion check: `npx vitest run` and `npx playwright test tests/e2e/reminders.spec.js` pass.
