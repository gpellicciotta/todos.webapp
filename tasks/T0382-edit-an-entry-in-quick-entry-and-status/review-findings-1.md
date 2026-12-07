---
task: T0382
round: 1
verdict: rejected
blocking: 2
reviewer: "@gemini"
reviewed_at: 2026-12-07T09:43:33Z
reviewed_commit: "32f7541c"
base_commit: "9028d9b"
branch: task/T0382-edit-an-entry-in-quick-entry-and-status
session: antigravity-20261207-43cc01
session_agent: antigravity
session_created_at: 2026-12-07T09:34:57Z
---
# Review Findings: Task T0382 (Round 1)

## Summary
Core inline entry editing in quick entry and Status, food parsing/refilling (including removed catalogue items and legacy plain-kcal fallback), live verdict warnings, Undo, visual alignment (verified via screenshots at 390 and 1280 px in light and dark), ESLint, service-worker hashes, unit tests (207/207), and Playwright E2E tests (73/73, after re-running one transient timeout flake in isolation) are otherwise solid.

However, two blocking focus-management defects break the documented post-save focus behavior ("After saving, focus moves to the replacement entry's Edit button") in both quick entry and Status, and leave stale focus state in Status.

## Defects
1. **[Blocking] Saving an inline edit in quick entry drops or steals focus away from the replacement entry's Edit button (`src/js/views/quick-log.js`, `src/js/views/task-list.js`).**
   - In `src/js/views/quick-log.js`, when `onEditSave` posts `logEntry` and `undoLog`, the resulting `quick.form.update(...)` -> `drawEntries()` runs while `editingId` still points to the removed entry. Lines 314-318 clear `editController = null` and `editingId = null` and replace the list DOM. When `onEditSave` then resolves and line 347 calls `closeInlineEdit(true, nextId)`, line 273 (`if (!id && !editController) { return; }`) returns early without focusing `.entry[data-entry="${nextId}"] .entry__edit`.
   - In `src/js/views/task-list.js`, `.quick-log` is mounted inside `.task-row` (line 1086). When `list.render(...)` runs on `logEntry` / `undoLog`, `remember()` (lines 1454-1459) matches `doc.activeElement.closest('.task-row, .group-header')` even when focus is inside `.quick-log`, records `role: 'open'`, and `restore(memo)` (line 1708) actively moves focus to the task row's `[data-role="open"]` link, pulling focus completely out of quick entry.
   - Neither `tests/unit/quick-log.test.js` nor `tests/e2e/task-editor.spec.js` asserts post-save focus in quick entry.

2. **[Blocking] Saving an inline edit in Status races with `refresh()` and can focus the wrong entry while leaving `pendingEditFocusId` dangling (`src/js/views/task-editor.js`).**
   - `submitEditEntry` adds `oldEntry.id` to `pendingRemovals` before `await store.logEntry(...)` (line 1847). When `logEntry` emits and `refresh()` -> `showEntries()` completes before `submitEditEntry` reaches line 1867, `oldEntry.id` is already absent from `liveEntries`, so `showEntries()` (lines 1708-1710) clears `editEntryController = null` and line 1744 falls back to focusing the *first* entry's Edit button (e.g. Pizza instead of the edited second entry, Pasta salad).
   - When `submitEditEntry` resumes at lines 1867-1868, it sets `pendingEditFocusId = newId` and calls `closeEditEntry(false)`, which returns early at line 1753 (`if (!editEntryController) { return; }`). On a same-period edit (`resolved.switchPeriod === false`), `fillStatus()` is not called again.
   - If the `undoLog` refresh already completed or no further `showEntries()` runs, focus stays on the wrong entry's Edit button (violating `docs/specs/ui-design.md` line 1022: *"After saving, focus moves to the replacement entry's Edit button"*) and `pendingEditFocusId` remains non-null so a later unrelated `showEntries()` call unexpectedly yanks focus back to `newId`.

## Process Gaps
- **Non-blocking:** In `src/js/views/food-picker.js` (`parseFoodEntry`, lines 125-137), comment-derived measured food entries (e.g., `Oats · 50 g (100 g)`) without stored `entry.food` use `matched.unit.kcal` from the current catalogue rather than deriving the original unit kcal from `entry.amount / factor.total` as the `×` branch does (line 106). If a catalogue item's kcal changed after an older server logged the entry without `entry.food`, opening Edit will compute a different kcal total than the logged amount.
- **Non-blocking:** Post-save focus assertions were missing in both the quick-entry and Status tests, which let both focus regressions pass undetected.

## Required Rework
1. **Fix post-save focus in quick entry (`src/js/views/quick-log.js`, `src/js/views/task-list.js`):**
   - In `src/js/views/task-list.js`, ensure `remember()` / `restore()` does not overwrite focus when `doc.activeElement` is inside `.quick-log` (and while `quick` remains mounted on that row), so list re-renders during quick-entry edits do not steal focus to `[data-role="open"]`.
   - In `src/js/views/quick-log.js`, ensure saving an inline edit reliably moves focus to the replacement entry's `.entry__edit` button even when `quick.form.update(...)` already ran `drawEntries()` and cleared `editingId` / `editController` before `onEditSave` resolved (and clear `pendingFocusEntryId` on cancel/close so it cannot dangle).
2. **Fix post-save focus and dangling `pendingEditFocusId` in Status (`src/js/views/task-editor.js`):**
   - In `submitEditEntry`, immediately focus `.entry[data-entry="${newId}"] .entry__edit` if it is already rendered after `closeEditEntry(false)` (clearing `pendingEditFocusId = null`), and otherwise keep `pendingEditFocusId = newId` only until the incoming `showEntries()` focuses it.
   - Clear `pendingEditFocusId` when opening/closing edits, opening Add entry, switching periods, entering Select mode, or destroying the editor so stale focus state can never hijack a later render.
3. **Add automated focus assertions and re-verify:**
   - Assert in `tests/unit/quick-log.test.js`, `tests/unit/task-editor.test.js` (on a non-first entry in a multi-entry period), and `tests/e2e/task-editor.spec.js` that saving an inline edit moves focus to the replacement entry's Edit button in both quick entry and Status.
   - Re-run `npm run lint`, `node scripts/check-sw-version.mjs --update` (updating precache hashes if shipped files changed) + `npm run check:sw`, unit tests, and Playwright E2E tests.
