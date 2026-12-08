import { describe, expect, it } from 'vitest';
import { describeQuickAdd, listQueryAt, parseQuickAdd, tagAt } from '../../src/js/core/quick-add.js';

describe('listQueryAt', () => {
  it('finds an unclosed unescaped bracket at the caret', () => {
    expect(listQueryAt('Fix [de', 7)).toEqual({ start: 4, query: 'de' });
    expect(listQueryAt('Fix \\[de', 8)).toBeNull();
    expect(listQueryAt('Fix [Home] x', 12)).toBeNull();
    expect(listQueryAt('[a\\]b', 5)).toEqual({ start: 0, query: 'a]b' });
    expect(listQueryAt('[Home]', 3)).toEqual({ start: 0, query: 'Ho' });
    expect(listQueryAt('[Home]', 0)).toBeNull();
  });
});

describe('tagAt', () => {
  it('returns the query without a keyword for a plain name', () => {
    expect(tagAt('Fix [de', 7)).toEqual({ start: 4, query: 'de', keyword: null, value: 'de' });
    expect(tagAt('Fix [', 5)).toEqual({ start: 4, query: '', keyword: null, value: '' });
  });

  it('splits a keyword, ignoring case and spaces around the colon', () => {
    expect(tagAt('Fix [due: tom', 13)).toEqual({ start: 4, query: 'due: tom', keyword: 'due', value: 'tom' });
    expect(tagAt('Fix [Repeat :every 2', 20)).toMatchObject({ keyword: 'repeat', value: 'every 2' });
    expect(tagAt('Fix [list:  Ho', 14)).toMatchObject({ keyword: 'list', value: 'Ho' });
    expect(tagAt('Fix [due:', 9)).toMatchObject({ keyword: 'due', value: '' });
  });

  it('treats an unknown word before a colon as part of a plain name', () => {
    expect(tagAt('Fix [dev: ai', 12)).toMatchObject({ keyword: null, value: 'dev: ai' });
    expect(tagAt('Fix [due', 8)).toMatchObject({ keyword: null, value: 'due' });
  });

  it('returns null outside an unclosed bracket', () => {
    expect(tagAt('Fix [due: today] x', 18)).toBeNull();
    expect(tagAt('Fix \\[due: today', 16)).toBeNull();
    expect(tagAt('Fix', 3)).toBeNull();
  });
});

// Monday, November 16, 2026, at 10:00 local time.
const NOW = new Date(2026, 10, 16, 10, 0);
const HOME = { id: 'home', name: 'Home' };
const WORK = { id: 'work', name: 'Work' };
const CAFE = { id: 'cafe', name: 'Café' };
const DEPOT = { id: 'depot', name: 'Home Depot' };
const SHARED = { id: 'shared', name: 'Shared', role: 'viewer' };
const EDITABLE = { id: 'team', name: 'Team', role: 'task-editor' };
const TAX = { id: 'tax', name: 'due: tax' };
const LISTS = [HOME, WORK, CAFE, DEPOT, SHARED, EDITABLE, TAX];

/**
 * Parse with the fixed clock and lists.
 * @param {string} text the typed text
 * @param {Date} [now] the current time
 * @returns {object} the parse result
 */
function parse(text, now = NOW) {
  return parseQuickAdd(text, { now, lists: LISTS });
}

/**
 * Build the ISO due time of a local date and time.
 * @param {number[]} parts year, month from 1, day, hours, and minutes
 * @returns {string} the ISO string
 */
function at(...parts) {
  const [year, month, day, hours, minutes] = parts;
  return new Date(year, month - 1, day, hours, minutes).toISOString();
}

/**
 * Describe a recurrence with the defaults of a rule that sets only its unit and interval.
 * @param {object} fields the fields that differ
 * @returns {object} the recurrence
 */
function rule(fields) {
  return { unit: 'day', interval: 1, startDate: null, endDate: null, endCount: null, ...fields };
}

