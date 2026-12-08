## Technical Specifications

### Declared Files
- docs/design/ui-wireframes.html
- docs/specs/ui-design.md
- docs/requirements.md
- tests/unit/wireframes.test.js
- tests/e2e/wireframes.spec.js

Only the wireframe page changes UI. `src/` stays untouched: implementation tasks follow after the human review of this one.

### Why
The People with access rows are tall: the email takes a row, then a role select and a text Stop sharing button.
A review against the spec and style guide (2026-12-08) found the owner's one-row idea fits, and listed what must be settled first.

### Proposed Design
Written as a proposal for the reviewer; every item can be changed in review.

- Row: `email · role · actions`. The role is plain muted text, as the owner row already shows "Owner". A disabled or read-only select is not used.
- Actions are two 44 px icon buttons: `edit` (pencil) and `close` (x). Each has an `aria-label` naming the object and a label tooltip.
  - Labels: "Edit role of {{email}}", "Stop sharing with {{email}}".
- Edit state: the pencil click swaps the role text for a select and the pencil for Save, using the `check` icon.
  The x becomes Cancel ("Cancel the change of {{email}}"), restores the role, and shows the pencil again.
  Focus moves to the select; after Save or Cancel, focus returns to the pencil.
- Escape cancels the edit first and never closes the editor while a role edit is open.
- Save with the role unchanged behaves as Cancel. Save runs the existing change: delete the rule, add it back, restore the old role on refusal.
- Stop sharing: the x opens an `.inline-confirm` in the row with "Stop sharing" (danger) and "Keep"; Escape and Keep close it, and focus returns to the x.
- Narrow panels (25 rem side panel, 390 px phone): role and actions wrap under the email as one right-aligned group. The email never truncates mid-word beyond `overflow-wrap: anywhere`.
- Wide enough rows keep one line. The owner row shows the same role column and no actions.
- Pending invitations use the same row shape: email, "Invited as Viewer · Today", and an x labeled "Cancel the invitation of {{email}}". One click, no confirmation.
- Tooltips follow the rule: no break inside a word, a long address ends in an ellipsis.
- Role edit state survives a sync that redraws the rows; it is keyed by email, since a role change creates a new rule id.

### Open Points for the Reviewer
Defaults below are used in the wireframes unless the review changes them.
- Pending invitation x: one click, no confirmation (default) or confirm too.
- Stop sharing: confirmation only (default) or confirmation plus an Undo toast.
- Save icon: reuse `check` (default) or add a `save` icon.
- Record the explicit Save as a deliberate exception to "no Save buttons" (default yes).

### Wireframe States
In the list editor, at 390 and 1280 px, light and dark:
- Shared: read state with two people and one pending invitation.
- Editing: one row in edit state, the role select open as a select.
- Confirming: one row showing the Stop sharing question.
- Long email: an address that forces the narrow wrap.
- Not shared and local states stay as they are.

### Tests
- Unit: the wireframe page lists the new Sharing states, the labels "Edit role of", "Stop sharing with", and "Cancel the change of", and SHR-9 appears in requirements.md and ui-design.md.
- Integration: a Playwright spec opens each state at 390 and 1280 px and asserts, with geometry.js, top alignment of email and actions, optical icon edges, and proximity of email, role, and actions.

Completion check: `npx vitest run tests/unit/wireframes.test.js; npx playwright test tests/e2e/wireframes.spec.js`
