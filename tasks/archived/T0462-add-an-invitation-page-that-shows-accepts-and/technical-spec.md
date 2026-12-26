## Technical Specifications
- The page reads `GET /api/sharing-requests/ID?otp=CODE` (todos.server T0351) without a session.
- Accept needs a session and sends `PUT` with `{"accept": true}`; the reply names `list-id`.
- Deny sends `GET` with `accept=false` and the code, so it needs no session.
- Without a live session, "Sign in to accept" starts the sign-in and remembers the page for the return.
- The Auth return opens the remembered page only when it is an invitation route; the code never enters the history.
- The page finishes the sign-in itself and shows a failure in place, with the sign-in offered again.
- After accepting, the page syncs, then opens the list once the store holds it.
- The invitation page is a utility view with a close button.

### Declared Files
- src/js/app.js
- src/js/sync/session.js
- src/js/sync/api.js
- src/js/ui/router.js
- src/js/ui/layout.js
- src/js/ui/skeleton.js
- src/css/views.css
- src/index.html
- src/service-worker.js
- docs/requirements.md
- docs/specs/ui-design.md
- docs/design/ui-wireframes.html
- tests/unit/router.test.js
- tests/unit/layout.test.js
- tests/unit/session.test.js
- tests/unit/wireframes.test.js
- tests/e2e/wireframes.spec.js

### Tests
- Unit: route parsing, the remembered return address, and each page state and reply status.
- Integration: Playwright opens an invitation signed out, signs in against mocked services, accepts, and lands on the list.

Completion check: npx vitest run && npx playwright test tests/e2e/invitation.spec.js
Mechanical command: node scripts/check-sw-version.mjs --update
Mechanical files: scripts/sw-precache-hashes.json
Size estimate: 17 files, 250 lines
Size note: a view must be registered in the router, shell, skeleton, and precache list to work, so no part merges alone.
