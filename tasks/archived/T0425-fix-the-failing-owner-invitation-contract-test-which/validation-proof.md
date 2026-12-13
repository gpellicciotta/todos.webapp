## Walkthrough & Validation

Commit `67854a59`. Commands run in PowerShell from the task worktree.
`.tmp/todos.server` is a clone of `todos.server` at `106ea0a`, built with `./gradlew :server:installDist --rerun`.
`.tmp/red` holds the code of `f1e3475d`; `.tmp/stale` copies the stale sibling jar.
The sibling checkout stayed unchanged.

### Failing before the fix
Old contract test against the stale jar, in `.tmp/red`.
`$env:TODOS_SERVER_DIR = "../stale"; npx vitest run --config vitest.contract.config.js -t "owner"`, exit 1:

```text
 ❯ tests/contract/sync.contract.test.js (30 tests | 1 failed | 29 skipped) 2167ms
     × lists and cancels an owner invitation through the service 495ms
SyntaxError: Unexpected end of JSON input
 ❯ tests/contract/sync.contract.test.js:81:22
 Test Files  1 failed (1)
      Tests  1 failed | 29 skipped (30)
```

New unit tests against the old helper, in `.tmp/red`.
`npx vitest run tests/unit/contract-server.test.js`, exit 1:

```text
 ❯ tests/unit/contract-server.test.js (9 tests | 2 failed) 401ms
 FAIL  tests/unit/contract-server.test.js > the contract test server helper > names a server source that changed after the jar was built, and nothing for a current or missing jar
TypeError: newerSource is not a function
 FAIL  tests/unit/contract-server.test.js > the contract test server helper > refuses to start a jar that is older than the server sources, and names the rebuild command
 Test Files  1 failed (1)
      Tests  2 failed | 7 passed (9)
```

### Passing after the fix
`$env:TODOS_SERVER_DIR = ".tmp/todos.server"; npm run test:contract`, exit 0:

```text
 Test Files  1 passed (1)
      Tests  30 passed (30)
   Start at  20:41:56
   Duration  8.98s (tests 95%, import 3%, transform 2%)
```

Against the stale sibling checkout, whose absolute path is replaced below.
`$env:TODOS_SERVER_DIR = "{{todos-server-checkout}}"; npm run test:contract`, exit 1:

```text
Error: The server jar is older than server\src\main\resources\todos.config. Rebuild it in {{todos-server-checkout}}: ./gradlew :server:installDist --rerun
 Test Files  1 failed (1)
      Tests  30 skipped (30)
```

`npm test`, exit 0:

```text
 Test Files  93 passed (93)
      Tests  2683 passed (2683)
```

`npm run lint`, exit 0:

```text
> todos-webapp@1.4.0-pre lint
> eslint .
```

### Rebuild command clears the guard
In the clone, a source got a new timestamp, then the suggested command ran.
`newerSource` printed the file before and `null` after (exit 0):

```text
before server\src\main\java\com\pellicciotta\todos\Constants.java
[... Gradle task log omitted ...]
BUILD SUCCESSFUL in 2s
13 actionable tasks: 2 executed, 11 up-to-date
after null
```
