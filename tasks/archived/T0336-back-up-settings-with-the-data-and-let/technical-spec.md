## Technical Specifications

### Context
- On 2026-12-01 the owner decided that backups carry settings, and that import offers three choices.
- Today a backup holds only data: lists, tasks with rules, occurrences and events, memberships, and notes.
- View options and other settings live in `localStorage` through [preferences.js](../../../../src/js/core/preferences.js).

### Settings in a Backup
- Export writes a top-level `settings` object, keyed by the full setting name, such as `todos.view.tasks`.
- It holds every stored setting that matches `SYNCED_SETTINGS`: view options, list order, Lists sort, Enter adds, and foods.
- It also holds `todos.theme`.
- **[Decided]** Layouts stay out: `todos.view.panels` and `todos.view.nav` depend on the screen.
- These never enter a backup:
  - `todos.server-url`, since an imported address could point sync at another server;
  - the sign-in session and tokens of `sync/session.js`;
  - the push subscription, `todos.reminders`, `todos.reminders-since`, and `todos.reminder-lead`, which are bound to one browser;
  - the bookkeeping keys `todos.settings.edit-times` and `todos.settings.pending`.
- **[Decided]** Export always writes the settings part; the choice is made at import.
- Exports write format 4. Formats 1 to 3 still import, as data only.

### Validation
- `settings` is optional; when present it must be an object.
- Each key must be the theme or match `SYNCED_SETTINGS`; any other key fails the file with its name.
- Each value must pass the same check the app applies when it reads that setting, such as the foods validation of `core/foods.js`.
- A file that fails validation changes nothing, as `BAK-13` requires.

### Import Choices
- The import dialog asks what to import, above the Merge and Overwrite modes:
  - **Data only**, the default: today's behavior, and the file's settings are ignored.
  - **Data and settings**: the data import, then the settings.
  - **Settings only**: the settings, with the data left untouched.
- Merge and Overwrite apply to the data; with Settings only the modes are hidden.
- Files without a `settings` part disable the two choices that include settings, with a hint saying the file holds none.
- **[Decided]** Importing settings writes each setting the file holds and keeps settings the file lacks, in both modes.
- **[Decided]** View options of a list that does not exist after the import are skipped.
- Settings are written through `writePreference`, so synced settings record an edit and sync to other devices when connected.
- The theme applies at once, as choosing it in Settings does.
- The preview counts the changed settings beside the data counts, such as "5 added · 2 updated · 3 settings".
  A setting whose stored value already matches does not count.
- Cancel changes nothing, as `BAK-12` requires.

### Requirements
- Add `BAK-16`: a backup holds the user's settings, without layouts, the server address, sign-in, or reminder state.
- Add `BAK-17`: import offers Data only (default), Data and settings, and Settings only.
- Extend `BAK-14`: an exported backup re-imported with Data and settings reproduces the same data and settings.

### Declared Files
- src/js/core/backup.js
- src/js/core/backup-settings.js
- src/js/views/import-dialog.js
- src/service-worker.js
- docs/requirements.md
- docs/specs/backup-format.md
- docs/specs/ui-design.md
- docs/design/ui-wireframes.html
- tests/unit/backup.test.js
- tests/unit/backup-settings.test.js
- tests/unit/import-dialog.test.js
- tests/e2e/backup.spec.js
- CHANGELOG.md

### Tests
- Unit: export writes the synced settings and the theme, and leaves out layouts, the server URL, reminders, and bookkeeping keys.
- Unit: validation refuses an unknown key or an invalid value, and accepts files of formats 1 to 3 without settings.
- Unit: Data only ignores the settings; Settings only writes them and changes no data; Data and settings does both.
- Unit: importing keeps settings the file lacks, skips view options of missing lists, and counts only changed settings.
- Unit: the dialog defaults to Data only, hides the modes for Settings only, and disables settings choices without a settings part.
- Integration: in backup.spec.js, export with a list sort and dark theme, reset them, then Settings only restores both.

Completion check: `npx vitest run tests/unit/backup.test.js tests/unit/backup-settings.test.js tests/unit/import-dialog.test.js` and `npx playwright test tests/e2e/backup.spec.js` pass.
Size estimate: 12 files, 520 lines
Size note: export, validation, import, and the dialog share one format change; splitting them would ship a format nothing reads.
Mechanical command: node scripts/check-sw-version.mjs --update
Mechanical files: scripts/sw-precache-hashes.json
