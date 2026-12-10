/**
 * Lifecycle rules, occurrences, and events of tasks, folded as the todos.server business logic spec says (`LOC-2`).
 *
 * A task embeds its `lifecycle-rules` and its `current-occurrence`, like the service's `Task` schema.
 * Statuses follow from events: the fold applies them in `creation-time` order, then by `id`,
 * and ignores an event whose precondition fails at its place, so offline reordering never fails.
 * A one-off occurrence closes when it becomes `completed` or `cancelled`, and reopens when it leaves them.
 * A recurring occurrence covers one period (see periods.js) and stays open until its period ends, even at target.
 * Roll-over then closes it with its status and opens the next period, as the server does; missed periods become
 * occurrences with progress 0, and the end date or count closes the last one with `end-recurrence` instead.
 * Until a roll-over happens, the display rule shows a task past its period end as `ready` with progress 0.
 * See docs/specs/local-store.md, Lifecycle and Recurrence.
 */

import { localDate, nextPeriod, periodContaining } from './periods.js';

/** Occurrence statuses, in lifecycle order; `ready` replaces the former `todo`. */
export const STATUSES = Object.freeze(['ready', 'in-progress', 'completed', 'failed', 'cancelled']);

/** Statuses of an open occurrence that can still become overdue. */
export const OPEN_STATUSES = Object.freeze(['ready', 'in-progress']);

/** Event types that clients post; the service and the system write the others. */
export const USER_EVENT_TYPES = Object.freeze(['complete', 'uncomplete', 'log', 'undo-log', 'start', 'unstart', 'cancel', 'reopen']);

/** The goal fields of rules and occurrence snapshots, with the defaults of today's simple task (ADR-0006). */
export const GOAL_DEFAULTS = Object.freeze({ 'goal-direction': 'at-least', 'goal-measure': 'checks', 'goal-target': 1, 'goal-unit': null });

/** The rules of a new task: a one-off task with target 1, no deadline, and overdue handling `keep`. */
export const DEFAULT_RULES = Object.freeze({
  'start-time': null,
  ...GOAL_DEFAULTS,
  'due-time': null,
  'overdue-handling': 'keep',
  'recurrence-unit': null,
  'recurrence-interval': null,
  'recurrence-end-date': null,
  'recurrence-end-count': null,
  timezone: null,
});

/** Every rule field, which sync and backups carry. A field added to the default rules syncs without further change. */
export const RULE_FIELDS = Object.freeze(Object.keys(DEFAULT_RULES));

/**
 * Return the rule fields of a record, leaving out anything that is not a rule.
 * @param {object} rules the rules
 * @returns {object} the rules with only the `RULE_FIELDS` that they hold
 */
export function syncedRules(rules) {
  return Object.fromEntries(RULE_FIELDS.filter((field) => field in rules).map((field) => [field, rules[field]]));
}

/**
 * Rename the former `target-count` to `goal-target` in rule fields, their edit times, or rule edit details.
 * Changes queued, events stored, and backups written before version 6 name the target so; the service refuses that name.
 * @param {object} fields the rule fields, their edit times, or the details of an `edit-lifecycle-rules` event
 * @returns {object} a copy of the fields with `goal-target` in the place of `target-count`; a `goal-target` that they already hold wins
 */
export function withGoalTarget(fields) {
  const both = 'goal-target' in fields;
  return Object.fromEntries(Object.entries(fields).filter(([name]) => !(both && name === 'target-count'))
    .map(([name, value]) => [name === 'target-count' ? 'goal-target' : name, value]));
}

/**
 * Return rule fields for a request to the service, which refuses the former names: `goal-target` for `target-count`,
 * and `fail` for the overdue handling `cancel`, which older stores and backup imports still hold.
 * @param {object} fields the rule fields or their edit times
 * @returns {object} the fields with their wire names
 */
export function rulesToWire(fields) {
  const wire = withGoalTarget(fields);
  return wire['overdue-handling'] === 'cancel' ? { ...wire, 'overdue-handling': 'fail' } : wire;
}

/**
 * Return full rules: the defaults under the given fields, with a former `target-count` read as `goal-target` and dropped.
 * @param {object} rules the rules
 * @returns {object} the rules with every field
 */
export function fullRules(rules) {
  return { ...DEFAULT_RULES, ...withGoalTarget(rules) };
}

/**
 * Return an occurrence with its goal snapshot and cache filled. A record of the former shape, such as the undo data
 * of a change queued before version 6, gives its `target-count` as `goal-target` and its `completion-count` as `progress`;
 * both former fields are dropped.
 * @param {object} occurrence the occurrence
 * @returns {object} the occurrence with the goal fields
 */
export function fullOccurrence(occurrence) {
  const { 'target-count': target, 'completion-count': count, ...rest } = occurrence;
  return {
    ...rest,
    'goal-direction': rest['goal-direction'] ?? GOAL_DEFAULTS['goal-direction'],
    'goal-measure': rest['goal-measure'] ?? GOAL_DEFAULTS['goal-measure'],
    'goal-target': rest['goal-target'] ?? target ?? GOAL_DEFAULTS['goal-target'],
    'goal-unit': rest['goal-unit'] ?? null,
    progress: rest.progress === undefined ? count ?? 0 : rest.progress,
    'time-spent-seconds': rest['time-spent-seconds'] ?? 0,
  };
}

/** The grace period after a period end, during which a client may still name the previous occurrence. */
export const GRACE_MS = 24 * 3_600_000;

/** The system events that end the period of a recurring occurrence. */
const PERIOD_ENDS = Object.freeze(['roll-over', 'end-recurrence']);

/**
 * Return the status an occurrence takes from its progress: `ready` at 0, `completed` at or above target, else `in-progress`.
 * @param {number} count the progress
 * @param {number} target the goal target
 * @returns {string} the status
 */
export function statusFromCount(count, target) {
  if (count <= 0) {
    return 'ready';
  }
  return count >= target ? 'completed' : 'in-progress';
}

/**
 * Tell whether rules describe a recurring task.
 * @param {object} [rules] the lifecycle rules
 * @returns {boolean} true when a recurrence unit is set
 */
export function isRecurring(rules) {
  return Boolean(rules?.['recurrence-unit']);
}

/**
 * Return the period rule of recurring rules, for periods.js.
 * @param {object} rules the lifecycle rules
 * @returns {{unit: string, interval: number, zone: string}} the rule
 */
function ruleOf(rules) {
  return { unit: rules['recurrence-unit'], interval: rules['recurrence-interval'] ?? 1, zone: rules.timezone || 'UTC' };
}

/**
 * Describe a recurrence in words, such as `Weekly` or `Every 2 weeks`.
 * @param {object} rules the lifecycle rules
 * @returns {string|null} the words, or null for a one-off task
 */
export function recurrenceLabel(rules) {
  if (!isRecurring(rules)) {
    return null;
  }
  const unit = rules['recurrence-unit'];
  const interval = rules['recurrence-interval'] ?? 1;
  return interval === 1 ? { day: 'Daily', week: 'Weekly', month: 'Monthly', year: 'Yearly' }[unit] : `Every ${interval} ${unit}s`;
}

