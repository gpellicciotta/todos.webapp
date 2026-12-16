import { describe, expect, it } from 'vitest';
import { parseQuickAdd } from '../../src/js/core/quick-add.js';
import { voiceToQuickAdd } from '../../src/js/core/voice-tags.js';

// Monday, November 16, 2026, at 10:00 local time.
const NOW = new Date(2026, 10, 16, 10, 0);
const HOME = { id: 'home', name: 'Home' };
const WORK = { id: 'work', name: 'Work' };
const CAFE = { id: 'cafe', name: 'Café' };
const DEPOT = { id: 'depot', name: 'Home Depot' };
const SHARED = { id: 'shared', name: 'Shared', role: 'viewer' };
const TEAM = { id: 'team', name: 'Team', role: 'task-editor' };
const TAX = { id: 'tax', name: 'due: tax' };
const BRACKET = { id: 'bracket', name: 'A]B' };
const DUE_BILLS = { id: 'bills', name: 'Due bills' };
const LISTS = [HOME, WORK, CAFE, DEPOT, SHARED, TEAM, TAX, BRACKET, DUE_BILLS];

/**
 * Convert spoken text with the fixed clock, lists, and US English by default.
 * @param {string} text the spoken text
 * @param {object} [options] overrides
 * @returns {string} the converted text
 */
function convert(text, options = {}) {
  return voiceToQuickAdd(text, { language: 'en-US', lists: LISTS, now: NOW, ...options });
}

