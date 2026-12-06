---
id: T0385
owner: ~
needs: [T0377, T0382]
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
Completion check: `npx vitest run tests/unit/help-docs.test.js` and markdown lint of the changed files pass.
Size estimate: 3 files, 120 lines

## Task Execution Steps
- [ ] **[Read]**      Read docs/tutorial/getting-started.md, faq.md, and the approved entry rules in ui-design.md.
- [ ] **[Doc]**       Add the quick entry and correction sections to the tutorial and FAQ entries.
- [ ] **[Doc]**       Add screenshots of quick entry and Status in light and dark if the tutorial uses them.
- [ ] **[Verify]**    Run the help docs test and markdown lint, and open Help to check the new sections.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-06] **[Doc]**
  Companion task file scaffolded at task creation.