/** The rule fields that only a recurring task holds. */
export const RECURRENCE_FIELDS = Object.freeze(['recurrence-interval', 'recurrence-end-date', 'recurrence-end-count', 'timezone']);

/**
 * Complete rules and keep the one-off and recurring shapes apart, as the service does:
 * a recurring task keeps `due-time` and `overdue-handling` empty,
 * and a one-off task keeps the recurrence fields empty, with overdue handling `keep` by default.
 * @param {object} rules rule fields over the defaults
 * @returns {object} the full rules
 */
export function normalizeRules(rules) {
  const full = fullRules(rules);
  if (isRecurring(full)) {
    full['due-time'] = null;
    full['overdue-handling'] = null;
  }
  else {
    for (const field of RECURRENCE_FIELDS) {
      full[field] = null;
    }
    full['overdue-handling'] = full['overdue-handling'] ?? 'keep';
  }
  return full;
}

/**
 * Name the field that breaks the one-off or recurring shape of rules, as the service checks them.
 * A recurring rule needs `recurrence-interval` and `timezone` and holds no deadline; a one-off rule holds no recurrence field.
 * @param {object} rules the rules
 * @returns {string|null} the field, or null when the shape holds
 */
export function rulesShapeProblem(rules) {
  const full = { ...DEFAULT_RULES, ...rules };
  if (isRecurring(full)) {
    return ['recurrence-interval', 'timezone'].find((field) => full[field] === null || full[field] === undefined)
      ?? ['due-time', 'overdue-handling'].find((field) => full[field] !== null && full[field] !== undefined) ?? null;
  }
  return RECURRENCE_FIELDS.find((field) => full[field] !== null && full[field] !== undefined) ?? null;
}

/**
 * Return the rules after an edit, as the service merges it: setting `recurrence-unit` on a one-off task clears its deadline,
 * and clearing it clears the recurrence fields and sets overdue handling `keep`.
 * @param {object} before the rules before
 * @param {object} edit the rule fields of the edit
 * @returns {{rules: object, problem: string|null}} the normalized rules, and the field that breaks the shape of the merged
 *   rules, which the service refuses with `400 Bad Request`; null when the edit applies
 */
export function editedRules(before, edit) {
  const old = { ...DEFAULT_RULES, ...before };
  const merged = { ...old, ...edit };
  if (!isRecurring(merged) && isRecurring(old)) {
    Object.assign(merged, Object.fromEntries(RECURRENCE_FIELDS.map((field) => [field, null])), { 'overdue-handling': 'keep' });
  }
  if (isRecurring(merged) && !isRecurring(old)) {
    Object.assign(merged, { 'due-time': null, 'overdue-handling': null });
  }
  return { rules: normalizeRules(merged), problem: rulesShapeProblem(merged) };
}

/**
 * Return a new, open occurrence over a period, with the target of the rules.
 * @param {object} rules the full rules
 * @param {number} number the occurrence number
 * @param {{start: string, end: string|null}} period the period
 * @returns {object} the occurrence, without `task-id`
 */
function opened(rules, number, period) {
  return fullOccurrence({
    occurrence: number,
    'start-time': period.start,
    'due-time': period.end,
    'goal-direction': rules['goal-direction'],
    'goal-measure': rules['goal-measure'],
    'goal-target': rules['goal-target'] ?? GOAL_DEFAULTS['goal-target'],
    'goal-unit': rules['goal-unit'],
    progress: rules['goal-measure'] === 'reading' ? null : 0,
    status: 'ready',
    'close-time': null,
  });
}

/**
 * Return occurrence 1 of a task with the given rules: a one-off task runs from `startTime` to its deadline,
 * and a recurring task covers the period containing `startTime`.
 * @param {object} rules the full rules
 * @param {string} startTime the ISO start time, the task's creation time
 * @returns {object} the occurrence, without `task-id`
 */
export function firstOccurrence(rules, startTime) {
  const own = rules['start-time'] ?? null;
  const at = own ?? startTime;
  const period = isRecurring(rules) ? periodContaining(at, ruleOf(rules)) : { start: at, end: rules['due-time'] ?? null };
  // A recurring occurrence 1 that starts at the rule's start time begins there, so its first period is shorter.
  return opened(rules, 1, own && isRecurring(rules) ? { ...period, start: own } : period);
}

/**
 * Tell whether a task is upcoming: the current moment lies before occurrence 1 starts (`TSK-20`).
 * @param {object} task the task
 * @param {Date|number|string} now the current time
 * @returns {boolean} true while the task awaits its start time
 */
export function isUpcoming(task, now) {
  const current = task['current-occurrence'];
  return current.occurrence === 1 && Date.parse(current['start-time']) > new Date(now).getTime();
}

/**
 * Tell whether an occurrence may follow a closed one: not when the closed one reaches the end count,
 * nor when the next period starts after the end date, a local date in the rule's zone.
 * @param {object} rules the recurring rules
 * @param {number} closed the number of the closed occurrence
 * @param {{start: string}} period the period the next occurrence would cover
 * @returns {boolean} true when the recurrence goes on
 */
export function continuesAfter(rules, closed, period) {
  const endCount = rules['recurrence-end-count'];
  if (endCount && closed >= endCount) {
    return false;
  }
  const endDate = rules['recurrence-end-date'];
  return !endDate || localDate(period.start, ruleOf(rules).zone) <= endDate;
}

/**
 * Close a one-off occurrence that became `completed` or `cancelled`, and reopen one that left them.
 * @param {object} occurrence the occurrence, changed in place
 * @param {object} [rules] the lifecycle rules
 * @param {string} time the time of the change
 * @returns {object} the occurrence
 */
function settleClosing(occurrence, rules, time) {
  if (!isRecurring(rules)) {
    const closed = occurrence.status === 'completed' || occurrence.status === 'cancelled';
    occurrence['close-time'] = closed ? occurrence['close-time'] ?? time : null;
  }
  return occurrence;
}

/**
 * Apply one event to an occurrence.
 * Events without effect on the occurrence, such as `create` and rule edits, leave it unchanged.
 * @param {object} occurrence the occurrence before the event
 * @param {{type: string, 'creation-time': string}} event the event
 * @param {object} [rules] the lifecycle rules; a recurring task keeps its occurrence open
 * @returns {object|null} the new occurrence, or null when the event's precondition fails
 */
export function applyEvent(occurrence, event, rules = DEFAULT_RULES) {
  const next = applyEventInPlace(fullOccurrence(occurrence), event, rules);
  return next && fullOccurrence(next);
}

/**
 * Apply one event to the progress and status of an occurrence at its own place, counting checks;
 * the store then refolds the cache with the log fold, which also counts time and amounts.
 * @param {object} occurrence the occurrence before the event, with its goal fields
 * @param {{type: string, 'creation-time': string}} event the event
 * @param {object} rules the lifecycle rules
 * @returns {object|null} the new occurrence, or null when the event's precondition fails
 */
