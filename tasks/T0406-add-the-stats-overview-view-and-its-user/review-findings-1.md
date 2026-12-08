---
task: T0406
round: 1
verdict: rejected
blocking: 3
reviewer: "@gpellicciotta"
reviewed_at: 2026-12-08T10:14:46Z
---
# Review Findings: Task T0406 (Round 1)

## Summary
TL;DR: The Stats view works and matches the wireframe, but the meta line is misaligned, the strip label is ungrammatical for new tasks, and the geometry test skips two required assertions.

Checked live in the task worktree at 390 and 1280 px, by pointer (menu, row, close) and keyboard (Escape), after merging `main` (`0e5f1436`):
- Menu order, `aria-current` on Stats, `Close Stats`, Escape, and the row link `#/tasks/{{id}}?tab=stats` all work.
- Ordering (rated, then no history, then ended) matches the spec; cancelled and one-off tasks stay out.
- A recurring task's open occurrence stays open (`close-time` null) until roll-over, so `endedAt` marks only real ended series.
- `npx vitest run`: 2556 passed on two runs. `npx eslint .` and `check-sw-version.mjs` exit 0.
- `stats.spec.js`, `shell.spec.js`, and `wireframes.spec.js`: 93 passed, 3 failed. The two `quick entry presents measure-specific fields` tests fail the same way on `main`, a pre-existing timeout. The task editor header test passed on rerun.
- The first full vitest run showed 1 failed test; two reruns passed. I did not capture its name.

## Defects
1. **Blocking: the meta line sits on two baselines.** In `.stats-row__meta`, `rowOf` in `src/js/views/stats.js` mixes an inline-flex `.task-row__repeat` span with a bare text node for ` · goal · Ended`.
   Measured at 1280 px: the word "Daily" ends at y=238 and the text after it at y=240.5, so it sits 2.5 px higher. At 390 px the same offset shows on "Every 2 weeks · check off".
   Put the repeat group and the goal text in one flex row with one `align-items` rule, and wrap the text parts in spans that share it.
2. **Blocking: the strip label is ungrammatical for every new recurring task.** `STRINGS.strip` appends `s` to the unit, so a task with one period reads "Last 1 days: 0 completed, 1 open" and, with an interval above 1, "Last 1 periods".
   Pluralize by count: "Last 1 day" and "Last 12 days"; the spec example is "Last 12 days: 7 completed, 4 failed, 1 open".
   Add an e2e or unit case for a task with one period.
3. **Blocking: the geometry test omits two required assertions.** `AGENTS.md` requires top alignment, optical icon edges, and item proximity at 390 and 1280 px with `geometry.js`.
   `stats.spec.js` asserts top alignment, stacking, and centering only. It never calls `expectLeftAligned` for the repeat icon and the dots against the name, nor `expectCloserThan` for name, meta, and dots against the next row.
   I measured the left edges equal (416/416 at 1280, 24/24 at 390), so adding the assertions should pass; the baseline defect (1) needs its own assertion too.

## Process Gaps
- `src/js/ui/user-menu.js`: the doc comment "Menu items after the status item..." now sits above `APP_ICONS`, and `LINKS` lost its comment (non-blocking).
- The size note says 13 files and 202 lines; `plan tasks status` measures 14 files and 217 lines (non-blocking).
- At 390 px, a short meta such as "Every 2 weeks · check off" wraps beside "Not enough history yet." and leaves "off" alone on a line. The spec decided that text; consider letting the streak slot wrap instead (non-blocking).
- `recorded` in `mountStats` is never pruned of deleted tasks (non-blocking).

## Required Rework
1. Fix defect 1 and add a baseline assertion for the meta line.
2. Fix defect 2 and cover a one-period task.
3. Add the icon-edge and proximity assertions at 390 and 1280 px.
4. Rerun `stats.spec.js`, `shell.spec.js`, vitest, and eslint; refresh the screenshots and `validation-proof.md`.