describe('parseQuickAdd bare words', () => {
  it('keeps date and time words in the description and sets nothing', () => {
    for (const text of ['Call mom today', 'Call on friday', 'Buy paint tomorrow 18:00', 'Call 6 pm', 'Wrap gifts 2026-12-24', 'Water daily']) {
      expect(parse(text)).toEqual({
        description: text, due: null, dateOnly: false, lists: [], recurrence: null, warnings: [],
      });
    }
  });

  it('keeps a backslash that does not escape a bracket', () => {
    expect(parse('Clean C:\\temp')).toMatchObject({ description: 'Clean C:\\temp', due: null });
    expect(parse('Read \\tomorrow')).toMatchObject({ description: 'Read \\tomorrow', due: null });
  });
});

describe('parseQuickAdd due tags', () => {
  it('reads today and tomorrow as date-only due times (TSK-6)', () => {
    expect(parse('Call mom [due: today]')).toMatchObject({ description: 'Call mom', due: '2026-11-16', dateOnly: true });
    expect(parse('Call mom [Due: Tomorrow]')).toMatchObject({ description: 'Call mom', due: '2026-11-17', dateOnly: true });
  });

  it('ignores case and spaces around the colon', () => {
    for (const tag of ['[due:tomorrow]', '[DUE : tomorrow]', '[ due :  tomorrow ]', '[Due:tomorrow]']) {
      expect(parse(`Call ${tag}`)).toMatchObject({ description: 'Call', due: '2026-11-17' });
    }
  });

  it('reads a weekday name as the next such day, today included while it lasts', () => {
    expect(parse('Pay rent [due: friday]').due).toBe('2026-11-20');
    expect(parse('Pay rent [due: Sunday]').due).toBe('2026-11-22');
    expect(parse('Pay rent [due: monday]').due).toBe('2026-11-16');
  });

  it('rolls a weekday to next week on the same day once its time passed', () => {
    expect(parse('Standup [due: monday 9:00]').due).toBe(at(2026, 11, 23, 9, 0));
    expect(parse('Standup [due: monday 11:00]').due).toBe(at(2026, 11, 16, 11, 0));
  });

  it('reads a yyyy-mm-dd date and warns for an impossible one', () => {
    expect(parse('Wrap gifts [due: 2026-12-24]')).toMatchObject({ description: 'Wrap gifts', due: '2026-12-24' });
    expect(parse('Wrap gifts [due: 2026-02-30]')).toMatchObject({
      description: 'Wrap gifts [due: 2026-02-30]',
      due: null,
      warnings: [{ tag: '[due: 2026-02-30]', reason: 'unreadable' }],
    });
  });

  it('warns for short weekday names, which are no date', () => {
    expect(parse('Buy cream [due: sun]')).toMatchObject({
      description: 'Buy cream [due: sun]', due: null, warnings: [{ tag: '[due: sun]', reason: 'unreadable' }],
    });
  });

  it('reads hh:mm as today, or tomorrow once the time passed', () => {
    expect(parse('Call [due: 18:00]')).toMatchObject({ description: 'Call', due: at(2026, 11, 16, 18, 0), dateOnly: false });
    expect(parse('Call [due: 9:00]').due).toBe(at(2026, 11, 17, 9, 0));
    expect(parse('Call [due: 10:00]').due).toBe(at(2026, 11, 17, 10, 0));
    expect(parse('Call [due: 00:30]').due).toBe(at(2026, 11, 17, 0, 30));
  });

  it('reads h am and h pm, with or without a space and minutes', () => {
    expect(parse('Call [due: 6 pm]').due).toBe(at(2026, 11, 16, 18, 0));
    expect(parse('Call [due: 6pm]').due).toBe(at(2026, 11, 16, 18, 0));
    expect(parse('Call [due: 6:30 PM]').due).toBe(at(2026, 11, 16, 18, 30));
    expect(parse('Call [due: 12pm]').due).toBe(at(2026, 11, 16, 12, 0));
    expect(parse('Call [due: 12 am]').due).toBe(at(2026, 11, 17, 0, 0));
    expect(parse('Call [due: 11am]').due).toBe(at(2026, 11, 16, 11, 0));
  });

  it('warns for impossible times', () => {
    for (const when of ['25:00', '13 pm', '7:60', 'pm', '6 pm pm']) {
      expect(parse(`Gate [due: ${when}]`)).toMatchObject({
        description: `Gate [due: ${when}]`, due: null, warnings: [{ tag: `[due: ${when}]`, reason: 'unreadable' }],
      });
    }
  });

  it('combines a date and a time in either order', () => {
    const expected = { description: 'Buy paint', due: at(2026, 11, 17, 18, 0), dateOnly: false };
    expect(parse('Buy paint [due: tomorrow 18:00]')).toMatchObject(expected);
    expect(parse('[due: 18:00 tomorrow] Buy paint')).toMatchObject(expected);
    expect(parse('Buy [due: tomorrow 6 pm] paint')).toMatchObject(expected);
    expect(parse('Buy paint [due: 6 pm 2026-11-17]')).toMatchObject(expected);
  });

  it('keeps an explicit date even when its time already passed', () => {
    expect(parse('Call [due: today 9:00]').due).toBe(at(2026, 11, 16, 9, 0));
  });

  it('warns for empty, partial, doubled, and unknown contents', () => {
    for (const when of ['', ' ', 'soon', 'tomorrow soon', 'today tomorrow', '9:00 10:00', 'tax']) {
      const tag = `[due:${when}]`;
      expect(parse(`Pay ${tag}`)).toMatchObject({
        description: `Pay ${tag}`, due: null, warnings: [{ tag, reason: 'unreadable' }],
      });
    }
  });

  it('counts only the first readable due tag and warns for later ones', () => {
    expect(parse('Move [due: friday] meeting [due: monday]')).toMatchObject({
      description: 'Move meeting [due: monday]',
      due: '2026-11-20',
      warnings: [{ tag: '[due: monday]', reason: 'unreadable' }],
    });
    expect(parse('Move [due: soon] [due: friday]')).toMatchObject({
      description: 'Move [due: soon]', due: '2026-11-20', warnings: [{ tag: '[due: soon]', reason: 'unreadable' }],
    });
  });

  it('never reads a due keyword as a list name', () => {
    expect(parse('Pay [due: tax]')).toMatchObject({ description: 'Pay [due: tax]', lists: [] });
  });
});

