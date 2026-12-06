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
  'task-editor-notes', 'task-editor-configuration', 'task-editor-history', 'task-editor-header', 'row-clicks', 'quick-entry', 'foods', 'list-editor', 'recycle-bin', 'settings',
  'help', 'sync-log', 'connect', 'import', 'nav-rail',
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

  it('specifies the Lists search and add bar without a floating action', () => {
    expect(page()).toContain('Search or add a list');
    expect(page()).not.toContain('const FAB =');
    expect(page()).toContain("state('taken', 'Taken name')");
  });

  it('defines close controls only for the five utility view types', () => {
    for (const name of ['Close Settings', 'Close Help', 'Close the recycle bin', 'Close the inbox', 'Close the sync log']) {
      expect(page()).toContain(name);
    }
    expect(page()).toContain('data-wf-go="all-tasks"');
  });

  it('includes the ended and empty-list visibility choices', () => {
    expect(page()).toContain('Show ended');
    expect(page().match(/Hide lists without open tasks/g).length).toBeGreaterThanOrEqual(2);
    expect(page()).toContain('1 list hidden');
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

  it('replaces the drawn images, which no longer exist or get linked', () => {
    expect(existsSync(new URL('scripts/draw-wireframes.py', root))).toBe(false);
    const images = fileURLToPath(new URL('docs/img/ui/', root));
    expect(existsSync(images) ? readdirSync(images) : []).toEqual([]);
    for (const doc of SPEC_DOCS) {
      expect(text(doc), doc).not.toMatch(/img\/ui\/|draw-wireframes/);
    }
  });
});
