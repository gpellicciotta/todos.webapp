// @vitest-environment happy-dom
import { readFileSync } from 'node:fs';
import { afterEach, expect, it, vi } from 'vitest';
import { importBackup, parseBackup, previewImport } from '../../src/js/core/backup.js';

const fixture = { ...JSON.parse(readFileSync('tests/fixtures/backup-v3.json', 'utf8')), 'format-version': 4 };
const store = {
  snapshot: async () => ({ lists: [], tasks: [], memberships: [], notes: [], events: [], occurrences: [] }),
  applyChanges: async (plan) => plan(await store.snapshot(), new Date()).result,
};
afterEach(() => localStorage.clear());

it('rejects unknown and invalid settings before importing', () => {
  expect(() => parseBackup(JSON.stringify({ ...fixture, settings: { 'todos.server-url': 'bad' } }))).toThrow('todos.server-url');
  expect(() => parseBackup(JSON.stringify({ ...fixture, settings: { 'todos.theme': 'purple' } }))).toThrow('todos.theme');
});

it('imports only selected settings and counts changes', async () => {
  const file = { ...fixture, settings: { 'todos.enter-adds': false, 'todos.food-catalogue': true, 'todos.theme': 'dark', 'todos.view.list.missing': {} } };
  const apply = vi.spyOn(store, 'applyChanges');
  localStorage.setItem('todos.lists.order', '["keep"]');
  expect((await previewImport(store, file, 'merge', { choice: 'settings' })).settings).toBe(3);
  await importBackup(store, file, 'merge', { choice: 'data' });
  expect(localStorage.getItem('todos.enter-adds')).toBeNull();
  apply.mockClear();
  await importBackup(store, file, 'merge', { choice: 'settings' });
  expect(apply).not.toHaveBeenCalled();
  expect(localStorage.getItem('todos.enter-adds')).toBe('false');
  expect(localStorage.getItem('todos.food-catalogue')).toBe('true');
  expect(localStorage.getItem('todos.theme')).toBe('dark');
  expect(localStorage.getItem('todos.lists.order')).toBe('["keep"]');
  expect(localStorage.getItem('todos.view.list.missing')).toBeNull();
  expect((await previewImport(store, file, 'merge', { choice: 'settings' })).settings).toBe(0);
  expect(JSON.parse(localStorage.getItem('todos.settings.pending'))).toContain('todos.enter-adds');
  expect(JSON.parse(localStorage.getItem('todos.settings.pending'))).toContain('todos.food-catalogue');
  apply.mockRestore();
});

it('imports data and settings together and skips unavailable choices', async () => {
  const file = { ...fixture, settings: { 'todos.enter-adds': false } };
  const apply = vi.spyOn(store, 'applyChanges');
  const result = await importBackup(store, file, 'merge', { choice: 'both' });
  expect(apply).toHaveBeenCalledOnce();
  expect(result.added).toBeGreaterThan(0);
  expect(result.settings).toBe(1);
  expect(localStorage.getItem('todos.enter-adds')).toBe('false');
  apply.mockRestore();
  await expect(importBackup(store, { ...fixture, settings: undefined }, 'merge', { choice: 'settings' })).rejects.toThrow('choice');
});

it('rejects invalid foods and preserves legacy files without settings', () => {
  expect(() => parseBackup(JSON.stringify({ ...fixture, settings: { 'todos.food.1': { name: '' } } }))).toThrow('todos.food.1');
  for (const version of [1, 2, 3]) {
    const old = readFileSync(`tests/fixtures/backup-v${version}.json`, 'utf8');
    expect(parseBackup(old).settings).toBeUndefined();
  }
});

it('validates and imports daily email digest and account timezone settings', async () => {
  expect(() => parseBackup(JSON.stringify({ ...fixture, settings: { 'todos.daily-digest': { enabled: true, time: '25:00' } } }))).toThrow('todos.daily-digest');
  expect(() => parseBackup(JSON.stringify({ ...fixture, settings: { timezone: 'Mars/Olympus' } }))).toThrow('timezone');
  const file = { ...fixture, settings: { 'todos.daily-digest': { enabled: true, time: '08:15' }, timezone: 'Europe/Brussels' } };
  expect((await previewImport(store, file, 'merge', { choice: 'settings' })).settings).toBe(2);
  await importBackup(store, file, 'merge', { choice: 'settings' });
  expect(JSON.parse(localStorage.getItem('todos.daily-digest'))).toEqual({ enabled: true, time: '08:15' });
  expect(JSON.parse(localStorage.getItem('timezone'))).toBe('Europe/Brussels');
  expect(JSON.parse(localStorage.getItem('todos.settings.pending'))).toEqual(expect.arrayContaining(['todos.daily-digest', 'timezone']));
});
