# Implementor FAQ
Answers to questions about how and why the web app works the way it does.
Add a question when someone asks it; fix its answer when the code changes it.

## Foods

### When does the Log form show a Food picker?
The Food picker shows only when three conditions hold on the current device.
- The Food catalogue setting is on; it is opt-in and off by default.
- The goal measures an amount whose unit, trimmed and case ignored, is `kcal`.
- At least one valid food in the catalogue has a unit.
- Foods and the setting live in the browser's `localStorage`, so they never sync between origins or devices.
- A fresh origin, such as production after local development, starts with the setting off and no foods.
- Move foods between origins with a settings backup, which carries the setting and every valid food.

Details: [quick-log.js](../src/js/views/quick-log.js), [task-editor.js](../src/js/views/task-editor.js),
[foods.js](../src/js/core/foods.js), [backup-settings.js](../src/js/core/backup-settings.js).

## Goals

### What kinds of task goals are there, and where are they defined?
Every goal keeps one number at or above a target, or at or below a limit.
The goal type picks the comparison: Check (a single check), At least, or At most.
The measure picks how entries feed that number, in one of three ways.
- **Plus one per entry:** the Check count measure.
  - A plain to-do needs a single check, so its first check marks it done.
  - "Stretch 3 times a day" needs at least 3 checks.
  - "At most 4 cups of coffee a day" allows 4 checks; each check is one cup.
- **A sum of logged increments:** the Time spent and Amount (sum) measures.
  - Time spent adds durations, such as at least 3 hours in the gym a week.
  - Amount adds numbers with a unit and up to 3 decimals, such as at most 1600 kcal a day.
  - Amount also fits money, such as at most 200 EUR of traffic fines a year.
- **A direct measurement:** the Latest value measure.
  - Each entry replaces the number, such as a weight of at most 80 kg.
  - The latest value carries into later periods until a new one is logged.
- Stored rules keep the `goal-measure` values `checks`, `time`, `amount`, and `reading`.

Details: [requirements.md](requirements.md) TSK-15, the Rules editor in [ui-design.md](specs/ui-design.md),
and the server's ADR-0006 Goal section and business logic spec, which own the model.

### Why can't an entry hold only a comment?
Every entry carries a value, and its comment is optional.
- A Check count entry carries a check; an unchecked one must carry a time spent.
- Time spent, Amount, and Latest value entries carry their time, amount, or value.
- The store, backups, and the server all reject a log event without a check, time, or amount.
- Free-form remarks belong in the task's notes; the owner decided this on 2026-12-07.

Details: [tasks.js](../src/js/store/tasks.js) `checkEntry`, [local-store.md](specs/local-store.md), and the server's ADR-0006.

### Where does an occurrence's goal unit come from?
Screens read the unit from the task's current rules, not from the occurrence.
- The service sends occurrences without `goal-unit`; its data model treats the unit as a label of the rules.
- A unit edit therefore relabels past occurrences too, on every client.
- Only occurrences the app opens itself store a copy, which screens ignore when rules are at hand.
- The unit is trimmed, and a blank one reads as none.

Details: [progress.js](../src/js/core/progress.js) `progressOf`, and the server's data model spec on occurrences.

## Inbox

### How do I discard every inbox notification?
Check Select all, then press Discard in the toolbar.
- With every row checked, Discard sends one `POST /api/notifications/clear-all` instead of one request per row.
- The view has no Discard all button, no Clear selection, and no per-row Mark read or Discard; T0359 removed them.
- Mark read sends a request only for checked notifications that are still unread.
- Unchecking Select all clears the selection.

Details: [inbox.js](../src/js/ui/inbox.js) `mountInbox`, and [sync/inbox.js](../src/js/sync/inbox.js) `clearAll`.

## Recurring tasks

### Why is a daily task's due time midnight of the next day?
A recurring occurrence's `due-time` is the exclusive end of its period.
- A daily occurrence on 3 December runs from 3 December 00:00 to 4 December 00:00 in the rule's timezone.
- Roll-over closes the occurrence at that moment and opens the next period, as the service does.
- Due date groups and the Due filter count a recurring task one millisecond before that end.
- So a daily task is due today, and a weekly task is due in the week its period covers.
- A recurring task is never overdue; its due times only end periods.

Details: [occurrences.js](../src/js/core/occurrences.js) `opened`, [query.js](../src/js/core/query.js) `dueMomentOf`.

### Why does a recurring task that passed its end date show as failed, not cancelled?
An ended series keeps the status of its last occurrence.
- When the end date or count is reached, `end-recurrence` closes the last occurrence instead of `roll-over`.
- It gives the same verdict as a roll-over: `completed` when the goal was met, else `failed`.
- `cancelled` means only that a user cancelled the occurrence.
- So a daily task left unchecked on its last day ends `failed`; checked, it ends `completed`.
- The task's row keeps that status and count but no longer takes a click.
- The rule mirrors todos.server ADR-0006 and its fold test vectors.

