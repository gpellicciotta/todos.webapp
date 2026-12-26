## Technical Specifications
- A notification link counts as an app link when it has the app's own origin and path and its hash starts with `#/`.
- An app link keeps only its hash as address, so it opens in place without a reload.
- Any other link keeps `target="_blank"` and `rel="noopener noreferrer"`.
- The invitation page calls `inbox.refresh()` once an answer is accepted by the service or the invitation proves closed.

### Declared Files
- src/js/ui/inbox.js
- src/js/views/invitation.js
- src/service-worker.js
- tests/unit/inbox-ui.test.js
- tests/unit/invitation-view.test.js
- tests/e2e/invitation.spec.js
- docs/requirements.md
- docs/specs/ui-design.md

### Tests
- Unit: app links stay in the tab in rows and banners, other links do not, and each answer refreshes the inbox.
- Integration: Playwright opens an invitation from the inbox in the same tab, denies it, and sees the bell without a count.

Completion check: npx vitest run && npx playwright test tests/e2e/invitation.spec.js tests/e2e/inbox.spec.js
Mechanical command: node scripts/check-sw-version.mjs --update
Mechanical files: scripts/sw-precache-hashes.json
Size estimate: 8 files, 150 lines
