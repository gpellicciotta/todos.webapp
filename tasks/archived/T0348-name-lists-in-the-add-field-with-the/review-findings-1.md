---
task: T0348
round: 1
verdict: rejected
blocking: 2
reviewer: "@gemini"
reviewed_at: 2026-12-01T23:23:49Z
reviewed_commit: "c65946a"
base_commit: "58829ba"
branch: task/T0348-name-lists-in-the-add-field-with-the
session: antigravity-20261202-5542b8
session_agent: antigravity
session_created_at: 2026-12-01T23:19:12Z
---
# Review Findings: Task T0348 (Round 1)

## Summary
The bracketed quick-add parser in `src/js/core/quick-add.js`, updated docs, e2e coverage, and regenerated light/dark tutorial screenshots meet the syntax and behavior rules cleanly, and `npm test` (85 files, 2312 tests), `npm run test:e2e -- tests/e2e/all-tasks.spec.js` (37 passed), `npm run lint`, and `node src/vendor/design/bin/check.mjs` all pass. However, two blocking defects remain: `npm run check:sw` fails because `src/service-worker.js` `VERSION` and `scripts/sw-precache-hashes.json` were not updated for the modified precached JS files, and `tests/unit/quick-add.test.js` has a false-positive `#home` assertion (tested against a list set without `Home`) plus no negative assertion for dashes/underscores/punctuation mismatch.

## Defects
1. **Blocking — Failing `npm run check:sw` (stale service worker `VERSION` and precache manifest):**
   `src/js/core/quick-add.js` and `src/js/views/add-bar.js` are precached in `src/service-worker.js`, so modifying them without bumping `VERSION` and regenerating `scripts/sw-precache-hashes.json` causes `npm run check:sw` to exit 1 (`ERROR: precached files changed but VERSION is still 2026-12-01.37`). `.github/workflows/pages.yml` gates deployment on `npm run check:sw`, and offline/PWA clients would serve stale `quick-add.js`.
2. **Blocking — False-positive `#home` test and missing punctuation-mismatch unit tests in `tests/unit/quick-add.test.js`:**
   - Line 142 runs `expect(read('Fix #home')).toMatchObject({ description: 'Fix #home', lists: [] })`, but `read` uses `lists = [dev, today, close, duplicate]`, which contains no `Home` list. That test would still pass even if `#name` parsing had not been removed; it must run against a list set containing an addable `Home` list (e.g., `parse('Tag #home')` or including `HOME` in `lists`).
   - Lines 108–112 still carry the outdated test title `'matches a list name with spaces written with dashes, underscores, or nothing'` and only assert positive matches (`[Home Depot]`, `[home  depot]`, `[HOME DEPOT]`), with no negative assertion verifying that punctuation/dash/underscore variants (such as `[Home-Depot]`, `[Home_Depot]`, `[HomeDepot]`, or `[Dev-AI]` against `"Dev AI"`) stay plain text instead of matching.

## Process Gaps
- `validation-proof.md` omitted `npm run check:sw`, which is a required CI check in `.github/workflows/pages.yml`.

## Required Rework
1. Bump `VERSION` in `src/service-worker.js`, run `node scripts/check-sw-version.mjs --update`, and verify `npm run check:sw` exits 0.
2. In `tests/unit/quick-add.test.js`:
   - Test `#home` against a list set that includes an addable `Home` list (e.g., `parse('Tag #home')`), and test `Buy [Home tomorrow` against lists that include `Home` as well.
   - Update the outdated test description at line 108 and add negative assertions proving that dashes, underscores, or omitted spaces (e.g., `[Home-Depot]`, `[Home_Depot]`, `[HomeDepot]`) do not match `"Home Depot"`.
3. Re-run `npm test`, `npm run lint`, and `npm run check:sw` after the fixes.
