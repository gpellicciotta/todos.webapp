---
task: T0454
round: 1
verdict: approved
blocking: 0
reviewer: "@claude"
reviewed_at: 2026-12-12T16:28:12Z
reviewed_commit: "d431c743"
base_commit: "10b24c2"
branch: task/T0454-fix-the-stale-close-control-rules-and-the
session: claude-20261212-357603
session_agent: claude-code
session_created_at: 2026-12-12T16:27:15Z
---
# Review Findings: Task T0454 (Round 1)

## Summary
Approved: commit `d431c743` meets all three goals and matches the code.

- Close control: the new rule matches `src/js/ui/layout.js`.
  It inserts `.app__view-close` before `.account-menu` and hides it unless the view has a close name.
  It also matches the User menu entry (T0440) and the `app-chrome.css` comment.
- Halving conflict: the decision keeps the bare-number ban and adds one glyph inset exception tied to support.webapp T0317.
  The icon-button rule names that exception.
  "Checks the app stylesheets" is now accurate: `tokens.test.js` loops over all three app sheets.
- Accessibility: the five removed bullets appear in `dev-guidelines/guidelines/ui-guidelines.md`.
  Lines 32, 33, 41, 45, and 46 cover themes, contrast, focus after Add, widths, and touch targets.
  The link resolves from the primary checkout's `docs/specs/`.
  The add-bar focus, `TEC-15`, 3:1 signal and icon rules, and real-elements rule stay.
- References exist: follow-up T0455 and support.webapp T0317.

Checks run:

- `npx vitest run tests/unit/tokens.test.js`: 220 passed.
- `npx vitest run tests/unit/wireframes.test.js tests/unit/periods.test.js`: 67 passed.
- `plan tasks validate T0454 --completion`: passed.

## Defects
None.

## Process Gaps
- Non-blocking: the removed touch-target bullet named the `--target-min` token; the shared rule says 44 CSS px.
  The values match (`--target-min: 2.75rem`), but the guide no longer names the token for this rule.
- Non-blocking: the exception covers only the `--icon-md` glyph inset.
  Other halvings still contradict the decision, such as `--space-6`, `--icon-sm`, and leading-based insets in `views.css` and `app-components.css`.
  The test regex misses them because a `)` follows the token.
  Follow-up T0455 already tracks this.

## Required Rework
None.
