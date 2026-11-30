# Foods Design

This design is the input for T0327, which turns it into the project specifications.
Tasks T0328 to T0331 implement it after T0327 lands.
The server side is recorded in todos.server ADR-0007 (todos.server task T0326).

## Context
- The counters app is being folded into ToDo's (todos.server ADR-0006).
- Its per-user food catalogue was left out: calorie entries log a label and an amount by hand.
- The counters catalogue of the project owner holds 210 foods with 341 units, 19 KB of compact JSON.
- A standalone `foods` service was rejected: one small table does not justify a service, database, and pipeline.
- ToDo's already syncs per-user settings with per-name merging, tombstones, and offline queueing (`SYN-13`).

## Decisions
- **[Decided]** Each food is one synced user setting named `todos.food.{{food-id}}`.
  - `{{food-id}}` is a lowercase UUIDv7 from `src/js/lib/uuid7.js`.
  - The name passes the server rule `^todos\.[a-z0-9]+([.-][a-z0-9]+)*$`.
  - `SYNCED_SETTINGS` in `src/js/core/preferences.js` gains `todos.food.*`.
  - Per-food settings merge one by one, so edits of different foods on two devices both survive.
- **[Decided]** The server changes nothing; its settings limits apply.
  - One value holds at most 64 KiB of compact JSON; a food stays far below it.
  - A user holds at most 2000 live settings, values totaling 1 MiB, shared with view settings.
  - The settings sync already uploads at most 500 names per request.
- **[Decided]** Foods work in local mode too, and follow the account once connected.
- **[Decided]** A deleted food leaves a settings tombstone; the Undo toast restores it, and there is no recycle bin entry.
- **[Decided]** Log entries snapshot the label and amount; they never reference a food, so later edits never change history.
- **[Decided]** Foods are not part of the backup format; the Foods screen has its own export and import.

## Food Value
```json
{
  "name": "Aardappelen",
  "info-url": null,
  "units": [
    { "name": "100g gebakken", "kcal": 122, "description": null },
    { "name": "100g gekookt", "kcal": 93, "description": null }
  ]
}
```

| Field                 | Rule                                                                                  |
| :-------------------- | :------------------------------------------------------------------------------------ |
| `name`                | Trimmed, 1 to 100 characters, unique per user ignoring case and accents (`foldText`). |
| `info-url`            | `null`, or an `http` or `https` URL of at most 500 characters.                        |
| `units`               | 1 to 20 units, in the user's order.                                                   |
| `units[].name`        | Trimmed, 1 to 100 characters, unique within the food ignoring case and accents.       |
| `units[].kcal`        | A number from 0 to 99,999 with at most 3 decimals.                                    |
| `units[].description` | `null`, or trimmed text of at most 200 characters.                                    |

- Readers tolerate unknown fields and keep them on write, so later versions can add macros.
- A stored value that breaks a rule is shown with a warning and can be fixed or deleted; it never crashes a view.

## Foods Screen
- Routes:
  - `#/foods`: the Foods screen.
  - `#/foods/new`: the Foods screen with the food editor open for a new food.
  - `#/foods/{{food-id}}`: the Foods screen with the editor open on one food.
  - An unknown food reads "That food was not found." and closes the editor, as tasks do.
- The user menu gains a Foods item between Recycle bin and Settings.
- The list sorts by name with `localeCompare`, and shows each food's name and its units.
  - Units read as `122 kcal per 100g gebakken · 93 kcal per 100g gekookt`, truncated to one line.
- A find field filters by name, ignoring case and accents, and states the match count politely.
- The header holds Add food, Export foods, and Import foods.
- The empty state reads "No foods yet." with Add food and Import foods.
- The food editor is an editor panel, like the list editor, with:
  - Name, Info URL, and a units table of Name, kcal, and Description, with Add unit and Remove per row.
  - Save, Cancel, and Delete (danger); Delete shows an Undo toast "Deleted {{name}}.".
  - Errors show per field, using the rules of the food value; Save stays enabled and focuses the first error.
  - A duplicate name reads "A food named {{name}} already exists.", with a link opening that food.

## Quick Log Food Picker
- Shown when the goal's measure is `amount`, its unit is `kcal` ignoring case, and at least one food exists.
- A "From food" part comes first, above the amount, with:
  - Food: a combobox filtering foods by name as the find field does.
  - Unit: a select of the chosen food's units, defaulting to the first one.
  - Quantity: a number above 0 with at most 3 decimals, defaulting to 1.
- Choosing all three fills the Amount with `quantity × kcal`, rounded to 3 decimals, and keeps it editable.
- It also fills the Label with `{{quantity}} × {{food}} ({{unit}})`, unless the user typed a label.
- A "Manage foods" link opens `#/foods`.
- Logging posts the same `log` event as today; the entry holds only the amount and the label.
- The existing label limit and validation apply unchanged.

## Foods File Format
```json
{
  "format": "todos-foods",
  "version": 1,
  "exported-at": "2026-11-30T12:00:00.000Z",
  "items": [
    { "name": "Aardappelen", "info-url": null, "units": [ { "name": "100g gekookt", "kcal": 93, "description": null } ] }
  ]
}
```
- Export downloads `todos-foods-{{yyyy-mm-dd}}.json` with every valid food, sorted by name.
- Import accepts this format, or a counters data export (`GET /api/users/me/data` of counters):
  - It reads the export's `food-items` array, skipping items with a `deletion-time`.
  - Each unit's `value` becomes `kcal`; `id`, times, `visibility`, and `shared-with` are dropped.
  - Text decodes as UTF-8, and falls back to windows-1252 when the bytes are not valid UTF-8.
- Import merges by name, ignoring case and accents:
  - A matching food takes the imported info URL and units, keeping its ID.
  - A new name adds a food with a new ID.
  - Import never deletes a food.
- A preview dialog counts foods to add, to replace, and invalid ones with their reasons, before anything applies.
- Writes go through the food store, so imported foods sync like edits.

## Requirements to Add
A new `### Foods` section in `docs/requirements.md`, with IDs `FOOD-1` and up, covering:
- Keeping a personal food catalogue with units and kcal per unit.
- Adding, editing, finding, and deleting foods on the Foods screen.
- Filling a kcal amount entry from a food, unit, and quantity, with a snapshot label.
- Exporting and importing foods as JSON, including a counters data export.
- `SYN-13` also covering the food catalogue.
