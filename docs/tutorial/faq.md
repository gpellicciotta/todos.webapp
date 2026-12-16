# Frequently Asked Questions

Find quick answers here. Each answer matches how the app works today.

## Do I need an account to use ToDo's?
No. ToDo's works fully without an account, and you stay anonymous.
You need an account only to [connect](https://todos.pellicciotta.com/#/connect), which syncs across devices and shares lists. Access to accounts is by invitation.

## Where are my lists and tasks stored?
On your device, in your browser's storage, until you connect.
Nothing is sent anywhere in local mode.
Clearing your browser data erases them, so [export a backup](https://todos.pellicciotta.com/#/settings?section=data) now and then.

## How do I sync my tasks across devices?
Open [Settings, Connection](https://todos.pellicciotta.com/#/connect) and choose **Sign in**.
Sign in with the same account on each device.
Changes you make offline wait in a queue and sync when the network returns.

## How do I back up or move my data?
[Settings, Data](https://todos.pellicciotta.com/#/settings?section=data) has **Export backup** and **Import backup**.
Export saves one file named like `todos-backup-2026-12-24.json`.
Import it on another device, in merge mode to combine it with existing data, or in overwrite mode to replace it.
The app shows counts of what will change before it applies an import.

## What can I type in the add field?
Type the task in [All tasks](https://todos.pellicciotta.com/#/tasks) or in a list, then add bracket tags after it:
- Lists: `[Home]` adds the task to Home; names may hold spaces, such as `[Dev & AI]`.
  Write `[list: due: tax]` for a list whose name starts with `due:` or `repeat:`.
- Due time: `[due: tomorrow 18:00]` or `[due: 2026-12-24]`. Dates are `today`, `tomorrow`, a full weekday such as `friday`, or `yyyy-mm-dd`.
  Times are `18:00`, `6 pm`, `6pm`, or `6:30 am`. A date alone means 23:59 that day.
- Repeat: `[repeat: weekly]`, also `daily`, `monthly`, or `yearly`.
  Add an interval and dates, such as `[repeat: every 2 weeks from 2027-01-04 until 2027-06-30]`, or a count, such as `[repeat: monthly for 12 times]`.
  A repeating task has no due time, so a `[due: …]` next to a `[repeat: …]` is not read.
- A backslash keeps a bracket as text, such as `\[Home]`.

For example, `Buy brushes [due: tomorrow 18:00] [Home]`.
Only a bracket starts a tag; a word outside brackets stays in the description.
Type `[` to pick a list, `due:`, or `repeat:`; after `due:` or `repeat:`, pick a value such as `tomorrow` or `every 2 weeks`.
A date and time picker opens in a `[due: …]` tag, and a date picker after `from`, `starting`, or `until` of a `[repeat: …]` tag; press Tab to reach it, then Set writes the value into the tag.
A rule that needs a date, such as `every 2 weeks from`, leaves the bracket open for you to type it.
A preview line shows what Add will set, and warns "Can't read “[due: soon]”" for a tag it can't read.
Add still adds the task, keeps that tag as text, and shows a toast that names it.

## How do I search, filter, group, or sort tasks?
Type in the search and add field to filter by description or notes.
For more, choose ![the actions button](img/icons/more-vertical.svg) in the top bar, then [Edit view options](https://todos.pellicciotta.com/#/tasks/view-options).
Filter by list, status, due date, or creation date.
Group by list, due date, or status, and sort in either direction.
**Reset** puts every option back to its default.

## Why does Enter add a task, and how can it only search?
`Enter` adds the task, so a shopping list takes one key per item.
To make `Enter` only search, turn off **Make Enter add** in [Settings, Adding tasks](https://todos.pellicciotta.com/#/settings?section=adding).
`Shift+Enter` and `Alt+Enter` always add.

## What do the status icons mean?
| Icon                                             | Status      | What it means                                           |
|:-------------------------------------------------|:------------|:--------------------------------------------------------|
| ![To do](img/icons/status-ready.svg)             | To do       | Open, and not started yet.                              |
| ![In progress](img/icons/status-in-progress.svg) | In progress | Started. It turns orange when the task is not on track. |
| ![Completed](img/icons/status-completed.svg)     | Completed   | The goal is met.                                        |
| ![Failed](img/icons/status-failed.svg)           | Failed      | The time window closed before the goal was met.         |
| ![Cancelled](img/icons/status-cancelled.svg)     | Cancelled   | You dropped the task.                                   |
| ![Upcoming](img/icons/status-upcoming.svg)       | Upcoming    | It starts later, so it takes no logs yet.               |

## How do repeating tasks and target counts work?
In the task editor, make a task repeat daily, weekly, monthly, or yearly, every 1 to 99 units. ![](img/icons/repeat.svg)
It comes back as *To do* each period, and it can end on a date or after a number of periods.
A **Check count** task with a target above 1 shows a count badge on its status button, like `1/3`.
A **Time spent**, **Amount (sum)**, or **Latest value** goal shows a meter and its progress on the row.

## What kinds of task goals are there?
Every goal keeps one number at or above a target (**At least**) or at or below a limit (**At most**).
**Check** is the default for a plain to-do that needs a single check.
The **Measure** picks how entries feed that number:
- **Check count:** adds one per check. A plain to-do needs one check, "Stretch 3 times a day" needs at least 3, and "At most 4 cups of coffee a day" allows 4.
- **Time spent:** sums logged durations, such as at least 3 hours in the gym a week.
- **Amount (sum):** sums numbers with a unit and up to 3 decimals, such as at most 1600 kcal a day.
- **Latest value:** records a direct measurement, such as a weight of at most 80 kg. The latest value carries into later periods until you log a new one.

**At most** goals need a due time or a recurrence so the period can close with a verdict.

## How do clicking a task and quick entry work?
Clicking a task's status button, or pressing `x` on a focused row, follows its measure:
- **Check count:** logs one check, or marks a completed single-check task not done with **Undo**.
- **Time spent**, **Amount (sum)**, or **Latest value:** opens quick entry beneath the row.

On a **Check count** task, open quick entry without logging in three ways:
- Long-press the status button on touch or desktop.
- Right-click the status button.
- Focus the task row and press `e`.

After logging a **Check count** entry, the toast offers **Details** and **Undo**.
Choose **Details** to edit that entry in quick entry—for example, to add time spent or a comment—without adding another check.
Quick entry also lists the current period's entries with **Edit** and **Remove** actions.

## How do I correct or add entries for an earlier period?
Open the task editor's **Status** tab to edit entries inline, remove one, or bulk-remove several with **Select**.
Choose **Add entry** to log with **When**, optional **Time spent**, or an unchecked time-only entry on a **Check count** task.
On a repeating task, use `‹` and `›` at the top of **Status** to step to any earlier period, and **Today** to return.
You can also open **History**, expand any past period, and choose **Edit entries** to open **Status** at that period.
Corrections work at any age. If saving changes a past verdict, ToDo's warns you first, and every change offers **Undo**.

## What happens when a task becomes overdue?
An open task is overdue once its due time passes. ![](img/icons/clock.svg)
The row shows its due text in orange, and the task stays open, so you can still tick it off.
With **When overdue** set to **Fail**, it becomes ![](img/icons/status-failed.svg) Failed instead.

## How do reminders work?
Reminders are off by default.
Turn on **Remind me when tasks come due** in [Settings, Reminders](https://todos.pellicciotta.com/#/settings?section=reminders), and allow notifications when your browser asks.
ToDo's notifies you while it is open in a browser tab.
A task with a date only reminds at 9:00 that day.
While you are connected, reminders also arrive with ToDo's closed, up to 1 hour before the task is due; the notification names the due time.
On an iPhone or iPad this needs ToDo's added to the Home Screen.

## How do I turn on voice input?
Voice input is off by default and stays on the device where you turn it on.
Turn on **Voice input** in [Settings, Voice input](https://todos.pellicciotta.com/#/settings?section=voice) and pick a **Language**; turning it on asks for nothing, and your browser asks for the microphone on first use.
Settings says when this device cannot use voice input: the browser does not support it, the page is not on a secure connection, the microphone is blocked, or you are offline.
While voice input is on and available, a microphone button sits at the end of the add field.
Press it and say your task, and your words fill the field after the text already there; the list filters as if you had typed them.
Press it again or press Escape to stop; one press listens for one phrase.
In English, trailing `list`, `due`, and `repeat` clauses turn into quick-add tags once you stop speaking.
For example, "Water plants list home due tomorrow at 9 a.m." becomes `Water plants [Home] [due: tomorrow 9am]`.
Other languages keep plain dictation, and clauses the app cannot read stay as spoken words.
Speech never adds a task: check the text and press **Add**.
Your browser may send what you say to its speech service.
Where your browser supports on-device speech, turn on **On this device only** so audio never leaves your device.
If the chosen language needs a language pack, choose **Download language** in Settings; once **Ready**, dictation works offline too.

## How does the daily email digest work?
The daily email digest is off by default and requires a connected account.
Turn on **Send a daily email digest** in [Settings, Daily email digest](https://todos.pellicciotta.com/#/settings?section=daily-digest).
Pick a **Send around** time (default `07:30`) and check your **Time zone**.
The service emails overdue tasks and tasks due today, tomorrow, and within 7 days, skipping empty days.
Mail arrives within an hour after your chosen time, and both settings sync across connected devices.

## How do I share a list?
Sharing needs a connection, so [connect](https://todos.pellicciotta.com/#/connect) first.
Open the list from [Lists](https://todos.pellicciotta.com/#/lists), choose ![the actions button](img/icons/more-vertical.svg) and then **Share list**, and enter an email address and a role.
Viewers can only look at the list, task editors can also work on its tasks, and editors can also edit the list.

## How do I see my tasks in Google Calendar or another calendar app?
Connect first, then choose **Create calendar link** under **Calendar feed** in [Settings](https://todos.pellicciotta.com/#/settings).
For one list, open it from [Lists](https://todos.pellicciotta.com/#/lists), choose ![the actions button](img/icons/more-vertical.svg) and then **Edit list** or **List details**.
Its **Calendar feed** section works the same way.
Choose **Copy link**, then subscribe to it in your calendar app:
- Google Calendar: on the web, choose **+** next to **Other calendars**, then **From URL**, and paste the link.
- Apple Calendar: choose **File**, then **New Calendar Subscription**.
- Outlook: choose **Add calendar**, then **Subscribe from web**.

The calendar shows tasks with a due date, and repeating tasks up to a year ahead.
It is read-only, and your calendar app decides how often it refreshes, which can take hours.
Anyone with the link can see these tasks, so **Reset link** if it leaks; the old link stops working.

## What happens when I delete a task or a list?
It goes to the ![](img/icons/bin.svg) [recycle bin](https://todos.pellicciotta.com/#/bin), where you can restore it for 30 days.
After 30 days, ToDo's deletes it for good.
Deleting a list never deletes its tasks.

## How do I install ToDo's on my phone or computer?
Use your browser's install option, such as **Install app** in the address bar menu, or **Add to Home Screen** on a phone.
The installed app starts and works without a network.

## How do I get a new version of the app?
When a new version is ready, the app offers an **Update** button.
Choose it to switch, so your open tabs never mix old and new versions.

## Which keyboard shortcuts can I use?
Single keys, such as `n` and `x`, work while you are not typing in a field.

| Keys                         | Where                             | What happens                                               |
|:-----------------------------|:----------------------------------|:-----------------------------------------------------------|
| `n` or `/`                   | Task views and Lists              | Jump to the search and add field.                          |
| `l`                          | Any screen                        | Jump to the find field of the sidebar, or open Lists.      |
| `Enter`                      | Search and add field              | Add the item while **Make Enter add** is on, else search.  |
| `Shift+Enter` or `Alt+Enter` | Search and add field              | Add the item.                                              |
| `x`                          | A focused task                    | Click its status button (log, uncheck, or quick entry).    |
| `e`                          | A focused Check count task        | Open quick entry without logging.                          |
| `Up` or `Down`               | Lists                             | Move to the previous or next list.                         |
| `Alt+Up` or `Alt+Down`       | A list, or a task in manual order | Move it up or down.                                        |
| `Alt+Home` or `Alt+End`      | A list, or a task in manual order | Move it to the top or bottom.                              |
| `Left` or `Right`            | Tabs of the task editor           | Switch to the next tab.                                    |
| `Escape`                     | Field, panel, dialog, or view     | Clear search, or close the panel, dialog, or utility view. |
| `Ctrl+Z` or `Cmd+Z`          | Any screen                        | Undo the newest change shown in a toast.                   |

## Where can I report a problem or suggest an idea?
Use the **Report a problem** link in [Application Info & Support](https://todos.pellicciotta.com/#/help?topic=info).
