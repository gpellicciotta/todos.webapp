// Generates tests/fixtures/review-dataset.json by driving the real store on fake-indexeddb with a moving clock.
// Usage: node work/review-dataset-generator.mjs > tests/fixtures/review-dataset.json
// All content is invented. Times are anchored at EXPORT; the app shifts them to today at load.
import { readFileSync } from 'node:fs';
import { IDBFactory, IDBKeyRange } from 'fake-indexeddb';
import { openStore } from '../src/js/store/db.js';
import { exportBackup } from '../src/js/core/backup.js';

const EXPORT = Date.parse('2026-12-12T10:00:00.000Z');
const DAY = 86_400_000;
const HOUR = 3_600_000;
const ZONE = 'Europe/Brussels';
const at = (days, hours = 0, minutes = 0) => EXPORT + days * DAY + hours * HOUR + minutes * 60_000;
const iso = (ms) => new Date(ms).toISOString();

let clock = at(-400);
const store = await openStore({ indexedDB: new IDBFactory(), keyRange: IDBKeyRange, name: 'review', now: () => new Date(clock) });

/** Timeline actions, run in time order. */
const actions = [];
const when = (time, run) => actions.push({ time, run, order: actions.length });
const ids = {};

// --- Foods ---------------------------------------------------------------------------------------
const FOODS = [
  { name: 'Apple', units: [{ name: 'piece', kcal: 95 }, { name: '100 g', kcal: 52 }] },
  { name: 'Banana', units: [{ name: 'piece', kcal: 105 }] },
  { name: 'Oat porridge', units: [{ name: 'bowl', kcal: 150 }, { name: '100 g', kcal: 68 }] },
  { name: 'Whole-grain bread', units: [{ name: 'slice', kcal: 80 }] },
  { name: 'Greek yogurt', units: [{ name: 'pot', kcal: 120 }] },
  { name: 'Chicken salad', units: [{ name: 'plate', kcal: 350 }] },
  { name: 'Pasta with tomato sauce', units: [{ name: 'plate', kcal: 550 }, { name: '100 g', kcal: 130 }] },
  { name: 'Orange juice', units: [{ name: 'glass', kcal: 110 }] },
  { name: 'Almonds', units: [{ name: 'handful', kcal: 160 }] },
  { name: 'Vegetable soup', units: [{ name: 'bowl', kcal: 120 }] },
];
const food = (name) => FOODS.find((item) => item.name === name);

// --- Lists ---------------------------------------------------------------------------------------
const LISTS = [
  { key: 'home', name: 'Home', description: 'Chores and errands around the house.', time: at(-300) },
  { key: 'work', name: 'Work', description: '', time: at(-299) },
  { key: 'health', name: 'Health', description: 'Exercise, food, and appointments.', time: at(-298) },
  { key: 'groceries', name: 'Groceries', description: '', time: at(-60) },
  { key: 'holiday', name: 'Holiday plans', description: 'Ideas for the summer trip.', time: at(-50), deleted: at(-6, 2) },
];
for (const list of LISTS) {
  when(list.time, async () => {
    ids[list.key] = (await store.createList({ name: list.name, description: list.description })).id;
  });
  if (list.deleted) {
    when(list.deleted, () => store.deleteList(ids[list.key]));
  }
}

/**
 * Plan a task: its creation, lists, and later actions.
 * @param {object} spec the task
 */
function task(spec) {
  when(spec.created, async () => {
    const lists = (spec.lists ?? []).map((key) => ids[key]);
    const created = await store.createTask({ description: spec.description, 'lifecycle-rules': spec.rules ?? {} }, { lists });
    ids[spec.key] = created.id;
  });
  for (const [time, run] of spec.then ?? []) {
    when(time, () => run(ids[spec.key]));
  }
}

const recurring = (unit, rules = {}) => ({ 'recurrence-unit': unit, 'recurrence-interval': 1, timezone: ZONE, ...rules });
const check = (time) => [time, (id) => store.logEntry(id, { checked: true })];
const spend = (time, seconds, label) => [time, (id) => store.logEntry(id, { 'time-spent-seconds': seconds, ...(label ? { label } : {}) })];
const eat = (time, name, quantity = 1, unitName = null) => [time, (id) => {
  const item = food(name);
  const unit = unitName ? item.units.find((candidate) => candidate.name === unitName) : item.units[0];
  return store.logEntry(id, {
    amount: Math.round(unit.kcal * quantity * 1000) / 1000,
    label: `${name} · ${quantity} × ${unit.name}`,
    food: { name, unit: unit.name, 'unit-kcal': unit.kcal, quantity },
  });
}];
const note = (time, text) => [time, (id) => store.addNote(id, { text })];

