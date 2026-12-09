## Technical Specifications
Follows T0400, which adds the grace period of `PACE_GRACE = 0.5` to `trackOf` in [progress.js](../../../../src/js/core/progress.js).

Rule, for an open "at least" goal with `measure: 'checks'` and a target above 1:
- `asked = floor(target * gone + 0.000001)`, the whole checks the window asks for now; the epsilon absorbs float error.
- Behind pace when `gone >= PACE_GRACE` and `value < asked`.
- Other measures keep `share < gone`; goals without a window end stay on track.
- `paceNow` returns `asked` for Check count goals, so the "pace now: n" text shows a whole number.
  The marker position uses `windowShare` and stays continuous.

**[Decided]** Round down, so a check due later in the current day or period is not yet missed.
Rounding to the nearest check would still flag a user who is exactly one check per day, for half of every day.

Why: a 7-check week with one check per day reaches 3 checks at day 3.5, but pace asks for 3.5, so the goal reads behind pace.
With rounding it asks for 3.

Examples, 3 checks in a 7-day window, behind pace from day 3.5 on:
| Moment | Window gone | Asks for | Done | T0400    | New         |
| :----- | :---------- | :------- | :--- | :------- | :---------- |
| Day 3.5 | 50%        | 1        | 1    | behind   | on track    |
| Day 4.7 | 67%        | 2        | 1    | behind   | behind pace |
| Day 4.7 | 67%        | 2        | 2    | on track | on track    |

The existing example "1 of 3 checks with half the week gone is behind pace" no longer holds: change it to two thirds.
The editor message `"Behind pace: half the week is gone, 1 of 3 done."` and its test need a later moment.

Out of scope: Time, Amount, and Latest value pace; the grace period; per-task settings.

### Declared Files
- src/js/core/progress.js
- tests/unit/progress.test.js
- tests/unit/task-editor.test.js
- docs/specs/ui-design.md
- docs/requirements.md

### Tests
- Unit: for a 7-check week, trackOf stays on-track with 3 checks at day 3.5 and goes behind-pace with 3 at day 4.1; paceNow returns whole checks for Check count goals only.
- Integration: the editor shows "pace now: 3" at day 3.5 of a 7-check week and no behind-pace message with 3 checks done.

Completion check: npx vitest run tests/unit/progress.test.js tests/unit/task-editor.test.js