function applyEventInPlace(occurrence, event, rules) {
  const next = { ...occurrence };
  const time = event['creation-time'];
  const { status } = occurrence;
  const count = occurrence.progress ?? 0;
  const target = occurrence['goal-target'];
  if (isRecurring(rules) && occurrence['close-time'] !== null && !isPeriodEnd(event.type)) {
    // A closed recurring occurrence takes only `reopen`, completed or cancelled, which opens a fresh period.
    if (event.type === 'reopen') {
      return { ...next, progress: 0, status: 'ready', 'close-time': null };
    }
    if (USER_EVENT_TYPES.includes(event.type) || event.type === 'expire') {
      return null;
    }
  }
  switch (event.type) {
    case 'complete':
    case 'uncomplete':
    case 'log':
    case 'undo-log': {
      // A checked `log` counts like `complete` and an `undo-log` like `uncomplete`, at their own place; the log fold is the real one.
      const check = event.type === 'complete' || (event.type === 'log' && event.checked === true);
      if ((event.type === 'log' && !check) || (event.type === 'log' && status === 'cancelled')) {
        break;
      }
      const changed = count + (check ? 1 : -1);
      if (status === 'cancelled' || changed < 0) {
        return null;
      }
      next.progress = changed;
      next.status = status === 'failed' ? 'failed' : statusFromCount(changed, target);
      break;
    }
    case 'start':
      if (status !== 'ready') {
        return null;
      }
      next.status = 'in-progress';
      break;
    case 'unstart':
      if (status !== 'in-progress' || count !== 0) {
        return null;
      }
      next.status = 'ready';
      break;
    case 'cancel':
      if (status === 'cancelled') {
        return null;
      }
      next.status = 'cancelled';
      next['close-time'] = time;
      return next;
    case 'expire':
      if (!OPEN_STATUSES.includes(status)) {
        return null;
      }
      // The verdict of the checks; the store refolds the occurrence for other measures.
      next.status = occurrence['goal-direction'] === 'at-most' && count <= target ? 'completed' : 'failed';
      next['close-time'] = time;
      return next;
    case 'reopen':
      if ((status !== 'cancelled' && status !== 'failed') || (status === 'failed' && occurrence['goal-direction'] === 'at-most')) {
        return null;
      }
      next.status = statusFromCount(count, target);
      next['close-time'] = null;
      break;
    case 'roll-over':
      if (occurrence['goal-direction'] === 'at-most' && OPEN_STATUSES.includes(status)) {
        next.status = occurrence.progress !== null && occurrence.progress <= target ? 'completed' : 'failed';
      }
      next['close-time'] = occurrence['close-time'] ?? time;
      return next;
    case 'end-recurrence':
      // Below target, the series ended unmet.
      next.status = occurrence['goal-direction'] === 'at-most' && OPEN_STATUSES.includes(status)
        ? (occurrence.progress !== null && occurrence.progress <= target ? 'completed' : 'failed')
        : status === 'failed' ? 'failed' : count >= target ? 'completed' : 'cancelled';
      next['close-time'] = next.status === status && occurrence['close-time'] ? occurrence['close-time'] : time;
      return next;
    default:
      return next;
  }
  return settleClosing(next, rules, time);
}

/**
 * Plan the roll-over of a recurring task up to a moment: close each occurrence whose period ended with a `roll-over`
 * event, and open the next one, until the open occurrence covers `now` or the end rules close it with `end-recurrence`.
 * Missed periods become occurrences that open and close in the same roll-over, with progress 0 and status `ready`.
 * Each event takes the due time of the occurrence it closes as its time.
 * @param {object} rules the lifecycle rules
 * @param {object} current the current occurrence
 * @param {string|Date|number} now the moment to roll over to
 * @returns {{occurrences: object[], events: object[], current: object}} the closed and opened occurrences, oldest first,
 *   the events without identifiers, and the new current occurrence; empty and unchanged when nothing rolls over
 */
export function planRollOver(rules, current, now) {
  const until = new Date(now).getTime();
  const occurrences = [];
  const events = [];
  let occurrence = current;
  while (isRecurring(rules) && occurrence['close-time'] === null && occurrence['due-time'] && Date.parse(occurrence['due-time']) <= until) {
    const time = occurrence['due-time'];
    const next = nextPeriod({ start: occurrence['start-time'], end: time }, ruleOf(rules));
    const type = continuesAfter(rules, occurrence.occurrence, next) ? 'roll-over' : 'end-recurrence';
    const closed = applyEvent(occurrence, { type, 'creation-time': time }, rules);
    occurrences.push(closed);
    events.push({ type, occurrence: occurrence.occurrence, 'creation-time': time });
    if (type === 'end-recurrence') {
      return { occurrences, events, current: closed };
    }
    occurrence = opened(rules, occurrence.occurrence + 1, next);
    if (occurrence['goal-measure'] === 'reading') {
      occurrence.progress = closed.progress;
    }
  }
  if (occurrence !== current) {
    occurrences.push(occurrence);
  }
  return { occurrences, events, current: occurrence };
}

/**
 * Return the occurrence a reopen, or a recurrence set on a closed task, opens after the closed current occurrence:
 * the period containing `now`, unless the end rules allow no further occurrence.
 * @param {object} rules the recurring rules
 * @param {object} closed the closed current occurrence
 * @param {string|Date|number} now the moment
 * @returns {object|null} the occurrence to open, or null when the recurrence has ended
 */
export function freshOccurrence(rules, closed, now) {
  const period = periodContaining(now, ruleOf(rules));
  return continuesAfter(rules, closed.occurrence, period) ? opened(rules, closed.occurrence + 1, period) : null;
}

/**
 * Fold all events of an occurrence again from its opening, as the server does after a late event joins it.
 * A closed recurring occurrence stays closed through its `roll-over` or `end-recurrence` event.
 * @param {object} occurrence the occurrence
 * @param {object[]} events the events of that occurrence
 * @param {object} rules the lifecycle rules
 * @returns {object} the folded occurrence
 */
export function refoldOccurrence(occurrence, events, rules) {
  return foldEvents({ ...fullOccurrence(occurrence), progress: 0, status: 'ready', 'close-time': null }, events, rules);
}

/**
 * Tell whether a recurring task is past its period end without a roll-over yet, so the display rule applies.
 * @param {object} task the task
 * @param {string|Date|number} now the current time
 * @returns {boolean} true when its open occurrence's due time has passed
 */
export function isStale(task, now) {
  return isStaleOccurrence(task['lifecycle-rules'], task['current-occurrence'], now);
}

/**
 * Tell whether an open recurring occurrence is past its period end, as `isStale` does for a task.
 * @param {object} rules the lifecycle rules
 * @param {object} occurrence the current occurrence
 * @param {string|Date|number} now the current time
 * @returns {boolean} true when its due time has passed
 */
export function isStaleOccurrence(rules, occurrence, now) {
  return isRecurring(rules) && occurrence['close-time'] === null && Boolean(occurrence['due-time'])
    && Date.parse(occurrence['due-time']) <= new Date(now).getTime();
}