// --- One-off tasks -------------------------------------------------------------------------------
task({ key: 'dentist', description: 'Book the dentist', lists: ['health'], created: at(-12, 1),
  rules: { 'due-time': iso(at(-2, 6)), 'overdue-handling': 'keep' },
  then: [note(at(-12, 1, 5), 'Ask for an appointment on a Friday morning.')] });
task({ key: 'bill', description: 'Pay the electricity bill', lists: ['home'], created: at(-8, 2),
  rules: { 'due-time': iso(at(0, 7)) } });
task({ key: 'report', description: 'Prepare the quarterly report', lists: ['work'], created: at(-9, -1),
  rules: { 'due-time': iso(at(5, 6)) },
  then: [note(at(-9, -1, 10), [
    '## Outline',
    '',
    'Keep the report **short**: two pages at most, with a summary on top.',
    '',
    '- Sales by region, compared with the last quarter',
    '- New customers and the ones we lost',
    '- Open risks and what we do about them',
    '',
    '## Sources',
    '',
    '1. The monthly dashboards',
    '2. Notes from the team meetings',
    '',
    'Send a draft to the team on Thursday, so there is time for *one* round of comments.',
  ].join('\n'))] });
task({ key: 'offsite', description: 'Plan the team offsite', lists: ['work'], created: at(-3, 1),
  rules: { 'start-time': iso(at(2, -2)), 'due-time': iso(at(9, 6)) } });
task({ key: 'plumber', description: 'Call the plumber about the kitchen tap', lists: ['home', 'work'], created: at(-5, 0, 30),
  rules: { 'due-time': iso(at(1, 0)) },
  then: [note(at(-5, 0, 35), 'The tap drips at night. Mention the bathroom sink too.')] });
task({ key: 'library', description: 'Renew the library card', created: at(-20, 3) });
task({ key: 'landlord', description: 'Reply to the landlord about the window', created: at(-14, 4),
  rules: { 'due-time': iso(at(-5, 8)), 'overdue-handling': 'keep' } });
task({ key: 'door', description: 'Fix the squeaky door', lists: ['home'], created: at(-15, 2), then: [check(at(-3, 4))] });
task({ key: 'gutters', description: 'Clean the gutters', lists: ['home'], created: at(-30, 2), then: [check(at(-10, 3))] });
task({ key: 'shoes', description: 'Order new running shoes', lists: ['health'], created: at(-11, 5),
  then: [[at(-1, 3), (id) => store.postEvent(id, 'cancel')]] });
task({ key: 'card', description: 'Buy a birthday card', created: at(-4, 1), rules: { 'due-time': iso(at(2, 8)) } });
task({ key: 'apples', description: 'Apples', lists: ['groceries'], created: at(-2, 1) });
task({ key: 'bread', description: 'Whole-grain bread', lists: ['groceries'], created: at(-2, 1, 1) });
task({ key: 'milk', description: 'Milk', lists: ['groceries'], created: at(-2, 1, 2), then: [check(at(-1, 6))] });
task({ key: 'coffee', description: 'Coffee beans', lists: ['groceries'], created: at(-2, 1, 3) });
task({ key: 'receipts', description: 'Sort old receipts', lists: ['home'], created: at(-25, 2),
  then: [[at(-4, 5), (id) => store.deleteTask(id)]] });

// --- Recurring tasks -----------------------------------------------------------------------------
// Daily check-off over 21 days, with a few misses.
const plantsMissed = new Set([-17, -12, -11, -6, -2]);
task({ key: 'plants', description: 'Water the plants', lists: ['home'], created: at(-21, -2), rules: recurring('day'),
  then: Array.from({ length: 21 }, (_, i) => -21 + i).filter((day) => !plantsMissed.has(day)).map((day) => check(at(day, -1)))
    .concat([note(at(-21, -2, 5), 'The fern in the hall needs less water than the others.')]) });

// Daily time goal of 10 minutes over 14 days.
const stretches = [600, 720, 0, 650, 300, 900, 600, 0, 610, 600, 480, 840, 600, 0];
task({ key: 'stretch', description: 'Morning stretches', lists: ['health'], created: at(-14, -3),
  rules: recurring('day', { 'goal-measure': 'time', 'goal-target': 600 }),
  then: stretches.flatMap((seconds, i) => (seconds ? [spend(at(-14 + i, -2), seconds)] : [])) });

