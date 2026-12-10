## Technical Specifications

### Cause
The sibling server jar dated from 2026-11-30 09:59.
The server added the owner's sharing requests route at 17:54 that day (`todos.server` commit `07056b1`).
The suite ran the outdated jar, so the route returned an empty reply.
The web app and the server sources needed no change.

### Fix
- The contract helper refuses a jar older than any file under `server/src/main`, naming the rebuild command.
- The owner invitation test asserts status 200 before it reads the reply.

### Declared Files
- tests/contract/server.js
- tests/contract/sync.contract.test.js
- tests/unit/contract-server.test.js
- docs/devops.md

### Tests
- Unit: A newer server source is named; a current or missing jar is not; starting a stale jar fails.
- Integration: The contract suite passes against a current server jar and fails with the rebuild command against a stale one.

Completion check: `TODOS_SERVER_DIR={{todos-checkout}} npm run test:contract`

Size estimate: 4 files, 110 lines
