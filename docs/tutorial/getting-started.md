# Getting Started Tutorial

This tutorial takes you from your first task to installing the app.
Each step takes about a minute, and you can skip any of them.

## 1. Add your first task
Open [All tasks](https://todos.pellicciotta.com/#/tasks). Click the field that reads "Search or add a task", and type what you need to do.
Press `Enter`, or click the ![Add](img/icons/plus.svg) button, to add it.
Press `n` or `/` to jump to the field.

## 2. Set a list, due time, and repeat with bracket tags
Type the details in square brackets after the task, such as `Buy brushes [due: tomorrow 18:00] [Home]`.
Only a bracket starts a tag; a word outside brackets, such as tomorrow, stays in the description.
Type `[` to pick a list, `due:`, or `repeat:`; after `due:` or `repeat:`, pick a value such as `tomorrow` or `every 2 weeks`.
A date and time picker opens in a `[due: …]` tag, and a date picker after `from`, `starting`, or `until` of a `[repeat: …]` tag; press Tab to reach it, then Set writes the value into the tag.
Use the arrow keys and `Enter` or `Tab` to pick, and `Escape` to close the suggestions.
A rule that needs a date, such as `every 2 weeks from`, leaves the bracket open for you to type it.
A preview line shows what ToDo's will set before you add the task.

![The search and add field with a typed task, and the preview of its due time and list](img/add-task.png)

- Lists: `[Home]` adds the task to Home; names may hold spaces, such as `[Dev & AI]`.
  Write `[list: due: tax]` for a list whose name starts with `due:` or `repeat:`.
- Due time: `[due: tomorrow 18:00]`, or `[due: 2026-12-24]` for a date alone.
  Dates are `today`, `tomorrow`, a full weekday such as `friday`, or `yyyy-mm-dd`; times are `18:00`, `6 pm`, or `6:30 am`.
  A date alone means 23:59 that day.
- Repeat: `[repeat: weekly]`, also `daily`, `monthly`, or `yearly`.
  Add an interval and dates with `[repeat: every 2 weeks from 2027-01-04 until 2027-06-30]`, or a count with `[repeat: monthly for 12 times]`.
  A repeating task has no due time, so a `[due: …]` next to a `[repeat: …]` is not read.
- A backslash keeps a bracket as text, such as `\[Home]`.
- The preview warns about a tag it can't read, such as "Can't read “[due: soon]”".
  Add still adds the task, keeps that tag in the description, and shows a toast naming each tag it left as text.

## 3. Create a list and open it
Open [Lists](https://todos.pellicciotta.com/#/lists). Click the field that reads "Search or add a list", and type a name such as Home.
Press `Enter`, or click the ![Add](img/icons/plus.svg) button, to create it.
Then open the list. A task you add inside a list joins that list.

![The Lists screen, with two lists and the Search or add a list bar](img/lists.png)

## 4. Open a task to edit it
Click a task to open its editor. Its description stays above the tabs.

- **Status:** the progress, the period's entries, and the **Add entry** box.
- **Notes:** what you want to remember about the task.
- **Configuration:** the description, lists, goal, recurrence, and due time.
- **History:** how each period went: its changes, its entries, and its notes.

![The task editor, with the description above its tabs, the progress of the task, and its entries](img/task-editor.png)

Press `Escape` to close the editor.

## 5. Tick tasks off, and undo
Click a task's status button, or focus the row and press `x`, to act on it.
What happens depends on the task's measure:
- **Check count:** logs one check. Clicking a done single-check task marks it not done.
- **Time spent**, **Amount (sum)**, or **Latest value:** opens quick entry under the row.

After logging a **Check count** entry, the toast offers **Details** and **Undo**.
Choose **Details** to add time spent or a comment to that entry without counting another check.
Made a mistake? Click **Undo** in the toast, or press `Ctrl+Z`.

![A toast saying that a task was completed, with its Details and Undo buttons](img/toast-undo.png)

## 6. Log with quick entry
Quick entry opens beneath a task row so you can log without opening the editor.
Clicking the status button opens it directly for **Time spent**, **Amount (sum)**, and **Latest value** tasks.
On a **Check count** task, open quick entry without logging in three ways:
- Long-press the status button on touch or desktop.
- Right-click the status button.
- Focus the task row and press `e`.

Log a new entry, or use **Edit** and **Remove** on the current period's entries below the form.
Press `Enter` to log, or `Escape` to close without saving.

![Quick entry under a Check count task, showing Time spent, Comment, and the current period's entries](img/quick-entry.png)

## 7. Correct or add past entries
Open a task's **Status** tab to fix entries or log them with full details.
Choose **Add entry** to set **When**, optional **Time spent**, or an unchecked time-only entry on a **Check count** task.
Edit any entry inline, remove one, or choose **Select** to remove several entries at once.

![The Status tab with the Add entry box open, showing Time spent, Comment, and When fields](img/status-add-entry.png)

On a repeating task, use `‹` and `›` at the top of **Status** to step to any earlier period.
Choose **Today** to return to the current period.
You can also open **History**, expand any period, and choose **Edit entries** to open **Status** at that period.
Corrections work at any age. If saving changes a past verdict, ToDo's warns you first, and every change offers **Undo**.

## 8. Set a goal
In Configuration, a goal keeps one number above a target (**At least**) or under a limit (**At most**).
**Check** is the default for a plain to-do that needs a single check.
Choose a **Measure** for how entries feed that number:
- **Check count:** adds one per check. A plain to-do needs one, and "At most 4 cups of coffee a day" allows 4.
- **Time spent:** sums logged durations, such as at least 3 hours in the gym a week.
- **Amount (sum):** sums numbers with a unit and up to 3 decimals, such as at most 1600 kcal a day.
- **Latest value:** records a direct measurement, such as a weight of at most 80 kg. It carries into later periods until you log a new value.

**At most** goals need a due time or a recurrence so the period can end with a verdict.

![The Goal section in Configuration, showing Goal, Measure, Target, and Unit fields](img/goal-fields.png)

## 9. Find your tasks
Type in the search and add field to filter tasks by their description or notes.
Choose ![the actions button](img/icons/more-vertical.svg) in the top bar, then [Edit view options](https://todos.pellicciotta.com/#/tasks/view-options), to filter, group, and sort.

![The view options, to show tasks by status, group them, and sort them](img/view-options.png)

## 10. Export a backup
Open [Settings, Data](https://todos.pellicciotta.com/#/settings?section=data) and choose **Export backup**.
It saves all your lists and tasks in one file.
Keep it somewhere safe, or use it to move your data to another device.

![The Data section of Settings, with Export backup, Import backup, and Delete all data](img/settings-data.png)

## 11. Connect to sync and share
This step is optional.
In [Settings, Connection](https://todos.pellicciotta.com/#/connect), sign in to sync across devices and to share lists.
Access is by invitation, so ask someone who uses ToDo's to invite you.
Once connected, turn on [reminders](https://todos.pellicciotta.com/#/settings?section=reminders) to be told when tasks come due.
You can also enable the [daily email digest](https://todos.pellicciotta.com/#/settings?section=daily-digest) for a daily email of overdue and upcoming tasks.

![The Connection section of Settings, which explains sync and offers to sign in](img/settings-connection.png)

## 12. Install the app
Use your browser's install option to add ToDo's to your phone or computer.
Once installed, it opens like any other app and works without a network.