/**
 * Apply the display rule: a recurring task past its period end shows as `ready` with progress 0 until it rolls over;
 * a reading goal keeps its carried reading.
 * The shown occurrence keeps its number and due time, so grace completion can still name it.
 * @param {object} task the task
 * @param {string|Date|number} now the current time
 * @returns {object} the task to show: the same object when the rule does not apply
 */
export function displayTask(task, now) {
  if (!isStale(task, now)) {
    return task;
  }
  const current = fullOccurrence(task['current-occurrence']);
  // Progress is 0 past the period end, but a reading goal keeps the carried reading until a new one.
  const progress = current['goal-measure'] === 'reading' ? current.progress ?? null : 0;
  return { ...task, 'current-occurrence': { ...current, status: 'ready', progress, 'time-spent-seconds': 0 } };
}

/**
 * Apply the display rule to tasks, as views do before they filter, sort, group, and count them.
 * @param {object[]} tasks the tasks
 * @param {string|Date|number} now the current time
 * @returns {object[]} the tasks to show
 */
export function displayTasks(tasks, now) {
  return tasks.map((task) => displayTask(task, now));
}

/**
 * Tell whether any task passed its period end between two times, so a view must filter its tasks again.
 * @param {object[]} tasks the tasks
 * @param {string|Date|number} from the time of the last render
 * @param {string|Date|number} to the current time
 * @returns {boolean} true when the display rule newly applies to a task
 */
export function becameStale(tasks, from, to) {
  return tasks.some((task) => isStale(task, to) && !isStale(task, from));
}

/**
 * Name the occurrence that grace completion completes, within 24 hours after its period ended:
 * the cached current occurrence past its period end, or the previous one once the task rolled over.
 * @param {object} task the task, as stored or as shown
 * @param {string|Date|number} now the current time
 * @returns {number|null} the occurrence number, or null outside the grace period
 */
export function graceOccurrence(task, now) {
  if (!isRecurring(task['lifecycle-rules'])) {
    return null;
  }
  const time = new Date(now).getTime();
  const occurrence = task['current-occurrence'];
  if (isStale(task, now)) {
    return time <= Date.parse(occurrence['due-time']) + GRACE_MS ? occurrence.occurrence : null;
  }
  const start = Date.parse(occurrence['start-time']);
  return occurrence.occurrence > 1 && time >= start && time <= start + GRACE_MS ? occurrence.occurrence - 1 : null;
}

/**
 * Tell whether an event type ends the period of a recurring occurrence.
 * @param {string} type the event type
 * @returns {boolean} true for `roll-over` and `end-recurrence`
 */
export function isPeriodEnd(type) {
  return PERIOD_ENDS.includes(type);
}

/**
 * Compare events by creation time, then by identifier.
 * @param {object} a an event
 * @param {object} b another event
 * @returns {number} negative, zero, or positive
 */
export function byEventOrder(a, b) {
  const x = Date.parse(a['creation-time']);
  const y = Date.parse(b['creation-time']);
  if (x !== y) {
    return x - y;
  }
  if (a.id === b.id) {
    return 0;
  }
  return a.id < b.id ? -1 : 1;
}

/**
 * Fold events onto an occurrence in creation-time order, then by identifier.
 * An event whose precondition fails at its place is ignored.
 * In a recurring occurrence the event that ends its period applies last, as the server's fold does,
 * so it closes the occurrence with the status of all its other events, also of late ones.
 * @param {object} occurrence the occurrence before the events
 * @param {object[]} events the events
 * @param {object} [rules] the lifecycle rules
 * @returns {object} the occurrence after the events
 */
export function foldEvents(occurrence, events, rules = DEFAULT_RULES) {
  const recurring = isRecurring(rules);
  const ordered = [...events].sort((a, b) => (recurring ? isPeriodEnd(a.type) - isPeriodEnd(b.type) : 0) || byEventOrder(a, b));
  return ordered.reduce((current, event) => applyEvent(current, event, rules) ?? current, occurrence);
}

/** The event types that take part in the ADR-0006 fold; `complete` and `uncomplete` fold only in place. */
const FOLD_TYPES = Object.freeze(['log', 'start', 'unstart', 'cancel', 'reopen', 'expire', 'roll-over', 'end-recurrence']);

/**
 * Convert a decimal to whole thousandths, so sums stay exact.
 * @param {number} value the decimal, with at most 3 decimals
 * @returns {number} the thousandths
 */
const toThousandths = (value) => Math.round(value * 1000);

/**
 * Fold the events of one occurrence as ADR-0006 says, a pure function of its goal snapshot, its events, and a carried reading.
 * An `undo-log` is retroactive: the `log` it names is treated as never logged. An event whose precondition fails is ignored.
 * See docs/specs/local-store.md, Fold.
 * @param {object} input the occurrence to fold
 * @param {{direction: string, measure: string, target: number}} input.goal the goal snapshot
 * @param {boolean} [input.recurring] whether the occurrence recurs, so meeting its target leaves it open
 * @param {object[]} [input.events] the stored events of the occurrence, in any order
 * @param {number|null} [input.carriedReading] the reading carried in from the previous occurrence
 * @returns {{entries: string[], progress: number|null, 'time-spent-seconds': number, status: string, 'close-time': string|null,
 *   'carried-reading': number|null}} the cache; `progress` is null only for a reading goal without a reading,
 *   and `carried-reading` is the reading for the next occurrence
 */
