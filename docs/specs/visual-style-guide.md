# Visual Style Guide
The ToDo's design system: principles, decisions, and usage rules for every screen of the web app.
The [ui-design.md](ui-design.md) spec defines screens and behavior; this guide defines their look.

---

## Status of the System
The tokens, the font, the controls, the app components, and their gallery sections exist.
- [design.json](../../design.json): pins the vendored [support.webapp](../../../support.webapp/README.md) design system, version 0.6.1, neutral look.
- [src/vendor/design/](../../src/vendor/design/): the vendored copy; its base and neutral look define every contract token, both themes, and the Inter font face.
- [style.css](../../src/css/style.css): the only stylesheet a page links, with page-wide base styles.
  It imports only the public [looks/neutral/index.css](../../src/vendor/design/looks/neutral/index.css) of the package, which loads every package component.
- [tokens.css](../../src/css/tokens.css): the app-local size tokens only.
- [app-components.css](../../src/css/app-components.css): the app-local controls the package lacks, then the task list, task row, and status button.
  The app-local controls: the disabled chip remove button, choices, the filter chip, the in-view dialog, and the error banner.
- [app-chrome.css](../../src/css/app-chrome.css): navigation, sync indicator, user menu, inbox view, broadcast bar, floating button, editor panel, note thread, and empty state.
- [shell.css](../../src/vendor/design/css/shell.css): the vendored app shell, which places every area of the page.
- [views.css](../../src/css/views.css): how the views fill the shell areas, full width for row views, at the `--width-main` column for reading views.
- [icons.svg](../../src/img/icons.svg): the icon sprite, one `<symbol>` per icon on a 24 px grid.
- [visual-style-gallery.html](../../src/demo/visual-style-gallery.html): every token, control, app component, and pattern.