describe('parseQuickAdd repeat tags', () => {
  it('reads the four period words', () => {
    expect(parse('Water [repeat: daily]')).toMatchObject({ description: 'Water', recurrence: rule({ unit: 'day' }), due: null });
    expect(parse('Water [repeat: weekly]').recurrence).toEqual(rule({ unit: 'week' }));
    expect(parse('Water [repeat: Monthly]').recurrence).toEqual(rule({ unit: 'month' }));
    expect(parse('Water [Repeat : YEARLY]').recurrence).toEqual(rule({ unit: 'year' }));
  });

  it('reads every unit and every N units, singular or plural', () => {
    expect(parse('Water [repeat: every day]').recurrence).toEqual(rule({ unit: 'day' }));
    expect(parse('Water [repeat: every week]').recurrence).toEqual(rule({ unit: 'week' }));
    expect(parse('Water [repeat: every 2 weeks]').recurrence).toEqual(rule({ unit: 'week', interval: 2 }));
    expect(parse('Water [repeat: every 1 month]').recurrence).toEqual(rule({ unit: 'month' }));
    expect(parse('Water [repeat: EVERY 3 Years]').recurrence).toEqual(rule({ unit: 'year', interval: 3 }));
    expect(parse('Water [repeat: every 99 days]').recurrence).toEqual(rule({ interval: 99 }));
  });

  it('reads from, starting, until, and for clauses in any order', () => {
    expect(parse('Water [repeat: every 2 weeks from 2027-01-04 until 2027-06-30]').recurrence)
      .toEqual(rule({ unit: 'week', interval: 2, startDate: '2027-01-04', endDate: '2027-06-30' }));
    expect(parse('Water [repeat: daily until 2027-06-30 starting 2027-01-04]').recurrence)
      .toEqual(rule({ startDate: '2027-01-04', endDate: '2027-06-30' }));
    expect(parse('Water [repeat: monthly for 12 times]').recurrence).toEqual(rule({ unit: 'month', endCount: 12 }));
    expect(parse('Water [repeat: monthly for 1 time]').recurrence).toEqual(rule({ unit: 'month', endCount: 1 }));
    expect(parse('Water [repeat: for 5 times from 2027-01-04 weekly]')).toMatchObject({ warnings: [{ reason: 'unreadable' }] });
    expect(parse('Water [repeat: weekly for 5 times from 2027-01-04]').recurrence)
      .toEqual(rule({ unit: 'week', endCount: 5, startDate: '2027-01-04' }));
    expect(parse('Water [repeat: weekly from 2027-01-04 until 2027-01-04]').recurrence)
      .toEqual(rule({ unit: 'week', startDate: '2027-01-04', endDate: '2027-01-04' }));
  });

  it('warns for a start after the end date, bad dates, and repeated clauses', () => {
    for (const rest of [
      'weekly from 2027-02-01 until 2027-01-01',
      'weekly from 2027-02-30',
      'weekly until soon',
      'weekly from',
      'weekly from 2027-01-01 from 2027-01-02',
      'weekly for 2 times for 3 times',
      'weekly bogus',
    ]) {
      const tag = `[repeat: ${rest}]`;
      expect(parse(`Water ${tag}`)).toMatchObject({
        description: `Water ${tag}`, recurrence: null, warnings: [{ tag, reason: 'unreadable' }],
      });
    }
  });

  it('warns at the interval bounds 0 and 100, and for fractions and bad counts', () => {
    for (const rest of ['every 0 days', 'every 100 days', 'every 2.5 weeks', 'every -1 days', 'every 2', 'every', 'weekly for 0 times', 'weekly for 2', 'weekly for 1.5 times', 'weekly for times']) {
      const tag = `[repeat: ${rest}]`;
      expect(parse(`Water ${tag}`)).toMatchObject({ recurrence: null, warnings: [{ tag, reason: 'unreadable' }] });
    }
  });

  it('warns for cron expressions and empty or unknown rules', () => {
    for (const rest of ['0 9 * * 1', '*/5 * * * *', '', 'hourly', 'every fortnight', 'every other week', 'daily weekly']) {
      const tag = `[repeat:${rest}]`;
      expect(parse(`Water ${tag}`)).toMatchObject({ recurrence: null, warnings: [{ tag, reason: 'unreadable' }] });
    }
  });

  it('warns for inherited object names, which are no unit', () => {
    for (const rest of ['constructor', '__proto__', 'toString', 'every constructor', 'every 2 __proto__', 'every 2 hasOwnProperty']) {
      const tag = `[repeat: ${rest}]`;
      expect(parse(`Water ${tag}`)).toEqual({
        description: `Water ${tag}`, due: null, dateOnly: false, lists: [], recurrence: null, warnings: [{ tag, reason: 'unreadable' }],
      });
    }
  });

  it('counts only the first readable repeat tag and warns for later ones', () => {
    expect(parse('Water [repeat: daily] [repeat: weekly]')).toMatchObject({
      description: 'Water [repeat: weekly]',
      recurrence: rule({ unit: 'day' }),
      warnings: [{ tag: '[repeat: weekly]', reason: 'unreadable' }],
    });
    expect(parse('Water [repeat: soon] [repeat: weekly]')).toMatchObject({
      description: 'Water [repeat: soon]', recurrence: rule({ unit: 'week' }), warnings: [{ tag: '[repeat: soon]', reason: 'unreadable' }],
    });
  });

  it('leaves a due tag as text and warns when it sits next to a repeat tag', () => {
    const expected = {
      description: 'Water [due: friday]',
      due: null,
      dateOnly: false,
      recurrence: rule({ unit: 'week' }),
      warnings: [{ tag: '[due: friday]', reason: 'repeat-has-no-due' }],
    };
    expect(parse('Water [due: friday] [repeat: weekly]')).toMatchObject(expected);
    expect(parse('Water [repeat: weekly] [due: friday]')).toMatchObject(expected);
  });

  it('reads the due tag when the repeat tag is unreadable', () => {
    expect(parse('Water [due: friday] [repeat: soon]')).toMatchObject({
      description: 'Water [repeat: soon]', due: '2026-11-20', recurrence: null, warnings: [{ tag: '[repeat: soon]', reason: 'unreadable' }],
    });
  });

  it('never reads a repeat keyword as a list name', () => {
    expect(parse('Water [repeat: Home]')).toMatchObject({ lists: [], recurrence: null });
  });
});

