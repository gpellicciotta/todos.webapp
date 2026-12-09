## Technical Specifications

### Behavior
- `log` and `undo-log` may name any earlier occurrence of the task, open or closed; the refold derives its new verdict.
- Local mode applies no age limit.
- Connected, the service accepts late events up to 7 days after a closed occurrence's due time today.
  A refusal follows the existing rejection path (`SYN-9`): undo locally, log it as `rejected`, show the rejection toast.
  No synchronous store error is needed; the queued event must not loop.
  A separate service change will drop that limit; nothing here may depend on it.
- `complete`, `cancel`, `reopen`, and other event types keep their current occurrence rules.
- The 24-hour grace helpers may stay while "Check off previous period" still uses them; T0383 removes that action.

### Declared Files
- src/js/store/tasks.js
- tests/unit/store-tasks.test.js
- docs/specs/local-store.md
- src/service-worker.js

Mechanical command: node scripts/check-sw-version.mjs --update
Mechanical files: scripts/sw-precache-hashes.json

### Tests
- Unit: `tests/unit/store-tasks.test.js` logs into an occurrence that closed 3 days ago and one that closed a year ago, locally.
- Unit: `tests/unit/store-tasks.test.js` undoes an entry of a closed occurrence and sees its verdict refold.
- Unit: a `409` on a queued late `log` rolls the entry back, logs it as `rejected`, and leaves the queue.
- Integration test: none (the store has no UI of its own; T0380 to T0382 drive these paths end to end).

Completion check: `npx vitest run tests/unit/store-tasks.test.js` passes.
