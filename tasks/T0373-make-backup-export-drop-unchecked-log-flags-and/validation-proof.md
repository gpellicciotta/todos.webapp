## Walkthrough & Validation

### Summary
- `holdsLogField` in backup.js treats `checked: false` as absent, for both export and import.
- Export leaves `checked` out unless it is true; import reads `checked: false` as no check.
- Any other non-true `checked` still fails, now with "must be true or false when present".
- backup-format.md and CHANGELOG.md describe the rule; the service worker VERSION moved to `2026-12-04.9`.
- The user's own backup of 2026-12-04 imported into a fresh store after its 85 flags were removed, before this fix.

### Red Phase: Unit Tests
Command: `npx vitest run tests/unit/backup.test.js` (exit 1); the block holds the failure lines, filtered with grep from the saved output.

```text
     × exports a synced log holding checked false without its checked field 19ms
     × imports a log holding checked false and an amount without its checked field 16ms
     × rejects a log holding only checked false, and a checked value other than true or false 4ms
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 3 ⎯⎯⎯⎯⎯⎯⎯
 FAIL  tests/unit/backup.test.js > log entries in a backup > exports a synced log holding checked false without its checked field
AssertionError: expected { …(9) } to not have property "checked"
 FAIL  tests/unit/backup.test.js > log entries in a backup > imports a log holding checked false and an amount without its checked field
BackupError: Invalid backup: events[1].checked must be true when present.
 FAIL  tests/unit/backup.test.js > log entries in a backup > rejects a log holding only checked false, and a checked value other than true or false
AssertionError: expected error to match asymmetric matcher
-   "path": "events[1]",
+   "path": "events[1].checked",
 Test Files  1 failed (1)
      Tests  3 failed | 133 passed (136)
```

### Red Phase: End-to-End Test
Command: `npx playwright test tests/e2e/backup.spec.js -g "checked false" --reporter=line` with backup.js stashed (exit 1); failure lines filtered with grep.

```text
  1) [chromium] › tests\e2e\backup.spec.js:364:1 › a synced amount log holding checked false exports without it, and a file holding it imports through Settings
    Error: expect(received).not.toHaveProperty(path)
    Expected path: not "checked"
    Received value: false
  1 failed
```

### Green Phase
Command: `npx vitest run tests/unit/backup.test.js` (exit 0)

```text
 Test Files  1 passed (1)
      Tests  136 passed (136)
   Start at  12:56:00
   Duration  2.54s (tests 79%, transform 10%, import 9%)
```

Command: `npx playwright test tests/e2e/backup.spec.js --reporter=line` (exit 0)

```text
[12/15] [chromium] › tests\e2e\backup.spec.js:364:1 › a synced amount log holding checked false exports without it, and a file holding it imports through Settings
[13/15] [chromium] › tests\e2e\backup.spec.js:415:1 › progress beyond 10,000 missing checks is named in the dialog, before and after the import, and stays until Done
[14/15] [chromium] › tests\e2e\backup.spec.js:442:1 › an invalid file shows its reason, keeps Import disabled, and changes nothing
[15/15] [chromium] › tests\e2e\backup.spec.js:495:1 › connected, a merge import queues its changes, shows Syncing then Synced, and drains the queue
  15 passed (14.3s)
```

Command: `npx vitest run` (exit 0)

```text
 Test Files  87 passed (87)
      Tests  2418 passed (2418)
```

Command: `npx eslint .` (exit 0)

```text
```

Command: `node scripts/check-sw-version.mjs --update`, then `node scripts/check-sw-version.mjs` (exit 0)

```text
OK: wrote 178 hashes for VERSION 2026-12-04.9 to scripts/sw-precache-hashes.json
OK: 178 precached files match VERSION 2026-12-04.9.
```
