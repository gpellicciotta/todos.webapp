/* ---------- Entry proposal: example data, today is Tue 17 Nov 2026 ---------- */

/** One row per measure and goal; `note` says what a click does, as a wireframe annotation. */
const PTASKS = [
  { text: 'Pay Sam back', due: 'Fri 20 Nov', lists: ['Home'], note: 'Times, at least 1 · click checks off' },
  { text: 'Water the plants', status: 'completed', repeat: 'Weekly', lists: ['Home'], note: 'Times, at least 1, done · click unchecks, with Undo' },
  { text: 'Run', status: 'in-progress', count: '1/3', repeat: 'Weekly', note: 'Times, at least 3 · click logs one run · long-press opens quick entry' },
  { text: 'Coffee', status: 'in-progress', repeat: 'Daily', goal: { color: 'blue', share: 75, text: '3 / max 4' }, note: 'Times, at most 4 · click logs one coffee' },
  { text: 'Sport', status: 'in-progress', repeat: 'Weekly', goal: { color: 'yellow', share: 85, text: '2 h 50 / 3 h 20 min' }, note: 'Time spent, at least · click asks for time only' },
  { text: 'Sit-ups', status: 'in-progress', repeat: 'Weekly', goal: { color: 'blue', share: 60, text: '90 / 150' }, note: 'Amount, at least · click asks for an amount' },
  { text: 'Calories', status: 'in-progress', repeat: 'Daily', track: 'approaching', goal: { color: 'orange', share: 80, text: '1,280 / max 1,600 kcal' }, note: 'Amount in kcal, at most · click opens the food picker' },
  { text: 'Weight', status: 'in-progress', repeat: 'Weekly', goal: { color: 'blue', share: 98, text: '76.5 / max 78 kg' }, note: 'Reading, at most · click asks for the new value' },
  { text: 'Drinks', status: 'in-progress', repeat: 'Daily', goal: { color: 'blue', share: 0, text: '6 today' }, note: 'Times, no goal · click logs one drink' },
  { text: 'Write the report', status: 'in-progress', spent: '2 h spent', lists: ['Work'], note: 'Times, at least 1 · click checks off · time without checking off: task editor' },
];
TASKS.splice(0, TASKS.length, ...PTASKS);
// Opened only in Status, so it names the editor without adding a row.
TASKS.push({ text: 'Kitchen renovation', status: 'in-progress', lists: ['Home'] });

/** A task row as the app draws it, plus an optional annotation; done tasks stay clickable, since a click unchecks them. */
function prow(task, { quick = '', notes = false } = {}) {
  const status = task.status ?? 'ready';
  const track = task.track ?? 'on-track';
  const meta = [
    task.repeat ? `<span class="task-row__repeat">${icon('repeat', 'icon--sm')}${task.repeat}</span>` : '',
    task.due ? `<span class="task-row__due">${icon('clock', 'icon--sm')}${task.due}</span>` : '',
    task.spent ? `<span class="task-row__spent">${icon('timer', 'icon--sm')}${task.spent}</span>` : '',
    task.goal ? `<span class="task-row__goal">${task.goal.share ? `<span class="task-row__meter" data-color="${task.goal.color}" aria-hidden="true" style="--meter-share: ${task.goal.share}%;"></span>` : ''}<span class="task-row__progress">${task.goal.text}</span></span>` : '',
    task.lists ? `<span class="task-row__lists">${task.lists.map((name) => `<span class="task-row__list">${name}</span>`).join('')}</span>` : '',
  ].join('');
  return `<li class="task-row" data-status="${status}" data-track="${track}">`
    + `<button class="icon-button status-button" type="button" aria-label="${STATUS_NAMES[status]}: ${esc(task.text)}" title="${STATUS_NAMES[status]}" data-status="${status}" data-track="${track}">${icon(`status-${status}`)}${task.count ? `<span class="task-row__count" aria-hidden="true">${task.count}</span>` : ''}</button>`
    + `<a class="task-row__open" href="#/tasks/task"><span class="task-row__description">${esc(task.text)}</span>${meta ? `<span class="task-row__meta">${meta}</span>` : ''}</a>`
    + `${notes && task.note ? `<span class="wf-note"><span>${esc(task.note)}</span></span>` : ''}${quick}</li>`;
}

