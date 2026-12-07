# T0399 validation proof

## Failing first
`npx vitest run tests/unit/view-controls.test.js` failed before the change:
`AssertionError: tasks: expected null not to be null` at the `.choice-brace` lookup (1 failed, 59 passed).

## After the change
- `npx vitest run tests/unit/view-controls.test.js tests/unit/tokens.test.js tests/unit/design-system.test.js`: 3 files, 291 tests passed.
- `npx vitest run`: Test Files 89 passed (89), Tests 2517 passed (2517).
- `node scripts/check-sw-version.mjs --update`: OK, wrote 179 hashes for VERSION 2026-12-07.12.

## Blocked: Playwright
`npx playwright test tests/e2e/all-tasks.spec.js tests/e2e/wireframes.spec.js tests/e2e/behaviors.spec.js` did not start.
Output: `Error: http://127.0.0.1:8754/ is already used, make sure that nothing is running on the port/url or set reuseExistingServer:true in config.webServer.`
Ports 8761 and 8837 gave the same error.
`curl http://127.0.0.1:8837/` answers 400, and the environment sets `http_proxy=http://127.0.0.1:50830`, so a sandbox proxy answers for every local port.
I did not bypass the proxy or change `reuseExistingServer`.
The new e2e tests are written but unrun:
- all-tasks.spec.js: brace and checkbox geometry in All tasks and a list view at 390 and 1280 px.
- wireframes.spec.js: brace and checkbox geometry in the new `status` and `list-status` states.
- behaviors.spec.js: brace in both gallery Status popovers, and the tab order with Failed added.