describe('voiceToQuickAdd', () => {
  describe('specification examples', () => {
    it('converts every example from the specification and parses cleanly', () => {
      const first = convert('Water plants list home due tomorrow at 9 a.m.');
      expect(first).toBe('Water plants [Home] [due: tomorrow 9am]');
      expect(parseQuickAdd(first, { now: NOW, lists: LISTS })).toMatchObject({
        description: 'Water plants',
        due: new Date(2026, 10, 17, 9, 0).toISOString(),
        lists: [HOME],
        recurrence: null,
        warnings: [],
      });

      const second = convert('Take out the trash repeat weekly');
      expect(second).toBe('Take out the trash [repeat: weekly]');
      expect(parseQuickAdd(second, { now: NOW, lists: LISTS })).toMatchObject({
        description: 'Take out the trash',
        due: null,
        lists: [],
        recurrence: { unit: 'week', interval: 1, startDate: null, endDate: null, endCount: null },
        warnings: [],
      });

      expect(convert('Pay the amount due')).toBe('Pay the amount due');
      expect(convert('Check the list of invoices')).toBe('Check the list of invoices');
    });
  });

  describe('language gating', () => {
    it('applies for English language codes regardless of region or case', () => {
      for (const language of ['en', 'en-US', 'en-GB', 'EN-au']) {
        expect(convert('Take out the trash repeat weekly', { language })).toBe('Take out the trash [repeat: weekly]');
      }
    });

    it('keeps plain dictation for non-English or missing languages', () => {
      for (const language of ['nl-BE', 'nl-NL', 'fr-FR', 'de-DE', 'it-IT', 'es-ES', '', undefined]) {
        expect(convert('Water plants list home due tomorrow at 9 a.m.', { language }))
          .toBe('Water plants list home due tomorrow at 9 a.m.');
      }
    });
  });

  describe('normalization and punctuation', () => {
    it('normalizes a.m. and p.m. with or without dots, spaces, or minutes, and drops at', () => {
      expect(convert('Call mom due tomorrow at 9 a.m')).toBe('Call mom [due: tomorrow 9am]');
      expect(convert('Call mom due tomorrow at 9:30 p.m.')).toBe('Call mom [due: tomorrow 9:30pm]');
      expect(convert('Call mom due friday at 6 PM')).toBe('Call mom [due: friday 6pm]');
      expect(convert('Call mom due at 18:00')).toBe('Call mom [due: 18:00]');
      expect(convert('Call mom due at 9 a.m. tomorrow')).toBe('Call mom [due: 9am tomorrow]');
      expect(convert('Call mom due 2026-12-24')).toBe('Call mom [due: 2026-12-24]');
    });

    it('reads number words one to twelve in due and repeat clauses', () => {
      expect(convert('Call mom due tomorrow at nine a.m.')).toBe('Call mom [due: tomorrow 9am]');
      expect(convert('Lunch due friday at twelve p.m.')).toBe('Lunch [due: friday 12pm]');
      expect(convert('Water plants repeat every two weeks')).toBe('Water plants [repeat: every 2 weeks]');
      expect(convert('Pay rent repeat monthly for twelve times')).toBe('Pay rent [repeat: monthly for 12 times]');
      expect(convert('Stretch repeat every three days for one time')).toBe('Stretch [repeat: every 3 days for 1 time]');
    });

    it('ignores commas and periods around clauses', () => {
      expect(convert('Water plants, list home, due tomorrow at 9 a.m.')).toBe('Water plants [Home] [due: tomorrow 9am]');
      expect(convert('Water plants. List home. Due tomorrow at 9 a.m.')).toBe('Water plants [Home] [due: tomorrow 9am]');
      expect(convert('Take out the trash, repeat every two weeks.')).toBe('Take out the trash [repeat: every 2 weeks]');
      expect(convert('Buy milk, due tomorrow, at 6 p.m.')).toBe('Buy milk [due: tomorrow 6pm]');
    });
  });

  describe('lists and permissions', () => {
    it('matches addable lists ignoring case, accents, and spaces, and allows multiple lists', () => {
      expect(convert('Buy beans list cafe')).toBe('Buy beans [Café]');
      expect(convert('Buy paint list home depot')).toBe('Buy paint [Home Depot]');
      expect(convert('Review deck list team list work')).toBe('Review deck [Team] [Work]');
      expect(convert('Pay invoice list due bills')).toBe('Pay invoice [Due bills]');
    });

    it('leaves viewer-only and unknown lists as spoken words', () => {
      expect(convert('Buy milk list shared')).toBe('Buy milk list shared');
      expect(convert('Buy milk list shared due tomorrow')).toBe('Buy milk list shared [due: tomorrow]');
      expect(convert('Buy milk list garage')).toBe('Buy milk list garage');
    });

    it('uses list: prefix for keyword-prefixed list names and escapes closing brackets', () => {
      const tax = convert('File forms list due: tax');
      expect(tax).toBe('File forms [list: due: tax]');
      expect(parseQuickAdd(tax, { now: NOW, lists: LISTS })).toMatchObject({ description: 'File forms', lists: [TAX], warnings: [] });

      const bracket = convert('Fix hinge list a]b');
      expect(bracket).toBe('Fix hinge [A\\]B]');
      expect(parseQuickAdd(bracket, { now: NOW, lists: LISTS })).toMatchObject({ description: 'Fix hinge', lists: [BRACKET], warnings: [] });
    });
  });

  describe('unreadable clauses, conflicts, and base text', () => {
    it('keeps unreadable clauses and words containing keywords as spoken words', () => {
      expect(convert('Buy milk due soon')).toBe('Buy milk due soon');
      expect(convert('Buy milk due tomorrow at')).toBe('Buy milk due tomorrow at');
      expect(convert('Buy milk repeat sometimes')).toBe('Buy milk repeat sometimes');
      expect(convert('Buy milk list home due soon')).toBe('Buy milk list home due soon');
      expect(convert('Buy milk due soon list home')).toBe('Buy milk due soon [Home]');
      expect(convert('Update playlist home')).toBe('Update playlist home');
      expect(convert('Check past-due tomorrow')).toBe('Check past-due tomorrow');
    });

    it('avoids creating conflicting due and repeat tags', () => {
      const dueLast = convert('Water plants repeat weekly due tomorrow');
      expect(dueLast).toBe('Water plants repeat weekly [due: tomorrow]');
      expect(parseQuickAdd(dueLast, { now: NOW, lists: LISTS }).warnings).toEqual([]);

      const repeatLast = convert('Water plants due tomorrow repeat weekly');
      expect(repeatLast).toBe('Water plants due tomorrow [repeat: weekly]');
      expect(parseQuickAdd(repeatLast, { now: NOW, lists: LISTS }).warnings).toEqual([]);
    });

    it('keeps tag-only utterances as spoken words when there is no description, and converts them after existing field text', () => {
      expect(convert('due tomorrow')).toBe('due tomorrow');
      expect(convert('list home')).toBe('list home');
      expect(convert('repeat weekly')).toBe('repeat weekly');

      expect(convert('due tomorrow at 9 a.m.', { base: 'Water plants' })).toBe('[due: tomorrow 9am]');
      expect(convert('list home', { base: 'Water plants' })).toBe('[Home]');
      expect(convert('due tomorrow', { base: 'Water plants [repeat: weekly]' })).toBe('due tomorrow');
    });
  });
});