const prows = (tasks, options = {}, quickFor = '') => `<ul class="task-list" aria-label="All tasks">${tasks.map((task) => prow(task, { notes: options.notes, quick: task.text === quickFor ? options.quick : '' })).join('')}</ul>`;
const toast = (text, buttons) => `<div class="toast"><p class="toast__text">${text}</p>${buttons.map((label) => button(label, 'button--quiet')).join('')}</div>`;

function rowClicks(o) {
  let tasks = PTASKS;
  let more = {};
  if (o.state === 'logged') {
    tasks = PTASKS.map((task) => (task.text === 'Run' ? { ...task, count: '2/3' } : task));
    more = { toast: toast('Logged Run, 2 of 3.', ['Details', 'Undo']) };
  }
  if (o.state === 'unchecked') {
    tasks = PTASKS.map((task) => (task.text === 'Water the plants' ? { ...task, status: 'ready' } : task));
    more = { toast: toast('Marked Water the plants not done.', ['Undo']) };
  }
  return allTasks(o, { view: taskView(prows(tasks, { notes: true })), ...more });
}

/* ---------- Quick entry ---------- */

function durationPart(label, hours, minutes) {
  return `<div class="quick-log__part quick-log__time field duration-field" role="group" aria-label="${label}"><span class="field__label">${label}</span><span class="duration-field__parts">`
    + `<input class="field__control duration-field__part" aria-label="Hours" type="number" value="${hours}"><span class="duration-field__unit">h</span>`
    + `<input class="field__control duration-field__part" aria-label="Minutes" type="number" value="${minutes}"><span class="duration-field__unit">min</span></span></div>`;
}
/** A number with its label on one line on a phone, like Time spent; on a wide screen every label sits over its field. */
function valuePart(label, value, unit, name = 'amount') {
  const id = nextId();
  return `<div class="quick-log__part qe-value field"><label class="field__label" for="${id}">${label}</label><span class="qe-value__control">`
    + `<input class="field__control" id="${id}" name="${name}" inputmode="decimal" value="${value}">${unit ? `<span class="quick-log__unit">${unit}</span>` : ''}</span></div>`;
}

/** The food parts of every entry form: Food (food and unit in one field) and Quantity, then the kcal sum; Log logs that one food.
    An edit fills them from the entry's stored food values; `plain` edits an entry without them as a kcal number. */
function foodQuick(mode = 'chosen', { food = 'Potatoes, 100g baked', kcal = 122, quantity = '1.5', plain = '', note = '' } = {}) {
  const option = (name, unit, kcalText, selected = false) => `<div class="food-picker__option" role="option" aria-selected="${selected}"><span>${name}, ${unit}</span><small>${kcalText}</small></div>`;
  const list = {
    search: option('Potatoes', '100g baked', '122 kcal', true) + option('Potatoes', '100g boiled', '77 kcal') + option('Potatoes', '1 medium', '130 kcal') + option('Sweet potato', '100g baked', '90 kcal'),
    amount: plain ? '' : '<div class="food-picker__option" role="option" aria-selected="true"><span>250 kcal as a plain amount</span><small></small></div>',
  }[mode] ?? '';
  const number = Number(plain || 250).toLocaleString('en-US');
  const value = { chosen: food, search: 'pota', amount: plain || '250' }[mode];
  const sum = { chosen: `${quantity} × ${kcal} kcal = <strong>${(Number(quantity) * kcal).toLocaleString('en-US')} kcal</strong>`, search: '', amount: `= <strong>${number} kcal</strong>` }[mode];
  const id = nextId();
  return `<div class="quick-log__part quick-log__wide qe-food-name"><label class="quick-log__field">Food <input class="field__control" role="combobox" aria-expanded="${Boolean(list)}" value="${esc(value)}"></label>`
    + `${list ? `<div class="food-picker__options" role="listbox">${list}</div>` : ''}</div>`
    + `<div class="quick-log__part qe-value field"><label class="field__label" for="${id}">Quantity</label><span class="qe-value__control"><input class="field__control" id="${id}" inputmode="decimal" value="${mode === 'amount' ? '' : quantity}"${mode === 'amount' ? ' disabled' : ''}></span></div>`
    + `<p class="qe-sum">${sum}</p>${note ? `<p class="qe-hint qe-line">${icon('alert', 'icon--sm')}<span>${note}</span></p>` : ''}`;
}
const commentPart = (text = '') => `<div class="quick-log__part quick-log__wide"><label class="quick-log__field">Comment <textarea class="field__control log-comment" rows="1">${esc(text)}</textarea></label></div>`;