export function foldLog({ goal, recurring = false, events = [], carriedReading = null }) {
  const atLeast = goal.direction !== 'at-most';
  const target = toThousandths(goal.target);
  const carried = carriedReading === null || carriedReading === undefined ? null : toThousandths(carriedReading);
  const undone = new Set(events.filter((event) => event.type === 'undo-log').map((event) => event['target-event-id']));
  const endsLast = (event) => (recurring ? isPeriodEnd(event.type) : !atLeast && event.type === 'expire');
  const ordered = events.filter((event) => FOLD_TYPES.includes(event.type) && !(event.type === 'log' && undone.has(event.id)))
    .sort((a, b) => endsLast(a) - endsLast(b) || byEventOrder(a, b));
  const state = { status: 'ready', closed: 'none', closeTime: null, checks: 0, applied: 0, seconds: 0, sum: 0, own: null, starts: false };
  const progress = () => {
    switch (goal.measure) {
      case 'time':
        return state.seconds * 1000;
      case 'amount':
        return state.sum;
      case 'reading':
        return state.own ?? carried;
      default:
        return state.checks * 1000;
    }
  };
  const meets = (value) => value !== null && (atLeast ? value >= target : value <= target);
  const close = (status, how, time) => {
    state.closeTime = status === state.status && state.closeTime !== null ? state.closeTime : time;
    state.status = status;
    state.closed = how;
  };
  const refresh = (time) => {
    if (state.closed !== 'none' && state.closed !== 'completion') {
      return;
    }
    const own = goal.measure === 'reading' ? state.own : progress();
    let status = state.applied > 0 || state.starts ? 'in-progress' : 'ready';
    if (atLeast && meets(own)) {
      status = 'completed';
    }
    if (status === 'completed' && !recurring) {
      close(status, 'completion', time);
    }
    else {
      Object.assign(state, { status, closed: 'none', closeTime: null });
    }
  };
  const verdict = () => (meets(progress()) ? 'completed' : 'failed');
  const canReopen = () => {
    if (state.status === 'cancelled') {
      return true;
    }
    return recurring ? state.closed === 'end-recurrence' : state.closed === 'verdict' && atLeast && state.status === 'failed';
  };
  const entries = [];
  for (const event of ordered) {
    const time = event['creation-time'];
    switch (event.type) {
      case 'log': {
        entries.push(event.id);
        let applied = false;
        if (event.checked && state.status !== 'cancelled') {
          state.checks += 1;
          applied = true;
        }
        if (event['time-spent-seconds'] !== undefined && event['time-spent-seconds'] !== null) {
          state.seconds += event['time-spent-seconds'];
          applied = true;
        }
        if (event.amount !== undefined && event.amount !== null) {
          state.sum += toThousandths(event.amount);
          state.own = toThousandths(event.amount);
          applied = true;
        }
        state.applied += applied ? 1 : 0;
        refresh(time);
        break;
      }
      case 'start':
        if (state.status === 'ready') {
          state.starts = true;
          refresh(time);
        }
        break;
      case 'unstart':
        if (state.status === 'in-progress' && state.applied === 0) {
          state.starts = false;
          refresh(time);
        }
        break;
      case 'cancel':
        if (state.status !== 'cancelled') {
          close('cancelled', 'cancel', time);
        }
        break;
      case 'reopen':
        if (canReopen()) {
          Object.assign(state, { closed: 'none', closeTime: null });
          refresh(time);
        }
        break;
      default:
        // `expire`, `roll-over`, and `end-recurrence` close an open occurrence with its verdict.
        if (state.closed === 'none') {
          close(verdict(), event.type === 'end-recurrence' ? 'end-recurrence' : 'verdict', time);
        }
    }
  }
  const total = progress();
  return {
    entries,
    progress: total === null ? null : total / 1000,
    'time-spent-seconds': state.seconds,
    status: state.status,
    'close-time': state.closeTime,
    'carried-reading': goal.measure === 'reading' && total !== null ? total / 1000 : null,
  };
}

/**
 * Return the events of one occurrence with each `complete` as a checked `log`, and each applied `uncomplete` as an `undo-log`
 * of the latest live check at its place; an `uncomplete` that the former fold ignores is left out, as in the store upgrade.
 * @param {object} occurrence the occurrence, whose goal snapshot the former fold needs
 * @param {object[]} events the events of the occurrence
 * @param {object} rules the lifecycle rules
 * @returns {object[]} the events, unchanged when none is legacy
 */
export function logForm(occurrence, events, rules) {
  if (!events.some((event) => event.type === 'complete' || event.type === 'uncomplete')) {
    return events;
  }
  const recurring = isRecurring(rules);
  const ordered = [...events].sort((a, b) => (recurring ? isPeriodEnd(a.type) - isPeriodEnd(b.type) : 0) || byEventOrder(a, b));
  let old = { ...fullOccurrence(occurrence), progress: 0, status: 'ready', 'close-time': null };
  const live = [];
  const converted = [];
  for (const event of ordered) {
    const next = applyEvent(old, event, rules);
    const counted = next !== null && next.progress > old.progress;
    if (event.type === 'complete') {
      converted.push({ ...event, type: 'log', checked: true });
    }
    else if (event.type === 'uncomplete') {
      if (next) {
        converted.push({ ...event, type: 'undo-log', 'target-event-id': live.pop() });
      }
    }
    else {
      converted.push(event);
    }
    // Every counted check is live until an undo names it, whichever form it is stored in.
    if (counted && (event.type === 'complete' || event.type === 'log')) {
      live.push(event.id);
    }
    else if (event.type === 'undo-log' && live.includes(event['target-event-id'])) {
      live.splice(live.indexOf(event['target-event-id']), 1);
    }
    old = next ?? old;
  }
  return converted;
}

/**
 * Fold the events of an occurrence into its cache with the log fold: the progress, status, close time, and time spent,
 * and the live `entries`. Events stored as `complete` or `uncomplete`, such as an old import, count as the checks and undos
 * that the upgrade makes of them, so mixed histories rebuild time, entries, and undos too.
 * @param {object} occurrence the occurrence, whose goal snapshot and number the fold uses
 * @param {object[]} events the events of the task; only those naming this occurrence count
 * @param {object} rules the lifecycle rules
 * @param {number|null} [carriedReading] the previous occurrence's reading
 * @returns {object} the occurrence with its refolded cache; `progress` is null for a reading goal without a reading
 */
export function foldLogCache(occurrence, events, rules, carriedReading = null) {
  const full = fullOccurrence(occurrence);
  const own = logForm(full, events.filter((event) => event.occurrence === full.occurrence), rules);
  const goal = { direction: full['goal-direction'], measure: full['goal-measure'], target: full['goal-target'] };
  const folded = foldLog({ goal, recurring: isRecurring(rules), events: own, carriedReading });
  const byId = new Map(own.map((event) => [event.id, event]));
  return {
    ...full,
    progress: folded.progress,
    status: folded.status,
    'close-time': folded['close-time'],
    'time-spent-seconds': folded['time-spent-seconds'],
    entries: folded.entries.map((id) => byId.get(id)),
  };
}

/**
 * Fold the events of an occurrence in place: `complete` and `uncomplete`, or a checked `log` and an `undo-log` at its own place, count,
 * and the verdicts follow the ADR-0006 fold, so `expire`, or a period end below target, gives `failed`.
 * @param {object} input the occurrence to fold
 * @param {number} input.target the goal target
 * @param {boolean} [input.recurring] whether the occurrence recurs
 * @param {object[]} [input.events] the stored events, in any order
 * @returns {{progress: number, status: string, 'close-time': string|null}} the folded count, status, and close time
 */
export function foldInPlace({ target, recurring = false, events = [] }) {
  const ordered = [...events].sort((a, b) => (recurring ? isPeriodEnd(a.type) - isPeriodEnd(b.type) : 0) || byEventOrder(a, b));
  let count = 0;
  let status = 'ready';
  let closeTime = null;
  const fromCount = (value) => (value >= target ? 'completed' : value > 0 ? 'in-progress' : 'ready');
  for (const event of ordered) {
    const time = event['creation-time'];
    const open = status === 'ready' || status === 'in-progress';
    let next;
    switch (event.type) {
      case 'log':
        if (!event.checked) {
          continue;
        }
      // falls through: a checked log counts like a completion
      case 'complete':
        if (status === 'cancelled') {
          continue;
        }
        count += 1;
        next = status === 'failed' ? 'failed' : fromCount(count);
        break;
      case 'undo-log':
      case 'uncomplete':
        if (count <= 0 || status === 'cancelled') {
          continue;
        }
        count -= 1;
        next = status === 'failed' ? 'failed' : fromCount(count);
        break;
      case 'start':
        if (status !== 'ready') {
          continue;
        }
        next = 'in-progress';
        break;
      case 'unstart':
        if (status !== 'in-progress' || count !== 0) {
          continue;
        }
        next = 'ready';
        break;
      case 'cancel':
        if (status === 'cancelled') {
          continue;
        }
        next = 'cancelled';
        break;
      case 'reopen':
        if (status !== 'cancelled' && status !== 'failed') {
          continue;
        }
        next = fromCount(count);
        break;
      case 'expire':
      case 'roll-over':
      case 'end-recurrence':
        if (event.type === 'expire' ? !open : closeTime !== null) {
          continue;
        }
        next = count >= target ? 'completed' : 'failed';
        break;
      default:
        continue;
    }
    const closes = isPeriodEnd(event.type) || event.type === 'expire' || next === 'failed' || next === 'cancelled'
      || (next === 'completed' && !recurring);
    closeTime = closes ? (next === status && closeTime !== null ? closeTime : time) : null;
    status = next;
  }
  return { progress: count, status, 'close-time': closeTime };
}

