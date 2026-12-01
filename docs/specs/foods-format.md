# Foods Format
Foods are personal settings, separate from the backup format.
Each setting is named `todos.food.{{food-id}}`, with a lowercase UUIDv7 from the app's UUID generator.
The synced settings allowlist includes `todos.food.*`.
Each food merges independently, works locally, follows the account when connected, and leaves a tombstone on deletion.
Settings limits apply: 64 KiB per compact JSON value, 2,000 live settings, and 1 MiB total per user.
These limits are shared with other settings; sync uploads at most 500 names per request.

## Food Value
```json
{
  "name": "Potatoes",
  "info-url": null,
  "units": [
    { "name": "100g baked", "kcal": 122, "description": null },
    { "name": "100g boiled", "kcal": 93, "description": null }
  ]
}
```

- `name`: trimmed, 1–100 characters, unique per user ignoring case and accents using `foldText`.
- `info-url`: null or an HTTP or HTTPS URL of at most 500 characters.
- `units`: 0–20 units, in user order.
- `units[].name`: trimmed, 1–100 characters, unique within the food ignoring case and accents.
- `units[].kcal`: number from 0 to 99,999, inclusive, with at most three decimals.
- `units[].description`: null or trimmed text of at most 200 characters.

Readers tolerate unknown fields and preserve them when writing.
Invalid stored values show a warning and can be fixed or deleted without crashing a view.
Log entries snapshot the label and amount, never a food reference; later edits do not change history.

## Exchange File
```json
{
  "format": "todos-foods",
  "version": 1,
  "exported-at": "2026-11-30T12:00:00.000Z",
  "items": [
    { "name": "Potatoes", "info-url": null, "units": [
      { "name": "100g boiled", "kcal": 93, "description": null }
    ] }
  ]
}
```

Export downloads `todos-foods-{{yyyy-mm-dd}}.json` with every valid food sorted by name.
Import accepts this format or a counters data export from `GET /api/users/me/data`.
It reads the counters `food-items` array, skipping items with a `deletion-time`.
Each unit's `value` becomes `kcal`; IDs, times, `visibility`, and `shared-with` are dropped.
Decode bytes as UTF-8, falling back to windows-1252 only when UTF-8 is invalid.

Before writing, a preview counts additions, replacements, and invalid foods with their reasons.
Import matches names ignoring case and accents.
A match keeps its ID and takes the imported info URL and units; a new name gets a new ID.
Import never deletes foods and writes through the food store so changes sync normally.