function entriesPart(title, rows, options = {}) {
  return `<div class="qe-entries"><p class="qe-entries__title">${title}</p>${entryRows(rows, options)}</div>`;
}

/** Entry rows: time, value and comment, then edit and remove; `select` adds a check box, `editing` swaps a row for its form. */
function entryRows(rows, { select = false, editing = -1, editForm = '' } = {}) {
  return '<ul class="entries">' + rows.map(([time, value, comment = '', picked = false], index) => (index === editing
    ? `<li class="entry entry--editing">${editForm}</li>`
    : `<li class="entry${select ? ' entry--select' : ''}">${select ? `<input class="checkbox__control entry__pick" type="checkbox" aria-label="Select ${esc(value)}"${picked ? ' checked' : ''}>` : ''}`
      + `<span class="entry__time">${time}</span><span class="entry__body"><span class="entry__value">${value}</span>${comment ? `<span class="entry__comment">${esc(comment)}</span>` : ''}</span>`
      + `${select ? '' : `${iconButton('edit', `Edit ${value}`, 'title="Edit"', 'entry__edit')}${iconButton('close', `Remove ${value}`, 'title="Remove"', 'entry__remove')}`}</li>`)).join('') + '</ul>';
}

function quickEntry(title, parts, action = 'Log') {
  return `<form class="quick-log qe qe-form" role="group" aria-label="${title}"><div class="quick-log__head"><p class="quick-log__title">${title}</p>${iconButton('close', 'Close quick entry', 'title="Close"', 'quick-log__close')}</div>`
    + parts.slice(0, -1).join('') + `<div class="quick-log__actions">${button(action, 'button--primary')}</div>${parts[parts.length - 1]}</form>`;
}

const RUNS = [['Mon 16, 07:10', '✓ 1 h 10 min', '12 km']];

function quickEntryScreen(o) {
  const forms = {
    times: ['Run', () => quickEntry('Log for Run', [durationPart('Time spent', 1, 5), commentPart('10 km'), entriesPart('This week · 1 of 3', RUNS)])],
    time: ['Sport', () => quickEntry('Log for Sport', [durationPart('Time spent', 0, 45), commentPart('Swimming'), entriesPart('This week · 2 h 50 min of 3 h 20 min', [['Tue 17, 07:15', '1 h 10 min', 'Run'], ['Mon 16, 19:10', '1 h 40 min', 'Swim']])])],
    amount: ['Sit-ups', () => quickEntry('Log for Sit-ups', [valuePart('Amount', '30', ''), commentPart(), entriesPart('This week · 90 of 150', [['Tue 17, 07:30', '40'], ['Mon 16, 08:00', '50']])])],
    food: ['Calories', () => quickEntry('Log for Calories', [foodQuick(), entriesPart(FOOD_TITLE, TODAY_FOOD)])],
    'food-search': ['Calories', () => quickEntry('Log for Calories', [foodQuick('search'), entriesPart(FOOD_TITLE, TODAY_FOOD)])],
    'food-amount': ['Calories', () => quickEntry('Log for Calories', [foodQuick('amount'), entriesPart(FOOD_TITLE, TODAY_FOOD)])],
    'edit-inline': ['Run', () => quickEntry('Log for Run', [durationPart('Time spent', '', ''), commentPart(), entriesPart('This week · 1 of 3', RUNS, { editing: 0, editForm: quickEdit([durationPart('Time spent', 1, 10), commentPart('9 km')], 'Date and Counts as one: in Status') })])],
    reading: ['Weight', () => quickEntry('Log for Weight', [valuePart('Weight', '76.5', 'kg', 'reading'), commentPart(), entriesPart('This week · latest 76.5 kg, max 78', [['Mon 16, 07:00', '76.5 kg']])])],
  };
  const [task, form] = forms[o.state] ?? forms.times;
  const ordered = [PTASKS[0], PTASKS.find((entry) => entry.text === task), ...PTASKS.slice(1).filter((entry) => entry.text !== task)];
  return allTasks(o, { view: taskView(prows(ordered, { quick: form() }, task)) });
}