/**
 * Pick the next event that moves an occurrence towards a status, as the todos.server status mapping does.
 * @param {object} occurrence the occurrence
 * @param {string} status the wanted status
 * @returns {string|null} the event type, or null when the occurrence has the status
 */
function nextEventTowards(occurrence, status) {
  const current = occurrence.status;
  if (current === status) {
    return null;
  }
  if (status === 'cancelled') {
    return 'cancel';
  }
  if (current === 'cancelled') {
    return 'reopen';
  }
  if (status === 'completed') {
    return 'complete';
  }
  if (status === 'in-progress') {
    return current === 'ready' ? 'start' : 'uncomplete';
  }
  return (occurrence.progress ?? 0) > 0 ? 'uncomplete' : 'unstart';
}

/**
 * Return the events that move an occurrence to a status: `completed` posts `complete`, `cancelled` posts `cancel`,
 * `in-progress` posts `start`, and going back posts `uncomplete`, `unstart`, or `reopen`.
 * A target above 1 takes one `complete` per missing completion.
 * @param {object} occurrence the occurrence
 * @param {string} status the wanted status, one of `STATUSES`
 * @param {object} [rules] the lifecycle rules
 * @returns {string[]} the event types, in order
 */
export function eventsTowardsStatus(occurrence, status, rules = DEFAULT_RULES) {
  const types = [];
  let current = fullOccurrence(occurrence);
  const limit = 2 * Math.max(current['goal-target'], current.progress ?? 0) + 4;
  for (let type = nextEventTowards(current, status); type && types.length < limit; type = nextEventTowards(current, status)) {
    const next = applyEvent(current, { type, 'creation-time': current['start-time'] }, rules);
    if (!next) {
      break;
    }
    types.push(type);
    current = next;
  }
  return types;
}

/**
 * Apply a rule edit to a task, as the service does: target and deadline edits move the open occurrence,
 * a start time edit moves an open occurrence 1, and unit, interval, and timezone edits apply from the next period.
 * Making an open one-off task recurring turns its occurrence into the period containing `time`;
 * making a closed one opens a fresh occurrence over that period, unless the end rules allow none.
 * Stopping recurrence turns the occurrence into a one-off occurrence without a deadline, with handling `keep`.
 * @param {object} task a task with `lifecycle-rules` and `current-occurrence`
 * @param {object} edit rule fields; `null` clears a field
 * @param {string} time the edit time
 * @returns {{'lifecycle-rules': object, 'current-occurrence': object}} the new rules and the current occurrence,
 *   a new occurrence when its number differs from the old one
 */
export function applyRuleEdit(task, edit, time) {
  const before = fullRules(task['lifecycle-rules']);
  const { rules } = editedRules(before, withGoalTarget(edit));
  const current = fullOccurrence(task['current-occurrence']);
  const open = current['close-time'] === null;
  const occurrence = { ...current };
  if (isRecurring(rules) && !isRecurring(before)) {
    if (!open) {
      return { 'lifecycle-rules': rules, 'current-occurrence': freshOccurrence(rules, current, time) ?? occurrence };
    }
    const period = periodContaining(time, ruleOf(rules));
    Object.assign(occurrence, { 'start-time': period.start, 'due-time': period.end });
  }
  else if (!isRecurring(rules) && isRecurring(before)) {
    occurrence['due-time'] = null;
    if (!open) {
      // A closed occurrence keeps its target and fold, since a one-off fold would move its close time.
      return { 'lifecycle-rules': rules, 'current-occurrence': occurrence };
    }
  }
  else if (!isRecurring(rules)) {
    occurrence['due-time'] = rules['due-time'];
  }
  if (open || !isRecurring(rules)) {
    // The goal snapshot of the open occurrence follows a goal edit; closed occurrences keep theirs.
    if (open) {
      for (const field of ['goal-direction', 'goal-measure', 'goal-unit']) {
        occurrence[field] = rules[field];
      }
    }
    occurrence['goal-target'] = rules['goal-target'];
    if (occurrence.status !== 'cancelled' && occurrence.progress > 0) {
      occurrence.status = statusFromCount(occurrence.progress, occurrence['goal-target']);
    }
    settleClosing(occurrence, rules, time);
  }
  const moved = (rules['start-time'] ?? null) !== (before['start-time'] ?? null);
  // Clearing the start time returns to the default start, which only a full task knows.
  if (moved && open && current.occurrence === 1 && (rules['start-time'] ?? task['creation-time'])) {
    const first = firstOccurrence(rules, task['creation-time']);
    Object.assign(occurrence, { 'start-time': first['start-time'], 'due-time': first['due-time'] });
  }
  return { 'lifecycle-rules': rules, 'current-occurrence': occurrence };
}

/**
 * Read the status of a task: the status of its current occurrence.
 * @param {object} task the task
 * @returns {string} the status
 */
export function statusOf(task) {
  return task['current-occurrence'].status;
}

/**
 * Read the due time of a task: the due time of its current occurrence.
 * @param {object} task the task
 * @returns {string|null} the ISO due time, or null
 */
export function dueTimeOf(task) {
  return task['current-occurrence']['due-time'] ?? null;
}

/**
 * Read the overdue handling of a task from its rules.
 * @param {object} task the task
 * @returns {string|null} `keep`, `cancel`, or null for a recurring task
 */
export function overdueHandlingOf(task) {
  return task['lifecycle-rules']['overdue-handling'];
}

/**
 * Tell whether overdue handling must expire a task now: a one-off task past its deadline whose occurrence is still open,
 * and whose goal is `at-most`, or `at-least` under handling `fail` (`OVD-4`).
 * An `at-least` goal under `keep` stays open and overdue; the store writes `expire` once per occurrence.
 * @param {object} task the task
 * @param {Date|number} now the current time
 * @returns {boolean} true when an `expire` event applies
 */
export function shouldExpire(task, now) {
  const due = dueTimeOf(task);
  if (!due || isRecurring(task['lifecycle-rules']) || !OPEN_STATUSES.includes(statusOf(task)) || Date.parse(due) >= new Date(now).getTime()) {
    return false;
  }
  return task['current-occurrence']['goal-direction'] === 'at-most' || ['fail', 'cancel'].includes(overdueHandlingOf(task));
}

