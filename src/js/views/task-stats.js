/**
 * Task stats: the stats of one recurring task in the Stats view (`STAT-1` to `STAT-4`).
 *
 * A range control (the latest 12 or 30 periods, or all), four tiles, and progress by period as a column chart or a table,
 * all computed by `core/stats.js` from the occurrences and events of the task. The open period is drawn but never counted.
 * The chart marks the target or limit with a line; a column's tooltip shows on hover, focus, and tap, and the plot is one tab stop
 * that arrow keys walk. A table row, or Enter on a column, opens Status at that period. Fewer than two finished periods
 * show an empty state. The range and the view last for the session. It loads when it shows and loads again
 * when entries or rules change; it changes no data, so viewers see it unchanged.
 * While connected it reads the server routes `GET /api/tasks/{{task-id}}/occurrences` and `/events`; in local mode,
 * or when they fail, it reads the local stores (`STAT-6`). See docs/specs/ui-design.md, Task Stats.
 */

import { DEFAULT_RANGE, statsOf } from '../core/stats.js';
import { durationWords, formatMeasure } from '../core/progress.js';
import { make as el, spriteIcon } from './task-list.js';
import { within } from '../ui/dom.js';
import { periodDays, periodHeading } from './records.js';
import { readServerEvents, readServerOccurrences } from './task-history.js';

/** Stats strings, for the strings module of TEC-13 to absorb. */
const STRINGS = Object.freeze({
  range: 'Range', view: 'View', chart: 'Chart', table: 'Table', all: 'All', summary: 'Summary', key: 'Key', outcome: 'Outcome',
  completionRate: 'Completion rate', currentStreak: 'Current streak', entries: 'Entries', latest: 'Latest',
  target: 'Target', limit: 'Limit', best: 'Best: ', completed: 'Completed', failed: 'Failed', inProgress: 'In progress', max: 'max ',
  emptyTitle: 'Not enough history yet.', noValue: 'No value', dash: '–',
  hint: 'Use the left and right arrow keys to move between periods and Enter to open one; the table view lists the same values.',
});

/** The recurrence units: the word of one period and of several, the name of the current period, and the base step of the date marks. */
const UNITS = Object.freeze({
  day: { one: 'day', many: 'days', current: 'Today', step: 7 },
  week: { one: 'week', many: 'weeks', current: 'This week', step: 4 },
  month: { one: 'month', many: 'months', current: 'This month', step: 4 },
  year: { one: 'year', many: 'years', current: 'This year', step: 4 },
});

/** The name of each measure in the table head. */
const MEASURES = Object.freeze({ checks: 'Checks', time: 'Time', amount: 'Amount', reading: 'Value' });

/** The status of each outcome of `core/stats.js`, which names the icon and the color. */
const STATUS_OF = Object.freeze({ completed: 'completed', failed: 'failed', open: 'in-progress' });
const OUTCOME_NAMES = Object.freeze({ completed: STRINGS.completed, failed: STRINGS.failed, 'in-progress': STRINGS.inProgress });

/** Most date marks under the chart, so that none crowds another. */
const MAX_MARKS = 6;

/** The choices that last for the session. */
const choices = { range: DEFAULT_RANGE, view: 'chart' };

/**
 * Round a value to one decimal.
 * @param {number} value the value
 * @returns {number} the rounded value
 */
const tenth = (value) => Math.round(value * 10) / 10;

/**
 * Pick a round axis top above a value.
 * @param {number} value the least top
 * @returns {number} the next of 1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, or 10 times a power of ten, at or above the value
 */
function niceCeil(value) {
  const power = 10 ** Math.floor(Math.log10(value));
  const step = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].find((candidate) => candidate * power >= value - 1e-9);
  return step * power;
}