describe('parseQuickAdd list tags', () => {
  it('matches tags ignoring case and accents, and removes them from the description (LST-10)', () => {
    const result = parse('Buy paint [Home] [cafe]');
    expect(result.description).toBe('Buy paint');
    expect(result.lists.map((list) => list.id)).toEqual(['home', 'cafe']);
    expect(result.warnings).toEqual([]);
  });

  it('reads the list keyword form, which ignores case and spaces around the colon', () => {
    for (const tag of ['[list: Home]', '[List:home]', '[LIST : HOME ]']) {
      expect(parse(`Buy paint ${tag}`)).toMatchObject({ description: 'Buy paint', lists: [HOME], warnings: [] });
    }
  });

  it('names a list that starts with a keyword only through the list form', () => {
    expect(parse('Pay [list: due: tax]')).toMatchObject({ description: 'Pay', lists: [TAX], warnings: [] });
    expect(parse('Pay [list: Due:  TAX]')).toMatchObject({ lists: [TAX] });
  });

  it('matches a plain name that holds a colon after an unknown word', () => {
    const lists = [{ id: 'a', name: 'Dev: AI' }];
    expect(parseQuickAdd('Fix [Dev: AI]', { now: NOW, lists })).toMatchObject({ description: 'Fix', lists });
  });

  it('keeps an unknown list form in the description and warns', () => {
    expect(parse('Sweep [list: garage]')).toMatchObject({
      description: 'Sweep [list: garage]', lists: [], warnings: [{ tag: '[list: garage]', reason: 'unreadable' }],
    });
    expect(parse('Read [list: shared]')).toMatchObject({
      description: 'Read [list: shared]', lists: [], warnings: [{ tag: '[list: shared]', reason: 'unreadable' }],
    });
    expect(parse('Read [list:]')).toMatchObject({ lists: [], warnings: [{ tag: '[list:]', reason: 'unreadable' }] });
  });

  it('normalizes whitespace but preserves punctuation and word boundaries', () => {
    for (const tag of ['[Home Depot]', '[home  depot]', '[HOME DEPOT]', '[list: home   depot]']) {
      expect(parse(`Buy nails ${tag}`).lists.map((list) => list.id)).toEqual(['depot']);
    }
    for (const tag of ['[Home-Depot]', '[Home_Depot]', '[HomeDepot]']) {
      expect(parse(`Buy nails ${tag}`)).toMatchObject({ description: `Buy nails ${tag}`, lists: [], warnings: [] });
    }
  });

  it('keeps an unknown tag, and a tag of a list the user cannot add to, in the description without a warning (SHR-4)', () => {
    expect(parse('Sweep [garage]')).toMatchObject({ description: 'Sweep [garage]', lists: [], warnings: [] });
    expect(parse('Read [shared]')).toMatchObject({ description: 'Read [shared]', lists: [], warnings: [] });
    expect(parse('Plan [team]').lists.map((list) => list.id)).toEqual(['team']);
  });

  it('joins each list once when tagged twice', () => {
    expect(parse('Dust [Home] [Home]')).toMatchObject({ description: 'Dust', lists: [HOME] });
    expect(parse('Dust [Home] [list: home]')).toMatchObject({ description: 'Dust', lists: [HOME], warnings: [] });
  });

  it('combines tags of every kind', () => {
    expect(parse('Buy paint [due: tomorrow 18:00] [Home]')).toEqual({
      description: 'Buy paint', due: at(2026, 11, 17, 18, 0), dateOnly: false, lists: [HOME], recurrence: null, warnings: [],
    });
    expect(parse('Water [Home] [repeat: every 2 weeks]')).toEqual({
      description: 'Water', due: null, dateOnly: false, lists: [HOME], recurrence: rule({ unit: 'week', interval: 2 }), warnings: [],
    });
  });

  it('matches literal names and protects bracket contents', () => {
    const dev = { id: 'dev', name: 'Dev & AI' };
    const today = { id: 'today', name: 'Today list' };
    const close = { id: 'close', name: 'A]B' };
    const lists = [dev, today, close, { id: 'duplicate', name: 'dev & ai' }];
    const read = (text) => parseQuickAdd(text, { now: NOW, lists });
    for (const text of ['Fix bug [Dev & AI]', 'Fix bug[dev  &  ai ]', 'Fix bug [Dév & AI]']) {
      expect(read(text)).toMatchObject({ description: 'Fix bug', lists: [dev], due: null });
    }
    expect(read('Plan [Today list]')).toMatchObject({ description: 'Plan', lists: [today], due: null });
    expect(read('Fix [Dev and AI]')).toMatchObject({ description: 'Fix [Dev and AI]', lists: [] });
    expect(read('Fix [A\\]B]')).toMatchObject({ description: 'Fix', lists: [close] });
    expect(parse('Fix #home')).toMatchObject({ description: 'Fix #home', lists: [] });
    expect(read('Fix [] [due: tomorrow]')).toMatchObject({ description: 'Fix []', due: '2026-11-17' });
    expect(parse('Buy [Home tomorrow')).toMatchObject({ description: 'Buy [Home tomorrow', due: null, lists: [], warnings: [] });
    expect(read('[Dev & AI]')).toMatchObject({ description: '[Dev & AI]', lists: [] });
  });
});

