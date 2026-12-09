## Walkthrough & Validation

`vitest.config.js` now sets `process.env.TZ = 'UTC'`, so the unit tests run in UTC on every machine, like CI.
`tests/unit/timezone.test.js` asserts the UTC zone; docs/devops.md and CHANGELOG.md name the change.

### Failing test before the change

`TZ=America/Los_Angeles npx vitest run tests/unit/timezone.test.js` with the old `vitest.config.js`, in PowerShell, exit code 1:

```text
 ❯ tests/unit/timezone.test.js (1 test | 1 failed) 29ms
 FAIL  tests/unit/timezone.test.js > unit test timezone > runs every unit test in the UTC timezone, whatever the host timezone
AssertionError: expected 'America/Los_Angeles' to be 'UTC' // Object.is equality
Expected: "UTC"
Received: "America/Los_Angeles"
 Test Files  1 failed (1)
      Tests  1 failed (1)
```

### Full unit suite in three timezone settings after the change

`npx vitest run` with `TZ=America/Los_Angeles`, exit code 0 (this run failed one task editor test before the change):

```text
 Test Files  92 passed (92)
      Tests  2653 passed (2653)
```

`npx vitest run` with `TZ=Asia/Tokyo`, exit code 0:

```text
 Test Files  92 passed (92)
      Tests  2653 passed (2653)
```

`npx vitest run` with `TZ` unset (Europe/Brussels host), exit code 0:

```text
 Test Files  92 passed (92)
      Tests  2653 passed (2653)
```

### Lint

`npx eslint .`, exit code 0, no output.
