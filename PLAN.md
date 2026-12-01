# Project Planning
An overview of all tasks and their planning, possibly split by milestone.

## Next Milestone
- [!] T0341 [reason: Implementation and required verification remain incomplete] [owner: @codex] Close the quick log with an X, add Check and Log, drop More, and show entries on two lines with remove and Undo.
- [ ] T0340 [needs: T0337, T0341] Show the same food picker in the quick log and the task editor Log form of a kcal goal.
- [ ] T0339 [needs: T0338] Rebuild the food editor to save on change, with compact units, and move list editor fields into the label column.
- [ ] T0338 [needs: T0337] Rebuild the Food catalogue screen with aligned unit rows, Search or add a food, and a three-dot menu.
- [~] T0337 [owner: @codex] Add a Foods setting, off by default, that shows Foods in the sidebar and bottom bar instead of the account menu.
- [!] T0336 [reason: awaiting human review] [owner: @codex] Back up settings with the data, and let import choose data only, data and settings, or settings only.
- [!] T0335 [reason: Awaiting todos.server T0325, the 5.1.0 release and production deploy with schema 0.23; needs the owner's go-ahead] [protocol: adhoc] Release the webapp with pending invitations and 500-character comments, after todos.server 5.1.0 is deployed.
- [x] T0334 [owner: @claude] [protocol: adhoc] Fix two browser tests: the overdue row test fails after midnight, and separators now reach the window bottom.
- [x] T0333 [owner: @claude] [protocol: adhoc] Keep the contract test scratch folder inside the repository instead of the system temp directory.
- [x] T0332 [owner: @claude] [protocol: adhoc] Bump the service worker VERSION that T0324 missed, so the precache check passes again.
- [x] T0327 Specify the Foods requirements, Foods screen, quick log food picker, and foods file format, with wireframes.
- [x] T0328 Add a food store over synced todos.food settings, with validation, find, and change events.
- [x] T0329 Add the Foods screen with find, add, edit, and delete, reachable from the user menu.
- [x] T0330 Let the quick log of a kcal amount goal compute an entry from a food, unit, and quantity.
- [x] T0331 Export and import foods as JSON, also reading the food items of a counters data export.
- [x] T0319 Keep a chosen task editor tab when the editor's first read finishes later.
- [x] T0320 Head the task editor with a status icon, restyle its tab strip, and name days as today or with years.
- [x] T0321 Show every log field with compact hours and minutes, and simplify the Notes and Configuration fields of the task editor.
- [x] T0322 Redesign the task editor History tab with a summary table, filters, and two-line occurrences and events.
- [x] T0323 Keep the desktop add bar between the sidebars, and head the Sync log with the last sync and Sync now.
- [x] T0324 Split list sharing into inviting and people with access, and move Delete list into a Danger zone.
- [x] T0325 List pending sharing invitations in the list editor, with Cancel invitation, once the service supports it.
- [x] T0326 Let a log entry comment hold up to 500 characters over several lines.

## Backlog
*(Currently no tasks)*