describe('parseQuickAdd escapes and literal text', () => {
  it('keeps text without tags unchanged, apart from trimming', () => {
    expect(parse('  Buy   paint  ')).toEqual({
      description: 'Buy   paint', due: null, dateOnly: false, lists: [], recurrence: null, warnings: [],
    });
  });

  it('keeps an escaped bracket as text, drops its backslash, and starts no syntax', () => {
    expect(parse('Use \\[Home] tag')).toMatchObject({ description: 'Use [Home] tag', lists: [] });
    expect(parse('Read \\[due: friday] [due: today]')).toMatchObject({ description: 'Read [due: friday]', due: '2026-11-16', warnings: [] });
    expect(parse('Read \\[repeat: daily] x')).toMatchObject({ description: 'Read [repeat: daily] x', recurrence: null, warnings: [] });
    expect(parse('Read \\[due: soon] x').warnings).toEqual([]);
  });

  it('allows an escaped closing bracket inside a tag', () => {
    expect(parse('Pay [due: soon\\]]')).toMatchObject({ warnings: [{ tag: '[due: soon\\]]', reason: 'unreadable' }] });
  });

  it('adds the text literally when nothing would be left of the description', () => {
    expect(parse('[due: tomorrow] [Home]')).toEqual({
      description: '[due: tomorrow] [Home]', due: null, dateOnly: false, lists: [], recurrence: null, warnings: [],
    });
    expect(parse('[repeat: daily]')).toMatchObject({ description: '[repeat: daily]', recurrence: null });
    expect(parse('   ')).toMatchObject({ description: '', due: null });
  });

  it('keeps every list tag as text without lists', () => {
    expect(parseQuickAdd('Buy paint [Home]')).toMatchObject({ description: 'Buy paint [Home]', lists: [] });
  });

  it('keeps a due tag working without lists', () => {
    expect(parseQuickAdd('Buy paint [due: today]', { now: NOW })).toMatchObject({ description: 'Buy paint', due: '2026-11-16' });
  });
});

