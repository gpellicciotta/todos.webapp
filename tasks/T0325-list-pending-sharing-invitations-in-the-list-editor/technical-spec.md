## Technical Specifications

### Design Source
- The design is [ui-wireframes-proposal.html](../T0320-head-the-task-editor-with-a-status-icon/ui-wireframes-proposal.html), approved on 2026-11-30.
- See the screen List editor, states Shared and Connected, not shared: the Pending invitations part.

### Service Dependency
- The todos.server REST spec now provides two owner-only routes:
  - list a list's open sharing requests: id, target email, role, created time, and expiry;
  - cancel one open request, so its emailed code stops working.
- The service implements both routes and documents them in its REST specification.
- Reverses the decision in `ui-design.md` that pending invitations are not listed.

### Pending Invitations Part
- Shown to the owner only, after People with access, titled "Pending invitations" (`h4`, semibold `--text-sm`).
- One row per open invitation, newest first, separated by rules:
  - the email on its own line;
  - muted "Invited as {{role}} · {{day}}", with the day as Today, Yesterday, or a date with its year, and the exact time in a tooltip;
  - Cancel invitation, with the accessible name "Cancel the invitation of {{email}}".
- No open invitations: "No pending invitations." in muted text.
- Invite adds the new row at once; Cancel invitation removes it after the service confirms, and the status line confirms it.
- Expired invitations drop from the list.
- An accepted invitation leaves the list and its person appears under People with access on the next read.
- Offline, the rows show, and Cancel invitation is disabled like the other controls (`SHR-6`).

### Declared Files
- src/js/views/sharing.js
- src/css/views.css
- docs/specs/ui-design.md
- docs/design/ui-wireframes.html
- tests/unit/sharing.test.js
- tests/unit/sync-fake-service.js
- tests/e2e/sharing.spec.js
- tests/contract/sync.contract.test.js
- tests/contract/server.js
- .gitignore
- src/service-worker.js

Size note: Contract safety and offline cache invalidation are necessary to verify and ship this feature.
Mechanical command: node scripts/check-sw-version.mjs --update
Mechanical files: scripts/sw-precache-hashes.json

### Tests
- Unit: the owner sees open invitations with email, role, and day, and "No pending invitations." when none.
- Unit: Invite adds a row; Cancel invitation calls the cancel route and removes the row.
- Unit: other users never see the part.
- Integration: in sharing.spec.js, the owner invites an address, sees it pending, cancels it, and sees it gone.
- Integration: the contract tests cover the list and cancel routes against the service.

Completion check: `npx vitest run tests/unit/sharing.test.js` and `npx playwright test tests/e2e/sharing.spec.js tests/e2e/wireframes.spec.js` pass.
Size estimate: 7 files, 250 lines
