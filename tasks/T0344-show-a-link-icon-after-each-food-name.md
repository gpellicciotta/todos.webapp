---
id: T0344
owner: "@gemini"
needs: []
branch: task/T0344-show-a-link-icon-after-each-food-name
worktree: .plan/work/T0344-show-a-link-icon-after-each-food-name
status: active
started_at: "2026-12-01T16:13:18Z"
ended_at: —
review: human
preview: none
protocol: standard
---
# T0344: Show a link icon after each food name with an info link in the Food catalogue, opening that link

## Goals
The owner asked on 2026-12-01 for a link icon next to each food that has an info link, in the Food catalogue.
Clicking the icon follows the link; its tooltip shows the address, and the row still opens the editor.
The food editor shows a check when an entered link works, and still saves links that do not.

## Task Execution Steps
- [ ] **[Read]**      Read technical-spec.md and the style guide rules it names.
- [ ] **[Implement]** Author failing unit and browser tests for the behavior in technical-spec.md.
- [ ] **[Verify]**    Run the new tests and record their failure output in validation-proof.md.
- [ ] **[Implement]** Build the change from semantic tokens.
- [ ] **[Verify]**    Run the affected unit tests and browser specs, and wireframes.spec.js, until they pass.
- [ ] **[Visual]**    Capture before and after screenshots in light and dark, at 390 and 1280 px.
- [ ] **[Doc]**       Update the specs, the wireframe page, and CHANGELOG.md, as technical-spec.md lists.
- [ ] **[Verify]**    Bump the service worker VERSION, update its hashes, and confirm npm run check:sw passes.
- [ ] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-01] **[Doc]**
  Companion task file scaffolded at task creation.
