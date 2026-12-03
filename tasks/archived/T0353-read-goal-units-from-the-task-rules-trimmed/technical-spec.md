## Technical Specifications

### Background
- On 2026-12-03 production showed no Food picker for a synced `at-most 1600 kcal` goal.
- The task rules held `goal-unit: "kcal"`, but its current occurrence held `goal-unit: null`.
- The server data model spec says occurrences have no `goal-unit`; clients show the rule's current one.
- [progress.js](../../../../src/js/core/progress.js) `progressOf` reads the unit from the occurrence only.
- Only occurrences the app opens itself carry a unit, so every synced amount or reading goal loses it.
- The same missing unit hides `kcal` in the row meter, the editor progress, the Log form label, and history.

### Behavior
- `progressOf(occurrence, rules)` takes optional task rules.
- With rules, `unit` is the rules' `goal-unit`; without rules, it stays the occurrence's `goal-unit`.
- `unit` is trimmed in both cases; an empty or whitespace-only unit becomes `null`.
- `unit` is `null` unless the occurrence's measure is `amount` or `reading`.
- **[Decided]** Readers take the unit from the rules rather than the sync merge filling occurrences.
  Server history occurrences are fetched outside the merge and would still lack it.
  It also matches the server spec, where a unit edit relabels past occurrences.
- Callers that show a unit pass `task['lifecycle-rules']`:
  - the task row meter and the quick log in [task-list.js](../../../../src/js/views/task-list.js);
  - the progress, entries, Log form, and Food picker in [task-editor.js](../../../../src/js/views/task-editor.js);
  - progress and entry words in [task-history.js](../../../../src/js/views/task-history.js).
- The Food picker shows for an `amount` goal whose trimmed unit is `kcal`, case ignored.
- Writing units already trims them in the store, editor, and backup import; keep that.

### Declared Files
- src/js/core/progress.js
- src/js/views/task-list.js
- src/js/views/task-editor.js
- src/js/views/task-history.js
- tests/unit/progress.test.js
- tests/e2e/quick-log-food.spec.js
- tests/unit/task-list.test.js
- tests/unit/task-editor.test.js
- docs/specs/ui-design.md
- docs/implementor-faq.md

### Tests
- Unit: `progressOf` with rules returns the rules' unit over the occurrence's, including a `null` occurrence unit.
- Unit: `progressOf` trims `" kcal "` to `kcal`, turns `"  "` into `null`, and gives `null` for checks and time.
- Integration: an e2e test stores a synced kcal task whose occurrence has no unit.
  It checks the row shows `kcal`, and both the quick log and the editor Log form show the Food picker.

Completion check: `npx vitest run tests/unit/progress.test.js` and `npx playwright test tests/e2e/quick-log-food.spec.js`.

Size estimate: 10 files, 170 lines

Size note: 10 counted files exceed 8, but each change is a few lines of one fix; splitting would ship a half-fixed unit.
