# Project Planning
An overview of all tasks and their planning, possibly split by milestone.

## Next Milestone
- [x] T0396 Show food suggestions only once something is typed in Food, not when the empty field gets focus.
- [!] T0395 [reason: awaiting human review] [owner: @gemini] Show who logged each entry in Status and quick entry on shared tasks, after the time as History does.
- [x] T0390 Turn links in entry comments and task and list descriptions into clickable links.
- [x] T0389 Render notes as Markdown and turn every link in a note into a clickable link.
- [x] T0388 Send and read the optional food values on log entries in the store, sync, and backup, where the server supports them.
- [x] T0374 Wireframe and specify the entry form, quick entry, and row clicks of the entry redesign.
- [x] T0375 Wireframe and specify Status period navigation, Add entry, entry editing, Status actions, and History Edit entries.
- [x] T0376 Let the store post log and undo-log events into any earlier occurrence, dropping the 24-hour grace rule.
- [x] T0377 Make a click uncheck a done to-do, add Details to the log toast, and open quick entry by long-press.
- [x] T0378 Rebuild quick entry on the shared entry form, with the period's entries, editing, and close after Log.
- [x] T0379 Replace the food picker with one Food field, a plain kcal number, Quantity, and the kcal sum.
- [x] T0380 Add period navigation to the Status tab, showing each period's progress and entries with Remove and Select.
- [!] T0381 [reason: needs review: decide comment-only log schema for Reading and unchecked Times (Option A: allow label-only log events across store/backup/server; Option B: scope comment-only to Amount via amount:0)] [owner: @gemini] Replace the Status Log form with an Add entry box holding When, the Times check box, and Time spent.
- [ ] T0382 [needs: T0381] Edit an entry in quick entry and Status as a new log plus an undo, warning when a verdict changes.
- [x] T0383 Replace the Status stepper and Check off previous period with Log one and Mark not done.
- [x] T0384 Add an Edit entries button to each History occurrence that opens Status at that period.
- [ ] T0385 [needs: T0382] Document quick entry access and correcting past entries in the Help tutorial and FAQ.
- [x] T0386 Remove the unused per-unit description field from the food catalogue format, store, import, and export.
- [x] T0387 List every task to migrate to a Times or Time spent goal, from the 2026-12-04 backup.
- [!] T0391 [reason: awaiting human review] [owner: @gemini] Wireframe and specify the Daily email digest section of Settings: a switch, a local time, and the time zone it uses.
- [ ] T0392 [needs: T0391] Add the Daily email digest section to Settings, stored in the synced todos.daily-digest setting with the device time zone.
- [~] T0393 [owner: @gemini] Change the Settings hint about closed-app reminders from up to 4 hours to up to 1 hour.
- [ ] T0394 [needs: T0381, T0382, T0385, T0391, T0392, T0393, T0395] Release todos.webapp v1.2.0 with devops.py and confirm the Pages deployment serves it.

## Backlog
*(Currently no tasks)*
