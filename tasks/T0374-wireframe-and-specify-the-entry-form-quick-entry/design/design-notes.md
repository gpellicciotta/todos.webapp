# Entry Redesign: Design Notes
Agreed with the owner on 2026-12-06. Source for T0374 and T0375; the docs take it over.
The wireframe proposal is entry-proposal.html in this folder; proposal.js and proposal.css hold its screens.
To view it, build it inside a checkout, since it loads `../../src/css/style.css`:
`python -I {{this-folder}}/build.py docs/design/ui-wireframes.html {{this-folder}}/proposal.js {{this-folder}}/proposal.css docs/design/entry-proposal.local.html`.
`shots/` holds its states at 390 and 1280 px in the light theme.


## Types of Tasks
From a user-goal perspective, irrespective of whether a task is recurring or not:

1. A boolean "done or not done" task: "Pay Sam 50$ back by end of the week (possibly recurring: every week)"
   Possible actions and outcomes:
  - Mark done ("check") -> Completed
  - Mark not done ("uncheck") -> Ready
  - Cancel (he said he doesn't want the money back) -> Cancelled
  - Failed (not paid by end of the week)

2. A "spent so much time on something" task: "Do at least 80 minutes of sport by end of the week (possibly every week)"
   Possible actions and outcomes:
  - Log a certain time -> In Progress (and if over the goals -> Completed)
  - Unlog a previously logged time (e.g. to correct a mistake) -> Ready or In Progress again
  - Fail (to reach the goal by the end of the week)
  - Cancel (the series stops) 

3. A "done N times" task: "Go running 3 times a week"
   Possible actions and outcomes:
  - Log one more time, often with details (duration, distance, comment) -> In Progress, Completed at N
  - Unlog one of the times (wrong day, logged twice) -> Ready or In Progress again
  - Fix the details of one time ("that run was 9 km, not 12 km")
  - Log a time for an earlier day ("forgot Monday's run")
  - Fail (fewer than N by the end of the week)
  - Cancel

4. A "reach an amount" task: "Do 150 sit-ups a week", "Learn Italian 60 minutes a week"
   Possible actions and outcomes:
  - Log an amount, with a comment naming the part ("flashcards", "app lesson") -> In Progress, Completed at the target
  - Correct an amount or its comment ("17 should have been 15, and it was flashcards")
  - Unlog an amount -> Ready or In Progress again
  - Log an amount for an earlier day
  - Fail (target not reached by the end of the period)
  - Cancel

5. A "stay under a count" task: "At most 4 coffees a day", "At most 20 sick days a year"
   Possible actions and outcomes:
  - Add one, fast (one tap), sometimes several at once ("2 coffees") -> In Progress, Approaching from 80%
  - Add one with a comment ("Sore throat and coughing")
  - Remove one added by mistake
  - Add or remove one on an earlier day
  - Over the limit -> stays open, shows the overage; Failed at the period end
  - Within the limit at the period end -> Completed

6. A "stay under a budget of itemized amounts" task: "At most 1600 kcal a day", "At most 250 € of fines a year"
   Possible actions and outcomes:
  - Add an item: what (food and quantity, fine) and how much -> In Progress, Approaching from 80%
  - Add several items at once ("everything I ate today")
  - Change one item's quantity or amount, or remove it, without touching the others
  - Add a forgotten item to an earlier day ("yesterday's dessert"), or date it when it happened (the day of the fine)
  - See the items of a day or year with their total
  - Over the budget -> Failed at the period end; within it -> Completed

7. A "keep a value in range" task: "Stay at or under 78 kg", a running tally that must reach 26 this year
   Possible actions and outcomes:
  - Enter the current value (a reading); the latest one counts -> on track or not
  - Fix a mistyped value
  - Enter a value for an earlier date
  - See the trend over time
  - Verdict at the period end from the latest value, carried over when none was entered

8. A "just track, no goal" task: "Every glass I drink", "How I felt today"
   Possible actions and outcomes:
  - Add an entry (+1, an amount, or only a comment)
  - Correct or remove an entry, also on an earlier day
  - See totals and entries per day, week, or year
  - No real verdict; today this needs a fake limit such as "at most 10000"

9. A "period journal" task: "Stay social: contact someone 4 times a month", "One hobby project per week"
   Possible actions and outcomes:
  - Write what was done or planned this period, as text ("Called Guy", "This week: Todos")
  - Edit that text later, also for an earlier period
  - Usually combined with type 1 or 3 for the verdict

### What Real Use Shows
A review of one user's backup, summarized without its data:
- Most tasks are one-off to-dos; a few each are counts, amounts, budgets, readings, and untracked tallies.
- Time rides along with checks, and a second measure, such as a distance, hides in comments.
- Entries are often made later, in a batch: several items share one time.
- Some old food entries list many foods, so one food cannot be fixed alone.
- Comment-only entries record observations.
- One activity sometimes feeds several goals.
- Removing several entries happens one Undo at a time.

## Intended Usage
Current usage was shaped by what Counters and Todos could do, so these principles also steer the design:
- U1: Every task tracks time spent, whatever its goal.
- U2: Every past entry can be corrected, at any age, even when that changes a past verdict.
- U3: A first entry is as simple as possible, from the List and All tasks views.

The backup adds two more:
- U4: An entry is dated when it happened, since entries are often made later, in a batch.
- U5: One item is one entry (a food, a fine), so each can be corrected alone.

## Mental Model
The nine types reduce to three independent choices:
- **Measure:** what one entry adds; it alone decides how users enter.
- **Goal:** what the period's result must be; it decides only the verdict and the progress display.
- **Window:** one-off (with or without a due time) or recurring; it decides which period an entry joins.

### Measures
| Measure    | One entry                 | Period result             | Examples                        |
|------------|---------------------------|---------------------------|---------------------------------|
| Times      | counts once (a check)     | number of counted entries | Pay back, Run, Coffee, Sick day |
| Time spent | adds a duration           | sum of durations          | Sport, Italian                  |
| Amount     | adds a number with a unit | sum of the numbers        | kcal, €, sit-ups                |
| Reading    | states a value            | latest value, carried     | Weight, a running tally         |

Every entry has the same parts:
- When it happened (U4).
- The measure's value: typed, except for Times, where it counts by default.
  An entry that doesn't count holds only time or a comment, such as work on a to-do.
  Only the Status tab's Add entry form offers that choice.
- Time spent, optional, on every measure except Time spent, where it is the value (U1).
- A comment, optional.

So a Time spent task asks for time only, with no check or amount.

### Goals
| Goal     | Completed                                                              | Failed                         | Otherwise   |
|----------|------------------------------------------------------------------------|--------------------------------|-------------|
| At least | when the result reaches the target                                     | at the period end, short of it | In progress |
| At most  | at the period end, within the limit                                    | at the period end, over it     | In progress |
| None     | at each period end when recurring; when the user marks it when one-off | never                          | In progress |

- Ready means no entries yet; Cancelled is always a manual choice.
- "At least" a target of 1 Times is a plain to-do: its click toggles done and not done.

### The Nine Types in These Terms
| Type                  | Measure                           | Goal                |
|-----------------------|-----------------------------------|---------------------|
| 1. Done or not done   | Times                             | At least 1          |
| 2. Time spent         | Time spent                        | At least T          |
| 3. Done N times       | Times                             | At least N          |
| 4. Reach an amount    | Amount, or Time spent for minutes | At least T          |
| 5. Stay under a count | Times                             | At most N           |
| 6. Itemized budget    | Amount                            | At most T           |
| 7. Value in range     | Reading                           | At least or at most |
| 8. Just track         | Times or Amount                   | None                |
| 9. Period journal     | Times, with comments              | At least N or none  |

### Times Versus Adding 1 to a Sum
The totals are the same; the difference is that Times counts entries, while Amount sums their values:
- Each time is its own entry, so it has its own date, time spent, and comment, and is removed alone.
  "2 coffees" are two entries; removing one leaves one.
- Its value is known in advance, so one click logs it.
- It has no unit or decimals to set up.

Use Times for anything done in whole units, and Amount when entries differ in size or carry a unit.

### Decisions
- **[Decided]** A click on a done "at least 1" Times task unchecks it, with an Undo toast.
- **[Decided]** Count tasks that only ever add 1, such as a coffee count, become Times goals.
- **[Decided]** Time is entered by hand; no timer for now.
- **[Decided]** A Time spent task asks for time only.
- **[Decided]** Server changes are drafted after this design session.
- **[Decided]** A recurring task without a goal completes each period at its end, like a reading within range.

## UI/UX Proposal
Wireframes: entry-proposal.html in this folder, example data.

### One Entries Panel, Three Places
One component shows a period's progress, an add row, and its entries with edit and remove.
It appears in three places:
- The quick entry pop-up under a row: the current period.
- The editor's Status tab: any period, with ‹ › navigation.
- History: each occurrence links to "Edit entries", which opens Status at that period.

### First Entry from the Row (U3)
The status button's click depends on the measure only:

| Measure     | Click                                                 | After                           |
|-------------|-------------------------------------------------------|---------------------------------|
| Times       | Logs one; on a done "at least 1" task, unchecks       | Toast: Undo · Details           |
| Time spent  | Opens quick entry: hours and minutes, comment         | Enter logs, Undo toast          |
| Amount      | Opens quick entry: amount, comment                    | Enter logs, Undo toast          |
| Amount kcal | Opens quick entry with the food parts                 | Enter logs one item, closes     |
| Reading     | Opens quick entry: last value prefilled and selected  | Enter logs, Undo toast          |

On Times tasks, quick entry also opens without logging first:
- Details on the toast opens it on the entry just made, to add time or a comment.
- Right-click or long-press on the status button opens it; so does a key on a focused row.
- **[Decided]** These three ways are enough; Help documents them.

Quick entry on a wide screen: labels on one line, fields and Log on the next.
```
Log for Sport: Run                                                 [x]
Time spent            Comment
[  1] h [ 10] min     [ 12km                                    ]  [Log]
────────────────────────────────────────────────────────────────────────
This week · 2 of 3
Mon 1, 14:45   ✓ 1 h 10 min   12km                            [✎] [🗑]
Wed 3, 14:04   ✓ 53 min       9km                             [✎] [🗑]
```
The other measures follow the same two lines:
```
Amount     Comment                                                  
[   30]    [ Sit-ups felt difficult                         ]  [Log]

Weight        Comment
[ 78.5] kg    [                                              ]  [Log]

Food                                    Quantity
[ Potatoes, 100g baked              ]   [  1.5]  1.5 × 122 kcal = 183 kcal  [Log]
```
- On a phone, a number shares its line with its label, as Time spent does; Comment and Food take the full width.
- Quick entry holds only what most entries need: the measure's value and a comment.
  - Times: an entry always counts; Time spent is its value field.
  - Time spent: hours and minutes.
  - Amount and Reading: the number only, no Time spent.
  - Food: Food and Quantity only, no comment; the food text becomes the comment.
- Log stays disabled until the value is filled in: no entry with only a comment from quick entry.
  The Status Add entry form allows one, such as an observation on an Amount task.
- The entry is dated now.
- Below: the current period's entries, with edit and remove; they replace a Recent list.
- The Status tab's Add entry form holds the rest (U1, U4):
  - Time spent on any measure.
  - When: a date and time in any period.
  - On Times tasks, a check box, off for time-only work such as a report draft.
    It reads "Counts as done" on an "at least 1" task, and "Counts as one" on any other.
- **[Decided]** No Count it box, When control, or Recent chips in quick entry: they cost room and distract.

### One Entry Form
Quick entry, Add entry in Status, and editing an entry anywhere use one form:
- Narrow (a phone, the editor panel): a number, Time spent, or When shares its line with its label.
  Food and Comment take the full width.
- Wide (from 36rem of form width): labels on one line, fields and buttons on the next.
- Log, or Cancel and Save, end at the right edge.
- Status adds When, the Times check box, and Time spent on any measure; quick entry leaves them out.
- Editing shows the same fields as adding, filled in, with Cancel and Save where Log sits.
- Add entry in Status is the quick entry box, titled "Add entry" or "Add entry on {{period}}", with a close button.
- **[Decided]** The check box has no hint line; "Counts as done" off says enough, and saves a line.

### Corrections (U2)
The Status tab moves between periods:
```
‹  Thu 3 Dec  ›                                   [Today]
2,282 of 1,600 kcal · Failed          [■■■■■■■■■■■■■■■■!]
[+ Add entry on Thu 3 Dec]
22:46  Banana · 1 × large            105 kcal  [✎] [🗑]
22:46  Bread · 8 × slice              640 kcal  [✎] [🗑]
```
- ✎ turns an entry into the entry form, filled in; Enter saves.
- ✎ on a food entry fills the food parts from its stored food values, with the kcal sum.
- **[Decided]** No "Total" line under the entries: the progress box already shows the period's total.
- **[Decided]** A past period's title shows only its date, such as "Mon 16 Nov", so it keeps one line beside Today.
- **[Decided]** In History, Edit entries is a quiet button beside the fold's first group title, not a line of its own.
- A save that changes a verdict says so first, such as "This changes Thu 3 Dec from Failed to Completed."
- Each save and removal shows an Undo toast.
- Remove selected handles several entries at once, instead of 9 undos in a row.
- Quick entry edits the current period only, with its own fields; Status edits any period.
  A quick entry edit uses quick entry's layout, with Cancel and Save where Log sits.
  It says that the date and the check box are in Status.

### Status Actions
Actions that no entry derives sit under the progress box:
- Times, at least 1: Mark started and Check off; once done, Mark not done.
- Times, at least N: Log one. The checks stepper goes, since Remove on an entry replaces its minus.
- No goal, one-off: Mark completed; once completed, Reopen.
- A failed one-off: Reopen.
- "Check off previous period" goes: ‹ and Add entry on that period replace it.
- Cancel stays in the Danger zone.

### Food Entry (Type 6, U5)
- One Food field picks food and unit together: "pota" lists "Potatoes, 100g baked · 122 kcal", one line per unit.
- Quantity and the kcal sum, then a plain Log logs that one food: kcal as amount, "Croissant · 2 × 1 piece" as comment.
  The separate Add step goes, and so does the "Enter logs it, then picks the next food" hint.
- No "From food catalogue" heading or band, in quick entry or in Status.
- A plain number in Food offers "250 kcal as a plain amount", so no separate amount field.
- **[Decided]** Quick entry closes after Log, for food as for every measure.
- Each food entry stores what it needs to be edited later, apart from the catalogue:
  the food, the unit, the unit's kcal, and the quantity, such as Potatoes, 100g baked, 122 kcal, 1.5.
- Editing a food entry in Status reopens the picker from those stored values, with the kcal sum.
  - The quantity always changes, from the stored unit kcal, even after the food left the catalogue.
  - Another food or unit comes from the current catalogue.
  - An entry without food values, such as an old merged one, edits as a plain kcal amount and a comment.
- Status's Add entry uses the same food parts, so it has no separate Amount (kcal) field.

### Changes Outside the Webapp
- **[Decided]** Server: drop the 7-day late-event limit for `log` and `undo-log` completely (U2); the client's 24-hour grace rule goes too.
- Server: a goal of None, replacing "at most 10000"; this amends ADR-0006.
  It needs a user event that marks the task Completed, since no result completes it.
  **[Decided]** Its event name and Reopen behavior are decided later; Mark completed waits for it.
- **[Decided]** No `edit-log` event: an edit posts a new `log` at the original time, then an `undo-log` of the old one.
- Migration: amount goals that only ever add 1, such as a coffee count, become Times goals.
- Migration: amount goals in minutes, such as a language-lesson task, become Time spent goals.
- **[Decided]** A task with human preview makes the complete migration list; a coffee count, Italian, Walking, and Sport 30/day start it.
- Server: a log entry carries optional food values: food name, unit name, unit kcal, and quantity.
  The comment stays the readable text; the values make the entry editable without the catalogue.
  **[Decided]** Exactly these four values.
- Migration: old food entries with one food, such as "Croissant · 2 × 1 piece" at 460 kcal, get food values.
  The unit kcal follows from amount ÷ quantity; merged entries with several foods keep only amount and comment.

## Minor notes
- **[Decided]** Remove the unused per-unit "description" field from the food JSON.
- **[Decided]** Accepted on 2026-12-06: the plain-number Food shortcut, removing the stepper and Check off previous period, and time-only Times entries from Status only.
- **[Decided]** The design is done; the docs take it over, and this file goes away afterwards.
