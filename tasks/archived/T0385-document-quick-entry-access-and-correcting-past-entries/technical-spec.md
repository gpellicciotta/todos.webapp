## Technical Specifications

### Declared Files
- docs/tutorial/getting-started.md
- docs/tutorial/faq.md
- tests/unit/help-docs.test.js
- scripts/site-files.mjs
- docs/tutorial/img/*.png

### Goal Kinds
- Explain goals as docs/implementor-faq.md does: one number kept above a target or under a limit.
- The number grows by one per check (Check count), or sums logged values (Time spent, Amount).
- Or it is measured directly (Latest value), carrying into later periods until a new value.
- Use everyday examples: a plain to-do, at most 4 cups of coffee a day, at most 1600 kcal a day.
- Add a weight of at most 80 kg as the Latest value example.
- Use the measure names T0397 introduces; add a matching FAQ entry.

### Stale Text and Screenshots
- Replace stale text, such as "the log form" in getting-started.md section 4, with the Add entry box.
- Add shots to HELP_SHOTS in scripts/site-files.mjs for quick entry, Status Add entry, and the goal fields.
- Rerun `node scripts/capture-help-images.mjs` so every tutorial screenshot shows the current app.
- Inspect each regenerated image in light and dark; it must show current UI and placeholder data only.

### Tests
- Unit: `tests/unit/help-docs.test.js` still passes, and finds the new FAQ entries if it lists them.
- Integration test: none (documentation only; open Help once to check the rendering).

Completion check: `npx vitest run tests/unit/help-docs.test.js` and markdown lint of the changed files pass.
