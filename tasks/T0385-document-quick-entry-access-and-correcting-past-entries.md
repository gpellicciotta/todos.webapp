---
id: T0385
owner: "@gemini"
needs: []
branch: task/T0385-document-quick-entry-access-and-correcting-past-entries
worktree: .plan/work/T0385-document-quick-entry-access-and-correcting-past-entries
status: active
started_at: "2026-12-07T10:18:38Z"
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
Explain goal kinds, and refresh every tutorial screenshot; see technical-spec.md, as the owner asked on 2026-12-07.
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
