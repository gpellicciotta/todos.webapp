## Technical Specifications
Rule in `trackOf` ([progress.js](../../../../src/js/core/progress.js)), for an open "at least" goal that is not overdue:
- Unchanged: a Check goal with a target of 1 or less is on track; a goal without a window end is on track.
- New: `gone = windowShare(occurrence, now)`; behind pace only when `gone >= PACE_GRACE` and `share < gone`.
- Callers need no change: the row meta line, the orange in-progress icon, the status line, History, and the editor message all read `trackOf`.

**[Decided]** Grace then pace, not a fixed 50% bar.
A fixed bar (behind only below 50% done, once half is gone) would call 55% done on track with 5% of the window left.
Grace then pace removes the early false alarm and keeps the late warning.

Examples, a 7-day window with a target of 3 checks:
| Moment   | Window gone | Done | Today       | New         |
| :------- | :---------- | :--- | :---------- | :---------- |
| Day 1    | 5%          | 0    | behind pace | on track    |
| Day 3    | 40%         | 1    | behind pace | on track    |
| Day 3.5  | 50%         | 1    | behind pace | behind pace |
| Day 3.5  | 50%         | 2    | on track    | on track    |
| Day 6    | 86%         | 2    | behind pace | behind pace |

Out of scope: the pace marker on the meter, rounding the pace of Check counts down, and per-task grace settings.
Check the fixtures at tests/unit/task-list.test.js (`sport`) and tests/unit/task-editor.test.js (`goalTask`) for windows under half.

### Declared Files
- src/js/core/progress.js
- tests/unit/progress.test.js
- tests/unit/task-list.test.js
- tests/unit/task-editor.test.js
- docs/specs/ui-design.md
- docs/requirements.md

### Tests
- Unit: trackOf is on-track at 0%, 40%, and 49% of the window with nothing done, and behind-pace at 50%, 60%, and 86% with a lagging share.
- Integration: a task row and the editor status line show no "behind pace" before half the window, and show it after.

Completion check: npx vitest run tests/unit/progress.test.js tests/unit/task-list.test.js tests/unit/task-editor.test.js
