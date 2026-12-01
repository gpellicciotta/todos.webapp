---
task: T0331
round: 1
verdict: approved
blocking: 0
reviewer: "@claude"
reviewed_at: 2026-12-01T01:31:05Z
reviewed_commit: "d2de53c"
base_commit: "f23be43"
branch: task/T0331-export-and-import-foods-as-json-also-reading
session: claude-20261201-1013f5
session_agent: claude-code
session_created_at: 2026-12-01T01:29:10Z
---
# Review Findings: Task T0331 (Round 1)

## Summary
Approved. Export, import, preview, and merge meet the goals and `docs/specs/foods-format.md`.
Reviewer reruns at `d2de53c` all passed:

- `npm test`: 80 files, 2244 tests passed.
- `npm run lint`: clean.
- `npm run check:sw`: 171 precached files match VERSION 2026-12-01.13.
- `npx playwright test tests/e2e/foods.spec.js`: 2 passed, including the counters import and export round trip.

Verified behavior:

- Export button sits in the header and is disabled with no valid foods.
- Export writes `todos-foods-{{yyyy-mm-dd}}.json` with valid foods, sorted by name.
- Import foods sits in the header and in the empty state.
- Parsing tries UTF-8, then falls back to windows-1252.
- Counters `food-items` are mapped `value` to `kcal`; deleted items are skipped.
- Wrong format, newer version, and bare array are refused with distinct messages.
- The preview counts add, replace, and unchanged, and lists invalid foods with reasons.
- Cancel and Escape write nothing; confirm writes through the food store and keeps IDs.
- Screenshots match the claims: before, light and dark, 390 and 1440, header, empty state, and preview.

## Defects
None.

## Process Gaps
Non-blocking:

1. A replaced food takes the whole imported value, including name casing (`src/js/core/foods-file.js:85-95`).
   - Spec says a match "takes the imported info URL and units", implying the stored name stays.
   - Stored unknown fields are dropped on replace.
   - A name differing only in case or accents counts as a replacement, not unchanged.
2. Desktop header buttons touch with no gap (`after-light-1440.png`).
   - `.app__view-actions` has no `gap`; Add food, Export foods, and Import foods abut.
3. Unit tests are thinner than the technical spec lists (`tests/unit/foods-file.test.js`).
   - The counters case uses 1 live item, not 2; the e2e spec covers 2.
   - The round-trip test asserts only the file name and one unknown field, not every field.
4. `applyFoodsImport` stops at the first store error and leaves earlier writes in place.
   - The dialog shows the error, but the preview no longer matches the stored state.
5. Below 48rem, header actions move into a body row (`src/css/views.css:1468-1483`).
   - `ui-design.md` places them in the header; the log mentions this, but no spec update records it.

## Required Rework
None.
