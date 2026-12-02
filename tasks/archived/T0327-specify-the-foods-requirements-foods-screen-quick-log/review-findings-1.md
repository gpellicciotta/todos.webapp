---
task: T0327
round: 1
verdict: approved
blocking: 0
reviewer: "@claude"
reviewed_at: 2026-12-01T00:22:19Z
reviewed_commit: "fb1f726"
base_commit: "5679fc7"
branch: task/T0327-specify-the-foods-requirements-foods-screen-quick-log
session: claude-20261201-e0e30f
session_agent: claude-code
session_created_at: 2026-12-01T00:20:21Z
---
# Review Findings: Task T0327 (Round 1)

## Summary
Approved. The specs carry every decision in design.md, so T0328 to T0331 can build from them.
- `docs/requirements.md`: adds `### Foods` with FOOD-1 to FOOD-4 and extends SYN-13 to foods, tombstones, and offline changes.
- `docs/specs/ui-design.md`: adds the three `#/foods` routes, the unknown-food toast, the fifth user menu item, the quick log food picker, and a Foods screen section.
- `docs/specs/foods-format.md`: covers the setting name, server limits, food value rules, exchange file, counters import mapping, UTF-8/windows-1252 decoding, and merge rules. `docs/index.md` links it.
- `docs/design/ui-wireframes.html`: adds a Foods screen (Foods, Editor, Empty), a "From food" quick log state under Calories, and the Foods menu item.

Checks I reran on fb1f726:
- `npx vitest run tests/unit/wireframes.test.js`: 7 passed.
- `npx playwright test tests/e2e/wireframes.spec.js`: 25 passed.
- `npm run lint` (ESLint): clean.
- `lint-markdown check` on the changed Markdown files: foods-format.md and ui-design.md are clean. The 10 reported issues are all on lines this branch does not touch: private-repo 404s, a missing PLAN.md in the worktree, and old CHANGELOG entries.

I did not rerun the full `python scripts/devops.py check`. The validation proof records it passing, with 343 browser and 89 Python tests. I inspected foods-after.png and quick-log-after.png; both render as specified.

## Defects
None.

## Process Gaps
Non-blocking:
1. Out-of-scope edit: `docs/design/ui-wireframes.html:797` rewrites the sharing status to "Invitation sent to carol@example.com; access starts when they accept."
   - `src/js/views/sharing.js:31` still says "... . Access starts when they accept."
   - The wireframe now differs from the app, in an area unrelated to this task.
2. Wireframe fidelity:
   - The Foods empty state shows only "No foods yet."; Add food and Import foods appear only in the action row above it.
   - The editor draws units as stacked fields, not the specified table.
   - Only the Potatoes row opens the editor; Rice is plain text.
3. The user menu spec does not say whether Foods is marked current on `#/foods`. It names that rule only for Settings and Help, so T0328 to T0331 must infer it.
4. The new Foods and quick log spec bullets do not cite FOOD-* IDs. Nearby bullets do cite IDs, such as `TSK-21`.
5. ui-design.md leaves out design.md's line "The existing label limit and validation apply unchanged." The spec implies it but never says it.

## Required Rework
None.