const FOOD_TITLE = 'Today · 1,280 of max 1,600 kcal';

/* ---------- Status tab: entries of any period ---------- */

/** The period title; only a period other than the current one offers Today, and a past day shows its date only, so the title keeps one line. */
function periodNav(title, { today = false } = {}) {
  return `<div class="period-nav">${iconButton('back', 'Previous period', 'title="Previous period"')}<h3 class="period-nav__title">${title}</h3>`
    + `${iconButton('chevron-right', 'Next period', `title="Next period"${today ? ' disabled' : ''}`)}${today ? '' : button('Today', 'button--secondary period-nav__today')}</div>`;
}

function progressBox(value, share, color, next, stateName = '') {
  return `<div class="progress-box"${stateName ? ` data-state="${stateName}"` : ''}><p class="progress-box__value">${value}</p><div class="progress-box__meter">`
    + `<div class="progress-meter" role="meter" aria-label="Progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${share}" data-color="${color}" style="--meter-share: ${share}%;"><div class="progress-meter__fill"></div></div></div>`
    + `<p class="progress-box__next">${next}</p></div>`;
}

/* Status forms are quick entry's form with more parts: When, the Times check box, and Time spent on any measure. */

/** When: its label beside the chip on a narrow form, over it on a wide one, like every number. */
const whenPart = (text) => `<div class="quick-log__part qe-value field"><span class="field__label">When</span><span class="qe-value__control"><button class="filter-chip" type="button">${esc(text)}${icon('chevron-down', 'icon--sm')}</button></span></div>`;

/** The Times check box: "Counts as done" on an "at least 1" task, "Counts as one" on any other; off logs only time and comment. */
const countsPart = (label, on) => `<div class="quick-log__part qe-check"><label class="checkbox"><input class="checkbox__control" type="checkbox"${on ? ' checked' : ''}>${label}</label></div>`;

/** Add entry: the quick entry box, titled with its period, with Log at the right. */
function addBox(title, parts) {
  return `<form class="quick-log qe qe-form qe-add" aria-label="${title}"><div class="quick-log__head"><p class="quick-log__title">${title}</p>${iconButton('close', 'Close Add entry', 'title="Close"', 'quick-log__close')}</div>`
    + `${parts.join('')}<div class="quick-log__actions">${button('Log', 'button--primary')}</div></form>`;
}

/** Editing an entry, in quick entry or Status: the same parts as adding it, filled in, with Cancel and Save where Log sits. */
function quickEdit(parts, more = '', verdict = '') {
  return `<div class="entry-edit qe-edit qe-form">${parts.join('')}`
    + `${verdict ? `<p class="entry-edit__verdict qe-line">${icon('alert', 'icon--sm')}<span>${verdict}</span></p>` : ''}`
    + `<div class="quick-log__actions">${button('Cancel', 'button--secondary')}${button('Save', 'button--primary')}</div>`
    + `${more ? `<p class="qe-hint qe-edit__more">${more}</p>` : ''}</div>`;
}

