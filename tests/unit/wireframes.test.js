import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { iconBlock, replaceIconBlock } from '../../scripts/sync-wireframe-icons.mjs';

// The wireframe page, docs/design/ui-wireframes.html: static rules that keep it faithful, offline, and linked.

const root = new URL('../../', import.meta.url);
const text = (path) => readFileSync(new URL(path, root), 'utf8').replaceAll('\r\n', '\n');
const PAGE = 'docs/design/ui-wireframes.html';
const SCREENS = [
  'first-launch', 'all-tasks', 'user-menu', 'inbox', 'broadcast-banners', 'list', 'view-options', 'lists', 'lists-many', 'lists-find', 'task-editor',
  'task-editor-notes', 'task-editor-configuration', 'task-editor-history', 'task-editor-header', 'row-clicks', 'quick-entry', 'foods', 'list-editor', 'recycle-bin', 'stats', 'settings',
  'help', 'sync-log', 'connect', 'invitation', 'import', 'nav-rail', 'loading-skeletons',
];
const SPEC_DOCS = ['docs/specs/ui-design.md', 'docs/devops.md', 'docs/index.md', 'docs/requirements.md'];

describe('the UI wireframe page', () => {
  const page = () => text(PAGE);

  it('specifies row clicks and measure-specific quick entry', () => {
    const html = page();
    expect(html).toContain("id: 'row-clicks'");
    expect(html).toContain("id: 'quick-entry'");
    for (const state of ['list', 'logged', 'unchecked']) {
      expect(html).toContain(`state('${state}',`);
    }
    for (const state of ['times', 'time', 'time-empty', 'amount', 'food', 'food-search', 'food-amount', 'reading', 'edit-inline']) {
      expect(html).toContain(`state('${state}',`);
    }
    const quickStart = html.indexOf('/* ---------- Quick entry ---------- */');
    const quickEnd = html.indexOf('const ENTRY_CSS =');
    const quickBlock = html.slice(quickStart, quickEnd);
    expect(quickBlock).not.toContain('Count it');
    expect(quickBlock).not.toContain('When');
    expect(quickBlock).toContain('250 kcal as a plain amount');
    expect(quickBlock).toContain('Date and Counts as one: in Status');

    const foodStart = quickBlock.indexOf('function foodQuick(');
    const foodEnd = quickBlock.indexOf('const commentPart =');
    const foodBlock = quickBlock.slice(foodStart, foodEnd);
    expect(foodBlock.match(/role="combobox"/g)).toHaveLength(1);
    expect(foodBlock).toContain('Quantity');
    expect(foodBlock).toContain('qe-sum');
    expect(foodBlock).not.toContain('Comment');
  });

  it('specifies Status period navigation, Add entry with When and count checkbox, and no Total line', () => {
    const html = page();
    for (const state of ['today', 'adding', 'editing', 'yesterday', 'verdict', 'select', 'week', 'time-only', 'edit-run', 'edit-gone', 'edit-legacy', 'actions']) {
      expect(html).toContain(`state('${state}',`);
    }
    const statusStart = html.indexOf('function statusTab(');
    const statusEnd = html.indexOf('function hiddenLabelArea(');
    const statusBlock = html.slice(statusStart, statusEnd);
    expect(html).toContain('function periodNav(');
    expect(html).toContain('Previous period');
    expect(html).toContain('Next period');
    expect(statusBlock).toContain('Today, Tue 17 Nov');
    expect(statusBlock).toContain('Mon 16 Nov');
    expect(statusBlock).toContain('This week, 16 – 22 Nov');
    expect(statusBlock).toContain('9 – 15 Nov');
    expect(statusBlock).toContain('Add entry');
    expect(statusBlock).toContain('Add entry on 9 – 15 Nov');
    expect(statusBlock).toContain('whenPart(');
    expect(html).toContain('whenPart(whenText, action)');
    expect(statusBlock).toContain("whenPart('Now', logButton())");
    expect(statusBlock).toContain("whenPart('Sun 15 Nov, 12:00', logButton(true))");
    expect(statusBlock).toContain('Counts as done');
    expect(statusBlock).toContain('Counts as one');
    expect(statusBlock).not.toContain('Total:');
    expect(html).not.toContain('From food catalogue');
    expect(html).not.toContain('Check & Log');
  });

  it('specifies verdict warning, Status actions without a stepper, food edge edits, and History Edit entries', () => {
    const html = page();
    expect(html).toContain('Saving changes Mon 16 Nov from Failed to Completed: 1,540 of max 1,600 kcal.');
    expect(html).toContain('Mark started');
    expect(html).toContain('Check off');
    expect(html).toContain('Mark not done');
    expect(html).toContain('Log one');
    expect(html).not.toContain('task-editor__stepper');
    expect(html).not.toContain("button('Check off previous period'");
    expect(html).not.toContain("button('Mark completed'");
    expect(html).toContain('No longer in the catalogue: the quantity uses the stored 230 kcal per piece.');
    expect(html).toContain("plain: '2282'");
    expect(html).toContain('Remove 2 entries');

    const historyStart = html.indexOf('function historyTab(');
    const historyEnd = html.indexOf('function calendarFeed(');
    const historyBlock = html.slice(historyStart, historyEnd);
    expect(historyBlock).toContain('Edit entries');
  });

  it('specifies the Lists search and add bar without a floating action', () => {
    expect(page()).toContain('Search or add a list');
    expect(page()).not.toContain('const FAB =');
    expect(page()).toContain("state('taken', 'Taken name')");
  });

  it('defines close controls only for the six utility view types', () => {
    for (const name of ['Close Settings', 'Close Help', 'Close the recycle bin', 'Close the inbox', 'Close the sync log', 'Close Stats', 'Close the invitation']) {
      expect(page()).toContain(name);
    }
    expect(page()).toContain('data-wf-go="all-tasks"');
  });

  it('includes the ended and empty-list visibility choices', () => {
    expect(page()).toContain('Show ended');
    expect(page().match(/Hide lists without open tasks/g).length).toBeGreaterThanOrEqual(2);
    expect(page()).toContain('1 list hidden');
  });

  it('specifies Stats of recurring tasks: tiles, a chart and a table, an overview, and the requirements behind them', () => {
    const html = page();
    for (const state of ['task', 'daily', 'tooltip', 'table', 'new', 'empty']) {
      expect(html).toContain(`state('${state}',`);
    }
    for (const label of ['Completion rate', 'Current streak', 'Entries', 'Not enough history yet.', 'No recurring tasks.', 'Close Stats']) {
      expect(html).toContain(label);
    }
    for (let number = 1; number <= 6; number += 1) {
      expect(text('docs/requirements.md'), `STAT-${number} is required`).toContain(`- STAT-${number}:`);
      expect(text('docs/specs/ui-design.md'), `STAT-${number} is cited`).toContain(`STAT-${number}`);
    }
  });

  it('specifies the compact People with access row, its edit and stop-sharing states, and requirement SHR-9', () => {
    const html = page();
    const start = html.indexOf("id: 'list-editor'");
    const block = html.slice(start, html.indexOf('render: listEditor', start));
    for (const state of ['shared', 'editing', 'confirming', 'long-email']) {
      expect(block, `list-editor state ${state}`).toContain(`state('${state}',`);
    }
    const row = html.slice(html.indexOf('function listEditor('), html.indexOf('function viewOptions('));
    for (const label of ['Edit role of', 'Stop sharing with', 'Cancel the change of', 'Save the role of', 'Cancel the invitation of']) {
      expect(row, label).toContain(label);
    }
    expect(row).toContain('inline-confirm');
    expect(row).not.toContain("button('Stop sharing', 'button--secondary'");
    expect(row).not.toContain("button('Cancel invitation'");
    expect(text('docs/requirements.md')).toMatch(/^- SHR-9: .*role.*Save/m);
    expect(text('docs/specs/ui-design.md')).toContain('SHR-9');
  });

  it('specifies the Calendar day grouping in All tasks and the view options, and requirement VO-17', () => {
    const html = page();
    const tasks = html.slice(html.indexOf("id: 'all-tasks'"), html.indexOf("id: 'user-menu'"));
    for (const id of ['calendar-day', 'calendar-collapsed', 'calendar-past', 'calendar-empty']) {
      expect(tasks, `all-tasks state ${id}`).toContain(`state('${id}',`);
    }
    const options = html.slice(html.indexOf("id: 'view-options'"), html.indexOf("id: 'lists'"));
    expect(options).toContain("state('calendar-day',");
    const view = html.slice(html.indexOf('function viewOptions('), html.indexOf('/* ---------- Pages'));
    expect(view).toContain("'Due date', 'Calendar day', 'Status'");
    expect(html).toContain('Grouped by Calendar day ·');
    const days = html.slice(html.indexOf('function calendarGroups('), html.indexOf('function viewOptions('));
    for (const name of ['Overdue', 'Earlier', 'Today', 'Tomorrow', 'Fri 20 Nov', 'Mon 4 Jan 2027', 'No due date', 'Yesterday']) {
      expect(days, name).toContain(name);
    }
    expect(html).toContain('data-today');
    expect(html).toContain('const CALENDAR_CSS');
    const requirements = text('docs/requirements.md');
    const vo17 = requirements.match(/^- VO-17: (?:.*\n(?= ))*.*$/m)?.[0] ?? '';
    expect(vo17).toMatch(/Calendar day/);
    expect(vo17).toMatch(/one group per day/);
    expect(vo17).toMatch(/No due date/);
    expect(vo17).toMatch(/Sort by/);
    expect(requirements).toMatch(/^- VO-9: .*calendar day/m);
    expect(requirements).toMatch(/^- LV-11: .*calendar day/m);
    expect(text('docs/specs/ui-design.md')).toContain('VO-17');
    expect(text('docs/specs/ui-design.md')).toContain('Calendar day');
  });

  it('draws four editor tabs, a Stats button beside Refresh in History, and one way out of a task\'s stats (STAT-1)', () => {
    const html = page();
    expect(html).toContain("const TABS = [['Status', 'task-editor'], ['Notes', 'task-editor-notes'], ['Configuration', 'task-editor-configuration'], ['History', 'task-editor-history']];");
    expect(html).not.toContain('task-editor-stats');
    const historyBlock = html.slice(html.indexOf('function historyTab('), html.indexOf('function historyTab(') + 4000);
    expect(historyBlock).not.toContain('History and stats');
    expect(historyBlock).toContain('data-wf-go="stats/task"');
    expect(historyBlock).toContain("button('Refresh', 'button--secondary')");
    const statsBlock = html.slice(html.indexOf('function statsView('), html.indexOf('function calendarFeed('));
    expect(statsBlock).not.toContain('All recurring tasks');
    expect(statsBlock).not.toContain('Open task');
    expect(html).toContain('Back to Stats');
  });

  it('specifies the add bar microphone: idle, listening, and result states, with proposal-only styles (T0418)', () => {
    const html = page();
    const tasks = html.slice(html.indexOf("id: 'all-tasks'"), html.indexOf("id: 'user-menu'"));
    for (const id of ['mic-idle', 'mic-listening', 'mic-result']) {
      expect(tasks, `all-tasks state ${id}`).toContain(`state('${id}',`);
    }
    expect(html).toContain('const VOICE_CSS');
    expect(html).toContain('Start voice input');
    expect(html).toContain('Stop voice input');
    expect(html).toContain('add-bar__mic');
    expect(text('docs/specs/ui-design.md')).toContain('VOI-9');
    for (const number of [9, 10, 11, 12]) {
      expect(text('docs/requirements.md'), `VOI-${number} is required`).toContain(`- VOI-${number}:`);
    }
  });

  it('lists every screen once, with an anchor that specifications can link to', () => {
    const ids = [...page().matchAll(/<li id="([a-z0-9-]+)"><a href="#\1">/g)].map((match) => match[1]);
    expect(ids).toEqual(SCREENS);
  });

  it('previews with the real stylesheet of the app, and loads nothing from the network', () => {
    expect(page()).toContain('../../src/css/style.css');
    expect(existsSync(new URL('src/css/style.css', root))).toBe(true);
    expect(page()).not.toMatch(/<(?:link|script|img|iframe)\b[^>]*\b(?:src|href)=["'](?:https?:)?\/\//i);
    expect(page()).not.toMatch(/url\(\s*["']?(?:https?:)?\/\/|@import/i);
  });

  it('works when opened as a file, with classic scripts and inline icons', () => {
    expect(page()).not.toMatch(/type=["']module["']/);
    expect(page()).not.toMatch(/icons\.svg#/);
  });

  it('holds the icons of the app and of its look, as the sprites draw them', () => {
    const expected = iconBlock(text('src/img/icons.svg'), text('src/vendor/design/looks/neutral/icons.svg'));
    expect(page(), 'run `node scripts/sync-wireframe-icons.mjs`').toContain(expected);
    expect(replaceIconBlock(page(), expected)).toBe(page());
  });

  it('marks its data as examples, with only example addresses', () => {
    expect(page()).toContain('Example data');
    const addresses = [...page().matchAll(/[\w.+-]+@[\w-]+\.[\w.]+/g)].map((match) => match[0]);
    expect(addresses.filter((address) => !/@example\.(com|org)$/.test(address))).toEqual([]);
  });

  it('is the target of every wireframe link in the docs, each to a screen that exists', () => {
    const anchors = SPEC_DOCS.flatMap((doc) => [...text(doc).matchAll(/ui-wireframes\.html(?:#([a-z0-9-]+))?\)/g)].map((match) => match[1]));
    expect(anchors.filter(Boolean).filter((anchor) => !SCREENS.includes(anchor))).toEqual([]);
    expect(SCREENS.filter((screen) => !text('docs/specs/ui-design.md').includes(`ui-wireframes.html#${screen})`))).toEqual([]);
    expect(text('docs/index.md')).toContain('(design/ui-wireframes.html)');
  });

  it('draws the recycle bin selection, its bulk bar, and each task status and lists', () => {
    const html = page();
    const start = html.indexOf('function recycleBin(o) {');
    const block = html.slice(start, html.indexOf('function settings(o) {'));
    for (const state of ['selected', 'selected-confirm']) {
      expect(html).toContain(`state('${state}',`);
    }
    expect(block).toContain('Select all');
    expect(block).toContain('bin-row__select');
    expect(block).toContain('1 selected');
    expect(block).toContain('Restore 1');
    expect(block).toContain('Delete 1 permanently');
    expect(block).toContain('To do · In: Home,');
    expect(block).toContain('Completed · In no list');
    expect(block).toContain('In the recycle bin');
    expect(block).toContain("label: 'Recycle bin actions'");
    expect(block).toContain("['Empty recycle bin', 'recycle-bin/confirm'");
    expect(block).not.toContain("button('Empty recycle bin'");
    expect(html).toContain("state('menu', 'Actions menu')");
    expect(text('docs/specs/ui-design.md')).toContain('BIN-11');
    expect(text('docs/requirements.md')).toContain('BIN-10:');
  });

  it('replaces the drawn images, which no longer exist or get linked', () => {
    expect(existsSync(new URL('scripts/draw-wireframes.py', root))).toBe(false);
    const images = fileURLToPath(new URL('docs/img/ui/', root));
    expect(existsSync(images) ? readdirSync(images) : []).toEqual([]);
    for (const doc of SPEC_DOCS) {
      expect(text(doc), doc).not.toMatch(/img\/ui\/|draw-wireframes/);
    }
  });
});
