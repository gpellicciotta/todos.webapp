---
id: T0454
owner: "@claude"
session: claude-20261212-d1bff3
needs: []
branch: task/T0454-fix-the-stale-close-control-rules-and-the
worktree: .plan/work/T0454-fix-the-stale-close-control-rules-and-the
status: completed
started_at: "2026-12-12T16:24:30Z"
ended_at: "2026-12-12T16:28:16Z"
review: agent
preview: none
protocol: standard
usage:
  worker: {turns: 1, duration_s: 116.8, input: 34, output: 9251, cache_read: 951607, cache_write: 55695}
  review: {turns: 1, duration_s: 53.9, input: 30, output: 4724, cache_read: 663550, cache_write: 33347}
review_status: approved
review_round: 1
review_requested_at: "2026-12-12T16:27:13Z"
reviewed_by: "@claude"
review_session: claude-20261212-357603
work_duration: 116.8
completion-commit: fcc0ae55472502f7fbcd99fcff13c61159e7215a
---
# T0454: Fix the stale close-control rules and the halving contradiction in the visual style guide, and link shared accessibility rules

## Goals
Replace the three utility close-control rules, stale since T0440 moved the button into the top bar, with one rule that matches the code.
Resolve the conflict between the bare-number scaling decision and the icon-button `/ 2` rule.
Replace accessibility rules that repeat dev-guidelines with one link, keeping the app-specific ones.
See [technical-spec.md](T0454-fix-the-stale-close-control-rules-and-the/technical-spec.md).

## Task Execution Steps
- [x] **[Read]**      Read the style guide's Decisions, Layout and Alignment, and Accessibility sections, and the T0440 change.
- [x] **[Doc]**       Rewrite the close-control rules, resolve the halving conflict, and replace duplicated accessibility rules.
- [x] **[Verify]**    Check every changed relative link resolves, and confirm no rule names a missing class.
- [x] **[Doc]**       Update CHANGELOG.md.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-12] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-12] **[Doc]**
  Specified at the owner's request from an audit of the visual style guide rules.

- [2026-12-12] **[Doc]**
  Rewrote the three rule groups; reworded the decision's test scope, since tokens.test.js checks all three app stylesheets.
  - Follow-up T0455: non-glyph halvings the test regex misses.

- [2026-12-12] **[Verify]**
  Checked changed links resolve and named classes exist in src; proof in validation-proof.md.
  - Files touched: 1.
  - Lines touched: 17.
  - Reopenings: 0.

- [2026-12-12] **[Review]**
  Round 1 requested (mode: agent).

- [2026-12-12] **[Review]**
  Round 1 approved by @claude: Approved: commit `d431c743` meets all three goals and matches the code.
  - Findings: [review-findings-1.md](T0454-fix-the-stale-close-control-rules-and-the/review-findings-1.md).

- [2026-12-12] **[Complete]**
  Task completed successfully.