const addButton = (target) => `<p class="add-entry">${button(`${icon('plus')}Add entry${target ? ` on ${target}` : ''}`, 'button--secondary')}</p>`;
const entriesHead = (select) => `<div class="entries-head"><h3 class="editor-panel__section-title">Entries</h3>${select ? button('Remove 2 entries', 'button--danger') + button('Done', 'button--secondary') : button('Select', 'button--quiet')}</div>`;

const OLD_FOOD = [['22:46', '2,282 kcal', '1 × Banana, 1 large · 8 × Bread, 1 slice · 2 × Cheese, 1 slice · 1 × Yogurt, 1 bowl'], ['09:00', '460 kcal', 'Croissant · 2 × 1 piece']];
const TODAY_FOOD = [['12:30', '640 kcal', 'Pasta salad · 1 × bowl'], ['10:15', '60 kcal', 'Coffee · 1 × large cup'], ['08:00', '580 kcal', 'Bread · 4 × slice']];
const YESTERDAY_FOOD = [['20:15', '410 kcal', 'Pizza · 1 × slice'], ['19:00', '640 kcal', 'Pasta salad · 1 × bowl', true], ['12:30', '90 kcal', 'Apple · 1 × large', true], ['08:00', '580 kcal', 'Bread · 4 × slice']];

/** The food entry form's parts in Status: the food parts, then Time spent, Comment, and When. */
const foodForm = (food, whenText, extra = {}) => [foodQuick(extra.plain ? 'amount' : 'chosen', { ...food, ...extra }), durationPart('Time spent', extra.hours ?? '', extra.minutes ?? ''), commentPart(extra.comment ?? ''), whenPart(whenText)];

