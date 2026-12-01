---
task: T0328
round: 1
verdict: approved
blocking: 0
reviewer: "@claude"
reviewed_at: 2026-12-01T00:46:39Z
reviewed_commit: "2980f44"
base_commit: "e7b1a87"
branch: task/T0328-add-a-food-store-over-synced-todos-food
session: claude-20261201-2027b5
session_agent: claude-code
session_created_at: 2026-12-01T00:44:41Z
---
# Review Findings: Task T0328 (Round 1)

## Summary
Approved: the food store meets every goal and test in the technical spec, and all checks pass.

Reviewer reruns on `2980f44`, each with exit 0:
- `npm test`: 78 files, 2228 tests passed.
- `npm run lint`: clean.
- `npm run check:sw`: 169 precached files match VERSION 2026-12-01.9.
- `npx playwright test tests/e2e/settings-sync.spec.js`: 2 passed, including "a food follows the account to another device".

Independent checks:
- `validateFood` accepts the two-unit example from `foods-format.md` unchanged.
- It rejects `javascript:` URLs and string `kcal` values.
- The three-decimal `kcal` check holds for all 100,000,000 values from 0 to 99999.999, with no false rejections.
- `SYNCED_SETTINGS` gains `todos.food.*`.
- The `todos.view.list.*` cleanup leaves foods alone, and `settings-sync.test.js` proves it.
- Every write goes through `writePreference` and `removePreference`, so edit times and pending names are recorded.
- `onFoodsChange` uses `onSettingEdit` and `onSettingsChange`, covering local writes, downloads (`announceSettings` in `sync/settings.js`), and other tabs.
- The service worker precache, its hashes, and the modulepreload list include `foods.js`; base VERSION on main is still `.7`.

## Defects
None.

## Process Gaps
Non-blocking:
- The test for "a delete leaves a pending removal" is weak.
  The name was already pending from `createFood`, so the check passes even if the delete records nothing.
  Clearing `settings.pending` before the delete would make it prove the claim.
  The code itself is correct: `removePreference` records the edit.
- The `onFoodsChange` test builds a new storage on every `getStorage()` call (`get = () => storage()`).
  It passes only because `recordEdit` fires anyway; a shared storage would test the real path.
- `deleteFood` removes a malformed stored value but returns `null`, the same result as "not found".
  The caller cannot tell the two apart.
  A later UI that offers to delete invalid foods may want a distinct result.
- `updateFood` with an unknown ID creates the food instead of refusing.
  The spec does not forbid this, but it is worth stating explicitly.
- `touchesSetting` is called inside a filter that already selects the name, so it is always true.
  It satisfies the spec's "build it on" wording but adds nothing.
- The diff touches four undeclared files: `src/index.html`, `src/service-worker.js`, `scripts/sw-precache-hashes.json`, and `tests/unit/settings-sync.test.js`.
  The spec anticipated the service-worker change, and the Execution Log discloses all four.
- In `local-store.md`, the food line sits under "Device Preferences", whose other entries never sync.
  The bullet itself says the setting syncs, so readers are not misled.

## Required Rework
None.
