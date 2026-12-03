# Implementor FAQ
Answers to questions about how and why the web app works the way it does.
Add a question when someone asks it; fix its answer when the code changes it.

## Foods

### When does the Log form show a Food picker?
The Food picker shows only when three conditions hold on the current device.
- The Food catalogue setting is on; it is opt-in and off by default.
- The goal measures an amount whose unit is `kcal`, case ignored.
- At least one valid food in the catalogue has a unit.
- Foods and the setting live in the browser's `localStorage`, so they never sync between origins or devices.
- A fresh origin, such as production after local development, starts with the setting off and no foods.
- Move foods between origins with a settings backup, which carries the setting and every valid food.

Details: [quick-log.js](../src/js/views/quick-log.js), [task-editor.js](../src/js/views/task-editor.js),
[foods.js](../src/js/core/foods.js), [backup-settings.js](../src/js/core/backup-settings.js).
