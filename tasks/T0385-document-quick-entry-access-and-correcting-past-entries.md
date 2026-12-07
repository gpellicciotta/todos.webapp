---
id: T0385
owner: "@gemini"
session: antigravity-20261207-46d7b7
needs: []
branch: task/T0385-document-quick-entry-access-and-correcting-past-entries
worktree: .plan/work/T0385-document-quick-entry-access-and-correcting-past-entries
status: active
started_at: "2026-12-07T10:18:38Z"
ended_at: —
review: agent
preview: none
protocol: standard
usage:
  worker: {turns: 1, duration_s: 832.7, input: 270570, output: 48774, cache_read: 9472996}
review_status: pending
review_round: 1
review_requested_at: "2026-12-07T10:32:41Z"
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
- [x] **[Read]**      Read docs/tutorial/getting-started.md, faq.md, and the approved entry rules in ui-design.md.
- [x] **[Doc]**       Add the quick entry and correction sections to the tutorial and FAQ entries.
- [x] **[Doc]**       Add a goal kinds section to the tutorial and a matching FAQ entry, using the new measure names.
- [x] **[Doc]**       Add the new shots to scripts/site-files.mjs and rerun scripts/capture-help-images.mjs.
- [x] **[Visual]**    Inspect every regenerated screenshot in light and dark for current UI and placeholder data.
- [x] **[Verify]**    Run the help docs test and markdown lint, and open Help to check the new sections.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-06] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-07] **[Read]**
  Reviewed getting-started.md, faq.md, welcome.md, implementor-faq.md, ui-design.md entry rules, and help capture scripts.

- [2026-12-07] **[Doc]**
  Added quick entry, Details toast, and past-period Status and History correction sections to tutorial and FAQ.

- [2026-12-07] **[Doc]**
  Added goal kinds tutorial section, matching FAQ entry with new measure names, and `e` shortcut entry.

- [2026-12-07] **[Doc]**
  Added goal-fields, quick-entry, and status-add-entry to site-files.mjs and regenerated all 26 light and dark screenshots.
  - Undeclared edits: welcome.md, capture-help-images.mjs, markdown/help/stage-site tests.
  - Fixed viewport clipping on settings-connection and recycle-bin captures.

- [2026-12-07] **[Visual]**
  Inspected all 26 regenerated screenshots and live Help views in Chromium for current UI and placeholder data.
  - Before and after: [help-before.png](T0385-document-quick-entry-access-and-correcting-past-entries/help-before.png) and [help-after.png](T0385-document-quick-entry-access-and-correcting-past-entries/help-after.png).
  - Light and dark: [help-tutorial-dark.png](T0385-document-quick-entry-access-and-correcting-past-entries/help-tutorial-dark.png) and [help-faq-dark.png](T0385-document-quick-entry-access-and-correcting-past-entries/help-faq-dark.png).

- [2026-12-07] **[Verify]**
  Verified help unit tests, markdown lint, ESLint, SW check, and live Help rendering; recorded outcomes.
  - Files touched: 8.
  - Lines touched: 194.
  - Reopenings: 0.

- [2026-12-07] **[Review]**
  Round 1 requested (mode: agent).