/**
 * Create the stats of a task.
 * @param {object} options the stats options
 * @param {Document} options.document the document
 * @param {object} options.store the store facade, with `eventsOfTask` and `occurrencesOfTask`
 * @param {string} options.taskId the task identifier
 * @param {{send: Function}} [options.api] the API client, used while connected
 * @param {{state: () => string}} [options.session] the session; without one, the app is in local mode
 * @param {string} [options.locale] the locale of numbers, the user's by default
 * @param {() => object} [options.dayOptions] reads the day options: locale, task timezone, and now
 * @param {() => object|null} [options.task] reads the current task for its rules and current occurrence
 * @param {(occurrence: object) => void} [options.onOpenPeriod] opens Status at an occurrence's period
 * @returns {{element: HTMLElement, load: () => Promise<void>, refresh: () => Promise<void>}} the stats;
 *   `load` reads the data and draws, and `refresh` loads again once the stats have been shown
 */
export function createTaskStats({ document: doc, store, taskId, api = null, session = null, locale, dayOptions = () => ({ locale }), task = () => null,
  onOpenPeriod = () => {} }) {
  const element = el(doc, 'div', 'stats');
  const now = () => dayOptions().now ?? new Date();
  const rules = () => task()?.['lifecycle-rules'] ?? null;
  const unit = () => UNITS[rules()?.['recurrence-unit']] ?? UNITS.day;
  const connected = () => Boolean(api) && session?.state?.() === 'connected';
  let data = null;
  let started = false;
  let ticket = 0;
  let latest = Promise.resolve();
  /** The index of the column whose tooltip shows, or -1. */
  let shownTip = -1;
  /** The column that arrow keys move from while the plot has focus. */
  let activeColumn = -1;
  let columns = [];
  let plot = null;

  // The range and the view are persistent controls; the rest redraws.
  const rangeSection = el(doc, 'div', 'editor-panel__section');
  rangeSection.dataset.section = 'range';
  const summarySection = el(doc, 'div', 'editor-panel__section');
  summarySection.dataset.section = 'summary';
  const chartSection = el(doc, 'div', 'editor-panel__section');
  chartSection.dataset.section = 'chart';
  const emptySection = el(doc, 'div', 'editor-panel__section');
  emptySection.dataset.section = 'empty';
  const chartHead = el(doc, 'div', 'stats__head');
  const chartTitle = el(doc, 'h3', 'editor-panel__section-title');
  const chartBody = el(doc, 'div', 'stats__chart');
  const live = el(doc, 'p', 'visually-hidden');
  live.setAttribute('role', 'status');

  /**
   * Create a segmented control of radio buttons.
   * @param {string} legend the group name
   * @param {string} name the radio name
   * @param {[string, string][]} options the values and their labels
   * @param {(value: string) => void} onChange called with the value of the radio the user chose
   * @param {string} [className] extra classes
   * @returns {{set: HTMLFieldSetElement, show: (options: [string, string][], value: string) => void}} the control
   */
  function segmentedControl(legend, name, options, onChange, className = '') {
    const set = el(doc, 'fieldset', `segmented${className ? ` ${className}` : ''}`);
    const row = el(doc, 'div', 'segmented__options');
    set.append(el(doc, 'legend', 'segmented__legend visually-hidden', legend), row);
    row.addEventListener('change', (event) => onChange(event.target.value));
    return {
      set,
      show(shown, value) {
        row.replaceChildren(...shown.map(([key, label]) => {
          const option = el(doc, 'label', 'segmented__option');
          const radio = doc.createElement('input');
          radio.type = 'radio';
          radio.name = name;
          radio.value = key;
          radio.checked = key === value;
          option.append(radio, ` ${label}`);
          return option;
        }));
      },
    };
  }
  const rangeControl = segmentedControl(STRINGS.range, `stats-range-${taskId}`, [], (value) => {
    choices.range = value === 'all' ? 'all' : Number(value);
    draw();
  }, 'stats__range');
  const viewControl = segmentedControl(STRINGS.view, `stats-view-${taskId}`, [], (value) => {
    choices.view = value;
    draw();
  });
  viewControl.show([['chart', STRINGS.chart], ['table', STRINGS.table]], choices.view);
  rangeSection.append(rangeControl.set);
  chartHead.append(chartTitle, viewControl.set);
  chartSection.append(chartHead, chartBody);
  element.append(rangeSection, summarySection, chartSection, emptySection, live);

  /**
   * Format a value of the goal's measure, such as `1,700 kcal` or `3 h 20 min`.
   * @param {object} goal the goal, with measure and unit
   * @param {number|null} value the value, in seconds for time
   * @returns {string} the words
   */
  function words(goal, value) {
    if (value === null || value === undefined) {
      return STRINGS.noValue;
    }
    return formatMeasure(goal.measure, goal.measure === 'time' ? value : tenth(value), goal.measure === 'checks' ? null : goal.unit, locale);
  }

  /** Format a mean: time to the minute, the rest to one decimal. */
  const meanWords = (goal, value) => (goal.measure === 'time' ? durationWords(Math.round(value / 60) * 60) : words(goal, value));

  const count = (number, kind) => `${number} ${number === 1 ? kind.one : kind.many}`;

  /** The days of an occurrence's period in the task timezone. */
  const daysOf = (occurrence) => periodDays(occurrence, { ...dayOptions(), now: now() });

  /** The text of a period, such as `Mon 2 Nov` or `9 – 15 Nov`, and its full-date tooltip. */
  const periodText = (occurrence) => periodHeading(occurrence, rules(), false, { ...dayOptions(), now: now() });

  /** A calendar day as `17 Nov`. */
  const shortDate = (day) => new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', day: 'numeric', month: 'short' }).format(new Date(`${day}T12:00:00Z`));

  /** A calendar day as `Sun 22 Nov`. */
  const longDate = (day) => new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', weekday: 'short', day: 'numeric', month: 'short' }).format(new Date(`${day}T12:00:00Z`)).replace(',', '');

  /**
   * Make one outcome with its icon, so shape and words carry it as well as color.
   * @param {string} status `completed`, `failed`, or `in-progress`
   * @returns {HTMLElement} the outcome
   */
  function outcomeOf(status) {
    const outcome = el(doc, 'span', 'stats-outcome');
    outcome.dataset.status = status;
    outcome.append(spriteIcon(doc, `status-${status}`, 'icon icon--sm'), OUTCOME_NAMES[status]);
    return outcome;
  }

  /** Make a tile of a label, one large value, and a muted note. */
  function tile(label, value, note) {
    const item = el(doc, 'li', 'stat-tile');
    item.append(el(doc, 'span', 'stat-tile__label', label), el(doc, 'strong', 'stat-tile__value', value), el(doc, 'span', 'stat-tile__note', note));
    return item;
  }

  /** Show the tooltip of a column, or none for -1. */
  function showTip(index) {
    plot?.querySelector('.stats-tip')?.remove();
    shownTip = index;
    const column = columns[index];
    if (!column) {
      return;
    }
    const { period, bar, goal, occurrence } = column;
    const tip = el(doc, 'span', 'stats-tip');
    tip.setAttribute('role', 'tooltip');
    const status = STATUS_OF[period.outcome];
    const target = goal.measure === 'checks' ? String(goal.target) : formatMeasure(goal.measure, goal.target, goal.unit, locale);
    const value = el(doc, 'span');
    value.append(el(doc, 'strong', 'stats-tip__value', goal.measure === 'checks' ? String(period.progress ?? 0) : words(goal, period.progress)),
      ` of ${goal.direction === 'at-most' ? STRINGS.max : ''}${goal.measure === 'checks' ? count(goal.target, { one: 'check', many: 'checks' }) : target}`);
    const when = periodText(occurrence);
    const named = unit() === UNITS.day ? when.text : `${unit().one[0].toUpperCase()}${unit().one.slice(1)} ${period.occurrence} · ${when.text}`;
    const line = el(doc, 'span', 'stats-tip__line', named);
    line.title = when.title;
    const outcomeLine = el(doc, 'span', 'stats-tip__line');
    outcomeLine.append(outcomeOf(status));
    tip.append(value, line, outcomeLine);
    bar.append(tip);
    keepInside(tip);
  }

  /**
   * Shift a tooltip sideways until it lies inside the stats and the screen, since its column can sit at either end of the plot.
   * @param {HTMLElement} tip the tooltip, already placed on its column
   */
  function keepInside(tip) {
    const area = element.getBoundingClientRect();
    if (!area.width) {
      return;
    }
    const box = tip.getBoundingClientRect();
    const left = Math.max(area.left, 0);
    const right = Math.min(area.right, doc.documentElement.clientWidth || area.right);
    const shift = box.left < left ? left - box.left : Math.min(0, right - box.right);
    if (shift) {
      tip.style.translate = `${shift}px 0`;
    }
  }

  /** Draw the chart of the periods drawn, with the target line and the key. */
  function drawChart(stats) {
    const goal = column0Goal(stats);
    // The axis top is a round number of the measure: minutes for time, whole checks, and otherwise a 1-2-3-5 step.
    const scale = goal.measure === 'time' ? 60 : 1;
    const highest = Math.max(goal.target, ...stats.periods.map((period) => period.progress ?? 0), scale);
    const top = goal.measure === 'checks' ? Math.ceil(highest * 1.25) : niceCeil((highest * 1.25) / scale) * scale;
    const share = (value) => `${Math.min(100, (value / top) * 100).toFixed(1)}%`;
    const figure = el(doc, 'figure', 'stats-chart');
    figure.style.setProperty('--n', String(stats.periods.length));
    const axis = el(doc, 'div', 'stats-chart__y');
    axis.setAttribute('aria-hidden', 'true');
    const targetText = goal.measure === 'checks' ? String(goal.target) : formatMeasure(goal.measure, goal.target, goal.unit, locale);
    const ticks = [[0, '0'], [goal.target, targetText], [top, goal.measure === 'checks' ? String(top) : formatMeasure(goal.measure, top, goal.unit, locale)]];
    // A target near the baseline would print over the 0 mark; the target mark wins.
    const shownTicks = ticks.filter((_, index) => !(index === 0 && goal.target / top < 0.12));
    for (const [value, text] of shownTicks) {
      const tick = el(doc, 'span', 'stats-chart__tick', text);
      tick.style.setProperty('--share', share(value));
      axis.append(tick);
    }
    // The gutter mirrors the axis on the right, so the plot centers in the column; both fit the widest label.
    const gutter = el(doc, 'span', 'stats-chart__gutter', shownTicks.map(([, text]) => text).join('\n'));
    gutter.setAttribute('aria-hidden', 'true');
    plot = el(doc, 'div', 'stats-chart__plot');
    plot.setAttribute('role', 'group');
    plot.tabIndex = 0;
    const finished = stats.periods.filter((period) => period.outcome !== 'open');
    const completed = finished.filter((period) => period.outcome === 'completed').length;
    const open = stats.periods.length - finished.length;
    plot.setAttribute('aria-label', `${MEASURES[goal.measure]} per ${unit().one}, ${count(stats.periods.length, unit())}: ${completed} completed, ${finished.length - completed} failed, ${open} open. ${STRINGS.hint}`);
    ticks.forEach(([value], index) => {
      const line = el(doc, 'span', `stats-chart__line${index === 1 ? ' stats-chart__line--target' : ''}`);
      line.style.setProperty('--share', share(value));
      line.setAttribute('aria-hidden', 'true');
      plot.append(line);
    });
    const bars = el(doc, 'ol', 'stats-chart__bars');
    columns = stats.periods.map((period, index) => {
      const occurrence = data.byNumber.get(period.occurrence);
      const status = STATUS_OF[period.outcome];
      const bar = el(doc, 'li', 'stats-bar');
      bar.dataset.status = status;
      bar.style.setProperty('--share', share(period.progress ?? 0));
      bar.setAttribute('aria-label', `${periodText(occurrence).text}: ${words(goal, period.progress)}, ${period.outcome === 'open' ? 'still open' : OUTCOME_NAMES[status]}`);
      bar.append(el(doc, 'span', 'stats-bar__fill'));
      bar.addEventListener('mouseenter', () => showTip(index));
      bar.addEventListener('mouseleave', () => showTip(doc.activeElement === plot ? activeColumn : -1));
      bar.addEventListener('click', () => {
        activeColumn = index;
        showTip(index);
      });
      bars.append(bar);
      return { period, bar, goal, occurrence };
    });
    plot.append(bars);
    if (activeColumn < 0 || activeColumn >= columns.length) {
      activeColumn = columns.length - 1;
    }
    plot.addEventListener('focus', () => showTip(activeColumn));
    plot.addEventListener('blur', () => showTip(-1));
    plot.addEventListener('keydown', (event) => {
      const last = columns.length - 1;
      const next = { ArrowLeft: Math.max(0, activeColumn - 1), ArrowRight: Math.min(last, activeColumn + 1), Home: 0, End: last }[event.key];
      if (next !== undefined) {
        event.preventDefault();
        activeColumn = next;
        showTip(next);
      }
      else if (event.key === 'Escape' && shownTip !== -1) {
        event.preventDefault();
        event.stopPropagation();
        showTip(-1);
      }
      else if (event.key === 'Enter') {
        event.preventDefault();
        onOpenPeriod(columns[activeColumn].occurrence);
      }
    });
    // Date marks every few columns; each reaches the next mark, and the last reaches the end, so no label crowds its neighbor.
    let step = unit().step;
    while (stats.periods.length / step > MAX_MARKS) {
      step += unit().step;
    }
    const markAt = stats.periods.map((_, index) => index).filter((index) => index % step === 0 && stats.periods.length - index >= step);
    const marks = el(doc, 'ol', 'stats-chart__marks');
    marks.setAttribute('aria-hidden', 'true');
    markAt.forEach((index, at) => {
      const mark = el(doc, 'li', 'stats-chart__mark', shortDate(daysOf(columns[index].occurrence).first));
      mark.style.gridColumn = `${index + 1} / ${at + 1 < markAt.length ? markAt[at + 1] + 1 : -1}`;
      marks.append(mark);
    });
    const legend = el(doc, 'figcaption', 'stats-legend');
    const items = el(doc, 'ul', 'stats-legend__items');
    items.setAttribute('aria-label', STRINGS.key);
    for (const status of ['completed', 'failed', 'in-progress']) {
      const item = el(doc, 'li', 'stats-legend__item');
      const key = el(doc, 'span', 'stats-key');
      key.dataset.status = status;
      key.setAttribute('aria-hidden', 'true');
      item.append(key, OUTCOME_NAMES[status]);
      items.append(item);
    }
    const line = el(doc, 'li', 'stats-legend__item');
    const lineKey = el(doc, 'span', 'stats-key stats-key--line');
    lineKey.setAttribute('aria-hidden', 'true');
    line.append(lineKey, `${goal.direction === 'at-most' ? STRINGS.limit : STRINGS.target} ${goal.measure === 'checks' ? count(goal.target, { one: 'check', many: 'checks' }) : targetText}`);
    items.append(line);
    legend.append(items);
    figure.append(axis, plot, gutter, marks, legend);
    chartBody.replaceChildren(figure);
    if (stats.truncated) {
      chartBody.append(el(doc, 'p', 'stats__note', `Showing the latest ${stats.periods.length} ${unit().many}.`));
    }
    if (shownTip !== -1) {
      showTip(Math.min(shownTip, columns.length - 1));
    }
  }

  /** The goal of the stats, with the unit of the rules when the occurrences lack it. */
  function column0Goal(stats) {
    const goal = stats.goal;
    const named = ['amount', 'reading'].includes(goal.measure) ? (goal.unit ?? (rules()?.['goal-unit'] || '').trim()) || null : null;
    return { ...goal, unit: named };
  }

  /** Draw the table of the periods drawn, newest first. */
  function drawTable(stats) {
    const goal = column0Goal(stats);
    columns = [];
    plot = null;
    shownTip = -1;
    const table = el(doc, 'table', 'stats-table');
    const caption = el(doc, 'caption', 'visually-hidden',
      `${MEASURES[goal.measure]} per ${unit().one}, newest first; the ${goal.direction === 'at-most' ? 'limit' : 'target'} is ${goal.measure === 'checks' ? goal.target : formatMeasure(goal.measure, goal.target, goal.unit, locale)}`);
    const head = el(doc, 'thead');
    const headRow = el(doc, 'tr');
    for (const name of [`${unit().one[0].toUpperCase()}${unit().one.slice(1)}`, MEASURES[goal.measure], STRINGS.outcome]) {
      const cell = el(doc, 'th', '', name);
      cell.scope = 'col';
      headRow.append(cell);
    }
    head.append(headRow);
    const body = el(doc, 'tbody');
    for (const period of [...stats.periods].reverse()) {
      const occurrence = data.byNumber.get(period.occurrence);
      const row = el(doc, 'tr');
      const label = el(doc, 'th');
      label.scope = 'row';
      const when = periodText(occurrence);
      const link = el(doc, 'a', 'stats-table__period', when.text);
      link.href = `#/tasks/${taskId}`;
      link.title = when.title;
      link.addEventListener('click', (event) => {
        event.preventDefault();
        onOpenPeriod(occurrence);
      });
      label.append(link);
      const value = el(doc, 'td', '', words(goal, period.progress));
      const outcome = el(doc, 'td');
      outcome.append(outcomeOf(STATUS_OF[period.outcome]));
      row.append(label, value, outcome);
      body.append(row);
    }
    table.append(caption, head, body);
    chartBody.replaceChildren(table);
    if (stats.truncated) {
      chartBody.append(el(doc, 'p', 'stats__note', `Showing the latest ${stats.periods.length} ${unit().many}.`));
    }
  }

  /** Draw the range, tiles, chart or table, or the empty state, from the data read. */
  function draw() {
    const kind = unit();
    // A yearly task offers only All.
    const yearly = rules()?.['recurrence-unit'] === 'year';
    const options = yearly ? [['all', STRINGS.all]] : [['12', `12 ${kind.many}`], ['30', `30 ${kind.many}`], ['all', STRINGS.all]];
    const range = yearly ? 'all' : choices.range;
    rangeControl.show(options, String(range));
    chartTitle.textContent = `Progress by ${kind.one}`;
    viewControl.show([['chart', STRINGS.chart], ['table', STRINGS.table]], choices.view);
    if (!data) {
      // Loading: the tiles show a dash and the chart keeps its frame.
      rangeSection.hidden = false;
      emptySection.hidden = true;
      summarySection.hidden = false;
      chartSection.hidden = false;
      const list = el(doc, 'ul', 'stat-tiles');
      list.setAttribute('aria-label', STRINGS.summary);
      list.append(tile(STRINGS.completionRate, STRINGS.dash, ''), tile(STRINGS.currentStreak, STRINGS.dash, ''), tile(`Average a ${kind.one}`, STRINGS.dash, ''),
        tile(STRINGS.entries, STRINGS.dash, ''));
      summarySection.replaceChildren(list);
      chartBody.replaceChildren(el(doc, 'div', 'stats-chart'));
      return;
    }
    const stats = statsOf(data.occurrences, { now: now(), range, events: data.events });
    if (!stats.enough) {
      rangeSection.hidden = true;
      summarySection.hidden = true;
      chartSection.hidden = true;
      emptySection.hidden = false;
      summarySection.replaceChildren();
      chartBody.replaceChildren();
      columns = [];
      plot = null;
      const state = el(doc, 'div', 'empty-state');
      const open = stats.open ? data.byNumber.get(stats.open.occurrence) : null;
      const ends = open ? ` ${kind.current} ends on ${longDate(daysOf(open).last)}.` : '';
      state.append(spriteIcon(doc, 'stats', 'icon empty-state__icon'), el(doc, 'p', 'empty-state__title', STRINGS.emptyTitle),
        el(doc, 'p', 'empty-state__text', `Stats appear after two ${kind.many} have ended.${ends}`));
      emptySection.replaceChildren(state);
      return;
    }
    rangeSection.hidden = false;
    summarySection.hidden = false;
    chartSection.hidden = false;
    emptySection.hidden = true;
    const goal = column0Goal(stats);
    const reading = goal.measure === 'reading';
    const bound = `${goal.direction === 'at-most' ? STRINGS.limit : STRINGS.target} ${goal.measure === 'checks' ? count(goal.target, { one: 'check', many: 'checks' }) : formatMeasure(goal.measure, goal.target, goal.unit, locale)}`;
    const list = el(doc, 'ul', 'stat-tiles');
    list.setAttribute('aria-label', STRINGS.summary);
    list.append(
      tile(STRINGS.completionRate, `${Math.round(stats.rate * 100)}%`, `${stats.completed} of ${count(stats.finished, kind)}`),
      tile(STRINGS.currentStreak, count(stats.streak.current, kind), `${STRINGS.best}${count(stats.streak.best, kind)}`),
      reading
        ? tile(STRINGS.latest, stats.latest === null ? STRINGS.dash : words(goal, stats.latest), bound)
        : tile(`Average a ${kind.one}`, stats.average === null ? STRINGS.dash : meanWords(goal, stats.average), bound),
      tile(STRINGS.entries, String(stats.entries.count), `${stats.entries.perPeriod.toFixed(1)} a ${kind.one}`),
    );
    const note = el(doc, 'p', 'stats__note', `Rates and averages count finished ${kind.many}.${stats.open ? ` ${kind.current} is still open.` : ''}`);
    summarySection.replaceChildren(list, note);
    if (choices.view === 'table') {
      drawTable(stats);
    }
    else {
      drawChart(stats);
    }
  }

  /**
   * Read the occurrences and events of the task from the service, while connected.
   * @returns {Promise<[object[]|null, object[]|null]>} the replies, null for what the local stores have to give
   */
  const readServer = () => (connected()
    ? Promise.all([readServerOccurrences(api, taskId), readServerEvents(api, taskId)])
    : Promise.resolve([null, null]));

  /**
   * Complete the server replies with the local stores.
   * @param {[object[]|null, object[]|null]} replies the occurrences and events of the service
   * @returns {Promise<{occurrences: object[], events: object[], byNumber: Map<number, object>}>} the data
   */
  async function read([remoteOccurrences, remoteEvents]) {
    const [localOccurrences, localEvents] = await Promise.all([
      remoteOccurrences ? Promise.resolve([]) : store.occurrencesOfTask(taskId),
      remoteEvents || !store.eventsOfTask ? Promise.resolve([]) : store.eventsOfTask(taskId),
    ]);
    const byNumber = new Map([...(remoteOccurrences ?? localOccurrences)].map((item) => [item.occurrence, item]));
    const current = task()?.['current-occurrence'];
    if (current) {
      byNumber.set(current.occurrence, current);
    }
    return { occurrences: [...byNumber.values()], events: remoteEvents ?? localEvents, byNumber };
  }

  /**
   * Read the data and draw; a read that a newer one overtakes is dropped.
   * The first read waits at most `SERVER_WAIT` for the service, then shows local data until the reply arrives.
   * @param {number} mine the ticket of this read
   * @returns {Promise<void>} resolves once this read, or a newer one, has drawn
   */
  async function readAndDraw(mine) {
    try {
      let replies;
      if (data) {
        replies = await readServer();
      }
      else {
        replies = await within(readServer(), async (late) => {
          const next = await read(late);
          if (mine === ticket) {
            data = next;
            draw();
          }
        });
      }
      const next = await read(replies ?? [null, null]);
      // Until the first draw, a replaced read still draws, so repeated store changes cannot keep the stats blank.
      if (mine !== ticket && data) {
        return latest;
      }
      data = next;
    }
    catch (error) {
      console.error('Stats failed to load:', error);
      return undefined;
    }
    draw();
    return undefined;
  }

  /**
   * Show the loading frame before the first data, then read and draw.
   * @returns {Promise<void>} resolves once drawn
   */
  function load() {
    started = true;
    const mine = ++ticket;
    if (!data) {
      draw();
    }
    latest = readAndDraw(mine);
    return latest;
  }

  return {
    element,
    load,
    refresh: () => (started ? load() : Promise.resolve()),
  };
}