Serve the gallery with `npm run serve`, then open `/demo/visual-style-gallery.html`.
Change the stylesheets first, then the gallery and this guide in the same commit.
Never edit the vendored copy: `node src/vendor/design/bin/check.mjs` fails on any change; see [devops.md](../devops.md#vendored-design-system).

---

## Principles
- Monochrome: grays carry the interface, so the task text stands out.
- One signal: a single vivid color marks the main action, focus, selection, and urgency.
- Compact: one line per task, tight but never cramped, with 44 px touch targets.
- Shape over color: status, sync state, and errors differ by icon shape and text, never by color alone.
- Calm motion: short transitions that clarify change, and none under reduced motion.

---

## Decisions
- **[Decided]** The app gets its own design system instead of reusing the family-portal one.
  Rejected: the family-portal system, whose warm, personal look suits a family space more than a dense task tool.
- **[Decided]** The palette is monochrome with one signal color: navy.
  Rejected: cool neutrals with a bright blue, and warm paper with ink.
  Rejected signal colors after a gallery comparison: violet, bright blue, deep yellow, and red.
- **[Decided]** Errors and dangers use deep orange on borders, error text, alert icons, overdue due text, and Delete controls.
  Replaces the earlier decision that errors use the signal color. Every error still keeps its alert icon and text.
  Rejected: red, which could not pair with a red signal and reads as harsher in a calm tool.
- **[Decided]** Status icons add color to their shapes: blue or orange for In progress, green, red, and gray for the rest.
  In progress turns orange when not on track; Completed is green, Failed red, and Cancelled gray.
  To do keeps the muted text color. Shapes and text still carry the status, so color never does alone.
  The in-progress sky blue stays clearly apart from the navy signal color; a unit test checks the distance.
- **[Decided]** ADR-0006 changes the status colors; the Task Row section of [ui-design.md](ui-design.md) defines them.
  Failed takes red, Cancelled turns gray, and in progress turns orange when not on track.
  Goal meters add yellow and green for "at least" goals, and orange for "at most" goals.
  Red now marks Failed only; --color-status-failed, --color-progress-approaching, and its text variant carry the new colors, each with contrast checks.
- **[Decided]** Inter, self-hosted as one variable font, sets all text.
  Rejected: the system font stack, which renders differently on every platform.
- **[Decided]** The service worker caches the font, so offline pages look the same as online ones.
- **[Decided]** Task rows are compact: a description line of at most 2 lines and a small meta line, with details in the task editor.
  Rejected: comfortable cards, and a user density setting that would double the states to test.
- **[Decided]** Themes use `light-dark()` on semantic tokens, so each color is defined once for both themes.
  Browsers without `light-dark()` get the light theme from an `@supports` fallback block.
- **[Decided]** The signal is navy 600 (`#1e40af`) on light grounds and navy 400 (`#8fa8f0`) on dark ones.
  Navy reaches at least 4.5:1 on every ground in both themes; the danger orange does too.
- **[Decided]** Inter 4.1 ships as one `InterVariable.woff2` file, without the italic file.
  The app sets no italic text, and the italic file would add 388 KB.
- **[Decided]** Reusable icons live in one sprite file, drawn with `<use href="…/img/icons.svg#id">`.
  Rejected: inline paths in every page, which repeat each icon and drift apart.
  Chromium resolves external `<use>` references over HTTP, so the gallery and its tests use the sprite.
- **[Decided]** Task rows respond to the width of their list, through a size container query.
  Rejected: a viewport media query, which cannot see a narrow main column beside the editor panel.
- **[Decided]** The account, Recycle bin, and Settings sit behind a circular user button, not in the navigation bars.
  Rejected: keeping them in the sidebar and bottom bar, where many lists push them out of sight.
  Rejected: a text account label, which costs width on 390 px phones; the button shows a name through its title and the panel.
- **[Decided]** Lists uses a Search or add a list bar, matching task and food creation.
  Rejected: a pill with a label, which read as an oval and was neither a normal button nor a circle.
  Rejected: a More menu in the top bar that held only New list, which hid the one action of the screen.
- **[Decided]** The vendored shell.css positions the sidebar, the bottom bar, the floating button, and the editor panel.
  App styles hold no fixed or sticky positions, which the vendored check enforces, so the gallery shows them in place.
- **[Decided]** From support.webapp 0.2.0, the top bar spans every wide column.
  The sidebar and the editor panel reach from it to the bottom of the window; the panel separators take their columns' grid areas.
- **[Decided]** Deviation from the vendored shell.css: from 64rem the action bar fills only the main column.
  The vendored action row spans all columns; views.css overrides the wide grid areas and leaves the vendored file untouched.
  So the add bar sits between the sidebar and the editor panel, under the rows it adds to.
- **[Decided]** Deviation from the vendored shell.css: a broadcast banner gets its own `.app__broadcast-bar` row under the top bar.
  The row spans every column, so a service-wide message reads as part of the window, not of one view.
  app-chrome.css adds the row only while the bar is present; the banner sits inset, as nav items sit in the sidebar.
  Wide, the banner's colored edge lines up with the current nav item's bar (T0358 review, round 2).
  Rejected: the vendored banners area, which sits above the main column only (T0358 review).
  The sidebar starts with All tasks, without a logo or app name, which would not be clickable.
  The top bar starts with the `app__nav-toggle`, the app icon, and the route title.
  From 64rem the toggle cycles the sidebar through open, an icon rail, and hidden; below 64rem the bottom bar navigates.
- **[Decided]** The 32 px app icon comes right before the route title, as in the hiscores app (T0456).
  It is `img/todos-icon.svg` in the shell's `app__brand-logo`, on the title's center line on every view and width.
  It is a mark: an empty `alt`, outside the `h1`, and no link, so the title stays the main column's name.
  Its box starts on the content column below 64rem, so a compact broadcast banner lines up with the icon.
- **[Decided]** The rail shows each list as a `.nav-item__mark` monogram tile in the glyph column.
  The tile is `--icon-md` square on `--color-surface-sunken`, in muted text, or `--color-primary` for the current list.
  Rejected: an empty rail below All tasks and Lists, which the shell's label clipping alone would give.
  The app's `.sidebar` sets its own display, so views.css hides a sidebar with the `hidden` attribute again.
- **[Decided]** Navigation links carry the shell's `app__nav-item` beside the app's `.nav-item` or `.bottom-nav__item`.
  The app stylesheets follow shell.css, so the app items win equal selectors; the shell's more specific bar rules still apply.
- **[Decided]** Component styles never scale a token or a parenthesized term by a bare number, such as `* 2` or `) / 2`.
  They use a named token, or add tokens together; [tokens.test.js](../../tests/unit/tokens.test.js) checks the app stylesheets.
  Only [tokens.css](../../src/css/tokens.css) may compute a token, such as a `--target-offset-*` halving.
  One exception: the glyph inset, `(var(--target-min) - var(--icon-md)) / 2` or its negative, may halve.
  It lasts until support.webapp ships a public glyph inset token (support.webapp T0317).
- **[Decided]** Marks on an inline edge use logical properties, so they follow right-to-left text.
- **[Decided]** The tokens come from the vendored support.webapp design system, under its contract names.
  Each rename kept its value: the signal became `--color-primary`, and the state grounds became `--color-surface-{{state}}`.
  `--space-8` became `--space-9`, `--width-editor` became `--width-side-panel`, and `--icon-size` became `--icon-md`.
  Radius steps became roles: `--radius-chip`, `--radius-control`, `--radius-button`, `--radius-card`, and `--radius-dialog`.
- **[Decided]** `style.css` imports only the public `looks/neutral/index.css`, which loads every package component.
  App files never import private package files, such as a look's `primitives.css`.

---

## Tokens
Token names follow the two-tier rule: primitives hold raw values, and components use semantic tokens only.
The primitives are private to the vendored neutral look; app styles never use them.

### Color
Definitions live in the vendored [look.css](../../src/vendor/design/looks/neutral/look.css); the gallery's Color section shows them live.
- Palette: a slate gray ramp, a blue ramp as the one signal hue, and deep orange for danger, all private to the look.
- Grounds: `--color-bg` for the page, `--color-surface` for panels and dialogs, `--color-surface-sunken` for wells and chips.
  The entry form has no food picker band.
- Hover and selection: `--color-surface-hover` for hovered rows, `--color-surface-selected` for the current row, route, and pressed toggles.
- Pressed: `--color-surface-active` for gray controls while pressed; only text and link colors sit on it.
- Text: `--color-text`, `--color-text-muted` for secondary lines and done tasks, `--color-text-disabled` for disabled controls only.
- Borders: `--color-border` for dividers, `--color-border-strong` for controls that need 3:1 contrast.
- Signal: `--color-primary` for the main action, `--color-on-primary` for text on it.
- Danger: `--color-danger` for error borders, error text, alert icons, overdue due text, Delete outlines and menu items, filled Delete buttons, and the focus glow of those controls.
- Danger states: `--color-danger-hover` and `--color-danger-active` for the filled Delete button, `--color-on-danger` for its text.
- Status: `--color-status-in-progress` (sky blue) and `--color-status-completed` (green) for status icons; each reaches 3:1 on every ground.
  ADR-0006 makes Cancelled gray: rows, the editor header, History, and Help use `--color-status-cancelled`.
  `--color-status-failed` (red) and `--color-progress-approaching` (yellow, with the dark text variant `--color-progress-approaching-text`) are app-local tokens of [tokens.css](../../src/css/tokens.css); unit tests check their contrast.
  Meters take green from --color-status-completed, and orange from --color-danger.
- Signal states: `--color-primary-hover` and `--color-primary-active` for the hovered and pressed main action.
- Links: `--color-link` for links and quiet buttons.
- Focus: `--focus-glow` on every interactive element, a solid `--color-focus` contour plus a soft halo, on `box-shadow`.
  Danger controls use `--focus-glow-danger`; forced colors mode paints the outline in `Highlight`, task rows included.
- Shadow and scrim: `--color-shadow` tints both elevation levels, `--color-backdrop` dims the page behind modal dialogs.

Signal values and their lowest contrast ratios, checked by [tokens.test.js](../../tests/unit/tokens.test.js):

| Token                    | Light               | Dark                | Lowest ratio, light / dark    |
| :----------------------- | :------------------ | :------------------ | :---------------------------- |
| `--color-primary`        | blue 600, #2563eb   | blue 400, #7ea2f6   | 4.72 / 5.84 on grounds        |
| `--color-primary-hover`  | blue 700, #1d4ed8   | blue 300, #a3bdf8   | 6.70 / 10.75 with on-primary  |
| `--color-primary-active` | blue 800, #1e40af   | blue 200, #c3d5fb   | 8.72 / 13.67 with on-primary  |
| `--color-on-primary`     | gray 0, #ffffff     | gray 950, #020617   | 5.17 / 8.06 on primary        |
| `--color-link`           | blue 700, #1d4ed8   | blue 300, #a3bdf8   | 6.12 / 7.80 on grounds        |
| `--color-focus`          | blue 600, #2563eb   | blue 400, #7ea2f6   | 4.72 / 5.84 on grounds        |
| `--color-danger`         | orange 700, #b23b0b | orange 400, #fb923c | 5.44 / 6.46 on grounds        |

### Typography
- `--font-body`: Inter for all text, with tabular figures for times and counts.
- Text scale: `--text-xs` to `--text-xl`; task rows use `--text-base` for the description and `--text-sm` for the meta line, as chips do.
- Weights: regular for body, medium for task descriptions and labels, semibold for headings.
- Weight tokens: `--weight-regular`, `--weight-medium`, and `--weight-semibold`.
- Line heights: `--leading-tight` for headings and single lines, `--leading-normal` for body text.
- `--font-mono`: the system monospace stack, for code and identifiers in the gallery.
- `kbd`: one key or key combination per element, such as `Shift+Enter`, in mono `--text-sm` on `--color-surface-sunken` with a `--radius-chip` border.
  Use it for keys the user presses, such as the Keyboard shortcuts list; never for code or values.
  See [Families and figures](../../src/demo/visual-style-gallery.html#typography).
- Open tasks use medium weight; done tasks use regular weight and the muted color.
- Cancelled tasks also get a strike-through, so they differ from completed ones beyond the icon.

### Space, Shape, and Size
- `--space-1` to `--space-12`: the vendored base scale; the app uses steps 1 to 7 and 9, and rows use `--space-2` inside.
- Radius roles: `--radius-chip` for chips and keys, `--radius-control` for fields and menu items, `--radius-button` for buttons.
  `--radius-card` for banners, toasts, and lifted rows, and `--radius-dialog` for dialogs and panels.
- `--radius-round`: circles, such as the unseen entries dot of the sync indicator.
- `--border-width` for every border; `--focus-ring-width` sizes the focus glow's contour.
- `--focus-glow-inset`: draws the glow inside rows and items that fill a bar, such as bottom bar items.
- `--border-width-strong`: the leading edge of error banners.
- `--target-min`: 44 px, the minimum size of every control.
- `--icon-md` and `--icon-stroke`: every icon is 20 px with one stroke width.
- `--icon-lg` and `--icon-stroke-thin`: the larger, thinner icon of empty states.
- `--row-height`: 48 px, the minimum task row height.
- Target alignment: a `--target-offset-*` token is half of a box minus `--target-min`, so a centered target overhangs the box.
  A `--target-inset-*` token is the reverse, where a smaller box sits centered in a target.
  `--target-offset-line` centers a target on one text line, `--target-offset-row` on a task row's first line.
  `--target-offset-space-6` and `--target-offset-icon-sm` grow small hit areas; `--target-inset-space-6` places the skeleton dot.
  `--target-inset-heading` centers the task editor heading's first line on a target.
- Layout: `--width-main` caps reading views, and row views fill the main area.
- Layout: `--width-sidebar` and `--width-side-panel` size the side panels.
- Control minimums: `--width-menu` for menus and popovers; the package sets the narrowest segmented option.
- `--width-chip-max`: the widest list chip in a task row; longer list names truncate.
- `--width-field-label` and `--width-field-label-min`: the label column of the task editor, in wide and narrow panels.
- `--field-text-inset`: where the text inside a field control starts, for message lines outside a `.field` wrapper.
- `--width-help-shot`: a screenshot in the help, the width of the phone it was taken on.
- Stats: `--size-chart-plot` sets the plot height of the bar chart.
  Its value axis column fits the widest label, mirrored on the right so the plot centers.
  `--width-stats-rate` and `--width-stats-streak` size the rate and streak columns of a wide overview row and its headers.
  `--width-stats-dots` sizes the strip column of the headers, as wide as 12 dots.
- Text minimums: `--width-text-min` before a banner's action wraps, and for the task editor's right-hand column.
  The package sets the lowest textarea.

### Elevation, Layers, and Motion
- `--elevation-1` for popovers and menus, `--elevation-2` for dialogs and the floating button.
- `--layer-*` for stacking: sticky bars, popovers, dialogs, and toasts; never raw `z-index` values.
- `--duration-fast` and `--duration-base` with `--ease-standard`; durations drop to zero under reduced motion.
- `--duration-spin`: one turn of the syncing icon; reduced motion stops the spin entirely.

---

## Components
Each component gets a gallery section with every state: default, hover, focus-visible, active, disabled, and error.
Gallery specimens force hover, active, and focus with `.is-hover`, `.is-active`, and `.is-focus`; app markup never uses them.

### Controls
Defined by the vendored package components, which [looks/neutral/index.css](../../src/vendor/design/looks/neutral/index.css) loads.
The vendored modules in [src/vendor/design/js](../../src/vendor/design/js/) add keyboard and focus handling; app code imports only their public entry points.
The app keeps its own rules only where the package has no counterpart, in [app-components.css](../../src/css/app-components.css).

- [Button](../../src/demo/visual-style-gallery.html#button): `.button` in the signal color for the one main action of a view.
  Delete buttons that confirm or start a delete, such as Delete task and Delete list in the editors and the buttons in dialogs and in-place questions, use `.button--danger`, filled with `--color-on-danger` text.
  Delete buttons beside other actions in a row, such as the recycle bin's Delete permanently, use `.button--secondary.button--danger`, a danger outline with neutral text.
  Delete menu items use `.menu__item--danger`, with danger text and icon; its pressed ground is the hover ground to keep 4.5:1.
  Use `--secondary` in gray for other actions and `--quiet` for low-emphasis ones, such as Reset and Undo.
  Never place two signal buttons side by side.
- [Icon button](../../src/demo/visual-style-gallery.html#icon-button): a square `--target-min` button with one icon and an `aria-label` naming the action and its object.
  Toggles set `aria-pressed`; the pressed state adds the signal outline and keeps hover and active grounds.
  On hover and keyboard focus, a `.tooltip--label` below the button shows its name; the floating button shows one too.
  Add a `title` only for a hint that says more than the name; the button then shows the title instead.
- Tooltip: `.tooltip` wraps only between words (`overflow-wrap: normal; word-break: normal`) and never breaks inside a word or a link.
  An overlong word or link shows its start and ends in an ellipsis (`overflow: hidden; text-overflow: ellipsis`).
  The food info link's `.food-row__tooltip` grows to `min(40ch, calc(100vw - var(--space-4) - var(--space-4)))`.
- [Field](../../src/demo/visual-style-gallery.html#field): label, control, optional hint, character counter, and error message.
  Editors build it with `createEditorField`, a wrapper of `createField` in [field.js](../../src/vendor/design/js/field.js) that keeps the editor's errors.
  Use it for text, search, date, and time inputs, textareas, and selects.
  Invalid controls set `aria-invalid="true"` and `aria-describedby`; the error line adds an alert icon and text.
- [Checkbox and radio](../../src/demo/visual-style-gallery.html#checkbox-radio): native inputs in the signal accent, inside a label row of `--target-min`.
  Group them in a `fieldset` with a `legend`.
- [Chip](../../src/demo/visual-style-gallery.html#chip): a small sunken label, such as the lists of the task editor; task rows use the meta line instead.
  Chips are not buttons; a removable chip holds a separate remove icon button.
- [Filter chip](../../src/demo/visual-style-gallery.html#filter-chip): a chip that opens a popover and shows its active value.
  It carries `aria-expanded`, never `aria-pressed`; `data-active="true"` adds the signal outline of a set filter.
  The task views no longer use it: the view options rows replace the chips.
- [Segmented control](../../src/demo/visual-style-gallery.html#segmented-control): radio buttons in one row.
  The editor uses it for overdue behavior, and the view options for grouping.
  The checked option adds a signal outline and semibold text, so it never relies on color alone.
- [Menu](../../src/demo/visual-style-gallery.html#menu) and [popover](../../src/demo/visual-style-gallery.html#popover): anchored native `popover` panels at `--elevation-1`, in the top layer.
  They close on Escape, a light dismiss, and when focus leaves.
  Both set `block-size: auto` and release the end edge: WebKit up to iOS 18 stretches a grid popover with the platform's `fit-content` height.
  Choice menus use `menuitemradio` items with a check icon on the current one; action menus use `menuitem` items.
  `attachMenu(trigger, menu, { onSelect })` in [menu.js](../../src/vendor/design/js/menu.js) makes a menu button.
  Enter, Space, or ArrowDown open it at the first item; arrows wrap and skip `aria-disabled` items.
  `attachPopover(trigger, panel)` in [popover.js](../../src/vendor/design/js/popover.js) anchors a non-modal panel.
  Both return a controller with `open`, `close`, and `destroy`, and return focus to the trigger on close.
- [Dialog](../../src/demo/visual-style-gallery.html#dialog): a native `<dialog>` with a title, a body, and actions at the end.
  Below 64rem it is a full-width sheet, and full height when opened as a modal.
  `openDialog(dialog, { onClose })` in [dialog.js](../../src/vendor/design/js/dialog.js) opens it as a modal.
  `.dialog--in-view` makes it fill its container, for the compact import: no scrim, radius, or shadow, and a ruled header.
  The shell places it in the main column; `openDialog(dialog, { modal: false })` opens it in place, without the Tab trap.
  Tab stays inside, Escape closes with `cancel`, and focus returns to the opener.
  `[data-dialog-close]` buttons close it with their value; `confirmDialog` resolves to a boolean.
- [Banner](../../src/demo/visual-style-gallery.html#banner): a full-width notice above the content with an icon, one or two sentences, and an optional action.
  Errors use `--error`, `role="alert"`, the danger outline, and an alert icon.
- Inbox: the package bell, inbox, and notices, from [inbox.js](../../src/vendor/design/js/inbox.js) and [notices.js](../../src/vendor/design/js/notices.js).
  `createUnreadButton` draws the bell with a danger count badge, capped at "99+", whose name carries the count.
  `createInbox` draws selectable rows with type and Unread badges, time chips, row actions, a bulk bar, and Discard all.
  The inbox view keeps only the bulk bar's Mark read and Discard, and the rows' Open links.
  Unread rows add a signal edge and bold titles, so unread never relies on color alone.
  The rows emit `inbox:action` events; the app's inbox view answers them with service requests.
  The app shows the inbox as the `#/inbox` view, with an offline note under the summary.
  `attachNotices` shows one broadcast `.banner`, typed by severity, with Dismiss and a "View all" link.
- Entry list: the package cards of [entry-list.css](../../src/vendor/design/css/components/entry-list.css), newest first, in a labeled native list.
  Each Sync log card shows its item, then a clock time chip and a status chip naming the kind.
  Overwritten values take the warning chip; rejected changes, lost access, and sync errors take the danger chip.
  An Open link ends the chip row while the item exists; the values follow as text-only details.
- [Toast](../../src/demo/visual-style-gallery.html#toast): a short message at the bottom with an optional Undo, announced through a live region.
  Never use a toast as the only place an error appears.
  `createToast().show(message, { onAction })` in [toast.js](../../src/vendor/design/js/toast.js) adds an Undo button.
  Toasts expire after 8 seconds, pause while hovered or focused, and stack at most three.
  `persistent: true` keeps a toast until Escape, its action, or its dismiss function; the Update toast uses it.
  While a modal dialog is open the page is inert, so toasts wait until it closes.
  With `undoShortcut: true`, Ctrl+Z or Cmd+Z outside text fields runs the newest Undo; `undoLatest()` does the same.
  [live-region.js](../../src/vendor/design/js/live-region.js) announces them; `announce(message, { politeness: 'assertive' })` suits blocking errors.
  The page shares one pair of regions, which use the `.visually-hidden` class of the package reset.

### App Components
Defined in [app-components.css](../../src/css/app-components.css) and [app-chrome.css](../../src/css/app-chrome.css), on top of the controls.
App states use attributes the app sets, such as `data-status` and `aria-current`, never gallery classes.

- [Status button](../../src/demo/visual-style-gallery.html#status-button): an `.icon-button.status-button`.
  A Check count click logs one; a completed "at least 1" task instead unchecks with Undo.
  Time spent, Amount, and Latest value clicks open quick entry under the row.
  Long-press, right-click, or `e` opens Check count quick entry without logging.
  Its tooltip names the status, with the counts above target 1, such as "In progress, 2 of 3 done".
  Its `aria-label` names the click action, such as "Mark Buy paint completed" or "Tick French exercises, 2 of 3 done".
  A button whose click does nothing sets `aria-disabled="true"`, with no hover ground and a default cursor.
  It keeps its status color, and its `aria-label` drops the verb, such as "Submit the grant report, failed".
  The icon shapes differ, so status never relies on color. The app sets `data-status` on the button, which colors the icon:
  - `ready`: an empty circle, in the muted text color.
  - `in-progress`: a circle with a filled bottom half, in blue on track and orange when not on track.
  - `completed`: a filled green circle with a white check, with struck-through muted text.
  - `failed`: a filled red circle with a white cross, with muted text that is not struck through.
  - `cancelled`: a filled gray circle with a white dash, with struck-through muted text.
  - Upcoming: a dashed gray ring, with muted text and a disabled button.

  Read-only rows disable the button but keep its icon at full icon contrast.
- [Task row](../../src/demo/visual-style-gallery.html#task-row): a `.task-row` in a `.task-list`, at least `--row-height`.
  It holds the status button and the open link; the drag handle sits in the gutter before it.
  It has no More button or other trailing control; the task editor holds the row's other actions.
  The status button and the handle stay on the first row height; the row grows with its content.
  The open link stacks the description line over the `.task-row__meta` line, which shows only with content.
  The description wraps and clamps to 2 lines with an ellipsis on every width.
  The meta line is `--text-sm` muted text, aligned with the description start:
  - `.task-row__due`, a small clock and the due text, or `.task-row__repeat`, a small repeat icon and the interval.
  - `.task-row__due--overdue` draws the due text and clock in `--color-danger` at regular weight.
  - `.task-row__lists`, right-aligned: two names and a "+n" count, joined by " · " below 48rem of list width.
    From 48rem they are small sunken pills that truncate at `--width-chip-max`; narrow text ends in an ellipsis.
  - `.task-row__goal` holds the `.task-row__meter` and the `.task-row__progress` text of a Time spent, Amount, or Latest value goal.
    The meter is 2.5rem wide and takes its fill from `data-color`: blue, yellow, green, gray, or orange.
    `.task-row__progress--over` adds an alert icon and the overage in `--color-danger`; yellow progress text uses the dark amber.
  - `.task-row__spent` shows a timer icon and the logged time of a task whose goal is not time.
  - `.task-row__pace` reads "behind pace" and `.task-row__failed` reads "Failed", both in `--color-danger`.
  - `.task-row__start` shows the start of an upcoming row, such as "Starts tomorrow 07:00".
  - The [quick log](../../src/demo/visual-style-gallery.html#quick-log) wraps inside its row under the status button and text.
    Log and Log anyway are primary; Change is secondary.
    The question of a long duration takes its own line, above its two buttons, which replace those of the form.
    The proposed [entry form](ui-design.md#entry-form) uses a container query and right-aligned actions.

  The `.task-row__count` badge sits inside the status button on the icon's bottom-right corner, such as "2/3".
  It is `aria-hidden`, since the button's name holds the counts, in 10 px semibold tabular figures.
  Its ground is a 22 % tint of the status color over a light ground, with dark text, in both themes.
  A 1.5 px ring in `--row-ground`, the row's current ground, separates it from the icon.
  Below 36rem of list width, rows drop the handle.
  States use attributes the app sets:
  - Status: `data-status` mutes completed, failed, cancelled, and upcoming text, and strikes through completed and cancelled text.
  - Track: `data-track` on the row and its status button holds `on-track`, `behind-pace`, `overdue`, or `over-limit`;
    an in-progress icon turns orange unless it is `on-track`, and the `task-row__count--over` badge takes an orange tint.
  - Upcoming: `data-upcoming="true"` shows the dashed ring, muted text, and a status button that does nothing.
  - Selected: `aria-current="page"` on the open link adds the selected ground and a signal edge on the inline start.
    A selected row keeps hover and press feedback.
  - Just added: the `task-row--added` class shows the same ground and edge for two seconds after an add.
    It marks where the new task went while the focus stays in the add field.
    It does not animate, and it keeps hover and press feedback.
  - Dragging: `data-dragging="true"` lifts the row to `--elevation-2`.
  - Drop target: `data-drop="before"` or `"after"` draws a signal line on that row edge.
  - Read-only: `data-readonly="true"`, a disabled status button that stays flat on hover, and no handle.
  - Focus: the row draws the inset glow for its open link, which draws none; the glow appears without a transition.

  Render the drag handle only in manual order. It is positioned outside the row, so rows keep no room for it.
  It shows on the hovered, focused, or dragged row; devices without hover and compact lists hide it.
- Group card: a group header and its rows form one card, with a `--border-width` border and the `--radius-card` corners,
  and a gap of `--group-gap` above each card after the first.
  The task list sets `data-gap` on a header that follows another item and `data-solo` on a header with no rows after it;
  rows of a group carry `data-card`, and the last one `data-card-end`.
  The gap is padding of the header item, so the virtual list measures it; never use a margin.
  A collapsed group is a card of its header alone; the gallery's Task list section shows three cards.
- Group header: a `.group-header` row of a grouped `.task-list`, the card's top, fixed at `--group-header-height` in the sunken surface.
  Its `h3` holds one `.group-header__toggle` button that spans the row, with `--space-3` of inline padding.
  The button holds a small chevron, the semibold name, and the count at the end in tabular figures.
  The count reads "6 of 10" while filters hide tasks of the group, else the plain total.
  The button's `aria-label` names both, such as "Home, 6 of 10 tasks".
  `aria-expanded="false"` turns the chevron to point at the inline end; the group's rows leave the list.
  Hover takes the hover ground and the text color; the focus glow sits inside the row.
  The name truncates with an ellipsis, and the count never wraps.
- [Navigation](../../src/demo/visual-style-gallery.html#navigation): the top bar start, the wide `.sidebar`, and the compact `.bottom-nav`.
  Both mark the current route with `aria-current="page"`: a signal edge, a signal icon, and semibold text.
  The sidebar edge sits on the inline start; the current item keeps hover and active grounds.
  The app's sidebar holds All tasks, Lists, and each list with its open count; a zero count shows nothing.
  From 12 lists a find field sits under Lists, and only the list rows scroll, with a thin scrollbar.
  The field is a native search input in the surface ground.
  Its match count, such as "4 of 124", sits at its end in muted 12 px text.
  Create lists through the Lists view's search and add bar; the sidebar has no creation action.
  Recycle bin, Settings, and the account sit in the user menu, so the app leaves `.sidebar__end` and `.sidebar__footer` empty;
  the gallery still shows both, as the optional end group and footer of the component.
  The app's bottom bar holds Tasks and Lists, each an icon above a label; the gallery shows four items to cover the states.
  The gallery's `.sidebar--rail` specimen shows the icon rail of the nav toggle at every width; the app's rail needs 64rem.
  In the rail, list rows show their monogram tile; use the tile nowhere else, since the open sidebar shows names.
- [User menu](../../src/demo/visual-style-gallery.html#user-menu): the package account menu that ends the top bar.
  Its `.account-menu__button` is a 44 px circle with an `.avatar--sm` face.
  The face shows a person icon in local mode, and the initials once signed in.
  Its title and aria-label name the user.
  The `.account-menu__panel` is a `.menu` with the name line, then three `menu__item` links with icons.
  The links are the connection state, Recycle bin, and Settings.
  The current route's link takes the selected ground.
  In a low window the panel scrolls in the room below the top bar.
  [user-menu.js](../../src/js/ui/user-menu.js) builds the skeleton and keeps it current with the session.
  Use it for the account and the destinations needed now and then; keep daily destinations in the navigation bars.
  The shell anchors the panel to the button, end edges aligned, so the component styles hold no fixed position.
  A utility view's close button, a borderless `close` `.icon-button`, sits right before it (T0440).
  Primary views hide it; its accessible name gives the tooltip, without a `title`.
- [Floating button](../../src/demo/visual-style-gallery.html#floating-button): a `.fab` signal circle with one icon and no label, at `--elevation-2`.
  This unused design-system component remains available in the gallery; Lists no longer uses it.
  Its aria-label and title name the action, such as New list.
  Use it for the one main action of a screen that lists things, such as New list; never for secondary actions.
  It sits on the `--layer-float` layer, above rows and bars, below popovers, dialogs, and toasts.
  The component styles hold no position; the shell's overlay layer fixes it at the bottom end, above the bottom bar when compact.
  Screens give their content room to scroll clear of it, and hide it while an editor covers the same corner.
- [Sync indicator](../../src/demo/visual-style-gallery.html#sync-indicator): a `.sync-indicator` button with one icon and label per `data-state`.
  States: `local`, `synced`, `syncing`, `offline` with its pending count, `sign-in`, and `error`.
  Sign-in uses the signal color and error uses the danger color; the syncing icon spins in the primary color for at least one full turn per run, except under reduced motion.
  The `.sync-indicator__dot` marks unseen sync log entries, with visually hidden text naming it.
  Its ring takes the ground under it: `--sync-indicator-ground`, the page ground by default.
  The sidebar and the top bar set it to the surface; hover and active use the indicator's own ground.
- [Editor panel](../../src/demo/visual-style-gallery.html#editor-panel): an `<aside class="editor-panel">` with a title and a close button.
  It fills the shell's side panel: the right column from 64rem, framed by the panel's start border; below, a full-window sheet.
  Its body scrolls; sections stack with dividers, and the danger zone sits apart at the end.
- [Note thread](../../src/demo/visual-style-gallery.html#note-thread): the add note field above an `<ol>` of notes, newest first.
  Each `.note` shows its date and time, then its author, an "edited" mark, its text, and a More button for own notes.
  The add field reads "Add or search notes"; its text also filters the notes.
  A `.note-thread__empty` status line in muted `--text-sm` says "No notes match." for an empty result.
- [Empty state](../../src/demo/visual-style-gallery.html#empty-state): a short sentence, an optional icon, and at most two actions.
  Use it for a first launch, a filter without results, and an empty recycle bin.
- [Stats](../../src/demo/visual-style-gallery.html#stats): the parts of one task's stats and of the Stats overview; they use semantic tokens only.
  - `.stat-tiles` holds `.stat-tile` items: a muted `.stat-tile__label`, one `.stat-tile__value` in `--text-xl`, and a muted `.stat-tile__note`.
    Tiles fill the row from 9rem wide, on `--color-surface-sunken`, so two sit across in the editor panel.
  - `.stats-chart` is a figure of one column per period, oldest on the left, with a value axis, hairline lines, and date marks.
    A solid `.stats-chart__line--target` in the text color marks the target or limit; the other lines are hairlines.
    Columns (`.stats-bar`) take at most `--space-6`, grow from one baseline, and round only their tops.
  - Outcome marks differ in shape and fill, never in color alone: Completed is solid `--color-status-completed`.
    Failed is solid `--color-status-failed`; the open period is a 135° stripe with an outline in `--color-status-in-progress`, echoing its half-filled icon.
    `.stats-key` repeats the three fills and the target line in the `.stats-legend`.
  - `.stats-tip` is the column tooltip: the value against the goal, the period, and the outcome with its icon.
    It sits above its column on `--layer-popover` with `--elevation-1`.
  - The Chart or Table choice is the package `.segmented` control in `.stats__head`; `.stats-table` lists the same values newest first, in 44 px rows.
  - `.stats-row` is one overview row, a link with the task name, completion rate, repeat and goal, streak, and `.stats-dots` of the recent periods.
    The repeat group and the `.stats-row__goal` text are items of one flex row with `align-items: flex-start`, so their first lines align; a baseline alignment would use the icon's bottom edge.
    Narrow, it takes two lines and a dot strip; from a 40rem container it takes one line with the dots, rate, and streak in fixed columns.
    `.stats-dot` is the status icon itself (`status-completed`, `status-failed`, or `status-in-progress`) at `--icon-md`, colored as in a task row.
  - `.stats-view__find` is the full-width search field above the rows; `.stats-view__nomatch` replaces rows without a match.
  - `.stats-view--task` heads one task's stats with the `.stats-view__back` link, then `.stats-view__head`.
    The head aligns `.stats-view__title` and the `.stats-view__open` link on their first baseline; both links are 44 px targets.
  - **[Decided]** The bars follow the status icons: Completed and Failed are solid, as their filled icons are, and the open period is striped, as its half-filled icon is.
    Rejected: a hatched Failed bar and an outlined open bar, which matched no status icon.
    Rejected: a stacked bar by outcome, which hides the period value that the target line compares.
    Rejected: a chart library, whose canvas output brings no semantic tokens, theming, or table twin, and adds weight to the offline precache.

---

## Patterns
- [Task list](../../src/demo/visual-style-gallery.html#task-list): a `.task-view` with the search field, an `.add-block`, and rows; the top bar holds its title and actions button.
  A list shows its description and owner in a `.view-header` above the rows, which takes no row while empty.
  The add block holds the add bar and the info line; the app puts it in the shell's action bar, under the rows.
  From 64rem the action bar spans every column, so the add block runs between the window's content gutters.
- Manual ordering: press and drag a row, or hold it on touch; the hovered or focused row shows a gutter handle.
  Alt+Up, Alt+Down, Alt+Home, and Alt+End move rows too; rows have no move buttons or menu.
- Find and sort: the Lists screen reuses this block with a find field and a Sort button.
  Its info line counts lists, such as "4 of 124 lists".
  Rows may use `content-visibility: auto` with `contain-intrinsic-size`, so long lists paint only the rows near the view.
- Search and add: one field with an Add button, and under it a 12 px muted info line of the task count and active options.
  Leave at least 32 px between this block and the rows; the options themselves live in the view options panel.
  The `.info-line` wraps to two lines, then truncates; its quiet Reset button shows only while an option differs from its default.
  Below 64rem the bar stays one line, with a square plus button and no info line.
  `.add-bar__label` keeps the button text as its accessible name.
  While voice input is on and available, a `.icon-button.add-bar__mic` toggle with an `aria-pressed` state sits inside the field at its trailing edge (`VOI-9`).
  Its glyph keeps the text's inset from the edge (the one documented glyph inset), the text and the counter stop before it, and listening shows as the pressed icon button.
  The field gets `add-bar__field--voice` only while the toggle exists, so it reserves no space otherwise.
- View options: the editor panel with Reset at the top, a `.view-options__row` accordion of filters, Group by, and Sort by.
  Each row shows its value at the end, and opening one row closes the other.
  Group by is a native select; Sort by is a native select with a segmented Ascending and Descending toggle.
  The compact screen ends with a sticky Show N tasks button.
  The scrolling options keep `--space-2` of inline padding, so focus glows never clip at their edges.
- [Task editor](../../src/demo/visual-style-gallery.html#task-editor): the editor panel beside the rows, with the selected row marked.
  Compact layouts show the panel alone, as a full screen.
  The package `.tabs` strip with Status, Notes, Configuration, and History tops the body, with the vendored tabs.js.
  Each `.task-editor__panel` drops the package panel padding, since its sections keep their own.
  Status and Configuration use an `hr.task-editor__rule` between their parts; Notes keeps section dividers.
  The header and the tab strip hold no More button.
  Status shows the status as an icon and text, with no state buttons, since logging decides it.
  It holds the progress box, actions, Log form, and entries with remove controls and Undo toasts.
  Entries form a `.records` list, the History record look, with the remove button after each `.record__time` line.
  A Check count goal puts a `.task-editor__stepper` under the progress, at the right, with a polite live count, such as "1 of 3".
  Configuration keeps labels in a left column, and fields, choices, and buttons in a right-hand column.
  A `.task-editor__heading` takes the title's place in the header, `.task-editor__header`, beside Close.
  It holds the description in one ellipsized line, over the status words.
  History uses a summary table and a date-filtered list of folding occurrences, with a `.task-history__more` button under a longer list.
  Check off previous period is a secondary button there, shown only during the grace period.
  Configuration ends with the Danger zone: Cancel task, which reads Uncancel once cancelled, and Delete task.
  The Danger zone drops its own border, after the last rule.
  The progress box, meter, Log form, and entries of Status are built in [task-editor.js](../../src/js/views/task-editor.js); the rules sit in [progress.js](../../src/js/core/progress.js).
- Help: the vendored `createHelpPage` pattern of `help-page.js`, with search, topic chips, section cards, FAQ collapsibles, and release notes.
  Markdown panels render through `ui/markdown.js`; `views.css` adds the `.help__part` subheading and the list spacing.
- [Help content](../../src/demo/visual-style-gallery.html#help-content): `.help__icon`, `.help__table`, and `.help__shot`.
  An icon takes the color of its status; a screenshot shows the image of the current theme, `--width-help-shot` wide.
- Loading skeleton: see [Loading Skeletons](ui-design.md#loading-skeletons) and its [wireframe](../design/ui-wireframes.html#loading-skeletons).
  An app-local `.skeleton` holds `__row`, `__dot`, `__lines`, `__line`, `__block`, and `__field` placeholders.
  [skeleton.js](../../src/js/ui/skeleton.js) builds them; a view's `.view-skeleton` lies over its hidden content.
  They fill with `--color-skeleton`, an alias of `--color-border`, which shows in both themes.
  A held add bar shows as one bar of the same fill; `--size-skeleton-area` is a text area's placeholder height.
  They pulse in opacity over `--duration-pulse`, stop under reduced motion, and use `GrayText` in forced colors.
  Rows reuse the row height and the 44 px status column, so real rows land on their placeholders.
  The vendored `.loading` pattern keeps static skeletons for slow lists; this pulse is a local deviation until approved upstream.
- [In-place confirmation](../../src/demo/visual-style-gallery.html#note-thread): an `.inline-confirm` question with Delete and Keep.
  A destructive row action swaps its buttons for it, as the last note of the note thread shows.

---

## Icons
- Use stroke SVG icons with an `icon` class, so icons follow the text color.
- Draw sprite icons with `<svg class="icon" aria-hidden="true"><use href="…/img/icons.svg#id"/></svg>`.
- Pages at the web root use `img/icons.svg`; the gallery uses `../img/icons.svg`.
- Add a reusable icon to [icons.svg](../../src/img/icons.svg) as a `<symbol>` with a `0 0 24 24` view box.
- Symbols hold no colors: filled parts set `fill="currentColor"` and `stroke="none"`.
- Mark decorative icons with `aria-hidden="true"`; buttons carry the accessible name, not the icon.
- Keep one stroke width and one 24 px grid across the set.
- Status icons: `status-ready`, `status-in-progress`, `status-completed`, `status-failed`, `status-cancelled`, and `status-upcoming`.
  `status-failed` is a filled circle with a cross, and `status-upcoming` a dashed ring; `status-cancelled` stays a filled circle with a dash.
- Sync icons: `sync-local`, `sync-synced`, `sync-syncing`, `sync-offline`, `sync-sign-in`, and `sync-error`.
- Food catalogue icons: `food` and `link`, a chain link at `--icon-sm` at the top right of a food row with an info link.
- Stats icon: `stats`, three outlined bars of different heights, for the Stats view and its empty state.

---

## Layout and Alignment Rules
- Place a utility view's close button, `.app__view-close`, in the top bar right before the account button; primary views hide it.
- Top-align every multi-field row or grid (`align-items: start`) whenever any sibling can wrap or grow, such as a `textarea`.
- Give side-by-side row items one shared flex or grid container with one alignment rule.
- Center-align single-line controls, their labels, units, and buttons on one shared center line (`align-items: center`).
- Keep the top-alignment rule on rows holding a growing control, such as a `textarea`.
- Never use `order` swaps, offsets, or per-item margins to fake alignment across row items.
- Keep labels and field-unit pairs unbroken; wrap a label's fields, units, and action together as one right-aligned group.
- Never use `align-items: center` or `align-items: flex-end` across rows holding multi-line text, wrapping cells, or `44px` icon buttons.
- Align side-by-side labels with the first text line of their control using `padding-block-start: calc(var(--space-2) + var(--border-width))`, as in [views.css](../../src/css/views.css).
- Align borderless `.icon-button` controls at container edges by their `--icon-md` glyph rather than their `--target-min` hit box.
- Apply `margin-inline-end: calc((var(--icon-md) - var(--target-min)) / 2)` on trailing borderless icon buttons, or expand hit targets via `::after`.
  This glyph inset is the one documented exception to the bare-number decision under Decisions.
- Keep the `--target-min` hit box of overhanging inset controls transparent in every state.
  Paint hover, active, pressed, and focus states on an inset `::before` box clear of surrounding borders.
- Preserve forced-colors focus outlines (`Highlight`) and thicker pressed borders (`--border-width-strong`) on that inset `::before` box, using semantic tokens only.
- Use `--focus-glow-inset` on controls whose `44 px` box sits tight against a row or cell divider.
- Assert border clearance globally in browser specs with `expectNoBorderOverlap` from [geometry.js](../../tests/e2e/geometry.js).
- Keep spacing inside a multi-line item strictly smaller than spacing between sibling items; never let `--target-min` inflate line-one height.
- Reuse one canonical control per data type across surfaces: durations always use `.duration-field` (`h` and `min` trailing units).
- Show a `.duration-field` error once under its whole row, never inside the hours or minutes part.
- Start every hint, error, counter, and status line of an editable field where the text inside the field starts.
- End an end-aligned counter where the text inside its field ends.
- Inset the messages of an end-aligned numeric field by the same amount on the end side.
- Put such lines in a `.field` wrapper, or inset them with `--field-text-inset`; never with a new magic number.
- Start a `.duration-field` error at the hours text, so it wraps under the hours and minutes pair.
- Skip the inset only on lines that serve no single field, such as a form-level or dialog-level error.
- Assert each line with `expectTextStartAligned` or `expectTextEndAligned` from [geometry.js](../../tests/e2e/geometry.js).
- Stack narrow form fields with labels on the inline start and controls aligned on a shared right-hand column.
- Use `editor-columns` for the shared label column in task, list, and food editors.
- Compact food units share one grid row for handle, unit, kcal, and remove controls at every width.
- Write gallery specimens and visual-review fixtures with natural prose; avoid `<br>` or mid-sentence `\n` outside multi-paragraph tests.
- Assert top edges, shared center lines, optical edges, and proximity in browser specs using [geometry.js](../../tests/e2e/geometry.js).

---

## Accessibility Rules
- Follow the shared [UI guidelines](../../../dev-guidelines/guidelines/ui-guidelines.md) for focus, contrast, themes, widths, and touch targets.
- Keep the focus in the add bar's add field after it adds a task.
- Meet the shared contrast rule for every token pair as requirement `TEC-15`.
- Keep the signal color at 3:1 against its ground when it marks a non-text state.
- Keep icon colors at 3:1 on every ground a control shows, including hover and pressed grounds.
- Use real `<button>`, `<a href>`, `<label>`, `<input>`, and `<dialog>` elements; never clickable `<div>` elements.
