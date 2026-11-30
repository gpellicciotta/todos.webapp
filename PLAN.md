# Project Planning
An overview of all tasks and their planning, possibly split by milestone.

## Next Milestone
- [x] T0333 [owner: @claude] [protocol: adhoc] Keep the contract test scratch folder inside the repository instead of the system temp directory.
- [x] T0332 [owner: @claude] [protocol: adhoc] Bump the service worker VERSION that T0324 missed, so the precache check passes again.
- [!] T0327 [reason: Full check blocked by pre-existing service-worker manifest mismatch; visual screenshot inspection outstanding] [owner: @codex] Specify the Foods requirements, Foods screen, quick log food picker, and foods file format, with wireframes.
- [ ] T0328 [needs: T0327] Add a food store over synced todos.food settings, with validation, find, and change events.
- [ ] T0329 [needs: T0328] Add the Foods screen with find, add, edit, and delete, reachable from the user menu.
- [ ] T0330 [needs: T0328] Let the quick log of a kcal amount goal compute an entry from a food, unit, and quantity.
- [ ] T0331 [needs: T0329] Export and import foods as JSON, also reading the food items of a counters data export.
- [x] T0319 Keep a chosen task editor tab when the editor's first read finishes later.
- [!] T0320 [reason: Implementation and required visual verification remain incomplete in this execution] [owner: @codex] Head the task editor with a status icon, restyle its tab strip, and name days as today or with years.
- [ ] T0321 [needs: T0320] Show every log field with compact hours and minutes, and simplify the Notes and Configuration fields of the task editor.
- [ ] T0322 [needs: T0320] Redesign the task editor History tab with a summary table, filters, and two-line occurrences and events.
- [x] T0323 Keep the desktop add bar between the sidebars, and head the Sync log with the last sync and Sync now.
- [x] T0324 Split list sharing into inviting and people with access, and move Delete list into a Danger zone.
- [!] T0325 [reason: Contract harness requires safe workspace-local execution; visual verification and coverage remain incomplete] [owner: @codex] List pending sharing invitations in the list editor, with Cancel invitation, once the service supports it.
- [ ] T0326 [needs: T0321] Let a log entry comment hold up to 500 characters over several lines.

## Backlog
*(Currently no tasks)*
