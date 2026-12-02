// @vitest-environment happy-dom
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { mountCalendarFeed } from '../../src/js/views/calendar-feed.js';
import { mountListEditor } from '../../src/js/views/list-editor.js';

describe('calendar feeds', () => {
  let parent;
  let feeds;
  let api;
  let sync;
  let listener;
  let toaster;

  beforeEach(() => {
    document.body.innerHTML = '<div id="feed"></div>';
    parent = document.querySelector('#feed');
    feeds = [];
    toaster = { show: vi.fn() };
    sync = { state: () => ({ status: sync.status }), status: 'synced', subscribe: (fn) => {
      listener = fn; return () => {}; 
    } };
    api = { send: vi.fn(async (method, path, options = {}) => {
      if (method === 'GET') {
        return { status: 200, ok: true, body: feeds };
      }
      if (method === 'DELETE') {
        feeds = []; return { status: 204, ok: true }; 
      }
      const feed = { id: 'one', 'list-id': options.body?.['list-id'] ?? null, url: path.endsWith('/rotate') ? 'https://example.test/new.ics' : 'https://example.test/feed.ics' };
      feeds = [feed];
      return { status: 200, ok: true, body: feed };
    }) };
  });

  it('links local users to Connect', () => {
    mountCalendarFeed(parent, { session: { state: () => 'local' } });
    expect(parent.querySelector('a').getAttribute('href')).toBe('#/connect');
  });

  it('creates a feed and focuses its URL', async () => {
    const view = mountCalendarFeed(parent, { session: { state: () => 'connected' }, api, sync, toaster });
    await view.idle();
    parent.querySelector('button').click();
    await view.idle();
    expect(parent.querySelector('input').value).toBe('https://example.test/feed.ics');
    expect(document.activeElement).toBe(parent.querySelector('input'));
    expect(api.send).toHaveBeenCalledWith('POST', '/api/calendar-feeds', { body: { 'list-id': null } });
  });

  it('copies an existing URL and disables mutations offline', async () => {
    feeds = [{ id: 'one', 'list-id': 'list', url: 'https://example.test/feed.ics' }];
    const writeText = vi.fn().mockResolvedValue();
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } });
    const view = mountCalendarFeed(parent, { listId: 'list', session: { state: () => 'connected' }, api, sync, toaster });
    await view.idle();
    sync.status = 'offline'; listener();
    const buttons = [...parent.querySelectorAll('button')];
    expect(buttons.map((button) => button.disabled)).toEqual([false, true, true]);
    buttons[0].click();
    await view.idle();
    expect(writeText).toHaveBeenCalledWith('https://example.test/feed.ics');
    expect(toaster.show).toHaveBeenCalledWith('Calendar link copied.');
  });

  it('confirms reset and removal before changing the feed', async () => {
    feeds = [{ id: 'one', 'list-id': null, url: 'https://example.test/feed.ics' }];
    const view = mountCalendarFeed(parent, { session: { state: () => 'connected' }, api, sync, toaster });
    await view.idle();
    [...parent.querySelectorAll('button')].find((button) => button.textContent === 'Reset link').click();
    expect(api.send).toHaveBeenCalledTimes(1);
    parent.querySelector('dialog [data-dialog-close="cancel"]').click();
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(api.send).toHaveBeenCalledTimes(1);
    [...parent.querySelectorAll('button')].find((button) => button.textContent === 'Reset link').click();
    parent.querySelector('dialog [data-dialog-close="confirm"]').click();
    await new Promise((resolve) => setTimeout(resolve, 0));
    await view.idle();
    expect(parent.querySelector('input').value).toBe('https://example.test/new.ics');
    [...parent.querySelectorAll('button')].find((button) => button.textContent === 'Remove link').click();
    parent.querySelector('dialog [data-dialog-close="confirm"]').click();
    await new Promise((resolve) => setTimeout(resolve, 0));
    await view.idle();
    expect(parent.textContent).toContain('Create calendar link');
  });

  it.each(['viewer', 'task-editor', 'editor', 'owner'])('shows saved list feeds to %s', async (role) => {
    const list = { id: 'list', role, name: 'Home', description: '', 'creation-time': '2026-01-01T00:00:00Z' };
    const panel = { body: parent, document, setTitle: vi.fn() };
    const store = { getList: async () => list, subscribe: () => () => {} };
    const editor = mountListEditor(panel, { params: { listId: 'list' } }, { store, toaster, navigate: vi.fn(), session: { state: () => 'local' } });
    await editor.idle();
    expect(parent.querySelector('[data-section="calendar-feed"]').hidden).toBe(false);
    editor.destroy();
  });

  it('hides the calendar section for a new list', async () => {
    const panel = { body: parent, document, setTitle: vi.fn() };
    const store = { subscribe: () => () => {}, listLists: async () => [] };
    const editor = mountListEditor(panel, { params: {} }, { store, toaster, navigate: vi.fn() });
    await editor.idle();
    expect(parent.querySelector('[data-section="calendar-feed"]').hidden).toBe(true);
    editor.destroy();
  });
});
