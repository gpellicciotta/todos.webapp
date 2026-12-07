---
id: T0385
owner: ~
needs: ['T0382', 'T0397']
branch: —
worktree: —
status: ready
started_at: —
ended_at: —
review: agent
preview: none
protocol: standard
---
# T0385: Document quick entry access and correcting past entries in the Help tutorial and FAQ

## Goals
Document the entry redesign in Help, as the owner asked.
Explain the click per measure and the three ways to open quick entry on a Times task: long-press, right-click, and the key.
Explain the toast's Details, and correcting or adding entries of any earlier period from Status and History.
Explain goal kinds as docs/implementor-faq.md now does: one number kept above a target or under a limit.
That number grows by one per check (Check count), sums logged values (Time spent, Amount), or is measured directly (Latest value).
Use everyday examples: a plain to-do, at most 4 cups of coffee a day, at most 1600 kcal a day, a weight of at most 80 kg.
Replace stale text, such as "the log form" in getting-started.md section 4, with the Add entry box and current names.
Rerun `node scripts/capture-help-images.mjs` so every tutorial screenshot shows the current app, in light and dark.
Add shots to HELP_SHOTS in scripts/site-files.mjs for quick entry, Status Add entry, and the Configuration goal fields.
The owner asked for this on 2026-12-07.
Completion check: `npx vitest run tests/unit/help-docs.test.js` and markdown lint of the changed files pass.
Size estimate: 6 files, 250 lines, plus regenerated screenshots

## Task Execution Steps
- [ ] **[Read]**      Read docs/tutorial/getting-started.md, faq.md, and the approved entry rules in ui-design.md.
- [ ] **[Doc]**       Add the quick entry and correction sections to the tutorial and FAQ entries.
- [ ] **[Doc]**       Add a goal kinds section to the tutorial and a matching FAQ entry, using the new measure names.
- [ ] **[Doc]**       Add the new shots to scripts/site-files.mjs and rerun scripts/capture-help-images.mjs.
- [ ] **[Visual]**    Inspect every regenerated screenshot in light and dark for current UI and placeholder data.
- [ ] **[Verify]**    Run the help docs test and markdown lint, and open Help to check the new sections.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-06] **[Doc]**
  Companion task file scaffolded at task creation.
