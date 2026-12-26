# UI Design
Screens, navigation, and key flows of the ToDo's web app.
It implements [requirements.md](../requirements.md), citing requirement identifiers such as `LV-7`.
The [visual-style-guide.md](visual-style-guide.md) defines the look; this document defines structure and behavior.

---

## Design Principles
- Content first: task descriptions carry the screen; chrome stays quiet and monochrome.
- Instant: one-field local edits save on change, easy to revert, without spinners; see [Form Commit Controls](#form-commit-controls).
- Same app in both modes: connected mode adds controls but never moves or renames existing ones.
- Forgiving: deletions go to the recycle bin, and a toast offers Undo.
- Honest sync: the sync indicator always tells whether data is only local, pending, or synced.
- Quiet chrome: the account, Stats, Recycle bin, Settings, and Help sit behind the user button, since they are needed only now and then.
- Keyboard and touch parity: every drag keeps a keyboard alternative, with no visible button required.
  Every hover or shortcut action stays reachable by a visible control.

---

## Layout and Navigation

### Breakpoints
- Compact layout below 64rem (1024 px): one column, a top bar, and a bottom navigation bar.
- Wide layout from 64rem: a left sidebar, the main column, and an optional editor panel on the right.
- The editor panel holds the task editor, the list editor, or the view options, never two at once.
- The main column caps its width, so task rows stay readable on 1440 px screens.

### Compact Layout
```text
+--------------------------------------+
| [#] Title                      (o)   |  top bar
+--------------------------------------+
| ( ) Buy paint            Tomorrow    |
| (/) Call plumber         Overdue  !  |  task rows
| ( ) Book flights                     |
|                                      |
+--------------------------------------+
| [Search or add a task..........] [+] |  add bar
+--------------------------------------+
| Tasks                    Lists       |  bottom navigation
+--------------------------------------+
```
- `[#]` marks the app icon before the view title, and `[=]` the nav toggle, shown from 64rem.

### Wide Layout
```text
+--------------+-------------------------------+---------------------+
| [=] [#] All tasks                   [...] (o)| Task, list, or view |
|              +-------------------------------+ Description         |
| All tasks 24 | ( ) Buy paint      Tomorrow   | Status              |
| Lists        | (/) Call plumber   Overdue !  | Due time            |
|  Home     8  | ( ) Book flights              | Lists               |
|  Work    12  |                               | Notes               |
|              +-------------------------------+                     |
|              | [Search or add a task...] [+] |                     |
|              | 24 tasks                      |                     |
+--------------+-------------------------------+---------------------+
```

### Resizable Side Columns
- From 64rem, a separator sits on the sidebar's right edge and on the editor panel's left edge; compact layouts have none.
- Each is `role="separator"` with `aria-orientation="vertical"` and pixel `aria-valuenow`, `aria-valuemin`, and `aria-valuemax`.
- The names are "Resize lists sidebar" and "Resize task editor"; the hit area is 8 px with the resize cursor.
- A 2 px line in the focus color shows on hover, focus, and drag.
- Limits: sidebar 12rem to 24rem, editor 20rem to 40rem, and the main column keeps at least 24rem.
- A window resize or an opening editor clamps the shown widths; the sidebar yields first.
- **[Decided]** The editor's limits count the sidebar as shown: the measured icon rail, or nothing while hidden.
  A nav toggle step reclamps the shown widths, and reopening the sidebar yields first as on a window resize.
  Reason: at 1100 px with a 16rem sidebar, the rail would otherwise stop the editor at 28.75rem instead of 40rem.
- The chosen widths stay as they are, so widening the window or closing the editor restores them; only a drag or key step changes them.
- Below 64rem the width tokens are cleared on the app root, so the compact layout and the popovers keep their defaults.
- Pointer drag updates every animation frame; arrow keys step 1rem; Home and End jump to the limits.
- Double-click or Enter restores the default of 16rem or 25rem.
- The widths apply as `--width-sidebar` and `--width-side-panel` on the app root, so the vendored shell.css stays unchanged.
- They persist per device in `todos.view.panels` as `{sidebar, editor}` in rem, saved when a drag or key step ends (`SYN-13` keeps them local).

### Navigation Rules
- Destinations: All tasks, Lists, each single list, Stats, Recycle bin, Settings, and Help.
- The compact bottom bar holds Tasks and Lists; the wide sidebar holds the same plus every list.
- The sidebar lists each list with its open task count.
- **[Decided]** The Sidebar setting can hide lists without ready or in-progress tasks (`LST-16`).
  The current list remains visible; a list returns when it gains an open task.
  Find still includes hidden lists, and the Lists screen always shows every list.
  A muted line after the rows reads "1 list hidden" or "3 lists hidden"; zero hides the line.
  It has no creation action; lists are added from the Search or add a list bar of the Lists screen.
- From 12 lists the sidebar gains a find field and scrolls only its lists; see [Sidebar With Many Lists](#sidebar-with-many-lists).
- From 64rem the nav toggle collapses the sidebar to an icon rail or hides it; see [Nav Toggle and Icon Rail](#nav-toggle-and-icon-rail).
- Recycle bin and Settings sit in the user menu, so many lists never push them out of sight.
- **[Decided]** Routes use the URL hash, such as `#/lists/{{list-id}}`, since GitHub Pages has no route rewrites.
- Back and forward buttons move between routes; opening the task editor adds a route.
- Each route restores its scroll position, filters, and sort (`TV-12`).

### Sidebar With Many Lists
Wireframes: [Lists with many lists](../design/ui-wireframes.html#lists-many) and [Finding a list](../design/ui-wireframes.html#lists-find).

The wide sidebar must stay usable from 12 lists up to 500.
The [Lists Overview](#lists-overview) section decides finding, ordering, and rendering for both surfaces.
- **[Decided]** Only the lists scroll: All tasks, Lists, and the find field stay fixed above them.
  The rows take the rest of the height with a thin scrollbar.
  `overscroll-behavior: contain` keeps the page still at the ends.
  Reason: All tasks, Lists, and Find stay in reach at any scroll depth.
- **[Decided]** The current list stays in view.
  A route to a list scrolls its row to the nearest edge, only when the row is out of view.
  A count update never moves the scroll; the scroll position survives route changes, since one DOM holds the sidebar.
- **[Decided]** The find field shows from 12 lists, or while it holds text; fewer lists need no extra chrome.
  Reason: 12 rows of 40 px with 4 px gaps fill about half of a 900 px high sidebar.
- **[Decided]** The sidebar field is a quick jump: it matches names only and keeps the manual order.
  It counts matches at its end, such as "4 of 124".
  Enter or a click on a result opens that list and clears the field; Escape clears it; Down moves into the first row.
  The field is empty again on each start, like the add bar's search text.
  The rows filter and the count updates once typing pauses for 150 ms; the polite live region then announces "4 of 124 lists match." or "No list matches.".
- **[Decided]** The `l` key focuses the sidebar field outside text fields (`LST-15`).
  Where there is no field to focus, below 12 lists or on a compact layout, it opens the Lists screen instead.
  The FAQ of the Help screen lists it.
- **[Decided]** The list rows are one tab stop with a roving `tabindex`: the last focused row, else the current list, else the first shown row.
  Up, Down, Home, End, PageUp, and PageDown move between the shown rows and stop at the ends; a Page key moves one region height.
  Alt+Up and Alt+Down keep moving the list, and Alt+Home and Alt+End move it to an end (`LST-8`, `LST-13`).
- **[Decided]** No match leaves the muted line "No list matches." and no creation action.
  The Lists screen offers Add in its search bar.
- **[Decided]** Rows stay 40 px with 4 px gaps, and the sidebar has no density option.
  A long name ends in an ellipsis and the link's `title` holds the full name.
- **[Decided]** The sidebar always follows the manual order (`LST-8`); the sort of the Lists screen never changes it.
- **[Decided]** One flat list: no pinned, favorite, or collapsible groups.
  Reason: manual order already pins, since Move to top puts a list first.
  A group flag would be one more value to sync beside the order.
- A count of 0 shows nothing, and 1000 or more reads "999+".
  The visually hidden text keeps the exact number.
- The sidebar patches rows by list identifier instead of rebuilding them.
  Focus, scroll, and the find text survive a count change.
  A renamed list updates its label and `title` in place; a deleted list drops its row; a new list joins at its place in the order.
- The scroll region is `.sidebar__scroll` inside `.app__sidebar`; the sidebar itself never scrolls.

### Nav Toggle and Icon Rail
Wireframe: [Nav rail](../design/ui-wireframes.html#nav-rail), with the rail and the hidden state.
The top bar opens with the `app__nav-toggle` of support.webapp, drawing the `icon-nav-collapse`, `icon-nav-hide`, `icon-nav-menu`, or `icon-nav-close` glyph of its next step.
The vendored [app-nav.js](../../src/vendor/design/js/app-nav.js) drives it; the sidebar is its `id="app-nav"` popover.
- **[Decided]** From 64rem each press cycles the sidebar through open, an icon rail, and hidden.
  The toggle's name names the next step: "Collapse navigation", "Hide navigation", then "Show navigation".
  `aria-expanded` is true only while the sidebar is open.
- **[Decided]** Below 64rem the bottom bar navigates, so shell.css hides the toggle and the compact layout stays as it is.
- **[Decided]** The rail shows each list as a monogram: the first character of its name, uppercased, in an icon-sized tile.
  The tile sits in the glyph column on the sunken ground; the current list takes the signal color, like the icons.
  A character is a grapheme, so an accented letter or a whole emoji stays together.
  Rejected: clipping list rows to nothing, which leaves a rail of two links and no lists.
  Rejected: one list icon per row, which makes every row look the same.
- **[Decided]** The open sidebar keeps its look; the monogram shows only in the rail.
- **[Decided]** The rail clips the labels and counts, which stay in the links' accessible names.
  Every sidebar link carries a `title`, so a hover names the list.
  Arrow, Home, End, Page, and Alt keys work in the rail as in the open sidebar.
- **[Decided]** The rail hides the find field, its no-match line, and the sidebar separator; entering it clears the find text.
  `l` then opens the Lists screen, as it does wherever the field is out of view.
- **[Decided]** The hidden state gives the main column the full width; the next press opens the sidebar again.
- **[Decided]** The wide state persists per device in `todos.view.nav` (`SYN-13` keeps it local); a new device starts open.

### App Shell
[app.js](../../src/js/app.js), [router.js](../../src/js/ui/router.js), and [layout.js](../../src/js/ui/layout.js) build the shell.
The vendored [shell.css](../../src/vendor/design/css/shell.css) places its areas, as ADR-0004 of support.webapp defines.
One DOM holds both layouts; [views.css](../../src/css/views.css) fills the main area with the row views and their add block.
Those views are All tasks, a list, Lists, and Recycle bin.
Settings and the Sync log stay in a centered `--width-main` column.
- **[Decided]** The shell runs in the main scroll mode, `app--scroll-main`, with every area of the todos setup.
  A skip link opens the page; it focuses the main column without changing the route.
- The action bar holds the add block of the task views; it joins the page only while a view puts content in it.
- The overlay layer holds the toast region.
- The top bar holds the nav toggle from 64rem, the app icon, the route title, and the account button.
  The 32 px app icon comes right before the title, on its center line, on every view and width (T0456).
  It is a mark with an empty `alt`, outside the `h1`, and not a link.
  A long title truncates before any top bar button moves.
  On All tasks, a list, the Food catalogue, and the Recycle bin, it also holds the view actions button, a vertical three-dot icon button before the account button.
  On Stats, the button shows only while the overview has no column headers; see [Stats](#stats).
  The inbox bell and the sync indicator precede it.
- The wide layout shows the title above the main column, with the user button at its right end.
- **[Decided]** The menu of the current view sits in the top bar at every width, as in the Google Cloud console.
  The button is named "All tasks actions" or "{{list}} actions" and opens the same menu as before.
  Lists, Settings, and Sync log have no actions, so the button is hidden.
  **[Decided]** The Recycle bin has the menu "Recycle bin actions", which holds Empty recycle bin; see [Recycle Bin](#recycle-bin).
  Rejected: a toolbar button, which put the one destructive action of the whole bin beside Restore and Delete of a selection and invited a mis-tap.
  Phones show it in the same place, where it is easy to find; a view header with nothing else to show takes no row.
- The sync indicator sits beside the user button, before the inbox bell; see Sync Indicator below.
- **[Decided]** Mouse hover and keyboard focus name each icon button and the floating button in a label tooltip.
  The shell attaches the vendored `attachLabelTooltips` once, so controls that views add later need no setup.
  The tooltip shows the accessible name and stays `aria-hidden`; Escape closes it.
  A control whose `title` holds a hint beyond its name keeps that title and skips the tooltip.
  Examples: the task status buttons, the Add button, and the task editor's status buttons.
  The inbox bell carries no `title`, which would only repeat its name.
  Rail entries get their tooltips from the nav toggle's controller instead.
  Rejected: native `title` hints on every icon button, which wait a second and never show on focus.
- A session banner above the view offers Sign in while the session expired.
- The main column scrolls; the bars and the sidebar stay in place.
- [user-menu.js](../../src/js/ui/user-menu.js) builds the user menu; see User Menu below.
- [inbox.js](../../src/js/ui/inbox.js) builds the inbox bell and the broadcast banners; see Inbox below.
- Each route renders an empty `[data-view]` element, such as `data-view="tasks"`, in the main column.
  List views also carry `data-list-id`; the screen tasks fill these views.
  [all-tasks.js](../../src/js/views/all-tasks.js) fills `tasks`, [lists.js](../../src/js/views/lists.js) `lists`,
  [recycle-bin.js](../../src/js/views/recycle-bin.js) `bin`, [settings.js](../../src/js/views/settings.js) `settings`,
  and [sync-log.js](../../src/js/views/sync-log.js) `sync-log`.
- A banner area above the view holds lasting notices, such as a newer version in another tab with Reload.
  Its slots hide while empty, so the area takes no room without a banner.
- Moving to another view moves focus to the main column, which the route title labels.
- **[Decided]** A view shows only once its screen has its first data, so no empty state, note, or toolbar precedes it.
  Rejected: keeping the previous view, which would sit under the next view's title.
  - Until then the main column stays blank, and the view's add bar and actions button wait with it.
  - After 300 ms, a pulsing skeleton of the view and a hidden "Loading…" status show; see [Loading Skeletons](#loading-skeletons).
  - They go when the view shows, or when another route replaces it, which never waits.
  - Server reads wait at most 5 seconds; then local data shows, and a late reply updates it in place.
  - Stats waits for the occurrence reads, Settings for the calendar link, and Inbox for its first fetch.
  - An Inbox without an answer after 5 seconds shows "Loading notifications…" instead of its empty state.
  - Help shows at once, with its per-card loading states.
  - Scroll restore and focus moves follow the reveal; focus that the user moved while waiting stays there.
- Views: `tasks`, `lists`, `list`, `bin`, `settings`, and `sync-log`.
- The `[data-editor-slot]` element names the open editor in `data-editor`: `task`, `list`, or empty.
  [editor-panel.js](../../src/js/views/editor-panel.js) mounts the editor of the route and unhides the slot once it is ready.
  The slot is the shell's side panel: a full-window sheet in compact layouts, the right column in wide ones.
  An editor not built yet leaves the slot hidden, until its skeleton shows.
- A panel appears only once filled from local data and server reads, so it never shows placeholder or late content.
  - This covers the task, list, food, and view options panels, with the list's Sharing and Calendar feed sections.
  - A panel not ready after 300 ms shows a pulsing skeleton of the panel and a hidden "Loading…" status.
    See [Loading Skeletons](#loading-skeletons).
  - While switching editors the previous panel stays, inert, until that skeleton takes its place.
  - Server reads wait at most 5 seconds; then local data shows, and a late reply updates it in place.
  - A navigation or Close before then discards the pending editor.
  - Initial focus and scrolling follow the reveal; focus that the user moved while waiting stays there.
- Editor routes keep their view, so opening an editor keeps the view's scroll and state.
- Scroll positions and a memory object are kept per view, for the session; it keeps the search text.
- Filters, grouping, and sort persist in `localStorage`, such as `todos.view.tasks`, or `todos.view.list.{{list-id}}` for a list (`TV-12`).
  [preferences.js](../../src/js/core/preferences.js) reads and writes these keys; blocked storage falls back to defaults.
- While connected, some settings follow the account through the service's user settings routes (`SYN-13`).
  - Synced: view options, Lists sort, list order, Make Enter add, sidebar visibility, foods, daily email digest, and account timezone.
  - Kept on the device: the theme, the server URL, the panel widths, the sidebar state, reminders, and voice input with its language.
  - Each setting merges by edit time, so the latest change wins, also after an offline period.
  - [settings.js](../../src/js/sync/settings.js) runs in each sync run, after the feed pull.
  - A download redraws the screens that show the setting at once.
  - Local mode never calls the routes, and disconnecting keeps the current settings on the device.
- The page title reads "{{route title}} · ToDo's"; a list route shows the list name.
- On start the app opens the store, purges expired bin entries, then starts the overdue timer.
  The timer's first run expires overdue tasks: `fail` tasks below target turn `failed`.
  "At most" tasks get their verdict at their due time: `completed` within the limit, else `failed`.
  A Latest value goal without any value, its own or carried, ends `failed`.
- A start-up failure replaces the view with an error banner asking for a reload.
- The theme follows the system unless `localStorage` holds `todos.theme` as `light` or `dark`, plain or as JSON.
  Settings stores it plain, and choosing System removes the key.
  The vendored `theme-boot.js` loads as a classic script in the head and applies a plain value before first paint.
  It sets `data-theme` on `<html>` and the `color-scheme` meta, which defaults to `light dark`.
  The app then applies the stored theme again, reading the older JSON form too.
  A stored theme also sets every `theme-color` meta, so the browser bar matches it.
  A theme chosen in Settings updates `data-theme`, the `color-scheme` meta, and the `theme-color` metas at once.

### User Menu
Wireframe: [User menu](../design/ui-wireframes.html#user-menu).

- **[Decided]** The user menu is the vendored account menu of support.webapp, a menu button with a `.menu` panel.
- A circular account button ends the top bar in both layouts; it is at least 44 px wide.
- Local mode: the button shows a person icon, hovering shows "Local User", and so does its accessible name.
- Connected: the button shows the account's initials in an avatar, such as JD.
  Hovering shows the account name, or the email without one.
- Click, Enter, Space, or ArrowDown open the menu at its first item.
  The menu hangs under the button, its end edge lined up with the button's.
- ArrowUp and ArrowDown move between the items; Escape, an outside click, Tab, or choosing an item closes the menu.
- The menu shows the user name, then connection state, Stats, Recycle bin, Settings, and Help with icons.
- An administrator also sees Admin Console, with the `admin` shield icon, directly above Help (`CON-15`).
  - It links to `/admin/` on the account's server, outside the app's routes, so it is never the current item.
  - The session keeps the role from the `realms` of `GET /api/users/me`; `admin` marks an administrator.
  - A session saved without the role reads the account once, on the next sync; until then it shows no item.
  - Local mode shows no item and sends no request.
  - An expired session keeps the item, since the Admin Console has its own sign-in.
  - The item appears once the session learns the role and goes on disconnect, without a reload.
  - It only hides a link: the server checks the role on every admin endpoint.
- The state item reads "Local only", "Connected", or "Sign in needed" (`CON-13`) and opens Settings at the Connection section.
  The item of the current route is marked; Settings is current on `#/settings` and `#/connect`, Stats on `#/stats`, and Help on `#/help`.
- Expired session: the menu says Sign in needed; the Sign in button sits in the session banner (see Sync Indicator).
- Local mode has no Sign in text on the page (`LOC-1`); Sign in stays reachable from Settings and the empty states.
- The menu reads the session each time it opens and when the session changes.

### Inbox
- The bell, the view's rows, and the banner come from the vendored package: `createUnreadButton`, `createInbox`, and `attachNotices`.
- Connected only: a bell icon link sits before the user button, at least 44 px wide, named "Inbox" (`NTF-1`, `NTF-2`).
  Local mode and an expired session show no bell and send no request (`LOC-1`, `LOC-3`).
- Unread notifications show their count in a badge on the bell, capped at "99+"; the accessible name reads "Inbox, 3 unread".
- The bell opens the inbox view, `#/inbox`, titled "Inbox" in the top bar; the bell is the current page there.
  The view has no sidebar or bottom-bar destination; the bell and "View all N alerts" lead to it.
  Without a connection, `#/inbox` opens All tasks instead and sends no request.
- The view fills the main column, at most `--width-main` wide, with no heading of its own, since the top bar names it.
  An unread and total summary opens it, such as "2 unread · 3 total".
- A toolbar follows and stays at the top of the main column while the rows scroll, with 1rem under its controls.
  It holds Select all and the selected count, such as "0 selected".
  With rows checked, Mark read and Discard show at its end; on a phone they take a line of their own.
  They end at the rows' content edge, as Select all lines up with the row checkboxes.
- Rows follow, most recent first; each shows its title, type and Unread badges, message, and a relative time chip.
  Wide, each notification is a card of its own; on a phone, the rows share one card.
  The chip's tooltip holds the full time in the device timezone.
- A row offers only Open, for a safe action link (`NTF-7`); unread rows carry a signal edge.
  Open opens a new tab without access to the app; a link to a view of the app opens in place (`NTF-8`).
- Row checkboxes and Select all choose rows for the toolbar's Mark read and Discard; rows have no buttons of their own.
  Mark read sends one request per checked unread notification, and Discard one per checked notification.
  Discard with every row checked clears the inbox in one request; the view has no Discard all or Clear selection.
- An empty inbox reads "No notifications"; the toolbar hides with the rows.
  An unreachable service adds "Offline. Showing the last inbox." under the summary (`NTF-6`).
- A change the service does not accept leaves the view as it was and shows a toast, "The service could not be reached. Try again."
  A bulk action shows one toast, and keeps the changes the service accepted.
- An unread notification marked as a banner also shows a banner, in the broadcast bar under the top bar (`NTF-3`).
  The bar spans the whole screen, above the sidebar and the main column, and shows only while it holds a banner.
  The banner sits inset in the bar: wide, its colored edge meets the current nav item's bar, and its icon the nav glyphs.
  On a phone, the banner lines up with the top bar's app icon and the content.
  Session banners and app notices stay above the main column.
- Only one banner shows at a time: the most severe, then the newest. Dismissing it shows the next.
  It holds the title, the message, Open for a safe link, and Dismiss, which marks the notification read.
  With more than one, its "View all N alerts" link opens the inbox view.
  A newly shown banner is announced through the polite live region once; an error banner is an alert.

Wireframes: [Inbox](../design/ui-wireframes.html#inbox) and [Broadcast banners](../design/ui-wireframes.html#broadcast-banners).

### Invitation
- [invitation.js](../../src/js/views/invitation.js) builds `#/invitations/{{request-id}}?otp={{code}}`, the page an invitation email opens (`SHR-10`).
- One card titled "Join “{{list}}”" names who shares the list and the role with its one-line explanation.
  It reads them from the service with the code alone, so it works before a sign-in and in local mode.
- **[Decided]** Opening the page never answers, since mail scanners open links too; only Accept and Deny do.
- Connected as the invited account, it offers Deny and Accept.
- Without a live session, it offers Deny and Sign in to accept, and says that signing in connects the device.
  Auth returns to `#/connect` as always; the session then shows the invitation instead of Settings (`SHR-11`).
  The page shows Signing in… and any sign-in problem in place.
- Connected as another account, it names both addresses and links to Settings, where Disconnect is.
  It offers no direct switch, since a switch without Disconnect would mix the data of two accounts.
- Accept syncs and opens the list. When the sync takes over 5 seconds, a link to Lists shows, and the list still opens once it arrives.
- Deny reads "Invitation denied" and links to All tasks.
- Answering, or finding the invitation closed, loads the inbox again, so its notification goes away at once (`SHR-13`).
- An answered, cancelled, expired, or unknown invitation reads "This invitation is no longer open".
- An unreachable service offers Try again, and a failed answer keeps the invitation open.
- The title takes the focus after an answer; problems show in a status region.

Wireframes: [Invitation](../design/ui-wireframes.html#invitation).

### Routes
- `#/tasks`: all tasks.
- `#/tasks/{{task-id}}`: all tasks with the task editor open.
- `#/tasks/view-options`: all tasks with the view options open.
- `#/lists`: lists overview.
- `#/lists/{{list-id}}`: one list.
- `#/lists/{{list-id}}/tasks/{{task-id}}`: one list with the task editor open.
- `#/lists/{{list-id}}/edit`: one list with the list editor open.
- `#/lists/{{list-id}}/view-options`: one list with the view options open.
- `#/lists/new`: the list editor for a new list.
- `#/bin`: recycle bin.
- `#/stats`: the Stats overview of recurring tasks.
- `#/stats/{{task-id}}`: one recurring task's stats.
- `#/foods`: Foods screen.
- `#/foods/new`: Foods with the new food editor open.
- `#/foods/{{food-id}}`: Foods with that food's editor open.
- `#/settings`: settings.
- `#/settings/sync-log`: sync log.
- `#/inbox`: the inbox, while connected; otherwise All tasks.
- `#/invitations/{{request-id}}?otp={{code}}`: an invitation to a shared list; see Invitation above.
- `#/connect`: alias of the Auth return and of every link that connects.
  It renders Settings, scrolls the Connection section into view, focuses its heading, and replaces the address with `#/settings`.
  The shell captures the Auth code from `#/connect?...` before routing.

An unknown route or identifier opens All tasks with a toast naming the missing item.
- An unknown route toast reads "Nothing found at #/{{route}}. Showing All tasks."
- A missing or deleted list reads "That list was not found. Showing All tasks."
- The shell checks list identifiers; the editor tasks check task identifiers.
- An unknown task reads "That task was not found." and closes the editor.
- An unknown food reads "That food was not found." and closes the editor on the Foods screen.

---

## Shared Components

### Task Row
Wireframes: [All tasks](../design/ui-wireframes.html#all-tasks), [List](../design/ui-wireframes.html#list), and [Row clicks](../design/ui-wireframes.html#row-clicks).

```text
| [status 2/3] Description text, wrapping to at most 2 lines                              |
|              [clock] Tomorrow 18:00 · [meter] 2 h 50 / 3 h 20 min    Home · Errands     |
```
- **[Decided]** Variant C of the row design, signed off by the user (see T0257).
- Line 1 holds the status button with its count badge, then the description, which wraps to at most 2 lines.
- Line 2, the meta line, shows only with content, in small muted text:
  - a start text, a clock icon and the due text, or a repeat icon and the interval, such as Daily;
  - a meter and the progress text of a Time spent, Amount, or Latest value goal, such as "2 h 50 / 3 h 20 min";
  - a timer icon and the logged time of other tasks, such as "6 h 15 min spent";
  - the lists, right-aligned on the same line: plain text joined by " · " below 48rem of list width, small pills from 48rem.
  - The left texts stay left-aligned; list text that does not fit ends in an ellipsis.
- The description clamps to 2 lines with an ellipsis on every width.
- Bare `https://`, `http://`, `www.`, and `mailto:` addresses in task descriptions render as clickable links (`TSK-19`, `NOT-7`).
  Descriptions stay plain text with no Markdown; `[label](url)` shows as written with only its address linked.
  Other schemes stay text; app routes open in the same tab, and other links open in a new tab with `rel="noopener noreferrer"`.
  **[Decided]** The description sits outside the open link, which covers the row through a stretched link while description links sit above it with `position: relative`.
  A click or Enter on a description link opens only that link; anywhere else in the row opens the editor.
  Inline links keep a visible focus ring and are exempt from the 44 px target size; row focus, `x`, `e`, arrows, drags, and selection stay unchanged.
  Truncated descriptions clip without scrolling (`overflow: clip`). Keyboard focus on a link shows the full text until focus leaves.
- A row is 48 px high without a meta line and grows with its content; the whole row opens the task editor.
  The status button stays on the first line; the row has no trailing control, so the text takes the room.
- Overdue due text and its clock use the danger color (orange) at regular weight; in-time ones stay muted (`OVD-2`).
  The due text always shows, such as "Yesterday 16:00", so overdue never relies on color alone.
- The row has no note count, people icon, status menu, More button, or row menu; those live in the editor.
  - Add to list and Remove from a list sit in the Lists part of the editor's Configuration tab (`TSK-8`).
  - Delete task sits in the Danger zone of the Configuration tab, with an Undo toast (`TSK-11`).
  - Drags and the Alt keys move rows, as in [Task Reordering](#task-reordering) (`LV-3`).
- **[Decided]** The measure decides the status button's click; `x` on the focused row does the same (`TSK-4`).
  - Check count logs one, including on an open "at most" task.
  - A completed "at least 1" Check count task unchecks, with Undo.
    Its toast reads "Marked {{description}} not done." and Undo restores the undone check entry.
  - Time spent, Amount, and Latest value open [Quick Entry](#quick-entry).
- Long-press or right-click the status button, or press `e` on the focused row, to open Check count quick entry without logging.
  A 400 ms primary press moving at most 10 px counts as a long-press and suppresses the follow-up click and touch context menu.
- Failed, cancelled, and upcoming rows, and a closed recurring series, take no click; reopen or uncancel in the editor.
- A logged Check count entry offers Details and Undo; Details edits that entry in quick entry.
  Saving Details replaces that logged entry without adding a second count; Ctrl+Z also runs Undo, which posts `undo-log`.
- Above target 1, a corner badge on the status icon shows the counts, such as "2/3" (`TSK-15`).
  The badge is part of the status button, so a tap on it ticks.
  It is a pill on the icon's bottom-right corner: a light tint of the status color with dark text in both themes.
  A ring in the row ground separates it from the icon; the row shows no other count.
  Above an "at most" limit, the badge takes an orange tint, such as "4/3".
- The status button's name states the action and the progress, such as "Tick French exercises, 2 of 3 done".
  A done "at least 1" Check count row names the uncheck action, such as "Mark Water the plants not done".
  A goal row's name states the log action, such as "Log time for Sport, 2 h 50 of 3 h 20".
- The tooltip names the status and the progress above target 1, or for a goal row.
- A row whose click does nothing marks its status button `aria-disabled="true"`.
  The button stays focusable for the row keys and keeps its status color, without a hover ground.
  Its name drops the verb, such as "Submit the grant report, failed".
  Its tooltip reads "Open the task to change its status."
- Down, Up, Shift+F10, and Menu keep their browser defaults; the editor holds other status actions.
- **[Decided]** The status icons differ in shape, not only in color:
  - `ready`: an empty circle, in the muted text color.
  - `in-progress`: a circle with a filled bottom half, in blue when on track and orange when not (`TSK-22`).
  - `completed`: a filled green circle with a white check, and struck-through muted text.
  - `failed`: a filled red circle with a white cross, and muted text that is not struck through.
  - `cancelled`: a filled gray circle with a white dash, and struck-through muted text.
  - Upcoming: a dashed gray ring, with muted text.
- **[Decided]** Red marks Failed only; over-limit and behind-pace marks use orange.
- A failed row's meta line ends in "Failed", such as "Yesterday 17:00 · Failed", in the danger color.
- **[Decided]** Goal rows color their meter by progress, and "approaching" starts at 80% of the target (`TSK-22`):
  - At least: blue below 80%, yellow from 80%, and green once the target is reached.
  - At most: gray below 80%, and orange from 80%; landing exactly on the limit stays orange.
  - Above an "at most" limit, the text adds an alert icon and the overage.
    For example: "⚠ 1,720 / max 1,600 kcal · 120 over".
  - Yellow fills meters and icons only; text in that state uses a dark amber, which reaches 4.5:1.
  - A carried value reads "79.8 kg (carried) / max 80 kg"; the status stays To do until a new value.
- **[Decided]** On track follows the pace of the window (`TSK-22`):
  - A Check goal stays on track until it is overdue.
  - An "at least" goal is never behind pace before half of its window is gone (`PACE_GRACE = 0.5` in progress.js).
    From then on it is on track while its progress share is at least the share of the window gone.
    A Check count goal moves in whole checks, so its pace rounds down: it is behind pace only when done checks are fewer than the whole checks the window asks for.
    For example, 1 of 3 checks is on track at half of a week and behind from two thirds of it; 3 of 7 is on track at half.
    Time, Amount, and Latest value goals keep the continuous pace.
  - An "at least" goal without a window end is always on track; an overdue one never is.
  - An "at most" goal goes off track only above its limit.
  - Behind pace, the meta line adds "behind pace", so color never carries it alone.
- A task before its start time is upcoming (`TSK-20`).
  - Views show it only when it starts within 24 hours and View options › Show upcoming is on (`TV-15`).
  - Upcoming rows form a group at the end of the rows, under a header such as "Upcoming · 1".
  - Its meta line reads "▷ Starts tomorrow 07:00"; its status button is disabled, with the start as tooltip.
- A recurring task shows its repeat text instead of a due text (`TSK-16`); it is never overdue.
- Past its period end, until it rolls over, a recurring row shows Ready with progress 0, such as "0/3".
  A Latest value goal keeps the carried value, such as "79.8 kg (carried) / max 80 kg".
  The minute tick redraws such a row when its period ends.
- The meta line shows at most two list names and a "+n" count; the list view leaves out its own list.
- A viewer has a disabled status button and no `x` (`SHR-4`).
- **[Decided]** Add to list, Remove from this list, and Complete for previous period move to the editor.
  Delete task moves to the Danger zone of the editor's Configuration tab.
- [task-list.js](../../src/js/views/task-list.js) renders the rows.
  After a change, focus stays on that row's status button.
  A row that leaves the view passes focus to the row now at its place.

#### Task Reordering
- Under manual order without another sort or a grouping, rows reorder as in `LV-8`.
- Desktop: press and drag the row; the drag starts once the pointer moves 6 px.
  A shorter press stays a click and opens the editor; buttons inside the row never start drags.
  The click that ends a drag opens nothing, and the browser starts no link drag or text selection.
- Desktop: a drag handle shows in the gutter before the focused or hovered row, outside its box.
  It starts a drag at once; rows keep no room for it, and compact layouts hide it.
- Touch: a hold of 400 ms that moves 10 px at most starts the drag, with a short vibration where supported.
  A longer move first scrolls the page; the hold opens no context menu or link preview.
- Keyboard on a focused row: Alt+Up and Alt+Down move one place; Alt+Home and Alt+End move to the top or bottom.
- Lists use the same Alt+Home and Alt+End, replacing the planned Alt+Shift+Up and Alt+Shift+Down.
- **[Decided]** Every drag keeps a keyboard alternative but needs no visible button.

### Quick Entry
Wireframe: [Quick entry](../design/ui-wireframes.html#quick-entry).

- **[Decided]** Quick entry opens beneath the row as a non-modal form named for its task (`TSK-21`).
- Check count shows Time spent and Comment; an entry always counts, even when both are empty.
- Time spent shows hours, minutes, and Comment; Amount and Latest value show their value (labeled Amount or Value) and Comment.
- Latest value prefills and selects the latest value.
- Food shows Food and Quantity, then the kcal sum, without Comment.
- Log stays disabled until the required value is filled; Check count is always valid.
- Enter logs the entry dated now; Log closes the form and offers Undo, including for food.
  Close and Escape discard changes and return focus to the status button.
- The current period's entries follow the form, headed like "This week · 1 of 3" or "This period" for multi-unit intervals.
  An empty period shows "No entries yet." under its heading.
  Each shows time, value, and comment, with Edit and Remove; Remove undoes the entry with an Undo toast.
  On a shared task, each time line adds the author after the time, as in "Mon, 19:10 · Collaborator".
  Unshared tasks show the time alone; the author stays on one line and ends in an ellipsis if long.
  Each entry value and each heading value keeps its unit unbroken on one line without touching the icons.
  Below 36rem of entries width, value and comment move below the time, spanning up to the icons.
  Edit replaces the row with the filled form, headed "Edit entry" with a close button, and Cancel and Save.
  It says "Date and Counts as one: in Status" (or "Counts as done" for target-1 Check count); quick entry offers neither control.
  Saving posts a new log at the original time, then `undo-log` of the old entry, with an Undo toast.
  Quick entry edits keep hidden Status fields, such as whether a Check count entry counted or optional Time spent.
  An unparsable kcal entry edits as plain kcal and Comment; Cancel or Escape returns focus to Edit.
- **[Decided]** Quick entry has no Count it, When, or Recent chips.
- Time uses whole minutes; amounts have at most three decimals.
  Comments hold up to 500 characters, or 100 with an older server, and preserve line breaks.
- **[Decided]** With Hours blank, 60 or more minutes are valid and move into Hours, 60 at a time.
  The fields change on leaving Minutes; beside a filled Hours, Minutes go up to 59.
- A duration above 12 hours asks in place first, with Change and Log anyway.
  Log anyway takes focus; Change returns focus to hours.

#### Entry Form
- **[Decided]** Quick entry, Status Add entry, and every edit share [entry-form.js](../../src/js/views/entry-form.js) (`TSK-24`).
- On a narrow form, a number, Time spent, or When shares a row with its unbroken label.
  Add forms place Log at the right end of their last single-line row, grouped without wrapping beside its controls.
  Quick entry's last single-line row is the value line, with Comment below.
  Status Add entry's last row is When, placing Log beside the date chip.
  When the label and group do not fit on one line, flex wrapping moves the whole group below, right-aligned.
  Food sits full width above Quantity; Comment takes full width, where Enter logs and Shift+Enter breaks lines.
  Edits keep Cancel and Save on their own line at the end, right-aligned, since two buttons do not fit.
- From 36rem of form width, a container query puts labels above fields and buttons.
  Log, or Cancel and Save, ends at the right edge even when wrapped.
- Status adds When, optional Time spent, and the Check count checkbox.
  The checkbox reads "Counts as done" for at least one, or "Counts as one" otherwise.
  An unchecked entry records time spent without counting and requires a time.
- Editing prefills the applicable fields; Enter saves, and Cancel or the close button discards changes.

#### Food Parts
- When the catalogue is enabled, kcal Amount entries use one Food combobox and Quantity (`FOOD-3`).
  A kcal goal is one whose trimmed unit is `kcal`, case ignored.
  Food filters names ignoring case and accents and lists one option per food unit with its kcal.
  Suggestions open only after typing or on ArrowDown, never on focus; clearing the field closes them.
  ArrowDown in an empty field opens the full catalogue; focusing a filled field opens nothing until typed into.
  Suggestions close on selection, focus loss, or Escape; Escape keeps the typed text.
  A plain number offers, for example, "250 kcal as a plain amount" and disables Quantity.
- Choosing a food and unit defaults Quantity to 1, then focuses and selects it.
  Editing a food entry also starts on Quantity; a plain kcal entry starts on Food.
  Food stays editable, and clicking a chosen food selects all of it, so typing finds another one.
  A click in the focused field places the caret instead.
  Quantity accepts counts and fractions, kcal, or mg, g, kg, ml, cl, dl, and l against a measured unit.
  Weight and volume convert at 1 g per ml, marked approximate and rounded to three decimals.
  An incompatible unit disables Log.
- Quantity and unit kcal produce a sum, such as "1.5 × 122 kcal = 183 kcal".
  In quick entry, Log sits directly right of Quantity on the same line; the kcal sum sits below, right-aligned.
  Log creates one entry, with kcal as its amount and readable food and quantity as its comment.
  There is no separate Add step, catalogue band, or hint to enter another food.
- Each food entry retains food name, unit name, unit kcal, and quantity.
  Until the service stores those values, derive them from the comment and amount when possible.
  An old merged entry without recoverable food values edits as plain kcal and comment.
  A removed catalogue item keeps its stored unit kcal; another selection uses the current catalogue.

### Add Bar
- One text field and an Add button; Add, Shift+Enter, Alt+Enter, or Enter creates the task (`TSK-1`, `VO-3`).
  Enter adds only while Make Enter add is on in Settings.
  When it is off, Enter applies the search and never adds.
- **[Decided]** Every add keeps the focus in the add field, so tasks can be added in a row (`TSK-13`).
  Earlier, Enter never added and a compact add focused the editor's Description.
- **[Decided]** Wide layouts open the new task in the editor beside the field, without moving the focus.
  The route is `#/tasks/{{task-id}}` in All tasks and `#/lists/{{list-id}}/tasks/{{task-id}}` in a list view.
- **[Decided]** Compact layouts open no editor, since it would cover the add field; the route stays.
- The new row is highlighted for two seconds and scrolled into view, even in a long list.
  The polite live region says "Added “{{description}}”.", since the focus does not move.
  A failed add opens nothing and keeps the text in the field.
- The field also searches the view; [Search and Add](#search-and-add) describes this.
- In a list view, the new task joins that list at its end, and its tagged lists (`TSK-9`, `LV-5`, `TSK-14`).
- **[Decided]** In All tasks, the new task joins only its tagged lists (`TSK-14`), even while the Lists filter selects lists.
  A Lists filter that hides it brings the "Task added" toast with Show.
- **[Decided]** The add bar sits in the shell's action bar under the rows: above the bottom navigation when compact,
  at the bottom of the main column when wide. Before T0231, wide layouts placed it above the rows.
- **[Decided]** When wide, the add bar fills only the main column, between the sidebar and the editor panel.
  The sidebar and the editor panel reach the bottom of the window. Before T0323, the bar spanned all columns.
- A counter appears from 450 characters, inside the field's end; the field stops at 500.
- A failed add keeps the text and shows a toast.

### Search and Add
Wireframe: [All tasks](../design/ui-wireframes.html#all-tasks).

```text
[ paint.................................................. ] [Add]
12 of 24 tasks · Status: open · Grouped by List                Reset
                                                       (32 px or more)
Home                                                              3
( ) Buy paint for the hallway   ...
```

- **[Decided]** The add field doubles as search (`VO-3`): its placeholder reads "Search or add a task".
  Typing filters the rows to tasks whose description or notes match, on top of the view options (`TV-6`, `TV-8`).
  A duplicate is hard to miss, since an existing task appears while the user types.
- **[Decided]** An unescaped, unclosed `[` opens matching addable list names above the field.
  Typing filters the names; selecting one completes the bracketed name and keeps focus in the field.
  When the caret is inside a closed name, the selection replaces the whole bracketed name.
  Arrow keys move the selection, and Enter or Tab chooses it.
  Escape closes suggestions without clearing the field; focus leaving the field also closes them.
  Searching while the user types leaves the suggestions and the due picker open, in All tasks and in list views.
  With suggestions closed, Enter and Escape retain their usual field behavior.
- **[Decided]** The same suggestions help with the other tags (`TSK-14`):
  - After `[`, the addable lists come first, then the keywords `due:`, `repeat:`, and `list:`, filtered by the typed text.
  - Choosing a keyword writes `due: ` or `repeat: ` after the bracket, keeps the caret there, and keeps the suggestions open.
  - After `[due: `, the suggestions are today, tomorrow, and the weekdays of the next days after tomorrow.
  - **[Decided]** A due picker opens whenever the caret is inside a `[due: …]` tag, whether its value is empty, partly typed, or complete.
    It sits in the popup of the suggestions, above them and above the field, since a bottom action bar leaves no room below.
    It holds a Date input, a Time input, and a Set button, and is as wide as they need, left-aligned with the field and never wider than it.
    The inputs show the date and the time that the typed value holds, such as `2027-01-04` and `09:00` for `tomorrow 9am`; one the value lacks stays empty.
    The wireframe state is Due picker.
  - Set, or Enter in either input, replaces the whole tag with `[due: yyyy-mm-dd hh:mm]`, moves the caret past it, and returns the focus to the field.
    A date alone writes a date, and a time alone writes a time; empty inputs write nothing and leave the picker open.
  - **[Decided]** A date picker with a Date input and no time opens when the caret is in the date after `from`, `starting`, or `until` of a `[repeat: …]` tag.
    The date may be empty, partly typed, or complete; a rule suggestion that ends in `from ` or `until ` opens it at once.
    Set writes `yyyy-mm-dd` in place of that date, keeps the rest of the tag, and closes an open tag; the wireframe state is Repeat date picker.
  - Escape in the picker or in the field closes it without writing and keeps the typed text; moving the caret or typing opens it again.
    Leaving the add bar closes it too; the typed tag stays the single source of the due time and the repeat dates.
  - Tab moves from the field into the picker, so the keyboard reaches it; the focus stays in the field when the picker opens.
  - After `[repeat: `, they are daily, weekly, monthly, yearly, every 2 weeks, every 2 weeks from, every month until, and every year.
  - Choosing a value writes it with the closing bracket, like a list.
    **[Decided]** A rule that ends in `from` or `until` needs a date, so it leaves the bracket open with the caret after it.
  - The suggested words come from the table of words that the parser reads, so a later language adds both at once.
- **[Decided]** Enter adds by default, like the Add button, so a grocery list needs no extra step per task.
  Enter in a field without a description, or for a viewer, applies the search instead.
  **[Decided]** The Make Enter add switch in Settings turns this off for users who only want Enter to search.
  The device stores the choice as `todos.enter-adds`.
  The add bar reads it on each Enter, so a change applies at once.
  **[Decided]** Shift+Enter or Alt+Enter in the field always adds, in All tasks and in every list view.
  The field names the adding keys in `aria-keyshortcuts`, and the Add button's tooltip names them too.
  Both follow the switch from the field's next focus; a viewer's field names no keys (`VO-14`).
  Keyboard users can also Tab to Add and press Enter or Space.
- **[Decided]** Compact layouts keep the add bar to one line, to leave the screen to the rows:
  - The Add button is a 44 px square with the plus icon, beside the field at every width.
    Its text stays as its accessible name, including "Add anyway".
  - There is no info line; the view options show and reset every option (`VO-6`, `VO-8`).
  - Rejected: a button floating over the rows only while nothing matches, which would hide adding a similar task.
- **[Decided]** From 64rem the info line sits right under the field (`VO-7`):
  - It starts with the count, such as "24 tasks", or "12 of 24 tasks" while filters or text narrow the view.
  - It names each active filter, such as "Status: open", so hidden tasks never surprise.
  - A Status filter of every status, the default, hides nothing, so the line leaves it out.
  - It adds "Grouped by ..." and "Sorted by ..." only when they differ from the defaults.
  - It is 12 px muted text on one line; it wraps to two lines, then truncates, and the view options show the rest.
  - **[Decided]** A quiet Reset link ends the line while any option differs from its default (`VO-8`).
    Reset also clears the search text, since the line names it.
- **[Decided]** The field and any info line form one action bar block, so rows scroll above it.
- When a matching task has exactly the typed text, the Add button reads "Add anyway".
  The check ignores case and surrounding spaces, and covers every non-deleted task the view options show.
- With no match, the rows give way to the line "No task matches. Add creates it."
  With a match, a muted line under the rows says what Add creates.
- A task added while the view options hide it, such as a new task under "Status: done", shows a toast.
  The toast names the hidden state and offers Show, which resets the options that hide the task.
- Add clears the field, which removes the filter.
- The `/` shortcut and `n` both focus the field; Escape in a non-empty field clears it.
- The rows filter once typing pauses for 150 ms, so a word runs one query (`TEC-16`).
- **[Decided]** The typed text lasts for the session only, so a reload never hides tasks behind forgotten text.
  A field with text is visible, so the filter is never hidden.
- A viewer of a shared list sees "Search tasks" and no Add button (`VO-14`).
- **[Decided]** Bracket tags set the new task (`TSK-14`), such as `Water plants [due: tomorrow 9am] [Home]`.
  Only a bracket starts syntax; a word outside brackets, such as `tomorrow`, always stays in the description.
  This replaces the earlier bare date and time words, which also changed descriptions such as "Call on friday".
  - `[name]` and `[list: name]` name a list, ignoring case, accents, and repeated or surrounding spaces (`LST-10`).
    Punctuation must match. Only addable lists match (`SHR-4`).
    The `list:` form also names a list that starts with `due:` or `repeat:`, such as `[list: due: tax]`.
  - `[due: when]` sets the due time. The `when` holds a date, a time, or both, in either order.
    - Dates: `today`, `tomorrow`, a full weekday name for the next such day, or `yyyy-mm-dd`.
      Short names such as `sun` are no date.
    - Times: `hh:mm` in 24-hour form, or `6 pm`, `6pm`, and `6:30 am`.
      A time alone means today, or tomorrow once it passed; a weekday rolls a week once its time passed.
    - A date alone keeps the 23:59 rule (`TSK-6`).
  - `[repeat: rule]` makes the task recur (`TSK-16`). The rule is one of these, in the browser's timezone:
    - `daily`, `weekly`, `monthly`, or `yearly`.
    - `every unit` or `every N units`, with `day`, `week`, `month`, or `year` and an interval from 1 to 99.
    - Either form may end with clauses, in any order: `from yyyy-mm-dd` or `starting yyyy-mm-dd` sets the first day,
      `until yyyy-mm-dd` the last day, and `for N times` the number of periods.
      The first day must lie before the last day.
    - Examples: `[repeat: daily]`, `[repeat: every 2 weeks from 2027-01-04 until 2027-06-30]`, `[repeat: monthly for 12 times]`.
    - Cron expressions are not read: a recurrence is a whole period of the unit, never a time of day or a weekday.
  - A recurring task has no due time, since its periods end it (`TSK-16`).
    A `[due: …]` next to a `[repeat: …]` is therefore not read; the preview names the conflict.
  - A tag the parser cannot read, and a `[due: …]` that conflicts with a `[repeat: …]`, stays in the description.
    The preview warns while typing, such as "Can't read “[due: soon]”", and Add shows a warning toast naming each such tag.
    The task is added anyway, so the user can fix the description in the editor.
    The keywords `due`, `repeat`, and `list` are English for now; a later task adds a table of words per language.
    The keyword wins, so `[due: tax]` is never a list; the `[list: …]` form names such a list.
  - A backslash before a bracket keeps it as text and starts no syntax, such as `\[Home]`.
  - Recognized tags leave the description; text with nothing else left adds as typed and sets nothing.
  - Typing `[` is the one entry point to every tag:
    - The suggestions list the addable lists first, then the keywords `due:` and `repeat:`, filtered as the user types.
    - After `[due: ` a date and time picker opens; after `[repeat: ` the common rules are suggested.
    - Choosing a suggestion or a picker value writes the tag text, so the typed syntax and the pickers stay one language.
  - A muted preview line under the field names what Add sets, such as "Due tomorrow 09:00 · List: Home" or "Repeats every 2 weeks".
    The field names the line in `aria-describedby`; Add anyway and the add hint use the parsed description.
  - Search keeps the raw typed text. In a list view, the task keeps that list, and tags add more lists.

### View Options
Wireframe: [View options](../design/ui-wireframes.html#view-options).

- **[Decided]** The view menu opens the view options (`VO-4`); it sits in the top bar as the view actions button.
  A list view's menu holds Edit list, Edit view options, Share list, and Delete list.
  The All tasks menu holds Edit view options only, since All tasks acts as a special list without list actions.
- **[Decided]** The options open where the editors open (`VO-5`):
  a right panel on wide layouts, and a full screen with a back button on compact layouts.
  Escape or the close button closes the panel; the route keeps the view, as for the editors.
- Changes apply at once, with no Apply button; the rows behind the panel update as the user chooses.
  The compact screen ends with a primary button, "Show 12 tasks", which goes back.
- Sections, in order (`VO-6`):
  - Filter: an accordion of Lists, Status, Due, and Created, plus Shared when connected (`TV-2` to `TV-5`, `TV-7`).
    Shared is a row of All tasks only, with the radios Any, Shared, and Not shared; local mode ignores a stored value.
    Each row shows its value at the right; opening one row closes the other.
    A row value starts with an uppercase letter, such as "Open"; list names stay as typed.
    Due keeps its quick options and a From and To range; Created has From and To.
    Status lists To do and In progress, then Completed, Failed, and Cancelled (`TV-3`).
    A curly brace ties those last three to the "Finished today only" checkbox at their right (`TV-14`).
    The checkbox middle sits level with the brace tip; see [Finished today only](#finished-today-only).
    A "Show upcoming" checkbox follows, on by default (`TV-15`); see [Task Row](#task-row).
    **[Decided]** "Show ended" follows it, off by default in both views (`TV-16`).
    An ended series is a recurring task closed by `end-recurrence` as completed or failed, with no following period.
    Cancelled recurring tasks remain governed by Status; Show ended does not affect them.
    The view stores Show ended only while checked; Reset clears it, and the info line shows "Show ended" while checked.
    The choice persists with view options, appears in the info line, and counts as a change for Reset.
  - Group by: a select with None, List, Due date, Calendar day, and Status (`VO-9`, `VO-17`).
    **[Decided]** All tasks grouped by List shows "Hide lists without open tasks", off by default (`VO-16`).
    It omits groups without ready or in-progress tasks before filtering, including No list.
    The option persists with the view, appears in the info line, and Reset clears it.
  - Sort by: a field select and an Ascending or Descending toggle (`TV-9`).
    Grouped by List, All tasks adds Manual order first; each list group then keeps its list's manual order.
    Tasks in no list then come oldest first. Leaving the List grouping also leaves Manual order for the default sort.
  - Reset at the top: restores every option to its default (`VO-8`).
- Defaults: every status checked, creation time descending (manual order in a list view), no grouping, no other filter.
- A stored Lists filter whose lists were all deleted filters nothing, so the info line leaves it out.
- The panel uses native inputs: checkboxes, radios, selects, and date fields.
- The scrolling options keep 8 px of inline padding, so the focus rings of full-width controls stay visible.
- A polite live region announces the count after each change, such as "12 tasks" (`VO-13`).
- **[Decided]** The options persist in one entry for All tasks, and one entry per list, such as `todos.view.list.{{list-id}}`.
  While connected, the entries follow the account (`SYN-13`).
  **[Decided]** Options downloaded while their panel is open apply once it closes, so focus never moves.
  A list without an entry shows the list defaults. Reset restores the defaults and removes the entry of that list only.
  The entry shared by every list view of earlier versions is no longer read.

#### Differences between the views
| Option      | All tasks                                  | List view                                             |
| :---------- | :----------------------------------------- | :---------------------------------------------------- |
| More menu   | Edit view options                          | Edit list, Edit view options, Share list, Delete list |
| Lists       | filter row                                 | not offered                                           |
| Group by    | None, List, Due date, Calendar day, Status | None, Due date, Calendar day, Status (`LV-11`)        |
| Sort by     | five; Manual order by List                 | adds Manual order, the default (`LV-6`)               |
| Defaults    | all, created newest first                  | all, manual order                                     |
| Persistence | one entry for All tasks                    | one entry per list (`TV-12`)                          |

#### Finished today only
- **[Decided]** A checkbox right of a curly brace around Completed, Failed, and Cancelled (`TV-14`).
  It shows in the Status row of All tasks and every list view.
- It narrows Completed, Failed, and Cancelled to tasks finished today; To do and In progress are unaffected.
  - All five statuses with the choice show the open tasks and the work finished today.
  - An empty status filter with the choice does the same.
  - With only open statuses checked, it changes nothing.
- **[Decided]** A finished task counts as finished today when its current occurrence's `close-time` falls on the current local day.
  A completed recurring occurrence stays open until its period ends, so it falls back to `last-update-time`.
- The info line and the row value add ", finished today", such as "Status: 3 statuses, finished today".
  A filter of every status, all five checked or none, reads "Status: all, finished today".
- It persists with the other options and counts as a change, so Reset shows and clears it (`TV-12`, `VO-8`).
- Show in the hidden-task toast resets the Status filter, the choice included.
- Both views render again on the minute tick while it is on, so yesterday's tasks leave at midnight.

#### Grouping
- A group header is a 32 px row: a chevron and the name at the left, the count at the right (`VO-10`).
  The text sits 12 px clear of the row edges.
- **[Decided]** The count reads "6 of 10" while search or filters hide tasks of the group, else the plain total.
  The total counts the group's tasks in the view before its search and filters, as the info line total does.
  So under a filter of the open statuses, a list with finished tasks shows "n of m".
- The whole header is one button that collapses or expands its group (`VO-15`).
  It carries `aria-expanded`, works with Enter and Space, and keeps focus while the rows leave or return.
  A collapsed group shows its header only; its chevron points to the end.
- **[Decided]** Collapsed groups stay collapsed across renders, search, and filter changes, while the view is open.
  They expand again on a reload or on leaving the view; they never persist or sync.
  Reason: a stored flag per group and view would be one more preference for a short-lived choice.
- **[Decided]** A task in several lists shows under each list group, so group counts can exceed the task count (`VO-11`).
  The count on the info line counts each task once.
- Group order (`VO-12`):
  - List: as arranged in the sidebar, then No list.
  - Due date: Overdue, Earlier, Today, Tomorrow, This week, Later, No due date.
  - Calendar day: Overdue, Earlier, one group per day in date order, No due date (see [Calendar day grouping](#calendar-day-grouping)).
    Earlier holds finished tasks due before today, since a finished task is never overdue.
    This week runs to the end of the week that starts on Monday.
    A recurring task goes by the last day of its period, so a daily task is in Today.
  - Status: To do, In progress, Completed, Failed, Cancelled.
- Search, filters, and sort apply inside each group; empty groups are left out.
- While a list view is grouped, drag handles and move entries are hidden, as for any sort (`LV-8`).
  Each group keeps the sort of the view, so the manual order still applies inside it.

#### Calendar day grouping
Wireframes: [All tasks, Calendar day](../design/ui-wireframes.html#all-tasks/calendar-day) and [View options](../design/ui-wireframes.html#view-options/calendar-day).
Proposal for review (`VO-17`); every point can change in review. It has no build task yet.

- Group by gains Calendar day after Due date, in All tasks and every list view (`VO-9`, `LV-11`).
  The subtle line reads "Grouped by Calendar day".
  The choice persists per view and follows the account while connected (`TV-12`, `SYN-13`).
- Groups: Overdue, Earlier, then one card per day that holds a task, in date order, then No due date last.
  A day without tasks gets no group, as for every grouping.
  Overdue holds every open task due before today; finished tasks due before today stay in Earlier, as in the Due date grouping.
  Day groups start at today.
  One header per past day would bury Today under a stale pile.
- A day header is the 32 px group header of the [Grouping](#grouping) section, in a card with a gap above it.
  It reads "Today", "Tomorrow", or the weekday and date, such as "Fri 20 Nov".
  A day outside the current year adds the year, as in "Mon 4 Jan 2027".
  The count and the collapse of the header follow the other groups (`VO-10`, `VO-15`).
- Today carries a quiet marker, a small dot in the primary color before its name; the word stays the label.
- Rows show the due time alone, since the header names the day, such as "09:00".
  Overdue and Earlier keep the full due text, such as "Yesterday 16:00".
- Sort by stays available and orders the tasks inside each day, as for every grouping; the date fixes the order of the days.
  Entering the grouping from the default sort switches Sort by to Due time ascending, which suits a day.
  Leaving the grouping returns to the default sort, and a sort the user chose stays.
  Tasks without a due time come last in their day.
- A recurring task goes by the last day of its period, as in Due date: a weekly task shows on its Sunday, a daily task under Today.
- A task shows once, since a due time is one day, even when it is in several lists.
- Days follow the device timezone and move with the minute tick at midnight, as Due date does.
- With no task that has a due date, only No due date shows, and the info line counts the tasks as for any grouping.
- Wireframe states: the grouping with every kind of group, Tomorrow collapsed, the owner's variant of past days as their own groups, and no due dates.
  The variant has no Overdue and Earlier groups.
  Every past day gets its own group, such as "Fri 13 Nov" or "Yesterday", with due times in the overdue color.

**[Feedback Needed]** Points for the reviewer; the wireframes use the first choice of each:
- Sort by: stays enabled inside each day, is disabled, or is disabled and replaced by a fixed due time order.
- Past days: one Overdue group, or one group per past day, as the owner proposed.
- Entering the grouping switches the sort to Due time ascending, or leaves the sort alone.
- Far future: every day with a task gets a group, or days past 14 days fold into one Later group.
- Empty days for the next 7 days as a planning aid: off, or a checkbox in the view options.
- Today header emphasis: a quiet marker, or the look of any other day.

Alternatives:
- **A.** A Calendar day option of Group by (proposed): reuses view options, filters, collapse, persistence, and the subtle line.
- B. An Agenda or Upcoming destination in the navigation: more discoverable, but it costs a bar item and duplicates the view controls.
- C. A saved preset "Upcoming" that sets filters and grouping together: needs a presets feature that does not exist.
- D. A month grid like a calendar app: heavier, and the calendar feed already serves calendar apps.

#### Design alternatives
- **A.** Search and add in one field, view options in the side panel (chosen).
  Nothing but the field and a quiet line shows at rest; options sit behind the More menu, where list actions already live.
  Costs two taps to change a filter, which suits settings changed rarely.
- B. A quiet bar with Search and View buttons, with the panel as a popover or sheet.
  Keeps filters one tap away, but adds permanent controls and a second text field.
- C. Separate Filter, Group, and Sort buttons.
  Each opens a small panel, like the old chips, but three buttons stay on screen.
- D. A query field with typed tokens, such as `status:open due:today`.
  Quickest for experts, but hard to discover and to use on touch screens; it needs a parser.

### Sync Indicator
[sync-indicator.js](../../src/js/views/sync-indicator.js) builds the indicator, its popover, and the session banner.
- **[Decided]** The indicator is a button beside the user button, before the inbox bell, in both layouts.
  A badge on the user button would hide the state behind the account and clash with the initials.
- Shows one of these states, each with its own icon and label (`SYN-4`):
  - Local only: not connected; its popover links to the Connection section of Settings.
  - Synced: the last sync time appears in its popover.
  - Syncing: a progress icon, without motion under reduced motion.
  - Offline: a pending change count, such as "Offline · 3 pending".
  - Sign in needed: the session expired (`CON-13`); the popover and the banner offer Sign in.
  - Waiting for your answer: a connect waits on the erase question of Settings (`BAK-15`); the popover offers Open Settings.
    It uses the alert icon.
  - Sync error: the popover names the error and offers Retry.
  - Update required: the service refuses this app version, or its feed uses a newer protocol; syncing stops (`SYN-11`).
    The popover names the minimum version and offers Check for update, which looks for a new worker; its Update toast follows.
    It uses the alert icon.
- Below 40 rem the label hides visually and stays in the accessible name, so the top bar keeps room for the title.
- A dot marks sync log entries newer than the last visit to the Sync log, such as overwritten values or rejected changes (`SYN-8`).
  The last visit is kept per device in `todos.sync-log.seen`.
- Its popover shows the state, the last sync time or the error, a Sync now button, and a Sync log link.
  Sync now asks the engine for an immediate queue replay and poll; Retry does the same after an error.
- The session banner sits above the views while the session needs a new sign-in, with Sign in, which opens the Connection section of Settings through `#/connect`.
- A changed state is announced through the polite live region, except Syncing.

### Toasts and Banners
- Toasts confirm actions, offer Undo for 8 seconds, and never hold the only copy of an error.
- Saving an edited entry, removing an entry, or removing selected entries each shows an Undo toast.
- A Check count row log also offers Details, which opens quick entry editing that entry.
- A newer app version in another tab shows a lasting banner with Reload, not a toast; the live region reads it.
- Banners sit above the content for lasting states, such as view-only lists or an expired session.
- A waiting service worker shows an Update toast, "A new version is ready", with an Update button (`TEC-19`).
  It never times out; dismissing it hides it until the next start. The first install shows none.
- A database upgrade that an old tab blocks shows "Close other tabs of ToDo's to finish the update".
  A tab whose database another tab upgraded closes its connection and shows the reload banner.
- Toasts and banners announce through a polite live region; blocking errors use an alert role.

### Dialogs
- Dialogs use the native `<dialog>` element, trap focus, and close with Escape.
- Compact layouts show dialogs as full-height sheets.
- Import backup is the exception: below 64rem it opens in the main view, like the editors.
  It sits between the top bar and the bottom bar, has no scrim, and is not modal; a route change cancels it.

### Form Commit Controls
Wireframes: [Configuration draft](../design/ui-wireframes.html#task-editor-configuration/editing), [Discard changes?](../design/ui-wireframes.html#task-editor-configuration/discard), [Editing a note](../design/ui-wireframes.html#task-editor-notes/editing), [New food draft](../design/ui-wireframes.html#foods/draft), [Unit edit](../design/ui-wireframes.html#foods/unit-edit), [Confirm invitation](../design/ui-wireframes.html#list-editor/invite-confirm), and [Due picker](../design/ui-wireframes.html#all-tasks/due-picker).

Three plain rules decide when a form saves on change, asks first, or shows `Save` and `Cancel`.
On 2026-12-12 the owner narrowed Rule 2: Rule 1 comes first.
`Save` and `Cancel` belong only where no close, Undo, or delete reverts a change easily.
- **[Decided]** Rule 1: every change is easy to revert.
  - A one-field edit saves on change, and Escape restores the field to its value on focus.
    - **[Decided]** The focus and the panel stay; Escape in an unchanged field closes the panel as before.
    - A value that a change already saved during that focus, such as a time, saves again as restored.
    - Comboboxes keep their own Escape, and the new-note field keeps its draft and closes the panel.
    - [field-restore.js](../../src/js/ui/field-restore.js) serves the editor panel and Settings.
  - Deleting a big item, such as a task, list, or food, moves it to the bin with an immediate Undo.
  - A change that cannot be reverted easily asks first.
    Examples: permanent delete, Stop sharing, Disconnect, and an invitation that sends email.
- **[Decided]** Rule 2: values that only make sense together, with no easy way back to their original set, commit together.
  - They commit with `Save` and revert with `Cancel`; `Save` is primary, after a secondary `Cancel`.
  - One `Save` and `Cancel` pair for a whole form is better than a pair per section of the form.
  - Rule 2 does not cover entering values that form a new item that Rule 1 makes easy to delete.
    Examples: a logged entry, a food unit row, and a due date chosen in the add bar.
  - Closing the panel discards an unchanged edit silently; with changes, it asks `"Discard changes?"` first.
- **[Decided]** Rule 3: creating a standalone item, such as a food or a list, uses a draft with `Cancel` and `Create`.
  - The pair tells the user that nothing exists until `Create`.
  - Closing a changed draft asks `"Discard changes?"` first.
  - An exception, such as a task from the add bar, applies only when the result is clear without a draft.
  - An inline add, such as an entry, a note, or an add bar row, names its action alone.
    Examples: `Log`, `Add note`, and `Add`.

#### Task Configuration Draft
Decided on 2026-12-12 and built in T0450 by [task-editor.js](../../src/js/views/task-editor.js).
- **[Decided]** All Task Configuration fields form one draft with one `Save` and `Cancel` pair.
  This covers Description, Lists, Goal, Time target, Recurrence, the Time window, and Overdue.
- **[Decided]** The pair sits in a bar fixed to the bottom of the editor panel, shown only while the draft has changes.
  - The bar ends the Configuration tab and sticks to the bottom of the panel body while the tab scrolls.
  - `Save` ends at the fields' right edge, after a secondary `Cancel`.
  - A failed save keeps the draft and names the error above the buttons.
- **[Decided]** Nothing is stored until `Save`, which commits the rules in one edit, then the description and the lists.
  `Cancel` restores every field and puts the focus on Description.
  After `Save`, the focus returns to the control that had it, or to Description.
- **[Decided]** A new list from Add to list is created on `Save`; the header shows the stored description until then.
- **[Decided]** Closing the editor by a route change, such as Back, drops the draft without asking.
- **[Decided]** Escape in a changed field restores that field (Rule 1).
  Escape elsewhere with changes asks `"Discard changes?"`.
- **[Decided]** Switching to Status, Notes, or History keeps the draft; the bar shows on Configuration only.
- **[Decided]** Closing the panel with changes asks `"Discard changes?"`.
- **[Decided]** Delete task and the other Danger zone actions stay immediate, through the bin with Undo.
- **[Decided]** Enter saves the draft, except inside a multi-line Description.
- **[Decided]** The goal and window hints describe the draft values, not the stored ones.
- **[Decided]** The list editor and the existing food editor keep saving field by field: their fields are independent.

#### Form Commit Audit
| Form or editor                                  | View                                                    | Commits today                                   | Reverts or asks                                       | Rule verdict                                             |
| :---------------------------------------------- | :------------------------------------------------------ | :---------------------------------------------- | :---------------------------------------------------- | :------------------------------------------------------- |
| Task Configuration: all fields                  | [task-editor.js](../../src/js/views/task-editor.js)     | One `Cancel` + `Save` bar for the whole tab     | `Cancel`, Escape per field; dirty close asks          | Follows Rule 2: one draft, one pair (T0450)              |
| Existing list editor (`Name`, `Description`)    | [list-editor.js](../../src/js/views/list-editor.js)     | On change (flushes on close)                    | Set field back or Escape restores                     | Follows Rule 1 (T0442)                                   |
| New list draft (`#/lists/new`)                  | [list-editor.js](../../src/js/views/list-editor.js)     | `Cancel` (secondary) + `Create` (primary)       | `Cancel` drops the draft; dirty close asks            | Follows Rule 3 (T0451)                                   |
| Existing food editor (`Name`, `Info link`)      | [foods.js](../../src/js/views/foods.js)                 | On change                                       | Set field back or Escape restores; Delete offers Undo | Follows Rule 1 (T0442)                                   |
| Existing food editor: `Units` (`Name` + `kcal`) | [foods.js](../../src/js/views/foods.js)                 | On change, once the unit is valid               | Set field back or Escape restores; remove offers Undo | Follows Rule 1 (T0449)                                   |
| New food draft (`#/foods/new`, with units)      | [foods.js](../../src/js/views/foods.js)                 | `Cancel` (secondary) + `Create` (primary)       | `Cancel` drops the draft; dirty close asks            | Follows Rule 3 (T0439)                                   |
| Settings (all preferences, `Server URL`)        | [settings.js](../../src/js/views/settings.js)           | On change                                       | Toggle/set back; Escape restores text and time fields | Follows Rule 1 (T0442)                                   |
| View options and in-view filters / search       | [view-controls.js](../../src/js/views/view-controls.js) | On change / input                               | Toggle back, Escape clears search, or `Reset`         | Follows Rule 1 (also bin, history, stats, help, nav)     |
| Task, Lists, and Foods add bars                 | [add-bar.js](../../src/js/views/add-bar.js)             | `Add` / `Add anyway` or Enter                   | Escape clears; Delete goes to bin or Undo             | Follows Rules 1 and 3 (also Lists and Foods)             |
| Due and repeat date picker                      | [due-picker.js](../../src/js/views/due-picker.js)       | `Set` or Enter; Escape closes                   | Editing the tag reverts it; Escape cancels            | Follows Rules 1 and 3                                    |
| Quick entry and Status Add entry                | [entry-form.js](../../src/js/views/entry-form.js)       | `Log` or Enter; close `×` / Escape              | `×` cancels; Undo on log; Remove offers Undo          | Follows Rules 1 and 3                                    |
| Quick entry Details and inline entry edits      | [entry-form.js](../../src/js/views/entry-form.js)       | `Cancel` (secondary) + `Save` (primary)         | Save offers Undo; `Cancel`/Escape restores            | Follows Rule 1; its `Cancel` and `Save` stay             |
| Notes tab — Add note                            | [notes.js](../../src/js/views/notes.js)                 | `Add note` (draft kept in session)              | Delete asks `"Delete this note?"` first               | Follows Rules 1 and 3                                    |
| Notes tab — Edit note (text + `Belongs to`)     | [notes.js](../../src/js/views/notes.js)                 | `Cancel` (secondary) + `Save` (primary)         | `Cancel`/Escape restores; dirty close asks            | Follows Rule 2 (T0437)                                   |
| Sharing — Invite someone (`Email` + `Role`)     | [sharing.js](../../src/js/views/sharing.js)             | `Invite` or Enter asks before sending           | Confirms the address and role before sending email    | Follows Rule 1                                           |
| Sharing — Edit person's role                    | [sharing.js](../../src/js/views/sharing.js)             | On change                                       | Picking previous role reverts it                      | Follows Rule 1 (supersedes `SHR-9` Save icon)            |
| Sharing — Stop sharing                          | [sharing.js](../../src/js/views/sharing.js)             | `Stop sharing` asks before revoking access      | Keep or Escape cancels the confirmation               | Follows Rule 1                                           |
| Calendar feed actions                           | [calendar-feed.js](../../src/js/views/calendar-feed.js) | `Create`, `Copy`, `Reset`, `Remove`             | `Reset` and `Remove` break subscriptions, so they ask | Follows Rules 1 and 3                                    |
| Import backup and Import foods dialogs          | [import-dialog.js](../../src/js/views/import-dialog.js) | `Cancel` + `Import` / `Import foods`            | Previews bulk impact and asks via `Import`            | Follows Rules 1, 2, and 3 (also Foods)                   |
| Destructive confirmations (delete, leave)       | [settings.js](../../src/js/views/settings.js)           | Dialog or inline confirm with action verb       | Irreversible erase or access loss; asks first         | Follows Rule 1 (all dialogs and inline confirms)         |

### Loading Skeletons
Approved in T0433 and built in T0434 by [skeleton.js](../../src/js/ui/skeleton.js) and `app-chrome.css`.
Wireframe: [Loading skeletons](../design/ui-wireframes.html#loading-skeletons), with six views, two editors, and a switch.

- **[Decided]** Pulsing skeletons replace the former spinner of views and editor panels described in [App Shell](#app-shell).
  Rejected: the spinner, which shows that something loads but not what, and leaves a blank column.
- Timing keeps the rules of the former spinner:
  - A view or panel ready within 300 ms shows no skeleton; it shows at once, complete.
  - After 300 ms the skeleton takes the place of the view or panel.
  - The real content then replaces the skeleton in one step.
  - **[Decided]** The skeleton has no minimum time on screen, since the reveal never waits.
  - Server reads still wait at most 5 seconds; then local data shows, and a late reply updates it.
- Frame: the parts that need no data show for real, and placeholders take the room of the rest.
  - Real: the shell, the top bar title, the navigation, and a utility view's Close.
  - Real: a static panel title, such as "List".
  - Real: the panel's Close button, which works and discards the pending editor; focus does not move to it.
  - Placeholders: rows, the list description, section contents, the task editor heading and tabs, and fields.
  - The add bar keeps its height as one placeholder bar, so the rows never move when the view shows.
  - The actions button stays hidden until the view shows, as before.
  - Placeholders never show text: no empty state, note, count, or "Loading…" in sight.
  - The first placeholder row starts where the first real row will; the content may still be shorter or longer.
  - Above their rows, Stats and the Recycle bin keep the room of their search field, info line, key, note, and Select all.
    Static text, such as the note, shows as bars of its own size; the Stats info line assumes one task in the default order.
- Look:
  - Placeholders are rounded bars and circles in `--color-skeleton`, an alias of `--color-border`.
  - Bars follow their content: a circle for the status button, a long bar for text, a short one for meta.
  - Text bar widths vary from row to row, so the column does not read as a table.
  - They pulse together: opacity eases from 1 to 0.4 and back in `--duration-pulse`, 1.6 seconds.
  - Reduced motion stops the pulse and keeps the placeholders still.
  - Forced colors draw the placeholders in `GrayText`.
- Accessibility:
  - A visually hidden `role="status"` reads "Loading…" when the skeleton shows.
  - It sits beside the region it describes, not inside it, so `aria-busy` does not hold back its announcement.
  - The region being loaded carries `aria-busy="true"`: the view's root, or the panel body.
  - Placeholders are `aria-hidden="true"` and hold nothing focusable.
  - Initial focus and scrolling still follow the reveal; focus that the user moved while waiting stays there.
- Switching editors, such as from one task to another:
  - **[Decided]** The previous panel stays, inert, for up to 300 ms.
    Then the next panel's skeleton replaces it, with the new row already marked as selected.
  - Rejected: keeping the previous panel until the next is ready, which shows one task's data beside another's selected row.
- Shapes, one per kind of screen:

  | Shape      | Screens                             | Placeholders                                                 |
  | :--------- | :---------------------------------- | :----------------------------------------------------------- |
  | Task rows  | All tasks, List, Recycle bin, Inbox | A circle, a text bar, and a meta bar per row; six rows       |
  | Plain rows | Lists, Foods                        | A text bar and a meta bar per row; five rows                 |
  | Stats rows | Stats                               | Search, info line, and key, then a text, meta, and dots bar  |
  | Sections   | Settings, Sync log                  | Section cards with a title bar and label and field pairs     |
  | Panel      | Task, list, food, and view options  | Sections of label and field pairs; the task editor adds tabs |

  - A List adds a description bar above its rows.
  - Help keeps its per-card loading states, since it shows at once.
  - Rows of a shape never mimic one screen's details, such as list handles or selection boxes.
- **[Decided]** The vendored loading pattern of support.webapp keeps skeletons static, for slow lists only.
  The app uses a local `.skeleton` component, then proposes it to the design system after the app proves it.

---

## Screens

### All Tasks
Wireframe: [All tasks](../design/ui-wireframes.html#all-tasks).

- Shows every non-deleted task, in any list or none (`TV-1`).
- Filters sit in the view options: Lists, Status, Due, Created, and Shared when connected (`TV-2` to `TV-7`).
- The Lists filter offers every list plus "In no list"; the Due filter offers Overdue, Today, This week, a range, and No due time.
- **[Decided]** The default status filter checks every status, matching the list view (`LV-10`).
- Sort fields: Due time, Created, Last update, Status, and Description (`TV-9`).
  Grouped by List, Manual order comes first and orders each list group as its list does.
  Status and due time come from the task's current occurrence; Last update sorts on `last-update-time`.
- **[Decided]** The default sort is Created, newest first, so a new task comes first (`TV-13`).
  Sorting by Due time still puts tasks without a due time last (`TV-10`).
- Grouping by List, Due date, or Status is available here first (`VO-9`); see [View Options](#view-options).
- A menu with Edit view options sits in the top bar as the view actions button.
- An empty result names the active filters and offers Reset.
- Without any task, the screen shows the first-launch empty state and the add bar, without view controls.
- A new task joins no list; a Lists filter that hides it brings the "Task added" toast with Show.
  While connected, Shared: yes hides it too and the toast names it; Show clears it. Local mode ignores the Shared filter.
- Overdue due text refreshes every minute, also for tasks that keep their status.
  The minute tick redraws only the meta lines whose due text changed; a Due filter also updates which tasks show.
- **[Decided]** Lists of up to 200 tasks render every row; longer lists render only the rows in view (`TEC-16`).
  Rows past the view, 20 on each side, follow once the first rows painted, and scrolling renders rows as they enter.
  Padding and row margins stand in for the rows left out, so the scroll height and scrollbar stay true.
  Rows are 48 px high at least; a taller row, such as one with a meta line or 2 description lines, is measured once it shows.
  The offsets of the rows add up the measured heights and the base height of the rows not yet seen.
  A resize of the window or of the list measures the rows again; rows that come in with another height than expected
  move the scroller by the difference, so the rows in view stay where they are.
- The focused row, the dragged row, and the selected row stay rendered when scrolled away.
  Their neighbors stay too, so Tab reaches the next row, and drags keep their row.
- Rows carry `aria-setsize` and `aria-posinset`, so screen readers count every task, rendered or not.
- The Alt keys and drag targets cover the whole list; a moved row scrolls into view.
- `TEC-16` is met for opening a view under 4x CPU throttling, the stand-in for a mid-range phone.
  The 150 lists it now names are measured under Many Lists: Lists opens in about 165 ms.
  With 5000 tasks, All tasks paints its first rows about 175 ms after the route change, down from about 265 ms.
  Desktop Chromium without throttling takes about 55 ms.
  [performance.spec.js](../../tests/e2e/performance.spec.js) asserts 200 ms, and the Pages workflow runs it.
- Measured but not covered by `TEC-16`, under 4x throttling with 5000 tasks:
  - A cold app start takes about 900 ms until the first rows, mostly module loading and store reads.
    Painting the first rows before the sidebar and the maintenance read the store halves the unthrottled start
    (about 370 ms down to 190 ms on a busy machine, measured side by side) and shortens the throttled one.
  - A one-task update takes about 195 ms, since the view reads the whole store again.
  - Scrolling 400 px per frame runs at a median frame of 50 ms, down from 100 ms with every row rendered.
    The cost is the eight rows that enter each frame; it is not smoother yet.
- **[Decided]** The first rows paint before the sidebar counts, the recycle bin purge, and the overdue run read the store.
  The shell is ready, `data-shell="ready"`, once they finished. The index page preloads every module (`<link rel="modulepreload">`).
- Known limitations of lists over 200 tasks:
  - Find in page sees only the rendered rows; the search field finds every task.
  - Returning to the view restores the scroll position before the rows render, so it opens at the top.
    This predates the windowing: main behaves the same.

### List
Wireframe: [List](../design/ui-wireframes.html#list).

- The header shows the list name, its description, the owner and role when shared, and the actions.
  Bare `https://`, `http://`, `www.`, and `mailto:` addresses in the list description render as clickable links (`LST-2`, `NOT-7`).
  Long addresses wrap anywhere; the description stays plain text with no Markdown.
  A list shared with the user shows "Shared by {{owner}} · {{role}}" under the description (`SHR-3`).
- Actions: Edit list, Edit view options, Share list, and Delete list in a More menu; no other action buttons show.
  The menu sits in the top bar beside the user button.
  The menu offers only what the role allows (`SHR-4`): an editor has no Share list or Delete list, and
  task editors and viewers have List details instead of Edit list.
- Edit list and List details open the list editor route; Share list opens `#/lists/{{list-id}}/share`, the same editor scrolled to its Sharing section.
- Edit view options opens the view options route (`VO-4`).
- Delete list asks for confirmation, then opens All tasks with an Undo toast (`LST-6`).
- The view options replace the order buttons and the status chip (`VO-1`); Manual order is the first sort choice (`LV-6`).
- **[Decided]** Due, Status, and A–Z sort ascending; Created and Last update show the newest first.
- **[Decided]** The order, the grouping, and the filters persist per list and follow the account while connected (`TV-12`, `SYN-13`).
- Manual order is the default; rows then reorder as in [Task Reordering](#task-reordering) (`LV-2`, `LV-3`).
  A press drags the row, a touch drags it after a long hold, and the hovered or focused row shows a gutter handle.
- A drag near the main column's top or bottom edge scrolls it; Escape or a lost pointer capture cancels the drag.
- Keyboard users move a focused row with Alt+Up, Alt+Down, Alt+Home, and Alt+End; focus stays on the moved row.
  This works from any control of the row.
- A polite live region announces each move, such as "Buy paint moved to position 2 of 5."
- Moves place a task next to its shown neighbor, so tasks the status filter hides keep their places.
- **[Decided]** Touch screens start a drag with a long hold on the row; no row has a More button.
- Another sort affects the view only; the info line reads "Sorted by Due time" and the manual order is kept (`LV-7`).
- While sorted or grouped, drag handles hide and the Alt keys move nothing; Manual order restores the stored order (`LV-8`).
- The status filter checks every status by default (`LV-10`), so the info line names no status.
- A deleted or unknown list redirects to All tasks with a toast.
- Leaving the screen, such as with Back, closes an open Delete list dialog as Keep.
- [list.js](../../src/js/views/list.js) builds the screen; [reorder.js](../../src/js/views/reorder.js) turns moves into neighbors.

### Lists Overview
Wireframes: [Lists](../design/ui-wireframes.html#lists) with a few lists, [Lists with many lists](../design/ui-wireframes.html#lists-many) and [Finding a list](../design/ui-wireframes.html#lists-find) with 14, including no match and a taken name.

- Each list row shows its name, description start, "4 open · 10 total", and sharing state (`LST-5`).
  Bare `https://`, `http://`, `www.`, and `mailto:` addresses in the row description render as clickable links (`LST-2`, `NOT-7`).
  The description sits outside the stretched row link so no link nests inside another.
  Clicking or pressing Enter on a description link opens only that link without opening the list; the one-line ellipsis stays.
  Truncated row descriptions clip without scrolling. Keyboard focus on a link shows the full text until focus leaves.
- Shared lists show the owner's name when owned by someone else.
- **[Decided]** An always-visible Search or add a list bar replaces the floating New list button.
  Reason: tasks and foods already search and add from one bar, so Lists follows the same pattern.
- The action bar holds the field, Add with a plus icon, Sort, and the info line in both layouts.
  It is the add bar of tasks and foods, with Sort after Add, so all three stay on the field's line.
- Below 64rem Add and Sort show only their icons.
- **[Decided]** The info line stays below 64rem, unlike the task add bar.
  Reason: Lists has no View options panel, so the line holds Reset and says why Add is disabled.
- Wide layouts keep this screen for managing lists, though the sidebar also lists them.
- Each row links to its list.
  Without lists, the screen says "No lists yet. A list groups tasks, such as Home or Work. Type a name below and press Add."
- A shared list shows "Shared by {{owner}}" under its name, or "Shared with 2 people" for the owner; local lists show neither (`SHR-3`).
- Rows follow the stored list order (`LST-8`); the sidebar shows the same order.
  While connected, the whole order follows the account as one value, so the latest order wins (`SYN-13`).
  **[Decided]** An order downloaded during a drag applies after the drop, which then wins as the newer edit.
  Drag a row by its handle, or press Alt+Up, Alt+Down, Alt+Home, or Alt+End on a row; the rows have no move buttons.
  **[Decided]** The handle also shows on touch screens, since it is the only way to reorder by pointer.
  A move announces "{{list}} moved to position 2 of 5." and focus stays on the moved row's control.
- **[Decided]** Each row ends with a More button, named "List actions: {{list}}", with the menu of the list view (`LST-9`):
  Edit list, Edit view options, Share list, and Delete list, which asks first and then opens All tasks with an Undo toast.
  Move to top and Move to bottom come before Delete list while reordering is on; a row at an end leaves out that end (`LST-13`).
  The menu comes from [list-actions.js](../../src/js/views/list-actions.js), shared with the List screen, whose menu has no move entries.
- In the sidebar, Alt+Up, Alt+Down, Alt+Home, and Alt+End on a focused list link move it; the sidebar has no drag handle.
- The order is the `todos.lists.order` preference, a JSON array of list identifiers, never stored or synced.
  Unknown identifiers are dropped; lists missing from it, such as new lists, follow in name order.
  [list-order.js](../../src/js/core/list-order.js) holds the helpers; another tab's change arrives as a `storage` event.
- [lists.js](../../src/js/views/lists.js) builds the screen; [reorder.js](../../src/js/views/reorder.js) drives the drag.

#### Many Lists
Design for 100 and more lists, up to 500 (`LST-10` to `LST-16`).
The sidebar retains its separate find field from 12 lists; this screen always shows its bar.
- **[Decided]** Matching ignores case and accents and finds the text anywhere in the name.
  This screen also searches descriptions.
  Results keep the order of the screen, with no ranking, so the order stays predictable.
  The field takes 100 characters, the length of a name.
  The rows filter once typing pauses for 150 ms (`TEC-16`).
- **[Decided]** The info line follows [Search and Add](#search-and-add): "124 lists", or "4 of 124 lists · Sorted by Name".
  A quiet Reset link ends it while the sort or the text differs from the default, and clears both.
- **[Decided]** The field carries `data-shortcut="add search"`; `n` and `/` focus it.
  Escape clears the text; Down moves into rows, where Enter opens the focused row.
  The text lasts for the session, and Back restores it with the scroll position.
- **[Decided]** Enter adds when Make Enter add is on; otherwise it only searches.
  Shift+Enter and Alt+Enter always add.
- **[Decided]** Add creates the list, clears the field and filter, and opens `#/lists/{{list-id}}/edit`.
  Focus moves to the editor's Name field.
  Add is disabled for blank, overlong, or taken names, including names in the Recycle bin.
  Uniqueness ignores case, accents, and repeated spaces; there is no Add anyway.
  The info line explains invalid names, for example "A list named Home exists."
  No match says "No list matches. Add creates it."
- **[Decided]** Sort: a "Sort: Manual order" button opens a menu with Manual order, Name (A to Z), Open tasks (most first),
  and Last update (newest first), where a list's last update is the latest `last-update-time` of its tasks.
  The choice persists in `todos.view.lists` (`TV-12`) and follows the account while connected (`SYN-13`).
  It never changes the stored order, as for tasks (`LV-7`).
  Compact layouts show the button as an icon in the pinned bar.
  Connected with a shared list, the menu ends with a Shared only checkbox that the info line names: "2 of 124 lists · Shared only".
  It keeps lists that others share with the user or that the user shares (`SHR-3`), persists as `shared` in `todos.view.lists`,
  and Reset clears it. Local mode and a user without shared lists see no checkbox and ignore a stored choice.
- **[Decided]** Reordering needs Manual order, an empty field, and no Shared only, as for tasks (`LV-8`, `LST-16`).
  Otherwise drag handles and move entries are hidden.
  Alt+Up, Alt+Down, Alt+Home, and Alt+End then announce "Reordering needs Manual order and no search."
- **[Decided]** Move to top and Move to bottom join the row menu while reordering is available.
  Alt+Home and Alt+End do the same on a focused row, also in the sidebar, as decided in T0257 for task rows.
  Each move announces "{{list}} moved to position 1 of 124."; focus stays on the row, which scrolls into view.
  Reason: a drag across 100 rows is slow, and the two ends cover pinning and parking a list.
  A drag keeps its edge auto-scroll, and a new list still appends at the end.
- **[Decided]** Reset clears the sort and text, and the info line hides it at the defaults.
- **[Decided]** Rows stay 48 px high (`--row-height`), and there is no density option; find and sort carry the scale.
- **[Decided]** Rendering: the sidebar renders every row, since 500 plain links are cheap.
  Up to 200 shown lists, this screen renders every row too, each with `content-visibility: auto` and `contain-intrinsic-size: auto var(--row-height)`.
  Unrendered rows then count at their real height, and a Back restores the scroll.
  Past 200 shown lists, the screen renders only the rows in view plus 10 rows each side, as task rows do.
  The rows' padding and a row's top margin stand in for the rows left out, so the scroll height stays true.
  A resize observer measures the rendered rows; the shortest sets the height of the others.
  Rows carry `aria-posinset` and `aria-setsize`, so assistive technology reports each row's place among all shown lists.
  The tab stop, the focused row or open menu, and a dragged row stay rendered out of view.
  Up, Down, Home, End, PageUp, and PageDown reach every shown list, rendering and scrolling to it.
  A drag takes its drop slots from the row heights, so it works across rows rendered during the drag.
  Row menus build on first open, so 500 rows hold no 500 menus.
  A click, Enter, Space, or Up or Down on a More button builds its menu just before the menu opens; a render drops the built menus.
  A dragged row and a drop target use `content-visibility: visible`, so their indicators are not clipped.
  The router waits for the first render of a newly mounted screen before it restores the scroll, so a Back lands on the same row.
  Reason: 200 lists keep find in page whole; past them, 500 lists render in about 195 ms instead of 393 ms.
  Known limitation past 200 lists: find in page sees only the rendered rows; the find field searches every list.
- **[Decided]** Budget: opening Lists takes at most 200 ms with 150 lists and 5000 tasks (`TEC-16`).
  With 500 lists it takes less than twice the 150-list time of the same run.
  Both checks run under 4x CPU throttling, and [performance.spec.js](../../tests/e2e/performance.spec.js) asserts them.
  Measured with windowing: 150 lists open in about 169 ms and 500 lists in about 195 ms, 1.15 times.
- **[Decided]** Opening reads no tasks of its own: the sidebar and this screen share one read of the lists and counts,
  which lasts until the next store write or the minute timer (`TEC-16`).
  [list-snapshot.js](../../src/js/core/list-snapshot.js) holds it. Before it, counting 5000 tasks and their memberships
  made Lists open in about 389 ms; with it, 150 lists open in about 165 ms and 500 lists in about 360 ms, under 4x throttling.
  The 500-list time was over twice the 150-list time, so the rows past 200 lists are windowed.
- **[Decided]** Counts: one shared pass builds the open and total count of every list from the tasks and memberships.
  It marks open task identifiers once, then walks the memberships once.
  The cost is tasks plus memberships, never lists times tasks.
  [list-counts.js](../../src/js/core/list-counts.js) holds it, with the newest task activity per list for the sort.
  [list-find.js](../../src/js/core/list-find.js) and [list-sort.js](../../src/js/core/list-sort.js) hold finding and sorting.
  A burst of store changes recounts once per animation frame, and both surfaces patch rows by list identifier.
- **[Decided]** Keyboard: the sidebar rows are one tab stop; Up, Down, Home, End, PageUp, and PageDown move between them.
  On this screen the rows are one tab stop too: Up, Down, Home, End, PageUp, and PageDown move between rows, Right moves to the row's More button, Left back.
  An unopened More button already reports `aria-haspopup="menu"` and `aria-expanded="false"`; only its menu is lazy.
  Tab and Shift+Tab leave the list; no ARIA grid role is used.
  The tab stop is the row last focused, else the first shown row, and survives renders; the More buttons stay out of the Tab order.
  `/` focuses this screen's field, and `l` focuses the sidebar's field, or opens this screen where there is none.
- **[Decided]** Announcements: a polite live region reads "4 of 124 lists" or "No list matches" after the rows filter,
  and "Sorted by Name" after a sort; the sidebar field is named "Find a list" (`TEC-15`).

#### Design alternatives
- **A.** Find, sort, and manual order on a flat list (chosen).
  Keeps the sidebar threshold and places search, add, and sort in the Lists action bar.
- B. Pinned lists with collapsible groups, such as Pinned, Shared, and Others.
  Familiar, but it needs a stored flag that must sync, and more chrome; revisit if manual order proves too weak.
- C. Windowing the Lists screen like task rows (chosen past 200 shown lists).
  A smaller DOM at 500 lists; find in page sees only the rendered rows.
  Pinned rows keep the tab order, and true row heights keep the restored scroll.
- D. A command palette on Ctrl+K to jump to a list.
  Quick for experts, but invisible on touch and a new component; the sidebar field with `l` is as fast.

### Task Editor
Wireframes: [Status](../design/ui-wireframes.html#task-editor), [Notes](../design/ui-wireframes.html#task-editor-notes), [Configuration](../design/ui-wireframes.html#task-editor-configuration), and [History](../design/ui-wireframes.html#task-editor-history).

- Wide layouts open it as a right panel next to the rows; compact layouts open it as a full screen.
- Single fields save on change, while Goal and Recurrence commit with `Cancel` and `Save`.
  Invalid values show a field error and never save.
- **[Decided]** Four tabs with underline styling follow the WAI-ARIA tabs pattern, using the vendored tabs.js.
  The tabs are Status, Notes, Configuration, and History, each as wide as its name (`TSK-18`).
  The sunken tab band stays pinned while the tab scrolls; the selected tab uses the panel surface.
- **[Decided]** The editor keeps four tabs at `--text-base` on every task; a recurring task's stats open from History (`STAT-1`).
  A fifth tab, Stats, overflowed the 390 px panel by 25 px at `--text-base` and needed `--text-sm` on every tab.
  An old `?tab=stats` link opens Status, like any unknown tab.
  Rejected: a fifth tab in `--text-sm`, which shrank every tab for one used now and then.
  Rejected: a scrolling tab strip, which would break the no-scroll rule of `TSK-18`.
- **[Decided]** The editor opens on Status, the most used tab, except for a task just added.
  A task added from the add field opens on Configuration, through the route query `?tab=configuration`.
  Arrow keys move between the tabs, and Home and End jump to the first and last.
- A field error on a hidden tab, such as a late validation failure, selects that tab and focuses the field.
- **[Decided]** The description names the panel in its header, beside Close, on every tab (`TSK-23`).
  - It replaces the "Task" title, so the tabs sit right under the header ([Header](../design/ui-wireframes.html#task-editor-header)).
  - The row's status icon precedes the medium-weight description, with muted status words underneath.
  - The description keeps to one line, centered on Close, and never wraps.
    A long one ends in an ellipsis, and its tooltip holds the whole text.
    Bare `https://`, `http://`, `www.`, and `mailto:` addresses in it are clickable links while keeping the ellipsis (`TSK-19`, `NOT-7`).
    The header clips without scrolling. Keyboard focus on a link shows the full text until focus leaves.
  - It stays in place while a tab scrolls; Configuration edits it.
- Editor dates use the task timezone and name Today, Yesterday, or Tomorrow, otherwise a date with its year.
  A tooltip gives the full date and time; mid-sentence day names use lowercase.
- **[Decided]** Labels sit in a left column; fields, choices, and buttons sit in a right-hand column (`TSK-18`).
  - Fields fill that column, and buttons end at the panel's right edge.
  - Goal and Recurrence headings label their drop-downs.
  - Hours and Minutes share a compact row, labeled Time spent or Target.
  - Narrow panels shrink the label column from 8rem to 6rem at most; longer labels wrap between words.

#### Status Tab
- **[Decided]** Status shows progress and only the actions that change it; it has no status buttons.
  What is logged decides the status, as ADR-0006 defines.
- **[Decided]** On recurring tasks, period navigation heads the tab with `‹`, the period title, `›`, and `Today` (`TSK-25`).
  - Current period titles read like `"Today, Tue 17 Nov"` or `"This week, 16 – 22 Nov"`; `›` is disabled and `Today` hides.
  - Past period titles show only their date, such as `"Mon 16 Nov"` or `"9 – 15 Nov"`, keeping one line beside `Today`.
  - `‹` disables at the oldest period; moving back loads earlier periods from the service while connected or from local stores.
  - When a pressed navigation button disables or hides, focus moves to its enabled sibling or the status heading.
  - One-off tasks have no period navigation.
- The progress box follows: the progress and target in large text, a meter, and a second line for what comes next or the verdict.
  - A past period puts its verdict on the second line, such as `"Completed: reached on Sat 14 Nov."`
  - Above an "at most" limit, the box turns orange and shows the overage, such as `"Ended 120 kcal over the limit."`
  - A Check count goal marks the current pace on its meter, such as `"pace now: 1"`, a whole number; the marker stays at the share of the window gone.
    The words stay inside the box at every point of the window.
    Behind pace, it reads `"Behind pace: half the week is gone, 0 of 3 done."`
- **[Decided]** Status actions sit under the progress box, right-aligned, only while their preconditions hold (`TSK-4`):
  - Check count, at least 1: `Mark started` (or `Unmark started` while no entry applies and progress is 0) and `Check off`; once done, `Mark not done`.
    `Mark not done` undoes the check entry and shows the same Undo toast as a row uncheck (`"Marked {{description}} not done."`).
    A carried value counts as progress, so it hides `Unmark started`.
  - Check count, at least N (and open Check count, at most): `Log one`; the checks stepper goes, since Remove on an entry replaces its minus.
  - Failed "at least" one-off: `Reopen`; the task stays open and overdue, since `expire` never repeats.
    A failed "at most" task offers no `Reopen`; editing or removing its entries changes its verdict instead.
  - `"Check off previous period"` goes: `‹` and `Add entry` on that period replace it (`TSK-16`, `TSK-25`).
  - Planned (not drawn as live): a goal of None on a one-off task will offer `Mark completed` and `Reopen` once its event is decided.
  - Cancel task and Uncancel stay in the Configuration tab's Danger zone.
- The entries follow, under a rule: the live entries of the shown period, newest first (`TSK-24`).
  - The header row puts `Entries` on the left and a quiet `Select` button on the right.
  - `Select` turns entries into checkboxes, replaces `Select` with `Remove {{n}} entries` (danger) and `Done`, and hides `Add entry`.
  - `Remove` stays disabled until at least one entry is checked; `Done` or changing periods exits selection mode.
  - Removing selected entries refolds the period's progress and verdict at once and shows one Undo toast.
  - Each entry row shows time, value and optional comment, and Edit and Remove icon buttons, matching quick entry.
  - Bare `https://`, `http://`, `www.`, and `mailto:` addresses in entry comments render as clickable links (`TSK-21`, `NOT-7`).
    Long addresses wrap anywhere; comments stay plain text, and edit fields, toasts, tooltips, and search stay plain text.
  - Times follow History rules, so a weekly period shows `"Mon, 19:10"`.
  - On a shared task, the time line adds the author after the time: `You`, `Collaborator`, or `Former member`.
    Unshared tasks keep the time alone; the author never wraps and ends in an ellipsis when long.
  - **[Decided]** There is no `"Total"` line under entries: the progress box shows the period's total.
  - Remove hides the entry, updates the row and editor, and shows an Undo toast; dismissal or leaving posts `undo-log`.
- **[Decided]** A right-aligned `+ Add entry` button (or `+ Add entry on {{period}}`) opens the shared [entry form](#entry-form) in place (`TSK-21`, `TSK-25`).
  - The box is titled `"Add entry"` or `"Add entry on {{period}}"`, with a close button; opening focuses its first key field.
  - It holds the measure's parts, optional `Time spent` on any measure except Time spent, `Comment`, and `When`.
  - `When` is a chip with `Now`, `Earlier today`, `Yesterday`, and a date and time; it defaults to `Now` on the current period and to 12:00 on the last day of a past period, clamped inside its window.
    Choosing a time in another recurring period logs into that period and switches Status to it.
  - A Check count task adds a checkbox: `"Counts as done"` on "at least 1" tasks, `"Counts as one"` on others.
    Off requires a time spent and logs it with an optional comment without counting; it has no hint line.
  - Every entry carries a value and Comment is always optional; free-form remarks belong in Notes.
  - Submitting closes the box, returns focus to `+ Add entry`, and shows an Undo toast.
  - Food tasks use [Food Parts](#food-parts) directly, with no `"From food catalogue"` heading or separate Amount field.
- **[Decided]** Editing and past corrections work at any age, even when they change a past verdict (`TSK-26`).
  - Selecting Edit replaces the row with the filled [entry form](#entry-form) and right-aligned `Cancel` and `Save`.
    Its `"Edit entry"` heading has a close button that cancels, so every entry editor closes the same way.
  - An edit posts a new `log` at the entry's original time (or updated `When`), then an `undo-log` of the old entry.
    There is no `edit-log` event.
  - A save that changes a verdict warns live above `Cancel` and `Save` before saving.
    Example: `"Saving changes Mon 16 Nov from Failed to Completed: 1,540 of max 1,600 kcal."`
    Moving `When` across closed periods checks both the old and new periods for verdict changes.
  - Each save, removal, and bulk removal shows an Undo toast.
    Undoing a save posts the original entry at its original time and period, then undoes the replacement.
  - Cancel or Escape closes the inline edit without closing the editor and returns focus to Edit.
    After saving, focus moves to the replacement entry's Edit button.
  - Editing a food entry fills Food, Quantity, and the kcal sum from its stored food values.
    Until the service stores food values, derive them from the comment and amount.
    A food removed from the catalogue keeps its quantity editable from its stored unit kcal, with an alert note.
    Choosing another food or unit uses the current catalogue; an entry without food values edits as plain kcal and comment.
  - The client's 24-hour grace rule is removed; dropping the service's 7-day late-event limit is tracked separately.
- A cancelled task reads Cancelled, with `"Uncancel in Configuration"`.
  Checks are then disabled, while time and amounts still log, as ADR-0006 allows.
- A focused control that becomes disabled or hidden passes the focus to the status line.
- A viewer or a deleted task sees the status, progress, and entries without modification controls.
- [task-editor.js](../../src/js/views/task-editor.js) builds the Status tab.

#### Notes Tab
- An add field, then the note thread, newest first (`NOT-1` to `NOT-7`).
- Adding a note returns focus to the cleared add field.
  The full-width field is named "Add or search notes"; typing filters the thread against the Markdown source text.
  The match ignores case; a search without a match shows "No notes match.".
  The thread shows global notes, then those of the current occurrence, then those of earlier ones.
  A note on an earlier occurrence shows its number and period, such as "#2 · Yesterday"; current ones need no mark.
- Notes render a safe Markdown subset built with DOM nodes only, never `innerHTML` (`NOT-1`, `NOT-7`).
  - Supported blocks: paragraphs with kept line breaks, one-level `-` or `*` bullet lists, and `1.` numbered lists.
  - Headings `#` to `###` render as bold paragraph lines, never document headings, keeping the page outline intact.
  - Supported inline syntax: `**bold**`, `*italic*`, inline `code`, and `[label](url)` links.
  - Images show as their alt text and never load files; raw HTML and unsupported syntax stay plain text.
  - Bare `https://`, `http://`, and `www.` addresses become links, with `www.` linked as `https://www.`.
  - Links end before trailing punctuation like `.`, `,`, `)`, or `!`, unless the address opened the parenthesis.
  - Only `https:`, `http:`, `mailto:`, and app routes (`#/...` or public URL) become links; other schemes stay text.
  - App routes open in the same tab; other links open in a new tab with `rel="noopener noreferrer"`.
  - Long addresses wrap anywhere inside a note; links keep the app link style, focus ring, and Tab order.
  - The add and edit fields remain plain-text textareas holding Markdown source; clicking a link never starts editing.

#### Configuration Tab
- **[Decided]** The parts come in this order, with one divider between each:
  1. Description: a multi-line field of at most 500 characters (`TSK-1`).
  2. Lists: an Add to list combo box followed by removable chips (`TSK-8`).
  3. Goal, then Recurrence, then Time window.
  4. Danger zone, last, on every task.
- Each part has a bold heading.
- **[Decided]** Goal is a drop-down of Check, At least, and At most (`TSK-15`).
  - Check is a plain check-off, the default: at least 1 check, with no other field.
  - At least and At most add Measure, Target, and Unit.
  - Measure: Check count, Time spent, Amount (sum), or Latest value.
  - Target: a whole number for Check count, hours and minutes for Time spent, and up to 3 decimals for Amount and Latest value.
    Check count and Time spent allow 1 to 999,999,999,999; Amount and Latest value allow 0 to 999,999,999,999.999.
    Time spent moves 60 or more minutes into Hours as entries do; the 0 the editor fills into Hours counts as blank.
  - Unit: a label of at most 20 characters, such as kcal or kg, for Amount and Latest value only.
  - A muted line says what succeeds, such as "Each week succeeds at 3 h 20 min or more."
  - At most needs a due time or a recurrence, or Goal shows "At most needs a due time or a recurrence."
- **[Decided]** Recurrence is a drop-down of Never, Day, Week, Month, or Year (`TSK-16`).
  A first choice also sets every 1 and the browser's timezone; Never stops the recurrence.
  A recurring task then shows Every (1 to 99), Ends on (a date), Ends after (a count), and Timezone.
  Timezone takes an IANA name, with the browser's zones as suggestions.
- Time window holds Starts, Due, and When overdue (`TSK-5`, `TSK-20`).
  - Starts: an optional date and time field; before it, the task is upcoming.
    It must lie before the due time and before the recurrence end date.
    It stays editable while period 1 is the only period, open, and free of user events, such as a start or a log.
    Otherwise it reads as text.
  - Due: a date field, an optional time field, and Clear (`TSK-5`, `TSK-6`).
    A recurring task hides Due and When overdue, since its periods set its windows.
  - When overdue: Keep open or Fail, shown for "at least" goals with a due time (`TSK-7`).
    "At most" goals always get a verdict at their due time.
- **[Decided]** The Danger zone holds Cancel task and Delete task, on every task.
  - Cancel task posts `cancel` and then reads Uncancel, which posts `reopen`.
    It is disabled on a closed occurrence, such as a finished one-off task, since the service refuses `cancel` there.
    Its tooltip then reads "A finished task cannot be cancelled."
  - Delete task moves the task to the recycle bin and shows the Undo toast (`TSK-11`).
- Goal, recurrence, start time, due time, and overdue behavior save as one lifecycle rule edit.
  Every Configuration field holds a [Task Configuration Draft](#task-configuration-draft) until `Save` or Enter (T0450).
  `Cancel` restores every field, and closing the panel with unsaved edits asks `"Discard changes?"`.
  Past its period end, the status shows Ready with progress 0 until the task rolls over.
  A Latest value goal shows the carried value instead, such as "79.8 kg (carried)".

#### History Tab
- **[Decided]** History of a recurring task has a `Stats` button beside Refresh, before it, in the same secondary style (`STAT-1`).
  - It opens the task's stats in the [Stats view](#stats), through `#/stats/{{task-id}}?back={{editor-route}}`.
  - The `back` query names this editor, so closing the stats returns to it, on History, with focus on `Stats`.
  - One-off tasks show no `Stats` button, since stats cover recurring tasks only; it follows Recurrence as it changes.
  - Viewers and deleted tasks see it, since stats change nothing.
  - The two buttons share one row at the end of the summary, closer to each other than to the facts above.
  - Rejected: a History and Stats strip that looked like tabs, since its Stats left the editor.
- **[Decided]** History shows occurrences only; raw task events belong to the admin console.
- Summary lists creation and update days, occurrence totals and shares, and the live entry count.
  Counts come from local stores, including while connected, and can lag behind synchronization.
- History loads when its tab first shows, or at once when the editor opens on it; Refresh reloads the records and counts.
- A From and To date filter in the task timezone selects occurrences whose period overlaps the range.
  It defaults to the first day of the occurrence four before the current one, through today.
- **[Decided]** Each occurrence folds; the newest starts open, and the others open on demand.
  - The summary shows a status icon, number, and period above progress, then counts such as "3 entries · 1 note".
  - The icon names the outcome in its tooltip; the current occurrence turns orange when not on track.
  - A missed period shows the To do icon, and a partly done one the In progress icon.
  - A one-day period shows its day; a longer one shows its first and last day, such as "26 Oct – 1 Nov 2026".
- An open occurrence lists its Changes, then its live Entries, then its Notes, each newest first.
  - **[Decided]** Each occurrence offers `Edit entries`, a quiet button beside the fold's first group title (`TSK-17`).
    It shares a center-aligned row with that title and opens the Status tab at that occurrence's period (`TSK-25`).
    An empty fold right-aligns it alone. Activating it moves focus to the Status period title, or the status line on one-off tasks.
    Viewers and deleted tasks see no `Edit entries` button.
  - Each record takes a time line, then its contents indented below, so long values and comments keep the width.
  - Entries show values, then the multiline comment with clickable plain-text links (`TSK-21`, `NOT-7`); undone entries never show.
  - Changes are rule edits, cancels, and reopens, such as "Goal: max 1,500 → max 1,600 kcal".
  - Notes render the same Markdown subset and clickable links as the Notes tab (`NOT-1`, `NOT-7`).
  - **[Decided]** A time shows only what its period leaves open, judged from the period itself so older occurrences stay right after a rule edit:
    - A one-day period shows the clock, such as "19:10".
    - A Monday-to-Sunday week adds the weekday, such as "Mon, 19:10".
    - A calendar month shows the weekday and day, such as "Mon 16", and a calendar year the day and month, such as "16 Nov".
    - Any other multi-day period, including one-off tasks and multi-unit intervals, shows "2026-11-16 19:10".
  - Each time line shows the author after the time, such as "Mon, 08:05 · Sam Roe", or You in local mode.
  - The time's tooltip names the full date.
- **[Decided]** The list shows 20 occurrences; Load more adds 20 and moves the focus to the first one added.
  Filter changes reset paging; Refresh keeps the number shown.
- An open history shows note changes without a refresh.
- While connected it reads the server routes page by page; in local mode, or when they fail, it reads the local stores.
  It reads further pages only until the shown occurrences hold all their events.
  [task-history.js](../../src/js/views/task-history.js) builds it.

#### Shared Editor Rules
- Each note names its author: You for own notes, Collaborator for others, Former member for a deleted account.
- Each note line reads date and time, then author, such as "Today, 09:40 · You", then "edited" after a change.
- Only own notes have Edit and Delete.
- The user's own notes have Edit and Delete in a More menu; deleting a note asks in place first.
- The note edit form has a Belongs to select: Whole task, then occurrences 1 to the current one, newest first.
  Options carry the history labels; while connected, the edit form reads earlier periods from the server.
  It shows the current link as text and works by keyboard.
- The note edit commits with a primary `Save` after a secondary `Cancel` (Rule 2).
  - Escape in the text, `Belongs to`, or either button cancels the edit only and returns focus to More.
  - Enter in `Belongs to` saves; in the text, Enter adds a line, and Ctrl+Enter or Cmd+Enter saves.
  - **[Decided]** The text keeps a plain Enter for new lines, since notes hold multi-line Markdown.
  - Closing the panel by Close or Escape asks `"Discard changes?"` while the edit holds changes.
  - The dialog offers secondary `Keep editing` and danger `Discard`; an unchanged edit closes at once.
- A viewer sees all fields read-only and a banner naming the list owner (`SHR-4`).
  Only the task owner or the owner of a list holding the task sees the Danger zone.
- A deleted task opens read-only with a Restore button (`BIN-6`).
  It hides Clear, Add to list, chip remove buttons, Add entry, Select, entry Edit and Remove, History Edit entries, add note, and Danger zone.
- [task-editor.js](../../src/js/views/task-editor.js) and [notes.js](../../src/js/views/notes.js) build it.
- Escape in a field changed since it got focus restores its on-focus value; nothing saves and the editor stays.
  Escape again, or from an unchanged field or a button, closes the editor ([Form Commit Controls](#form-commit-controls) Rule 1).
  The panel asks `"Discard changes?"` before Close or Escape drops a dirty edit; a note edit is the first (T0437).
  Escape inside an open Status Add entry form or inline entry edit cancels that form first without closing the editor.
- A due time without a date shows "Enter a date to set a time." on the date field.
- The due date and time save with the draft on `Save`; a year below 1000 is an error.
  A due time of exactly 23:59 shows as date-only (`TSK-6`); field errors also go to a polite live region.
- Escape in a note's edit field cancels that edit only; a typed new note stays as a draft for the session.
- Add to list matches lists by name, and offers Create list "{{name}}" for a new name.
- Due date, Due time, and Clear take one row each.
- Deleting from the editor closes it and shows the Undo toast; focus returns to the rows or the add bar.

### List Editor
Wireframe: [List editor](../design/ui-wireframes.html#list-editor).

- **[Decided]** The list editor opens where the task editor opens, and behaves the same way.
- Wide layouts open it as the right panel; compact layouts open it as a full screen.
- Edit list in the list header opens it, and so does Add in the Search or add a list bar for the list it creates (`LST-1`, `LST-2`, `LST-4`).
- An existing list's name and description save on change, without Save or Cancel buttons, unlike task Configuration.
- A duplicate or empty name shows a field error and is not saved (`LST-3`).
- On `#/lists/new`, `Create` or Enter in Name creates the list (`LST-1`).
- **[Decided]** A secondary `Cancel` comes before the primary `Create`, like the new food draft (Rule 3).
  `Cancel` drops the draft without asking and closes the panel.
- Closing a changed draft, with Close or Escape, asks `"Discard changes?"` first; an untouched draft closes silently.
- `Cancel` and `Create` sit right-aligned with the fields, below the rule under them, and hide once the list exists.
- Details show the creation time and, when connected, the owner.
- A role below editor sees the name and description read-only under a banner naming the owner (`SHR-4`).
- A Sharing section follows the details; see below.
- A Calendar feed section follows Sharing for every saved list role.
- The final Danger zone places "Deleting a list never deletes its tasks." above the right-aligned Delete list button.
- Deleting a list asks for confirmation and states that its tasks stay (`LST-6`, `LST-7`).
- The description shows a counter, such as "36 / 1000" (`LST-2`); `aria-describedby` links it to the field.
- **[Decided]** A created new list keeps the editor on `#/lists/new`, so typing goes on without a reload of the panel.
- Details, Sharing, and Delete list appear once the new list exists.
- Closing the editor, also with Back, saves a typed valid name or description first, like the task editor.
  A field fixed after an error saves too, and closing also closes an open Delete list dialog as Keep.
- [list-editor.js](../../src/js/views/list-editor.js) builds it; the List screen's Delete list uses its dialog.

### Sharing Section
- **[Decided]** Sharing is a section of the list editor, not a separate dialog.
- It shows the owner and every person with access (`SHR-1`, `SHR-2`).
- For the owner, Invite someone comes first on a sunken card, followed by People with access.
- The invite card has an email field, a role select defaulting to Task editor, an Invite button, and its status line.
- People with access lists the owner first, then each person as one compact row (`SHR-9`):
  email, role as plain muted text, then a pencil and an x, as in the owner row, which shows "Owner" and no actions.
  The role column keeps one left edge and the x glyph, not its hit box, sits on the list's right edge.
  - The pencil (`edit` icon, "Edit role of {{email}}") turns the role into a select and itself into Save (`check` icon, "Save the role of {{email}}").
    The x then becomes Cancel ("Cancel the change of {{email}}"), restores the role, and brings the pencil back.
    Focus moves to the select, and returns to the pencil after Save or Cancel.
  - Escape cancels the role edit first; while one is open it never closes the editor.
    Save with the role unchanged behaves as Cancel.
  - Otherwise the x ("Stop sharing with {{email}}") opens an in-row `.inline-confirm`, "Stop sharing this list?", with Keep and a danger Stop sharing button.
    It replaces the pencil and x, keeps the email and role, and sits under them at the full row width.
    Escape and Keep close it, and focus returns to the x.
  - Icon buttons are 44 px targets with a label tooltip; a tooltip never breaks inside a word, and a long address ends in an ellipsis (…).
  - Role and actions stay on the email's line when they fit.
    Otherwise they wrap under it as one right-aligned group; the email wraps anywhere and never truncates.
  - A role edit survives a sync redraw. It is keyed by email, since a role change creates a new rule id.
  Wireframe states: Shared, Editing a role, Stop sharing question, and Long address ([List editor](../design/ui-wireframes.html#list-editor)).
- When only the owner has access, it says "Not shared with anyone yet."
- Each role option of the invite row has a one-line explanation, such as "Can add, edit, and reorder tasks".
  The role of a person shows the name only, with the explanation as a tooltip of the select, to fit narrow panels.
- **[Decided]** Invite sends a sharing request (`POST /api/sharing-requests`), which also reaches an address without an account.
  The person gets access once they accept, so the status line says "Invitation sent to {{email}}." and the people list does not change.
  Pending invitations appear below People with access in the same row shape: email, "Invited as {{role}} · {{day}}", and an x ("Cancel the invitation of {{email}}").
  The x cancels at once, without a confirmation.
  An empty list says "No pending invitations."; accepted and expired requests leave the list on the next read.
  Servers with schema older than 0.23 hide this section and receive no pending-invitation list requests.
- **[Decided]** The service has no call that changes a role, so Save removes the rule and adds it back with the new role.
  If the new role is refused, the old role is added back and the status line gives the reason.
- **[Decided]** Under [Form Commit Controls](#form-commit-controls) Rule 1, a role change is one field that picking the old role reverts.
  It can save on change, superseding the Save icon of `SHR-9`; Stop sharing and Invite ask first (T0445).
- **[Feedback Needed]** Open points of the design, drawn with the default below until the review changes them:
  - A pending invitation's x cancels at once (default), or asks first.
  - Stop sharing asks only (default), or asks and then shows an Undo toast.
  - Save reuses the `check` icon (default), or gets its own `save` icon.
- Other users see the owner and their own role, read-only, with no controls (`SHR-3`).
- Offline, every control is disabled and a banner says sharing needs a connection (`SHR-6`).
- In local mode, the section only says "Connect to share this list" and links to the Connection section of Settings.
- [sharing.js](../../src/js/views/sharing.js) builds the section; [permissions.js](../../src/js/core/permissions.js) holds the role rules (`SHR-5`).

### Recycle Bin
Wireframe: [Recycle bin](../design/ui-wireframes.html#recycle-bin).

- Rows show a type icon, the name or description, and "Deleted 5 days ago · 25 days left" (`BIN-1`).
- Each row has Restore and Delete permanently (`BIN-2`, `BIN-4`).
- Delete permanently asks in the row first, with Delete and Keep buttons.
  If the delete fails, a toast says so and the question stays open with focus in it.
- **[Decided]** Empty recycle bin is the only item of the view actions menu "Recycle bin actions" in the top bar (`BIN-7`).
  The button and its slot are hidden while the bin is empty.
  Choosing the item asks in place, in the toolbar: "Permanently delete 1 list and 2 tasks? This cannot be undone." with Keep and Delete all; it counts the whole bin, whatever the filter or selection.
  Focus goes to Keep when the question opens. Escape or Keep closes it and returns focus to the menu button; while connected, emptying and Delete permanently apply to the account on every device, and wait in the queue while offline. A toast says "Recycle bin emptied." or that emptying failed, and the question stays open.
- A find field and an All, Lists, Tasks choice sit under the toolbar while the bin has entries (`BIN-8`).
  The field takes 100 characters, with the placeholder "Find in the recycle bin"; `/` focuses it.
  Text matches list names and task descriptions anywhere, ignoring case and accents, in bin order with no ranking.
  Rows filter once typing pauses for 150 ms; the type choice applies at once; both last for the session.
- An info line reads "37 entries", or "4 of 37 entries" when filtered, and announces the count politely.
  A quiet Reset link clears text and type.
- While the filter narrows the bin, the toolbar shows Restore {{n}} and Delete {{n}} permanently; with no match, it is empty and hidden (`BIN-9`).
  Restore acts at once and toasts the counts, such as "Restored 1 list and 2 tasks.", adding "1 could no longer be restored." for an expired entry.
  Delete asks in place first: "Permanently delete 1 list and 2 tasks that match? This cannot be undone." with Keep and Delete all.
  Escape, Keep, or a filter change closes the question. The filter stays after either action, and focus moves to the find field.
- No match says "Nothing in the recycle bin matches "{{text}}"."; with only a type, "No deleted lists." or "No deleted tasks."
- Escape in the field clears the text; Down moves into the rows. Restoring or deleting keeps the filter.
- Days left count to the exact purge time, 30 times 24 hours after the deletion.
- Restoring shows a toast linking to the restored item (`BIN-3`).
- An empty bin says that deleted items stay here for 30 days; otherwise that note sits above the rows.
- Compact rows show only the days left and an icon-only Delete permanently; the question takes its own line.
- **[Decided]** Each row starts with a checkbox named "Select {{name}}" (`BIN-10`); a "Select all" checkbox above the rows covers the rows the filter shows, as a native tri-state.
  Select all has the same 44 px target and left edge as the row checkboxes, so every box sits on one vertical line.
  Shift-click selects a range from the last clicked row; Space toggles the focused checkbox.
  Rejected: checkboxes behind a Select button, which would add a step to a view whose rows already hold two buttons.
- **[Decided]** The selection is limited to the visible rows: a filter change drops the selected rows it hides.
  Rejected: keeping hidden rows selected, because a bulk action would then touch rows the user cannot see.
- While at least one row is selected, the bulk bar shows "{{n}} selected", Restore {{n}}, and Delete {{n}} permanently in place of the filter buttons; with no selection, those return, and with no filter the toolbar is hidden (`BIN-9`, `BIN-10`).
  The count is announced politely.
  Restore acts at once and toasts the counts, adding "1 could no longer be restored." for an expired entry.
  Delete asks in place first: "Permanently delete 1 list and 2 tasks? This cannot be undone." with Keep and Delete all; Escape or Keep closes the question and focus returns to the bulk bar.
  After either action the acted rows leave the selection, the filter stays, and focus moves to the find field.
- A selected row hides its own Restore and Delete permanently, so a row never offers an action that differs from the bulk bar.
  The selection lasts for the session and drops entries that leave the bin.
- **[Decided]** Task rows show a details line under the name: the status of the current occurrence as plain text, then "In: Home, Errands", or "In no list" (`BIN-11`).
  Rejected: the status chip of the task list, which would add color to a view that otherwise stays quiet.
  Up to 3 list names show in alphabetical order, then "+{{n}} more"; a long name ends in an ellipsis with its full name as the tooltip.
  A list that is itself in the bin shows with a small bin icon and the tooltip "In the recycle bin"; restoring the task does not restore it.
  List rows keep their current lines.
- At 390 px, the checkbox and the details line fit without wrapping the actions; the details line wraps to two lines and then ends in an ellipsis.
  Shift works on the whole 44 px target around the box, and a Shift press there selects no page text.

### Stats
Wireframes: [Stats](../design/ui-wireframes.html#stats), including sorted by streak, the Stats actions menu, no match, and one task.

- **[Decided]** Stats is a utility view that the user menu opens, with the close button of [Utility view exit](#utility-view-exit).
  Rejected: a sidebar and bottom bar item, which would cost bar width for a view used now and then.
- It lists every recurring task that is not cancelled or deleted; ended series follow the others (`STAT-5`).
- **[Decided]** Rows sort by completion rate, lowest first, by default.
  Rejected: sorting by name by default, which would bury the tasks that need attention.
- **[Decided]** Users sort the rows by any column, in both directions (`STAT-8`):

| Column          | Sorts by                         | Ascending reads        | Descending reads     |
| :-------------- | :------------------------------- | :--------------------- | :------------------- |
| Task            | Description                      | by name, A to Z        | by name, Z to A      |
| Last 12         | Completed periods among the dots | fewest completed first | most completed first |
| Completion rate | Rate                             | weakest first          | strongest first      |
| Streak          | Current streak                   | shortest streak first  | longest streak first |

  - From 40rem of list width, a header row names the columns over the rows; each header is a sort button.
    The active header shows an arrow, up for ascending, and its name ends in "sorted ascending" or "sorted descending".
  - **[Decided]** Narrower lists have no columns, so they sort through the view actions menu "Stats actions" in the top bar.
    The button shows only while the list has no column headers; wide lists keep the headers alone.
    Rejected: a `Sort by` select and a direction button above the rows, which took a row on a phone.
  - The menu holds two radio groups, each headed by its name, and the current order shows as checked:
    - Sort by: Task, Last 12, Completion rate, and Streak.
    - Order: the two orders of the key, named as in the table, such as "Weakest first" and "Strongest first".
  - Choosing an item applies it at once and closes the menu; the focus returns to the menu button.
  - A new key starts ascending; choosing the active header again reverses it, and a checked key keeps its order.
  - Ended series stay last under every sort; under rate and streak, rows without enough history follow the valued rows.
  - Ties go by description, A to Z. The order lasts for the session and works together with the search.
- **[Decided]** A search field heads the overview and filters rows by description while the user types (`STAT-7`).
  Matching ignores case and, as in other find fields, accents. `/` focuses the field.
  Without a match, "No matching tasks." replaces the rows and the field keeps focus.
  The typed text lasts for the session.
- The info line reads "6 recurring tasks, weakest first · the share completed over each one's last 12 periods"; it names the active order.
  A key under it names the three dots: solid green Completed, red ring Failed, light blue In progress.
- **[Decided]** Each row spans two lines, with a strip of dots under them:
  - Line 1: the description on one line with an ellipsis, and the completion rate at the end.
  - Line 2: the repeat icon, the interval, and the goal, such as "Daily · at most 1,600 kcal", then the streak, such as "2-day streak" or "No streak".
    An ended series adds "Ended 8 Nov" after the goal.
  - The strip holds one dot per period of the last 12, oldest first; a task with fewer shows fewer.
- The rate and streak follow the [Task Stats](#task-stats) rules; the strip's 12 periods include the open one, and the rate counts the finished dots.
  The streak spans every finished period, not only the strip.
- **[Decided]** Rows without two finished periods precede ended series; their rate shows a dash and their streak slot reads "Not enough history yet."
- While connected, each row reads its occurrences from the service route, as [History](#history-tab) does; local mode and a failed read use the local stores (`STAT-6`).
  [stats.js](../../src/js/views/stats.js) builds the view; `overviewOf` and `sortOverview` in [stats.js](../../src/js/core/stats.js) compute the rows.
- **[Decided]** A row opens `#/stats/{{task-id}}`, the stats of that task, in the Stats view (`STAT-7`).
- From 40rem of list width, a row becomes one line: name and meta, then the dots, the rate, and the streak, centered on one line.
- Rows are at least 44 px tall and the whole row is one link; the dots carry a summary for screen readers, such as "Last 12 days: 7 completed, 4 failed, 1 open".
- The empty state reads "No recurring tasks." with "Stats appear here once a task repeats. Set its Recurrence in the task's Configuration." and an `Open All tasks` button.

#### One task
- A row of the overview, or the `Stats` button of a recurring task's [History](#history-tab), opens it.
- It holds the task description as heading, then the range, tiles, and chart or table of [Task Stats](#task-stats).
- **[Decided]** The last section draws no closing line, in Chart and Table modes alike.
  The table ends on its last row's own border.
- **[Decided]** The view's close button and Escape are the one way out; the screen has no back link and no `Open task` link.
  - Opened from a task editor's `Stats` button, they return to that editor on History, with focus on `Stats`.
    The route `#/tasks/{{task-id}}?tab=history&focus=stats`, or its list form, says so.
  - Opened from a row of the overview, or any other way, such as a direct link, they return to the overview.
    The overview keeps its search text.
  - **[Decided]** The close button keeps its close glyph and is named for where it leads: `Back to the task` or `Back to Stats`.
    The task's description could run long, so the name says "the task" instead.
- **[Decided]** A table period, or Enter on a chart column, opens the editor on Status at that period.
- **[Decided]** A one-off, cancelled, deleted, or unknown task replaces the address with `#/stats`.
- The user menu item stays marked current.
- The overview and each task keep their own scroll position.

#### Task Stats
Wireframe: [Stats](../design/ui-wireframes.html#stats), the one task states.

- **[Decided]** Stats counts finished periods only; the open period is drawn but never counted (`STAT-2`).
  A finished period is Completed or Failed; a missed period failed at roll-over, so it counts as Failed.
  Cancelled periods, and every period of a cancelled task, stay out.
- **[Decided]** A range control heads the stats: `12 weeks`, `30 weeks`, or `All`, named by the recurrence unit (`STAT-4`).
  It defaults to 12 and lasts for the session. A yearly task offers only `All`.
  The tiles and the chart follow it; `All` draws at most the latest 90 periods and says so under the chart.
- Four tiles follow, two across on a phone and four across from the wide view, each with a label, one large value, and a muted note (`STAT-1`):
  - Completion rate: completed over finished periods in the range, noted "9 of 11 weeks".
  - Current streak: Completed periods in a row up to the latest finished one, noted "Best: 5 weeks".
    The open period adds to the streak once it is Completed; one still short of its goal neither adds nor breaks it.
    Streaks span every finished period, not only the range.
  - Average a {{unit}}: mean progress of finished periods in the range, noted "Target 3 h 20 min" or "Limit 1,600 kcal".
    Check count goals show checks with one decimal; a Latest value goal shows Latest, its value at the latest period end.
  - Entries: live entries in the range, the open period included, noted with the mean per period, such as "2.9 a week".
- A muted note under the tiles reads "Rates and averages count finished weeks. This week is still open."
- **[Decided]** Progress by period is a column chart, oldest on the left, under a title and a Chart or Table choice (`STAT-3`).
  - A value axis marks 0, the target or limit, and the top; a solid line crosses at the target and the key names it.
  - Completed is solid green, Failed is solid red, and the open period is striped blue, matching the filled, filled, and half-filled status icons.
    Shape and fill differ beyond color; the open period stays blue even above a limit, since its verdict comes at the period end.
  - Columns take at most 24 px with a 2 px gap, grow from one baseline, and round only their tops.
  - Date marks name the first day under every 4th column, or every 7th for days, and never crowd one another.
  - A key under the chart names Completed, Failed, In progress, and the target or limit with its value.
  - **[Decided]** The chart centers in the stats column, with the key centered under it.
    A blank gutter on the right mirrors the value axis, so the plot's center is the column's center.
    Both fit the widest axis label, so a phone plot stays as wide as it can.
- **[Decided]** A column's tooltip shows on hover and focus, and on tap for touch; it gives the value against the goal, the period, and the outcome with its icon.
  - The tooltip stays inside the stats and the screen: a column near either end shifts it sideways.
  - The plot is one tab stop; Left, Right, Home, and End move between columns, and Escape hides the tooltip.
  - Enter opens the editor on Status at that period, through `#/tasks/{{task-id}}?period={{occurrence}}`, and moves focus to its period title (`TSK-25`).
  - Columns can be narrower than 44 px, so the table view is the touch path to a period.
- **[Decided]** The table view lists the same values, newest first: the unit (Day, Week), the measure (Checks, Time, Amount, or Value), and Outcome with its icon and words.
  - Each period is a link that opens Status at it; rows are 44 px tall.
  - The choice lasts for the session; a screen reader hears a summary and the arrow-key hint on the chart.
- Fewer than two finished periods show "Not enough history yet." and when the next period ends, such as "Stats appear after two weeks have ended. This week ends on Sun 22 Nov."
  A daily task reads "Today ends on Mon 2 Nov."; the range, tiles, and chart stay hidden.
- Stats loads when it shows and recomputes when entries or rules change; it has no Refresh.
  It reads the occurrences and events from the service routes while connected, and from the local stores otherwise (`STAT-6`).
  [task-stats.js](../../src/js/views/task-stats.js) builds it.
  While it loads the tiles show a dash and the chart keeps its frame.
- It holds no controls that change data, so viewers see it unchanged.
- Planned (not drawn as live): a Latest value goal draws its period-end values as a line with markers, against the same target line.

#### Design alternatives
- **A.** One task's stats in the Stats view, opened from History, plus one overview from the user menu (chosen).
  A Stats tab per recurring task came first; its fifth tab shrank the tab font, so History opens the view instead.
- B. A primary Stats destination with dashboards and filters by list.
  Rich, but it adds a bar item and a screen to maintain; revisit once the view proves useful.
- C. Stats as a section of the History tab.
  History already lags behind sync and holds two lists; the numbers would sit far from the chart that explains them.
- D. A strip of status icons per period instead of a chart.
  It reads like a habit tracker, but 30 cells cannot be 44 px targets; the overview keeps it as dots.
- **[Decided]** Stats cover recurring tasks only; one-off tasks get none.
  Until a task has two finished periods, its stats and overview row show "Not enough history yet."
- **[Decided]** The JSON backup is the only export of the data behind stats; `Out of Scope` in [requirements.md](../requirements.md) excludes CSV.
- **[Decided]** A Completion by weekday chart for daily tasks is not drawn yet.

### Foods
Wireframe: [Foods](../design/ui-wireframes.html#foods); picker: [Quick entry](../design/ui-wireframes.html#quick-entry).

- Settings enables the Food catalogue, off by default and synced with the account.
- When enabled, Foods appears below sidebar lists and after Lists in the bottom bar.
- When disabled, food routes redirect to All tasks and the food picker is hidden.
- The Food catalogue actions menu offers Export foods and Import foods at every width.
- Foods sort by name with `localeCompare`; each row shows its name and aligned kcal and unit columns.
- A food with an info link shows a muted `link` icon at `--icon-sm` at the top right of its row.
  Its glyph aligns with the name's top and the row's content right edge, as a sibling `<a>` with a 44 px `::after` target.
  It opens the link in a new tab (`rel="noopener noreferrer"`), named "Open the info link of {{name}}".
  Its tooltip shows "Open {{url}}" up to `40ch` wide, wrapping only between words and ellipsizing overlong addresses.
  Clicking it leaves the editor closed, while clicking anywhere else on the row still opens the food editor.
  Long food names ellipsize before the icon's column, which stays visible and reachable by Tab after the row link.
- Search or add filters names ignoring case and accents and announces the match count politely.
- The count hides on compact layouts, as in the task add bar.
- Add creates a food without units, or opens a matching food, and opens its editor.
- The empty state explains how to add or import foods.
- The editor keeps Name and Info link in a shared label column; on an existing food, each saves on change.
- `#/foods/new` opens a "New food" draft that saves nothing until Create (Rule 3).
  It ends with a secondary Cancel and a primary Create, which stays disabled until the draft is valid.
  Blank unit rows drop out; Enter in any field creates, and Cancel drops the draft.
  Escape closes the panel like its close button, so it asks first once the draft has changes.
  Create opens the new food's editor at `#/foods/{{food-id}}` in place of the draft route.
- On an existing food, each unit saves on change once it has a name and a valid kcal ([Rule 1](#form-commit-controls)).
  An invalid unit shows its error and saves nothing; a new row becomes saved in place, keeping the focus.
  Escape in a changed unit field restores its on-focus value; a second Escape closes the panel.
  A unit error shows on the changed field only and clears while typing.
  A unit named like another, ignoring case and accents, shows the duplicate error on the changed unit's name.
- Only a changed draft asks "Discard changes?" before closing; an existing food has nothing unsaved to discard.
- After an edited Info link saves, the editor probes it once (`fetch` with `no-cors`, `credentials: 'omit'`, `cache: 'no-store'`, 8 s timeout).
  Reachable links show a `check` icon and "Link works" in the success color, announced politely.
  Unreachable links show muted "Could not reach this link. It is saved anyway.", never as an error, and stay saved.
  Browsers cannot read cross-origin status codes in `no-cors` mode, so "Link works" means the host answered (404 pages still count).
  Opening an existing food, editing while offline, or waiting on a probe shows nothing; a new edit cancels the prior probe.
- Units have compact Unit and kcal fields, with Add unit beside the section heading.
- The food editor focuses its first empty name or info link field, or Name when both are filled.
- Drag a unit's gutter handle or use Alt+arrow keys, Alt+Home, or Alt+End to reorder saved units.
- Touch devices show each saved unit's handle with a 44-pixel target; dragging lifts the row and marks its destination.
- The saved order appears in the catalogue and the Food combobox.
- Add unit inserts a row first and focuses its Unit name; saved units appear first in the catalogue.
- Removing a unit offers Undo.
- A Danger zone explains that deleting food keeps its logged entries and provides Delete food.
- Validation follows [foods-format.md](foods-format.md); errors appear by field.
  A duplicate reads "A food named {{name}} already exists." and links to that food.
- Delete creates a settings tombstone and offers Undo in a "Deleted {{name}}." toast; no recycle bin entry is made.
- Invalid stored values show a warning and remain editable or deletable without crashing the view.
- Export and import use [foods-format.md](foods-format.md), with an import preview before changes.

### Utility view exit
Settings, Help, Recycle bin, Inbox, Sync log, Stats, and Invitation are utility views.
Connect displays Settings and shares its exit control. Primary views have no view close button.
- **[Decided]** A utility view closes from a borderless `close` `.icon-button` in the top bar's `.app__top-actions` (T0440).
  It sits right before the account button, after the sync indicator, the inbox bell, and any view actions button.
  It has the size of the other top bar icon buttons, joins the top bar's tab order, and never scrolls away.
  The view content starts at the top of the main column, without an in-view close row.
  While a view waits for its first data, the close button already shows, so the way out never waits.
  The title truncates before any top bar button moves or clips, from 360 px up.
The accessible names are `Close Settings`, `Close Help`, `Close the recycle bin`, `Close the inbox`, `Close the sync log`, `Close Stats`, and `Close the invitation`.
One task's stats name it `Back to the task` or `Back to Stats`, for where it leads; see [One task](#one-task).
Omit `title` so the shell tooltip uses the accessible name on hover and focus.
Close returns to the last visited primary view: `#/tasks`, `#/lists`, `#/lists/{{list-id}}`, or `#/foods`.
One task's stats close instead to the editor or the overview that opened them.
Moving between utility views preserves that session target; without one, return to `#/tasks`.
Escape does the same only when no dialog, open menu or popover, inline question, or text field consumes it.
The wireframe close controls return to All tasks; one task's stats return to the Stats overview.

#### Exit Control Research and Options
Wireframes: [Settings](../design/ui-wireframes.html#settings), [Help](../design/ui-wireframes.html#help), [Recycle bin](../design/ui-wireframes.html#recycle-bin) (`Connected: bell, actions, and close`), and [Stats](../design/ui-wireframes.html#stats).
T0436 researched the options against the former in-view `.utility-close` row; T0440 implemented Option A and removed that row.

Phase 0 capability declaration: Gemini 4 Neon conducted this research on 2026-12-11 (knowledge cutoff March 2026).
Direct web fetches and headless Chromium read public HTML and JSON docs; visual diagrams and login-gated apps were unavailable.
All external claims use opened primary docs (`[V:B]`, `[V:C]`); layout metrics come from live wireframe renders (`[D]`).
Blocked or unverified checks (unused in decisions): W3C WCAG/APG and Discord Help returned HTTP 403; Todoist Help lacked exit text.

Research findings:
- Persistent headers anchor navigation and exit controls so they never scroll away (`[V:C]`, [Carbon UI Shell Header Usage][carbon-header]).
- Material 3 puts navigation at the leading edge and caps mobile trailing icons at two beside an avatar (`[V:C]`, [Material Design 3 Top App Bar Guidelines][m3-top-bar]).
- Full-screen surfaces keep their close icon in the app bar instead of scrolling content (`[V:C]`, [Material Design 3 Dialogs Guidelines][m3-dialogs], [Primer Dialog Guidelines][primer-dialog]).
- Apple HIG separates leading Back from Close symbols and discourages spelling out Back or Close (`[V:C]`, [Apple Human Interface Guidelines: Toolbars][apple-toolbars], [Apple Human Interface Guidelines: Modality][apple-modality]).
- NN/g warns unusual placement and low contrast hide exits, confirms top-right `×`, and notes labels aid visibility (`[V:B]`, [User Control and Freedom][nng-exit]).
- Auto-saving or read-only views avoid `×` cancel-vs-close ambiguity because closing discards no work (`[V:B]`, [Cancel vs Close: Design to Distinguish the Difference][nng-close]).
- Primer uses leading back actions in page headers; Google Calendar opens Settings top right and exits via Escape (`[V:C]`, [Primer PageHeader Guidelines][primer-header], [Google Calendar Keyboard Shortcuts][gcal-keys]).

Comparison at 390 px and 1280 px (against the former in-view `.utility-close` baseline):
- Former in-view `×` (baseline): borderless icon inside `.app__view`.
  Scrolls off-screen, floats mid-right on 1280 px views, wastes 44 px above content, and splits Recycle bin chrome (`[D]`).

- Option A — Top-bar `×` icon button before Account (`close-top-icon`, recommended): borderless `.icon-button` in `.app__top-actions`.
  Stays pinned while scrolling, sits beside the Account opener, reclaims 44 px, and matches editor close icons (`[D]`, `[V:C]`).
  Fits all utility views from 360 px to 1280 px, keeping 150 px for Recycle bin at 390 px (`[D]`).
  Trade-off: lower visual weight than a bordered button beside the bell and Recycle bin menu (`[V:B]`).

- Option B — Top-bar `× Close` secondary button before Account (`close-top-button`): `.button--secondary.button--small` with `×` and text.
  Maximizes visual prominence and satisfies WCAG Label in Name because `Close` starts each accessible name (`[V:B]`, `[D]`).
  Trade-off: adds a bordered box to quiet chrome, narrows Recycle bin to 102 px, and risks 360 px clipping (`[D]`).

- Option C — Top-bar leading `<` back icon button before title (`close-top-back`): `.icon-button` with `back` glyph.
  Follows leading-back conventions and keeps trailing actions unchanged (`[V:C]`).
  Trade-off: `<` implies one-step back instead of exiting utility views (`[V:C]`, `[V:B]`) and stacks above `< All recurring tasks` on single-task Stats.
  It also crowds `.app__nav-toggle` at 1280 px and loses phone optical alignment while `.app__nav-toggle` stays first (`[D]`).

- **[Decided]** The owner chose Option A on 2026-12-11: a top-bar `×` icon button before Account, replacing `.utility-close`.
  T0440 implemented it and kept the return target, Escape, and accessible names unchanged.
  Rejected: Option B, whose bordered box crowds quiet chrome and risks clipping at 360 px.
  Rejected: Option C, whose `<` reads as one step back and crowds the nav toggle.
  The wireframes show Option A only; the B and C states are gone.

### Settings
Wireframe: [Settings](../design/ui-wireframes.html#settings).

Settings is one page with these sections:
- Appearance: theme as System, Light, or Dark.
- Adding tasks: the Make Enter add switch, on by default, with a hint that names the other adding keys.
  The hint reads "Shift+Enter and Alt+Enter always add. When this is off, Enter only searches."
  It applies at once; a choice the browser cannot store shows a toast and the switch turns back.
  While connected, the choice follows the account, and a download updates the open switch (`SYN-13`).
- Sidebar: the Hide lists without open tasks switch is off by default and follows the account (`LST-16`, `SYN-13`).
- When enabled, a muted count follows the visible sidebar rows and names the number of hidden lists.
  While connected it follows the account; a download updates the open switch and sidebar at once (`SYN-13`).
- Reminders: the Remind me when tasks come due switch, off by default, and a Remind me list of lead times (`REM-1` to `REM-3`).
- Calendar feed: create, copy, reset, or remove a private subscription link for all tasks.
- The list editor offers the same controls for the selected saved list, including to viewers.
- Local mode links to Connect; offline mode permits copying an already loaded link but disables changes.
- Resetting or removing a link requires confirmation because existing calendar subscriptions stop updating.
  The list is off until the switch is on. Turning the switch on asks for notification permission; a denial or a browser without support leaves it off,
  with a status line that names the reason. The hint says reminders work while ToDo's is open, and that a date-only task reminds at 9:00.
  While connected with reminders on, a second line (`data-reminders="push"`) says how pushes to a closed app stand (`REM-11` to `REM-14`):
  on (reminders also arrive with ToDo's closed, up to 1 hour early), the service cannot push right now, the browser cannot receive pushes,
  or, on iPhone and iPad, ToDo's must be on the Home Screen. It stays hidden while push is off.
- Voice input: sits after Reminders and before Daily email digest, reachable via `#/settings?section=voice` (`VOI-1` to `VOI-8`).
  - A Voice input switch, off by default, with the hint "Your browser may send what you say to its speech service." Turning it on asks for no permission.
  - A Language list: Browser default, `en-US`, `en-GB`, `nl-BE`, `nl-NL`, `fr-FR`, `de-DE`, `it-IT`, `es-ES`; disabled while the switch is off.
  - A status line (`data-voice="status"`) names why voice input is unavailable: unsupported, insecure, blocked, or offline. It stays hidden while available.
  - With `unsupported` or `insecure` the switch is disabled and the section stays visible; `blocked` and `offline` leave it usable.
  - Both choices stay on this device and never sync. The Settings section has no microphone button.
  - The add bar microphone (`VOI-9` to `VOI-12`, T0418) is wireframed in All tasks as Voice input on: microphone, Voice input: listening, and Voice input: dictated text.
    The toggle is a plain `.icon-button` at the trailing edge inside the field; its glyph sits as far from the edge as the text sits from the start.
    Listening is the pressed toggle: the app's selected ground, inset in the touch target and clear of the field border, with a primary border and glyph; the interim text streams into the field and the list filters as for typed text.
    With voice input off, or unavailable, the field has no toggle and no reserved space.
    A refused microphone, a lost connection, and any other failure show a toast (`VOI-13`); a silence stays quiet.

- Daily email digest: sits after Reminders and before Calendar feed, reachable via `#/settings?section=daily-digest` (`DIG-1` to `DIG-6`).
  - **[Decided]** Local mode shows the section with a brief hint and a Connect link to `#/connect` (`DIG-2`).
    It matches Calendar feed and Sharing, keeping Settings' layout steady across modes without disabled controls or network requests (`LOC-3`).
    Rejected: hiding the section completely in local mode, or showing disabled digest controls.

  - Connected mode shows the "Send a daily email digest" switch, off by default (`DIG-1`).
    Its hint names the contents: overdue tasks and tasks due today, tomorrow, and within 7 days, skipping empty days (`DIG-4`).

  - **[Decided]** "Send around" uses a native `<input type="time">` defaulting to `07:30`, disabled while the switch is off (`DIG-3`).
    It reuses the app's canonical time control and preserves any synced 24-hour `HH:MM` value without rounding.
    Its hint reads "Arrives within an hour after this time."
    Rejected: a 48-option half-hour select, which is long on phones and drops non-half-hour values from other clients.

  - **[Decided]** "Time zone" uses the canonical IANA timezone input with `Intl.supportedValuesOf('timeZone')` suggestions, disabled while off (`DIG-5`).
    Turning the digest on stores the device time zone (`browserTimezone()`, else `UTC`) as account `timezone` only when unset.
    An existing account `timezone` stays unchanged; an enabled digest without one displays `UTC`, matching the service fallback.
    Edits validate with `isValidTimezone` and save on change; invalid names show a field error and do not save.
    Its hint explains that it sets the account time zone used for the digest and date-only server reminders.

  - `todos.daily-digest` (`{ "enabled": true, "time": "07:30" }`) and unprefixed `timezone` sync via user settings (`DIG-6`, `SYN-13`).
    Implementation must extend `SYNCED_SETTINGS` and [settings.js](../../src/js/sync/settings.js) `NAME_RULE` so unprefixed `timezone` syncs cleanly.
    Disconnecting hides the controls and returns to the local Connect link without changing the account's stored server setting.
- Data: Export backup, Import backup, and Delete all data (`BAK-1`, `BAK-5`, `BAK-15`).
- Delete all data is a danger button, last in Data; it is enabled in every mode.
- Connected or expired, the dialog counts only the lists and tasks the user owns, adds a line for lists shared with the user,
  and says "This also erases them from your account on every device. People you share lists with lose those lists. You leave lists others share with you."
  Connecting or disconnecting while it is open closes it.
- Its dialog names the counts, offers Export backup, and enables Delete everything only after the user types DELETE, exact and case-sensitive.
  Cancel and Escape change nothing; a toast says "All data deleted."; a failure keeps the dialog open with an error toast. The theme and server URL stay.
- Connection, when local: the explanation of connected mode (the gains, the loss of anonymity, invitation-only access), the server, and Sign in.
  Sign in is the only place to connect; there is no separate connect screen.
  The section shows every sign-in phase in place: Signing in, signed in, not invited, error, and expired.
  Its polite live region announces each phase once; after Signing in, focus moves to the first action of the new phase.
- Connection, when connected: account name and email, server, sync state, Sync log, and Disconnect.
- A Delete all data done in local mode can wait for the next connect (`BAK-15`).
  For another account, or from a device never connected, the section asks in place before anything uploads:
  "You deleted all data on this device on {{date}}. Also erase the lists and tasks of {{email}} created before then?"
  Keep and Erase (danger) sit in their own row under the question; the polite live region reads the question.
  Either answer resumes syncing; a failed answer keeps the question with an error toast.
- Connection also holds the server URL, changeable only while disconnected (`CON-12`).
- The keyboard shortcuts, the add field syntax, the version, and the source link moved to Help; Settings has no Keyboard shortcuts or About section.
- The theme applies at once; a theme the browser cannot store shows a toast saying it lasts until reload.
- Sign in sends the browser to Auth; connected, the section shows "Signed in as {{name}} ({{email}})" and the server.
- Not invited and error show the status line, its hint, and Sign in to try again.
- Connected, the section also shows the sync state and a Sync log link.
- An expired session adds "Your session expired." with Sign in again, which signs in directly.
- Disconnect opens a dialog; without pending changes it offers Cancel and Disconnect, and a toast confirms.
- Delete account (`CON-14`) is a danger button after Disconnect, shown only while connected.
  Its dialog names the account email and says the service erases the account later, with all its lists and tasks.
  Delete account enables only after the user types the account email, exact.
  It sends `PUT /api/users/{{user-id}}` with `{ "delete": true }`; a 2xx reply disconnects as Disconnect does, keeps the local data, and shows a toast.
  A failure keeps the dialog open and the session, with an error toast.
- The server URL defaults to `https://todos.pellicciotta.com`; an invalid address shows an error, and empty restores it.
- It takes https, or http on `localhost`, `127.0.0.1`, or `[::1]`; the query and fragment are dropped.

### Help
Wireframe: [Help](../design/ui-wireframes.html#help). Open it from the user menu, route `#/help` (`HLP-1`).

Help is the vendored help page in the centered `--width-main` column, with a close control and no editor.
- A search field, then topic chips: All topics, App info, Welcome, Tutorial, FAQ, and Release notes.
  Search filters every panel by its text and opens the FAQ entries that match; a no-results state offers Reset Search (`HLP-3`).
- Links set the filters: `#/help?q=shortcut` fills the search, `#/help?topic=faq` shows one topic (`all`, `info`, `welcome`, `tutorial`, `faq`, or `release-notes`),
  and both combine. An unknown topic shows all topics; a link without a query clears both. The router keeps the query out of the route name.
- Five cards, in this order (`HLP-2`):
  - Application Info & Support: the version and build date, the storage mode, and two links that open in a new tab.
    The storage line reads "Local only: your data stays on this device", or names the connected account and server.
    The links are Requirements and source code, and Report a problem, which opens the GitHub issues page.
  - Welcome to ToDo's, Getting Started Tutorial, and FAQ: the Markdown docs of `docs/tutorial`, each titled by its level-1 heading.
    Welcome and the tutorial show each part under a subheading; each FAQ question is a collapsed entry, with Expand All.
  - Release notes: the releases of `CHANGELOG.md`, grouped by area, with the version in development marked.
- The docs and the changelog load from `help/` when the screen opens, in parallel; each card shows a loading state until its file arrives.
  A failed file shows "This help could not load. Check the connection and try again." with Retry in that card only.
- After one visit the service worker serves the files offline (`HLP-4`).
- The Markdown renderer ([markdown.js](../../src/js/ui/markdown.js)) builds nodes with `textContent` only, so doc text never becomes markup.
- **[Decided]** The docs stay Markdown, with tables, icons, and screenshots (`HLP-5`).
  - Rejected: HTML docs, which would need markup in the page that the renderer never builds from text.
  - A link under the app's public address, such as `https://todos.pellicciotta.com/#/bin`, opens that screen in place.
    Outside the app the same link opens the live app.
  - `#/settings?section=data` opens Settings at that section and focuses its heading; `adding`, `reminders`, `voice`, and `daily-digest` work too.
  - An icon draws the app's own symbol in its status color; the files in `docs/tutorial/img/icons` show it elsewhere.
  - A screenshot shows at phone width, in the light or dark theme of the app.
  A task that adds a shortcut updates the FAQ answer in [faq.md](../tutorial/faq.md).

### Sync Log
Wireframe: [Sync log](../design/ui-wireframes.html#sync-log).

- A status box heads the screen in every state, also without entries:
  the sync state with its icon, the last sync time with the full date in a tooltip, and a Sync now button.
  - **[Decided]** The time keeps its clock time, such as "Last synced Today 09:59"; the editor's date-only rule does not apply.
  - Sync now asks the engine for a sync, as the sync popover does.
    While a sync runs, the state reads "Syncing…" and the button is disabled with the same label.
  - An error shows the engine's error text; Local only disables Sync now, as there is nothing to sync.
  - The box is a polite live region, so a changed state is announced.
- Lists sync events of the last 30 days, newest first (`SYN-8`).
- Entry kinds: overwritten value, rejected change, lost access, and sync error.
- Overwritten value entries show the item, the field, the lost value, and the kept value.
- Rejected change entries show the item, the reason, and the change that was undone (`SYN-9`).
- Each entry is a card of the vendored entry list: the item first, then chips for the time and the kind.
- The values follow the chips as text-only details, such as the lost and the kept value.
- An Open link ends the chip row while the item still exists.
- Opening the sync log clears the sync indicator dot, and it stays clear while the screen is open.
- An entry about an item shows the task description or the list name; a deleted or unknown item shows a plain label.
- An empty log reads "Nothing to show." and the screen ends with "Entries stay for 30 days."
- Entries render as text only, so a lost value can be copied back by hand.

---

## Key Flows

### First Launch
Wireframe: [First launch](../design/ui-wireframes.html#first-launch).

1. The app opens All tasks in local mode, with no sign-in prompt (`LOC-1`).
2. The empty state reads "No tasks yet. Your tasks stay on this device."
3. It offers the add bar, an Import a backup link to Settings, and a Connect to sync across devices link.
   While connected, the empty state reads "No tasks yet. Your tasks sync across your devices."
   It then offers only Import a backup, also after every task was deleted, and follows connection changes.
4. The first added task replaces the empty state; no setup step appears (`LOC-2`).
5. The app asks for persistent storage after the first task is added, not on load (`TEC-5`).

### Creating and Organizing Offline
1. The user adds tasks with the add bar in All tasks or in a list.
2. Add on the Lists screen or the editor's Add to list box creates a list.
3. The Lists part of the editor's Configuration tab adds a task to lists and removes it from them.
4. In a list with manual order, the user drags rows or uses the Alt keys.
5. Every step works offline; the user menu stays at Local only.

### Logging Progress
Wireframe: [Quick entry](../design/ui-wireframes.html#quick-entry).

1. The user taps the status button of Sport, a weekly time goal; quick entry opens under the row.
2. They enter 45 min and select Log; a toast offers Undo (`TSK-21`).
3. The row's meter and text update; from 80% the meter turns yellow, and at the target the row completes.
4. Calories, a daily "at most" goal, turns orange from 80% and names the overage above the limit (`TSK-22`).
5. In the editor's Status tab, the user steps to a past period with `‹` or opens it via History's `Edit entries` (`TSK-25`).
6. Editing a past entry that flips a verdict warns before saving; saving, removing, or bulk removing via `Select` offers Undo (`TSK-26`).
7. At the period end, the period closes as Completed or Failed, and History shows the verdict.

### Reviewing Recurring Progress
Wireframes: [Stats](../design/ui-wireframes.html#stats) and [History](../design/ui-wireframes.html#task-editor-history).

1. The user opens the user menu and selects Stats; rows list the recurring tasks, the weakest first (`STAT-5`).
2. They select the Streak header twice; Pay rent's 11-month streak leads, and ended series stay last (`STAT-8`).
3. Calories shows 64%, a 2-day streak, and 12 dots; selecting its row shows its stats (`STAT-7`).
4. The tiles show the rate, streak, average, and entries; the chart shows each day against the 1,600 kcal limit (`STAT-1`, `STAT-3`).
5. The user chooses `30 days`; the tiles and the chart follow (`STAT-4`).
6. They hover or focus a failed column to read its value, then switch to Table and open that day in Status (`TSK-25`).
7. Correcting an entry there refolds the day's verdict, and Stats shows the new numbers at once (`TSK-26`).

### Connecting
Wireframe: [Connect](../design/ui-wireframes.html#connect).

1. The user opens Settings, or selects the Local only indicator, which opens Settings at the Connection section.
2. The Connection section explains the gains, the loss of anonymity, and the invitation-only access (`CON-2`).
3. Sign in sends the browser to the Auth service; it returns to `#/connect` with a session, which opens Settings at the section.
   The section names the server; a code from a sign-in this device did not start shows "Sign-in did not finish."
4. A user without an invitation sees that access is by invitation only, and stays local (`CON-3`).
   **[Decided]** The section ends at "Signed in as {{name}} ({{email}})", with its sync state and Sync log; it has no Done button.
   The section's polite live region reads each result once; focus then moves to Sync log or Sign in.
5. On success, the section shows upload progress: "Uploading 5 lists and 34 tasks" (`CON-4`).
6. It names merged lists, such as "Your list Home merged with your account's Home" (`CON-5`).
7. It downloads the account's data, then shows the connected state (`CON-6`).
8. An interruption keeps the section resumable; restarting the upload creates no duplicates (`SYN-10`).

### Syncing
1. Each change applies locally and the indicator turns to Syncing, then Synced (`SYN-1`).
2. Offline, the indicator shows Offline with the pending count, and work continues (`SYN-2`).
3. Back online, the queue syncs without user action, and remote changes appear in place (`SYN-3`).
4. A failing sync shows Sync error; its popover names the error and offers Retry.
5. Open tabs sync as one: one tab holds the lock, uploads, and polls; the others show its state (`SYN-12`).
6. A feed cursor the service no longer knows keeps the queue and fetches a fresh snapshot, without a message.
7. A service that refuses the app version, or a feed protocol the app does not know, turns the indicator to Update required (`SYN-11`).

### Resolving Conflicts
1. Two devices edit one task before syncing; different fields both survive (`SYN-5`).
2. For the same field, the latest edit wins without a dialog (`SYN-6`).
3. The losing value goes to the sync log, and the indicator shows its dot (`SYN-8`).
4. The user opens the sync log and can copy the lost value back by hand.

### Losing Access While Offline
1. The user edits tasks of a shared list while offline; the changes queue (`SHR-7`).
2. The owner revokes access before the queue syncs.
3. On sync, the service rejects the queued changes; the app undoes them locally (`SYN-9`).
4. The list and its tasks owned by others disappear (`SHR-8`).
5. A toast says "You no longer have access to Groceries. 2 changes were undone."
6. The sync log keeps the undone changes, with their values.

### Session Expiry
1. An expired session turns the indicator to Sign in needed and shows a banner (`CON-13`).
   The Connection section of Settings shows it too, with Sign in again.
2. The app keeps working and queues changes.
3. Sign in on the banner restores the session and syncs the queue.

### Disconnecting
1. The user selects Disconnect in Settings.
2. A dialog explains that own lists and tasks stay on the device and lists of others go (`CON-8`, `CON-9`).
3. With pending changes, the dialog offers Sync and disconnect, Disconnect anyway, and Cancel (`CON-10`).
4. After disconnecting, the app deletes the session token and shows Local only (`TEC-18`).

### Exporting a Backup
1. The user selects Export backup in Settings.
2. The browser saves `todos-backup-{{yyyy-mm-dd}}.json` at once (`BAK-1`, `BAK-4`).
3. A toast names the file and its counts of lists and tasks: "Saved todos-backup-2026-11-04.json with 1 list and 2 tasks."

### Importing a Backup
Wireframe: [Import](../design/ui-wireframes.html#import).

1. The user selects Import backup and picks a file in the Backup file field, which has focus.
   On phones this is the main view with an Import backup header and close button; wide screens show a dialog.
2. An invalid file shows the reason under the field, keeps Import disabled, and changes nothing (`BAK-13`).
3. A valid file shows its name, export date, counts, and import choices (`BAK-17`).
   Data only is selected by default; Data and settings and Settings only require a settings part.
   Settings only hides the Merge and Overwrite choices.
4. Merge is the default; Overwrite explains that missing own items move to the recycle bin (`BAK-9`).
5. The dialog shows the counts of added, updated, and binned items for the chosen mode (`BAK-11`).
   They update when the choice or mode changes; settings choices add a changed-settings count.
   Overwrite adds "N removed" when it deletes memberships or notes.
6. Import applies the change and a toast repeats the counts; Cancel, Close, and Escape change nothing (`BAK-12`).
   The actions follow the dialog component: Cancel, then Import at the end.
7. When connected, the dialog notes that lists of other owners stay unchanged (`BAK-10`).
8. When connected, Overwrite is disabled with the reason "Replacing data is not available while connected: an import never removes data from your account."
   Merge queues its changes for upload, and Import then leaves the dialog open on the counts and a sync line (`BAK-6`).
   The line reads "Syncing N changes…", then "Synced."; offline, sign-in needed, and failures show their own text.
   Done closes the dialog and a toast repeats the counts; Close and Escape also work, and syncing continues.
9. When a task has more than 10,000 missing checks per period, the dialog names it with its missing count, in the preview and after the import.
   Import then leaves the dialog open on that list, also in local mode, until Done closes it and a toast repeats the counts.

---

## Accessibility and Input
- Every screen works with keyboard alone, in a logical tab order (`TEC-15`).
- Shortcuts: `n` and `/` focus the add and search field, `l` focuses the sidebar find field, and Escape closes the editor or a dialog.
- `x` acts on the task of the focused row, as a click on its status button does.
- `e` opens quick entry on a focused Check count row without logging.
- Shift+Enter or Alt+Enter in the add and search field adds the typed task, like the Add button.
- On the Lists screen `/` focuses the find field; `l` focuses the sidebar's find field, or opens Lists where there is none.
- Alt+Up, Alt+Down, Alt+Home, and Alt+End move a focused list by one place or to an end.
- `n` and `/` both focus the view's `[data-shortcut~="add"]` element, the add and search field, and do nothing without it.
- Ctrl+Z or Cmd+Z, outside text fields and modal dialogs, runs the Undo of the newest toast.
  It never runs another toast action, such as Reload.
- Page shortcuts never fire while a text field has focus; the add field's keys and Escape in an editor do.
- The FAQ of the Help screen lists every shortcut that works today.
- Drag and drop always has a keyboard alternative: Alt+arrows, Alt+Home, and Alt+End for tasks (`LV-3`), the same keys and menu entries for lists (`LST-13`).
- Status, overdue, and sync state never rely on color alone: each has an icon and a text label.
- Touch targets are at least 44 by 44 px, including chips and row buttons.
- Focus moves to the editor's Status tab when it opens, and back to the row when it closes.
  After an add from the add field, focus stays in the add field on every layout (`TSK-13`).
- Live regions announce toasts, sync state changes, and moved rows.

---

## Wireframes
The [UI wireframes](../design/ui-wireframes.html) are one HTML page that previews each screen and its main states.
It shows a phone and a desktop side by side, in light or dark, and its links and tabs switch screens.
The previews use the app's stylesheet and class names, with example data.
Open the file from a checkout in a browser; it needs no server or network.
Change it with the screen it shows, as [devops.md](../devops.md#wireframes) describes.

---

## Sources
[m3-top-bar]: https://m3.material.io/components/top-app-bar/guidelines
[m3-dialogs]: https://m3.material.io/components/dialogs/guidelines
[apple-toolbars]: https://developer.apple.com/design/human-interface-guidelines/toolbars
[apple-modality]: https://developer.apple.com/design/human-interface-guidelines/modality
[nng-exit]: https://www.nngroup.com/articles/user-control-and-freedom/
[nng-close]: https://www.nngroup.com/articles/cancel-vs-close/
[primer-header]: https://primer.style/product/components/page-header/guidelines/
[primer-dialog]: https://primer.style/product/components/dialog/guidelines/
[carbon-header]: https://carbondesignsystem.com/components/UI-shell-header/usage/
[gcal-keys]: https://support.google.com/calendar/answer/37034?hl=en