describe('describeQuickAdd', () => {
  /**
   * Describe the parse of a text.
   * @param {string} text the typed text
   * @returns {string} the preview
   */
  const preview = (text) => describeQuickAdd(parse(text), NOW);

  it('names the due day and time and the lists', () => {
    expect(preview('Buy paint [due: tomorrow 18:00] [Home]')).toBe('Due tomorrow 18:00 · List: Home');
    expect(preview('Buy paint [Home] [Work]')).toBe('Lists: Home, Work');
    expect(preview('Buy paint [due: today]')).toBe('Due today');
    expect(preview('Buy paint [due: 6 pm]')).toBe('Due today 18:00');
  });

  it('uses the weekday within a week, and the date beyond it', () => {
    expect(preview('Pay rent [due: friday]')).toBe('Due Friday');
    expect(preview('Standup [due: monday 9:00]')).toBe('Due Nov 23 09:00');
    expect(preview('Wrap gifts [due: 2026-12-24]')).toBe('Due Dec 24');
    expect(preview('File taxes [due: 2027-01-05]')).toBe('Due Jan 5, 2027');
  });

  it('is empty when the text sets nothing', () => {
    expect(preview('Buy paint')).toBe('');
    expect(preview('Buy paint tomorrow')).toBe('');
  });
});
