## Technical Specifications

### Design Source
- The design is [ui-wireframes-proposal.html](../T0320-head-the-task-editor-with-a-status-icon/ui-wireframes-proposal.html), approved on 2026-11-30.
- See the screen List editor, states Local, Connected, not shared, and Shared.
- Its Pending invitations part belongs to T0325; leave it out here.
- Move the rules this task needs from the page's `PROPOSED_CSS` block into `src/css`, built from semantic tokens.

### Problem
- Today the owner cannot tell how to stop sharing or change a role.
- The role select carries no visible label, and Remove reads like deleting the person or the list.

### Sharing Section, for the Owner
- Part 1, "Invite someone", on a `--color-surface-sunken` card: Email address, Role, and Invite, as today.
  The status line, such as "Invitation sent to {{email}}.", stays inside the card.
- Part 2, "People with access": one row per person, separated by rules.
  - The owner comes first: the name with "(you)" for the owner, and "Owner" in muted text, without controls.
  - Each other person: the email on its own line, then the role drop-down and Stop sharing.
  - The role drop-down shows Viewer, Task editor, or Editor, with the explanation as a tooltip.
    A change keeps today's remove-and-add behavior and its rollback.
  - Stop sharing replaces Remove, with the accessible name "Stop sharing with {{email}}".
  - Only the owner: "Not shared with anyone yet." in muted text.
- Part titles are `h4`, semibold `--text-sm`.
- Other users, offline mode, and local mode keep today's behavior (`SHR-3`, `SHR-6`).

### Danger Zone
- Delete list moves into a final section titled "Danger zone".
- Its note, "Deleting a list never deletes its tasks.", sits above the button; the button aligns right.
- Inside a Danger zone section, `.editor-panel__danger` drops its own top rule, margin, and padding.
  This also tidies the task editor's Configuration Danger zone; check both.

### Declared Files
- src/js/views/sharing.js
- src/js/views/list-editor.js
- src/css/views.css
- src/css/app-chrome.css
- docs/specs/ui-design.md
- docs/design/ui-wireframes.html
- tests/unit/sharing.test.js
- tests/e2e/sharing.spec.js

### Tests
- Unit: the owner sees Invite someone above People with access, the owner row first, and Stop sharing per person.
- Unit: Stop sharing revokes the rule, and a role change keeps its remove-and-add rollback.
- Unit: a list shared with nobody shows "Not shared with anyone yet."
- Unit: the list editor ends with a Danger zone whose note precedes Delete list.
- Integration: in sharing.spec.js, the owner invites, changes a role, and stops sharing against the fake service.
- Integration: wireframes.spec.js passes with the updated List editor screen and no page-level style block.

Completion check: `npx vitest run tests/unit/sharing.test.js` and `npx playwright test tests/e2e/sharing.spec.js tests/e2e/wireframes.spec.js` pass.
Size estimate: 8 files, 300 lines
Combined task: the Danger zone move shares the list editor rebuild and its single wireframe update.