Details: [occurrences.js](../src/js/core/occurrences.js) `planRollOver` and `continuesAfter`, and
[local-store.md](specs/local-store.md#closing-recurring-occurrences).

## Lists

### What does the Sort button on Lists do?
Sort opens a menu and marks the current order.
- Manual order is the default and restores the saved list order.
- Name sorts A to Z. Open tasks sorts by highest count. Last update sorts newest first.
- Selecting an order immediately sorts the visible rows and saves the choice. Ties keep manual order.
- The menu also offers Shared only when connected and at least one shared list exists.
- Reset clears the search and Shared only filter and restores Manual order.

Details in [requirements.md](requirements.md#lists), [list-sort.js](../src/js/core/list-sort.js), and [lists.js](../src/js/views/lists.js).

## Sync

### Why do checks and logs seem lost while another device shows them?
Before 1.2.0, a hidden tab of the app could lead sync, and that leader skipped the pull.
- Only the holder of the Web Lock `todos-sync` uploads and pulls (`SYN-12`); other tabs follow its state.
- The leader uploaded every change, so the service and other devices saw the checks.
- It pulled only when its own page was visible, and a follower's focus or reload could not wake it.
- Recurring tasks then kept a past period, and new logs stayed without an occurrence until a pull.

Now every tab reports its visibility on the `todos-sync` BroadcastChannel.
- The leader pulls while its page or any other tab's page is visible.
- A follower that becomes visible, gains focus, goes online, or opens wakes the leader with a `kick` message.
- A follower's Sync now runs in the leader and waits for that run.
- The lock never moves, so one tab still uploads and polls.

Details: [engine.js](../src/js/sync/engine.js) `afterDrain`, [push.js](../src/js/sync/push.js) `wakeLeader`, and
[local-store.md](specs/local-store.md#sync-queue).

### How does a new lifecycle rule field reach the service?
Add it to `DEFAULT_RULES`, and every sync path carries it.
- `RULE_FIELDS` is the keys of `DEFAULT_RULES`; the queue, adoption, import, and merge all read it.
- The field also needs a case in the store's `checkRule`, and a place in the format 3 backup field list.
- A hand-written list left four goal and schedule fields out: edits looked saved, then reverted.
- [rule-sync.test.js](../tests/unit/rule-sync.test.js) fails until the new field has an edit that round-trips.
- A former wire name or value, such as `cancel`, is translated in `rulesToWire`.

Details: [occurrences.js](../src/js/core/occurrences.js) and [local-store.md](specs/local-store.md#sync-queue).

### Why does only one tab sync?
All tabs share one IndexedDB store, so one tab must own its queue and feed cursor (`SYN-12`).
- Every tab writes to the same `sync-queue`; the leader sends it in order, one request per change.
- Two drainers would send the same entry twice or out of order.
- The app rolls back any change the service refuses, so a refused repeat could undo a valid change.
- Pulls advance one stored cursor and apply rows by revision; parallel pulls would race on both.
- First-connect adoption and erase must run once per account.
- One poller keeps requests at one per 30 seconds, whatever the number of tabs.
- Reminders reuse the pattern, so a reminder never shows twice (`REM-9`).

The specs record the decision but not these reasons; they follow from the queue and cursor design.
Details: T0025 and T0026 technical specs, [push.js](../src/js/sync/push.js), and [local-store.md](specs/local-store.md).

## Updates

### Why does a new tab still show the old version after a push?
A push reaches the site only through a passing Pages run, and the browser then waits for the user.
- [pages.yml](../.github/workflows/pages.yml) deploys only after the test job passes on `main`.
- A failed step, such as `npm run check:sw` after a precached file changed without a VERSION bump, deploys nothing.
- After a deploy, the old service worker keeps serving its cached shell to every tab, new tabs included.
- The new worker installs and waits; the Update toast, "A new version is ready", activates it (`TEC-19`).
- Closing every tab of the app also lets it activate on the next visit.

Details: [service-worker.js](../src/service-worker.js) and [devops.md](devops.md#deployment).

## Reviews

### How do I try a task awaiting review by hand?
Serve its worktree with the review dataset, then open the app.
- Run `python scripts/devops.py review start --background` in `.plan/work/{{task-id}}-{{slug}}`.
- Open `http://127.0.0.1:8090/`; lists, tasks, history, foods, and the bin are filled with invented data.
- Changes survive reloads; the next `review start` restores the dataset.
- Check each width at 390 and 1280 px, such as with the browser's device toolbar.
- Run `python scripts/devops.py review stop` in the same worktree when done.
- The worktree needs main at or after T0452; merge main first when it lacks `review start`.

Details: [devops.md](devops.md#review-instance).
