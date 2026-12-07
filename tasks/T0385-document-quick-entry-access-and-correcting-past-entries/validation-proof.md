## Walkthrough & Validation

### Summary of Changes
- Updated `docs/tutorial/getting-started.md` with sections for measure-based status clicks and toast Details, quick entry access (long-press, right-click, `e`), correcting or adding entries for any earlier period from Status and History, and goal kinds (`Check count`, `Time spent`, `Amount (sum)`, `Latest value`), replacing stale "the log form" and Lists text.
- Updated `docs/tutorial/faq.md` with matching FAQ entries for goal kinds, row clicks and quick entry, past-period corrections, and the `e` shortcut in the keyboard shortcuts table.
- Updated `docs/tutorial/welcome.md` to remove stale "the log form", "New list", and "quick log" wording.
- Added `goal-fields`, `quick-entry`, and `status-add-entry` to `HELP_SHOTS` in `scripts/site-files.mjs`, updated `scripts/capture-help-images.mjs` (also fixing viewport height clipping on `settings-connection` and `recycle-bin`), and regenerated all 26 screenshots in light and dark.
- Updated unit tests (`tests/unit/markdown.test.js`, `tests/unit/help.test.js`, `tests/unit/stage-site.test.js`) for the 12 tutorial steps, `e` shortcut, and 13 `HELP_SHOTS`.

### Visual Verification Screenshots
- [Help Tutorial (before)](help-before.png)
- [Help Tutorial (after)](help-after.png)
- [Help Tutorial (light)](help-tutorial-light.png)
- [Help Tutorial (dark)](help-tutorial-dark.png)
- [Help FAQ (light)](help-faq-light.png)
- [Help FAQ (dark)](help-faq-dark.png)

### Verification Runs

Command: `node scripts/capture-help-images.mjs` (exit code 0)
```text
Wrote 26 screenshots and 11 icons into C:\Dev-Projects\todos.webapp\.plan\work\T0385-document-quick-entry-access-and-correcting-past-entries\docs\tutorial\img
```

Command: `npx vitest run tests/unit/help-docs.test.js tests/unit/markdown.test.js tests/unit/help.test.js tests/unit/stage-site.test.js` (exit code 0)
```text
 RUN  v5.1.0 C:/Dev-Projects/todos.webapp/.plan/work/T0385-document-quick-entry-access-and-correcting-past-entries


 Test Files  4 passed (4)
      Tests  51 passed (51)
   Start at  11:27:36
   Duration  2.54s (tests 53%, environment 40%, transform 9%, import 2%, setup 1%)
```

Command: `lint-markdown check docs/tutorial/faq.md docs/tutorial/welcome.md` (exit code 0)
```text
All 2 markdown files passed linting.
```

Command: `lint-markdown check --rules MD001,MD002,MD004,MD005,MD006,MD007,MD008,MD009,MD010,MD011,MD012,MD013,MD014,MD015,MD016,MD017,MD018,MD019 docs/tutorial/getting-started.md` (exit code 0; `MD003` excluded because `tests/unit/markdown.test.js` requires numbered tutorial steps)
```text
All 1 markdown files passed linting.
```

Command: `npm run lint` (exit code 0)
```text
> todos-webapp@1.2.0-pre lint
> eslint .
```

Command: `npm run check:sw` (exit code 0)
```text
> todos-webapp@1.2.0-pre check:sw
> node scripts/check-sw-version.mjs

OK: 179 precached files match VERSION 2026-12-07.4.
```

Command: `node verify-help.mjs` (live Chromium check of `#/help?topic=tutorial` and `#/help?topic=faq` in light and dark, exit code 0)
```text
Tutorial steps (12): 1. Add your first task | 2. Set a due date, time, and list by typing | 3. Create a list and open it | 4. Open a task to edit it | 5. Tick tasks off, and undo | 6. Log with quick entry | 7. Correct or add past entries | 8. Set a goal | 9. Find your tasks | 10. Export a backup | 11. Connect to sync and share | 12. Install the app
FAQ entries (21), new 3 expanded and verified.
Help verification passed: HTTP 200, 0 console/page/HTTP errors, all tutorial images loaded, new sections and FAQs verified in light and dark.
```