/**
 * Return the later of two ISO times, or whichever is set.
 * @param {string|null|undefined} a a time
 * @param {string|null|undefined} b another time
 * @returns {string|null} the later time
 */
function laterTime(a, b) {
  if (!a || !b) {
    return a || b || null;
  }
  return Date.parse(b) > Date.parse(a) ? b : a;
}

/**
 * Build an event record, in the service's `TaskEvent` schema.
 * @param {object} fields `id`, `task-id`, `type`, `creation-time`, and optionally `owner-id` and `occurrence`
 * @returns {object} the event
 */
export function makeEvent({ id, 'task-id': taskId, type, 'creation-time': time, 'owner-id': ownerId = null, occurrence = 1 }) {
  return { id, 'task-id': taskId, occurrence, 'creation-time': time, 'owner-id': ownerId, type, details: null };
}

/**
 * Return the first rules of a task: its current rules with every `edit-lifecycle-rules` event undone, newest first.
 * Each such event lists the old and new value of every field it changed (todos.server JSON format).
 * @param {object} rules the current rules
 * @param {object[]} events the events of the task
 * @returns {object} the full rules the task was created with
 */
export function firstRules(rules, events) {
  const first = fullRules(rules);
  const edits = events.filter((event) => event.type === 'edit-lifecycle-rules').sort(byEventOrder).reverse();
  for (const event of edits) {
    for (const [field, change] of Object.entries(withGoalTarget(event.details ?? {}))) {
      if (RULE_FIELDS.includes(field)) {
        first[field] = change?.old ?? null;
      }
    }
  }
  // A partial history can undo into a broken shape, such as a unit without timezone; the task then starts with its current rules.
  return normalizeRules(rulesShapeProblem(first) ? rules : first);
}

/**
 * Return the `edit-lifecycle-rules` events that a replay applies, from the first rules on, in time order:
 * an edit that would break the one-off or recurring shape, which the service refuses, is left out.
 * @param {object} rules the current rules
 * @param {object[]} events the events of the task
 * @returns {Set<string>} the identifiers of the edits that apply
 */
export function replayableRuleEdits(rules, events) {
  let active = firstRules(rules, events);
  const applied = new Set();
  for (const event of events.filter((candidate) => candidate.type === 'edit-lifecycle-rules').sort(byEventOrder)) {
    const { rules: next, problem } = editedRules(active, ruleEditOf(event));
    if (!problem) {
      applied.add(event.id);
      active = next;
    }
  }
  return applied;
}

/**
 * Return the rule fields that an `edit-lifecycle-rules` event set, with their new values;
 * an event stored before version 6 names the target `target-count`.
 * @param {object} event the event
 * @returns {object} the edit
 */
export function ruleEditOf(event) {
  return Object.fromEntries(Object.entries(withGoalTarget(event.details ?? {})).filter(([field]) => RULE_FIELDS.includes(field))
    .map(([field, change]) => [field, change?.new ?? null]));
}

/**
 * Rebuild the occurrences of a task from its rules and events, as a JSON import replays them.
 * The task starts with its first rules; the events then apply in time order, each after a roll-over up to its time.
 * A `roll-over` or `end-recurrence` event closes the occurrence it names, when that is the open current one;
 * other period ends are left out, and missing ones are written anew, as the server does while replaying.
 * A user event that names a closed earlier occurrence joins it, and that occurrence folds again.
 * The rule edits can miss changes, such as deadline edits through `updateTask`, or end in an older value than `rules`.
 * The replay therefore settles on `rules` with a new `edit-lifecycle-rules` event at `settleAt`, or after the last event.
 * @param {{id: string, 'creation-time': string}} task the task
 * @param {object} rules the current rules of the task, which the replay ends with
 * @param {object[]} events the events of the task
 * @param {(event: object) => string} newId returns the identifier of a new event from its `task-id`, `type`, `occurrence`,
 *   and `creation-time`
 * @param {{settleAt?: string|null}} [options] the moment of the task's last change, such as its `last-update-time`
 * @returns {{rules: object, current: object, occurrences: object[], events: object[], added: object[]}} the rules after the
 *   replay, the current occurrence, every occurrence by number, the events that took part, and the events written anew
 */
export function replayEvents(task, rules, events, newId, { settleAt = null } = {}) {
  const goal = normalizeRules(rules);
  let active = firstRules(rules, events);
  let occurrence = firstOccurrence(active, task['creation-time']);
  let own = [];
  const past = new Map();
  const kept = [];
  const added = [];
  /**
   * Build a new event, with an identifier from its fields.
   * @param {object} fields `type`, `creation-time`, and `occurrence`
   * @returns {object} the event
   */
  const create = (fields) => {
    const base = { 'task-id': task.id, ...fields };
    return makeEvent({ ...base, id: newId(base) });
  };
  /** Move the current occurrence and its events to the past ones. */
  const retire = () => {
    past.set(occurrence.occurrence, { occurrence, events: own, rules: active });
    own = [];
  };
  /**
   * Close the open current occurrence with a period end, and open the next period after a roll-over.
   * @param {object} event the `roll-over` or `end-recurrence` event
   */
  const endPeriod = (event) => {
    const next = nextPeriod({ start: occurrence['start-time'], end: occurrence['due-time'] }, ruleOf(active));
    own.push(event);
    occurrence = applyEvent(occurrence, event, active);
    if (event.type === 'roll-over') {
      const number = occurrence.occurrence + 1;
      retire();
      occurrence = opened(active, number, next);
    }
  };
  /**
   * Roll over up to a moment, writing the period ends anew.
   * @param {string} time the ISO moment
   */
  const rollTo = (time) => {
    const plan = planRollOver(active, occurrence, time);
    for (const { type, 'creation-time': at } of plan.events) {
      const event = create({ type, 'creation-time': at, occurrence: occurrence.occurrence });
      added.push(event);
      endPeriod(event);
    }
  };
  /**
   * Apply a rule edit at a moment, as `updateRules` does.
   * @param {object} edit the rule fields
   * @param {string} time the ISO moment
   * @returns {object} the old rules
   */
  const editRules = (edit, time) => {
    const edited = applyRuleEdit({ 'lifecycle-rules': active, 'current-occurrence': occurrence, 'creation-time': task['creation-time'] }, edit, time);
    if (edited['current-occurrence'].occurrence !== occurrence.occurrence) {
      retire();
    }
    const old = active;
    active = edited['lifecycle-rules'];
    occurrence = edited['current-occurrence'];
    return old;
  };
  let lastEdit = -Infinity;
  /**
   * Reach the current rules at a moment, with an `edit-lifecycle-rules` event for the fields that differ.
   * The event comes strictly after the last rule edit, since the service merges rule fields by edit time.
   * @param {string} moment the ISO moment
   */
  const settle = (moment) => {
    const edit = Object.fromEntries(RULE_FIELDS.filter((field) => (active[field] ?? null) !== (goal[field] ?? null))
      .map((field) => [field, goal[field] ?? null]));
    if (Object.keys(edit).length === 0) {
      return;
    }
    const time = new Date(Math.max(Date.parse(moment), lastEdit + 1)).toISOString();
    rollTo(time);
    const old = editRules(edit, time);
    const details = Object.fromEntries(RULE_FIELDS.filter((field) => (old[field] ?? null) !== (active[field] ?? null))
      .map((field) => [field, { old: old[field] ?? null, new: active[field] ?? null }]));
    const event = { ...create({ type: 'edit-lifecycle-rules', 'creation-time': time, occurrence: occurrence.occurrence }), details };
    own.push(event);
    added.push(event);
  };

  let settled = settleAt === null;
  let last = task['creation-time'];
  for (const event of [...events].sort(byEventOrder)) {
    const time = event['creation-time'];
    if (!settled && Date.parse(time) > Date.parse(settleAt)) {
      settle(settleAt);
      settled = true;
    }
    last = Date.parse(time) > Date.parse(last) ? time : last;
    if (isPeriodEnd(event.type)) {
      if (isRecurring(active) && occurrence['close-time'] === null && event.occurrence === occurrence.occurrence && occurrence['due-time']) {
        kept.push(event);
        endPeriod(event);
      }
      continue;
    }
    rollTo(time);
    const earlier = past.get(event.occurrence);
    if (earlier && event.occurrence < occurrence.occurrence && (USER_EVENT_TYPES.includes(event.type) || event.type === 'expire')) {
      earlier.events.push(event);
      earlier.occurrence = refoldOccurrence(earlier.occurrence, earlier.events, earlier.rules);
      kept.push(event);
      continue;
    }
    if (event.type === 'edit-lifecycle-rules') {
      // An edit that breaks the rule shape stays in the history without effect, as the service would refuse it.
      if (!editedRules(active, ruleEditOf(event)).problem) {
        editRules(ruleEditOf(event), time);
        lastEdit = Math.max(lastEdit, Date.parse(time));
      }
    }
    else if (event.type === 'reopen' && isRecurring(active) && occurrence['close-time'] !== null) {
      const fresh = freshOccurrence(active, occurrence, time);
      if (fresh) {
        retire();
        occurrence = fresh;
      }
    }
    else {
      occurrence = applyEvent(occurrence, event, active) ?? occurrence;
    }
    own.push(event);
    kept.push(event);
  }
  // A rule edit after `settleAt`, or none, settles after the last event.
  settle(settled ? last : settleAt);
  const occurrences = [...[...past.values()].map((entry) => entry.occurrence), occurrence].sort((a, b) => a.occurrence - b.occurrence);
  return { rules: active, current: occurrence, occurrences, events: kept, added };
}