// Daily kcal at most 2,000, with food entries over 10 days.
const MEALS = [
  [['Oat porridge'], ['Chicken salad'], ['Pasta with tomato sauce'], ['Apple']],
  [['Whole-grain bread', 2], ['Vegetable soup'], ['Pasta with tomato sauce', 2], ['Almonds', 2], ['Orange juice', 2]],
  [['Greek yogurt'], ['Chicken salad'], ['Vegetable soup'], ['Banana']],
  [['Oat porridge'], ['Pasta with tomato sauce'], ['Almonds'], ['Apple', 2]],
  [['Whole-grain bread', 3], ['Pasta with tomato sauce', 2], ['Almonds', 3], ['Orange juice', 2]],
  [['Oat porridge'], ['Chicken salad'], ['Vegetable soup'], ['Greek yogurt']],
  [['Banana'], ['Pasta with tomato sauce'], ['Apple', 250, '100 g']],
  [['Oat porridge'], ['Chicken salad', 2], ['Pasta with tomato sauce', 2], ['Almonds', 2]],
  [['Greek yogurt'], ['Vegetable soup', 2], ['Whole-grain bread', 2]],
  [['Oat porridge'], ['Apple']],
];
task({ key: 'kcal', description: 'Eat at most 2,000 kcal', lists: ['health'], created: at(-10, -4),
  rules: recurring('day', { 'goal-direction': 'at-most', 'goal-measure': 'amount', 'goal-target': 2000, 'goal-unit': 'kcal' }),
  then: MEALS.flatMap((meals, i) => meals.map(([name, quantity, unit], m) => eat(at(-9 + i, -3 + m * 3), name, quantity ?? 1, unit ?? null))) });

// Weekly: three runs, over 10 weeks.
const runs = [3, 3, 2, 3, 4, 1, 3, 3, 0, 3, 1];
task({ key: 'run', description: 'Go for a run', lists: ['health'], created: at(-70, -1),
  rules: recurring('week', { 'goal-target': 3 }),
  then: runs.flatMap((count, week) => Array.from({ length: count }, (_, n) => check(at(-70 + week * 7 + n * 2, 7))))
    .concat([note(at(-70, -1, 5), 'Route: the park loop, about 5 km.')]) });

// Weekly time goal: one hour of guitar.
const guitar = [3600, 2400, 4200, 3600, 0, 3900, 3600, 1800];
task({ key: 'guitar', description: 'Practice the guitar', created: at(-56, 8),
  rules: recurring('week', { 'goal-measure': 'time', 'goal-target': 3600 }),
  then: guitar.flatMap((seconds, week) => (seconds ? [spend(at(-55 + week * 7, 9), seconds, week === 3 ? 'Learned a new chord progression' : undefined)] : [])) });

// Monthly check-off over eight months, one missed.
task({ key: 'rent', description: 'Pay the rent', lists: ['home'], created: at(-245, 0),
  rules: recurring('month'),
  then: [-243, -213, -182, -152, -91, -60, -30, -2].map((day) => check(at(day, 0))) });

// Weekly team update in Work.
task({ key: 'update', description: 'Send the weekly team update', lists: ['work'], created: at(-42, -1),
  rules: recurring('week'),
  then: [-40, -33, -26, -12, -5].map((day) => check(at(day, 6))) });

actions.sort((a, b) => a.time - b.time || a.order - b.order);
for (const action of actions) {
  clock = action.time;
  await action.run();
}
clock = EXPORT;
for (const key of ['plants', 'stretch', 'kcal', 'run', 'guitar', 'rent', 'update']) {
  await store.rollOverTask(ids[key]);
}

const settings = new Map([['todos.food-catalogue', 'true']]);
let n = 0;
for (const item of FOODS) {
  n += 1;
  settings.set(`todos.food.0193a000-0000-7000-8000-${String(n).padStart(12, '0')}`, JSON.stringify({ name: item.name, 'info-url': null, units: item.units }));
}
const storage = {
  get length() {
    return settings.size;
  },
  key: (i) => [...settings.keys()][i] ?? null,
  getItem: (name) => settings.get(name) ?? null,
};
const appVersion = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')).version;
const backup = await exportBackup(store, { now: new Date(EXPORT), appVersion, getStorage: () => storage });
delete backup.settings['todos.theme'];
process.stdout.write(`${JSON.stringify(backup, null, 2)}\n`);
