## Technical Specifications

### Production Diagnosis (2026-12-04)
Observed in Chrome on `https://todos.pellicciotta.com/`, build `1.2.0-pre`, worker `2026-12-03.19` (`d5bda7e`):
- `navigator.locks.query()` showed `todos-sync` held by another client, with the visible tab and one more tab pending.
- A reload of the visible tab sent only `GET /api/notifications`; it sent no change-feed request.
- Daily tasks kept the Dec 3 period (`due-time` `2026-12-03T23:00:00Z`) on Dec 4, so they grouped under Earlier.
- Checks logged on Dec 4 were stored with `occurrence: null`, as `postLogEvent` does for a stale period.
  They fold into no local occurrence until a pull brings the service's roll-over, so the rows looked unchanged.
- The sync queue was empty and the sync log had no new rejection: uploads worked.
  Another machine showed the same checks, so the service recorded them.

### Root Cause
- Only the `todos-sync` lock holder runs `drain()` ([push.js](../../../../src/js/sync/push.js) `lead`).
- Its `afterDrain` pulls only when its own document is visible ([engine.js](../../../../src/js/sync/engine.js) `if (visible())`).
- A follower's `kick()` does nothing, since it returns unless the tab leads.
  Its `online`, `focus`, and `visibilitychange` listeners therefore never reach the leader.
- So a hidden leader, such as a background tab or a minimized installed-app window, uploads but never pulls.
  The visible tabs show stale data for as long as that leader stays open.

### Required Behavior
**[Decided]** Relay visibility to the leader; do not steal or hand over the lock.
Lock stealing would abort a leader mid-upload, and Web Locks cannot hand over a lock cleanly.

- Every tab announces its visibility on the `todos-sync` BroadcastChannel with a stable per-tab id:
  - On `start`, on each `visibilitychange`, and in reply to a leader's request for visibility.
  - Message shape: `{type: 'visibility', tab: {{tab-id}}, visible: true|false}`.
  - On `stop` and on `pagehide`, a tab announces `visible: false`.
- When a tab starts leading, it asks every tab to announce its visibility again.
- The leader keeps the set of visible follower ids.
  - It pulls after a drain when its own document is visible or the set is not empty.
  - It drops an id once that tab reports hidden or has not re-announced within two poll intervals (`POLL_MS`).
    So a crashed follower costs at most a few extra pulls.
- A follower that becomes visible, gains focus, or goes online posts `{type: 'kick'}`.
  The leader wakes as its own `kick()` does, so the follower sees fresh data within one run.
- `engine.syncNow()` in a follower posts the same kick, rather than draining outside the lock.
  Check the callers of `syncNow` first; keep its return contract, or document a change.
- The follower keeps showing the leader's state, as today.
- Out of scope: the `todos-reminders` lock, which schedules reminders and does not pull.

### Declared Files
- src/js/sync/push.js
- src/js/sync/engine.js
- src/service-worker.js
- tests/unit/push.test.js
- tests/unit/engine.test.js
- tests/e2e/sync.spec.js
- docs/specs/local-store.md
- docs/implementor-faq.md

Mechanical command: node scripts/check-sw-version.mjs --update
Mechanical files: scripts/sw-precache-hashes.json

### Tests
- Unit: [engine.test.js](../../../../tests/unit/engine.test.js): a hidden leader pulls while a follower on the same channel reports visible.
  It stops pulling after that follower reports hidden, and after the follower goes silent for two poll intervals.
- Unit: [push.test.js](../../../../tests/unit/push.test.js): a follower's focus, online, or becoming visible wakes the leader within one run.
  A new leader asks for visibility, and existing followers answer.
- Unit: the existing case "does not pull while the page is hidden, but still replays the queue" still passes when no tab is visible.
- Integration: [sync.spec.js](../../../../tests/e2e/sync.spec.js) opens two pages in one context against the mocked service.
  The first page leads; the test makes it hidden by overriding `document.visibilityState` and dispatching `visibilitychange`.
  A remote change in the mocked feed then appears in the second, visible page without a reload.

Completion check: `npx vitest run tests/unit/push.test.js tests/unit/engine.test.js` and `npx playwright test tests/e2e/sync.spec.js` pass.