/**
 * Return the user events that move an occurrence to the progress and status of another, such as an exported one:
 * `reopen` out of `cancelled`, `complete` or `uncomplete` for each missing or extra check,
 * then `start`, `unstart`, or `cancel` for the status.
 * @param {object} occurrence the occurrence
 * @param {object} wanted the occurrence to match
 * @param {object} [rules] the lifecycle rules
 * @returns {string[]} the event types, in order; empty when nothing applies
 */
export function eventsTowardsOccurrence(occurrence, wanted, rules = DEFAULT_RULES) {
  const types = [];
  let current = occurrence;
  /**
   * Apply an event type when its precondition holds.
   * @param {string} type the event type
   * @returns {boolean} true when it applied
   */
  const step = (type) => {
    const next = applyEvent(current, { type, 'creation-time': current['start-time'] }, rules);
    if (!next) {
      return false;
    }
    types.push(type);
    current = next;
    return true;
  };
  if (current.status === 'cancelled' && wanted.status !== 'cancelled') {
    step('reopen');
  }
  const count = wanted.progress ?? 0;
  while ((current.progress ?? 0) !== count && step((current.progress ?? 0) < count ? 'complete' : 'uncomplete')) {
    // Each step moves the count by one.
  }
  if (wanted.status === 'cancelled' && current.status !== 'cancelled') {
    step('cancel');
  }
  else if (wanted.status === 'in-progress' && current.status === 'ready') {
    step('start');
  }
  else if (wanted.status === 'ready' && current.status === 'in-progress') {
    step('unstart');
  }
  return types;
}

/**
 * Convert a task of the former shape, with `status`, `due-time`, `overdue-handling`, and `last-activity-time`,
 * as the server migration does: occurrence 1, the rules, a `create` event, and at most one status event.
 * @param {object} legacy the former task
 * @param {(time: string) => string} newId returns a new event identifier for an event time
 * @returns {{task: object, events: object[]}} the task in the new shape and its events
 */
export function fromLegacyTask(legacy, newId) {
  const {
    status, 'due-time': dueTime = null, 'overdue-handling': handling = 'keep', 'last-activity-time': activity, ...rest
  } = legacy;
  const current = !status || status === 'todo' ? 'ready' : status;
  const rules = { ...DEFAULT_RULES, 'due-time': dueTime ?? null, 'overdue-handling': handling ?? 'keep' };
  const statusTime = legacy['last-update-time'] ?? legacy['creation-time'];
  const closed = current === 'completed' || current === 'cancelled';
  const task = {
    id: rest.id,
    description: rest.description,
    'owner-id': rest['owner-id'] ?? null,
    'lifecycle-rules': rules,
    'current-occurrence': fullOccurrence({
      ...firstOccurrence(rules, legacy['creation-time']),
      progress: current === 'completed' ? 1 : 0,
      status: current,
      'close-time': closed ? statusTime : null,
    }),
    'creation-time': legacy['creation-time'],
    'last-update-time': laterTime(legacy['last-update-time'], activity) ?? legacy['creation-time'],
    'deletion-time': rest['deletion-time'] ?? null,
    ...(rest.revision === undefined ? {} : { revision: rest.revision }),
  };
  const events = [makeEvent({ id: newId(legacy['creation-time']), 'task-id': task.id, type: 'create', 'creation-time': legacy['creation-time'], 'owner-id': task['owner-id'] })];
  const statusEvent = { 'in-progress': 'start', completed: 'complete', cancelled: 'cancel' }[current];
  if (statusEvent) {
    events.push(makeEvent({ id: newId(statusTime), 'task-id': task.id, type: statusEvent, 'creation-time': statusTime }));
  }
  return { task, events };
}

/**
 * Convert a task back to the former shape of backup format 1: the status of its current occurrence,
 * with `ready` as `todo`, the one-off deadline rules, and its last update time as both times.
 * Format 1 has no recurrence, so a recurring task exports without due time and with handling `keep`.

 * @param {object} task the task
 * @returns {object} the former task fields
 */
export function toLegacyTask(task) {
  const status = statusOf(task);
  return {
    id: task.id,
    description: task.description,
    status: status === 'ready' ? 'todo' : status,
    'due-time': task['lifecycle-rules']['due-time'] ?? null,
    'overdue-handling': task['lifecycle-rules']['overdue-handling'] ?? 'keep',
    'owner-id': task['owner-id'] ?? null,
    'creation-time': task['creation-time'],
    'last-update-time': task['last-update-time'],
    'last-activity-time': task['last-update-time'],
    'deletion-time': task['deletion-time'] ?? null,
  };
}