function statusScreen(o) {
  const st = o.state;
  let body;
  let heading = 'Calories';
  if (st === 'today' || st === 'editing' || st === 'adding') {
    const form = quickEdit(foodForm({ food: 'Pasta salad, bowl', kcal: 640, quantity: '1' }, 'Today 12:30'));
    body = periodNav('Today, Tue 17 Nov', { today: true })
      + progressBox('1,280 / max 1,600 kcal', 80, 'orange', '320 kcal left today.')
      + RULE + entriesHead(false) + entryRows(TODAY_FOOD, { editing: st === 'editing' ? 0 : -1, editForm: form })
      + (st === 'adding' ? addBox('Add entry', foodForm({}, 'Now')) : addButton(''));
  }
  else if (st === 'yesterday' || st === 'verdict' || st === 'select') {
    const select = st === 'select';
    const form = quickEdit(foodForm({ food: 'Pasta salad, small bowl', kcal: 460, quantity: '1' }, 'Mon 16 Nov, 19:00'), '', 'Saving changes Mon 16 Nov from Failed to Completed: 1,540 of max 1,600 kcal.');
    body = periodNav('Mon 16 Nov')
      + progressBox('1,720 / max 1,600 kcal · Failed', 100, 'orange', 'Ended 120 kcal over the limit.', 'over')
      + RULE + entriesHead(select) + entryRows(YESTERDAY_FOOD, { select, editing: st === 'verdict' ? 1 : -1, editForm: form })
      + (select ? '' : addButton('Mon 16 Nov'));
  }
  else if (st === 'edit-gone' || st === 'edit-legacy') {
    const gone = st === 'edit-gone';
    const form = gone
      ? quickEdit(foodForm({ food: 'Croissant, 1 piece', kcal: 230, quantity: '2' }, 'Sun 15 Nov, 09:00', { note: 'No longer in the catalogue: the quantity uses the stored 230 kcal per piece.' }))
      : quickEdit(foodForm({}, 'Sun 15 Nov, 22:46', { plain: '2282', comment: OLD_FOOD[0][2] }));
    body = periodNav('Sun 15 Nov')
      + progressBox('2,742 / max 1,600 kcal · Failed', 100, 'orange', 'Ended 1,142 kcal over the limit.', 'over')
      + RULE + entriesHead(false) + entryRows(OLD_FOOD, { editing: gone ? 1 : 0, editForm: form })
      + addButton('Sun 15 Nov');
  }
  else if (st === 'edit-run') {
    heading = 'Run';
    const form = quickEdit([countsPart('Counts as one', true), durationPart('Time spent', 1, 10), commentPart('9 km'), whenPart('Mon 16 Nov, 07:10')]);
    body = periodNav('This week, 16 – 22 Nov', { today: true })
      + progressBox('1 / 3', 33, 'blue', '2 more runs by Sun 22 Nov.')
      + `<div class="task-editor__actions">${button('Log one', 'button--primary')}</div>`
      + RULE + entriesHead(false) + entryRows(RUNS, { editing: 0, editForm: form })
      + addButton('');
  }
  else if (st === 'actions') {
    heading = 'Kitchen renovation';
    body = progressBox('3 entries · no goal', 0, 'blue', 'Completes when you mark it.')
      + `<div class="task-editor__actions">${button('Mark completed', 'button--primary')}</div>`
      + `<div class="wf-block"><p>Actions under the progress box, by task:</p><ul>`
      + '<li>Times, at least 1: Mark started, Check off; once done, Mark not done.</li>'
      + '<li>Times, at least N: Log one; the stepper goes, since Remove on an entry replaces its minus.</li>'
      + '<li>No goal, one-off: Mark completed; once completed, Reopen.</li>'
      + '<li>Failed one-off: Reopen.</li>'
      + '<li>Check off previous period goes: ‹ and Add entry on that period replace it.</li></ul></div>'
      + RULE + entriesHead(false) + entryRows([['Sat 14 Nov, 16:00', '✓', 'Tiles chosen'], ['Tue 10 Nov, 20:30', '✓ 1 h 30 min', 'Quotes from two kitchen fitters'], ['Sun 1 Nov, 11:00', '✓', 'Measured the walls']])
      + addButton('');
  }
  else if (st === 'time-only') {
    heading = 'Write the report';
    body = progressBox('0 / 1 · 2 h spent', 0, 'blue', 'Due Fri 20 Nov.')
      + `<div class="task-editor__actions">${button('Mark started', 'button--secondary')}${button('Check off', 'button--primary')}</div>`
      + RULE + entriesHead(false) + entryRows([['Mon 16, 15:00', '2 h', 'Outline and sources']])
      + addBox('Add entry', [countsPart('Counts as done', false), durationPart('Time spent', 2, 0), commentPart('Draft of chapter 2'), whenPart('Now')]);
  }
  else {
    heading = 'Sport';
    body = periodNav('9 – 15 Nov')
      + progressBox('3 h 30 min / 3 h 20 min', 100, 'green', 'Completed: reached on Sat 14 Nov.')
      + RULE + entriesHead(false) + entryRows([['Sat 14, 09:00', '1 h 30 min', 'Run'], ['Thu 12, 18:30', '1 h 15 min', 'Swim'], ['Mon 9, 07:00', '45 min', 'Crosstrainer']])
      + addBox('Add entry on 9 – 15 Nov', [durationPart('Time spent', '', ''), commentPart(), whenPart('Sun 15 Nov, 12:00')]);
  }
  return pEditor(o, heading, `<fieldset class="task-editor__fields">${section(body)}</fieldset>`);
}

/** The task editor on Status, beside the example tasks. */
function pEditor(o, heading, body, more = {}) {
  const tabs = '<div class="tabs task-editor__tabs"><div class="tabs__list" role="tablist" aria-label="Task sections">'
    + TABS.map(([name]) => `<button class="tabs__tab" type="button" role="tab" aria-selected="${name === 'Status'}">${name}</button>`).join('')
    + `</div><div class="tabs__panel task-editor__panel" role="tabpanel">${body}</div></div>`;
  return allTasks(o, { view: taskView(prows(PTASKS)), panel: editorPanel('Task', tabs, { heading }), ...more });
}

/* ---------- History: each occurrence opens in Status ---------- */

function historyScreen(o) {
  const html = historyTab({ ...o, state: 'daily' });
  return html.replace(/<div class="task-history__fold-body">/g, `<div class="task-history__fold-body"><p class="history-edit">${button('Edit entries', 'button--quiet')}</p>`);
}
