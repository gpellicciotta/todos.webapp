## Technical Specifications

Background: the Pages run of v1.3.0 failed on a unit test that passed on the developer machine, because CI runs in UTC and the machine does not.
The release dry run ran the same tests in the local timezone, so it missed the failure.

- `vitest.config.js` sets `process.env.TZ = 'UTC'` before the workers start, so every unit test file runs in UTC, whatever the host timezone.
- A test that needs another zone names it, as the task editor tests already do with `timezone: 'Europe/Brussels'`.
- `docs/devops.md` says that the unit tests run in UTC, like CI, and why.
- Out of scope: the end-to-end tests, which keep the browser timezone of their context.

### Declared Files
- vitest.config.js
- tests/unit/timezone.test.js
- docs/devops.md

### Tests
- Unit: `tests/unit/timezone.test.js` asserts that the resolved timezone of `Intl.DateTimeFormat` is UTC and that `new Date().getTimezoneOffset()` is 0.
- Integration: run `npx vitest run` with `TZ` set to `America/Los_Angeles`, `Asia/Tokyo`, and unset; each run passes, including the Los Angeles run that failed before.

Completion check: `npx vitest run` in PowerShell, once per timezone above
