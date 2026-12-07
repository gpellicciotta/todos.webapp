// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest';
import { periodDays, recordTime } from '../../src/js/views/records.js';

const OPTIONS = { timeZone: 'UTC', locale: 'en-GB' };
const period = (start, due) => ({ 'start-time': `${start}T00:00:00.000Z`, 'due-time': `${due}T00:00:00.000Z` });
const styleOf = (start, due, options = OPTIONS) => periodDays(period(start, due), options).style;

describe('periodDays style', () => {
  it('shows the clock for a one-day period', () => {
    expect(styleOf('2026-12-21', '2026-12-22')).toBe('clock');
  });

  it('names the weekday for a Monday-to-Sunday week', () => {
    expect(styleOf('2026-12-21', '2026-12-28')).toBe('weekday');
  });

  it('names the weekday and day for a whole calendar month', () => {
    expect(styleOf('2026-12-01', '2027-01-01')).toBe('day');
    expect(styleOf('2028-02-01', '2028-03-01')).toBe('day');
  });

  it('names the date for a whole calendar year', () => {
    expect(styleOf('2026-01-01', '2027-01-01')).toBe('date');
  });

  it('falls back to the full date for any other multi-day period', () => {
    expect(styleOf('2026-12-14', '2026-12-28')).toBe('full');
    expect(styleOf('2026-10-01', '2027-01-01')).toBe('full');
    expect(styleOf('2026-12-21', '2026-12-25')).toBe('full');
    expect(styleOf('2026-12-22', '2026-12-29')).toBe('full');
  });

  it('judges the days of the task timezone', () => {
    const week = { 'start-time': '2026-12-20T23:00:00.000Z', 'due-time': '2026-12-27T23:00:00.000Z' };
    expect(periodDays(week, { timeZone: 'Europe/Rome' }).style).toBe('weekday');
    expect(periodDays(week, { timeZone: 'UTC' }).style).toBe('full');
  });

  it('keeps oneDay beside the style', () => {
    expect(periodDays(period('2026-12-21', '2026-12-22'), OPTIONS).oneDay).toBe(true);
    expect(periodDays(period('2026-12-21', '2026-12-28'), OPTIONS).oneDay).toBe(false);
  });
});

describe('recordTime', () => {
  const textOf = (style, options = OPTIONS) => recordTime(document, '2026-12-21T12:05:00.000Z', style, options).textContent;

  it('renders each style', () => {
    expect(textOf('clock')).toBe('12:05');
    expect(textOf('weekday')).toBe('Mon, 12:05');
    expect(textOf('day')).toBe('Mon 21');
    expect(textOf('date')).toBe('21 Dec');
    expect(textOf('full')).toBe('2026-12-21 12:05');
  });

  it('formats in the task timezone', () => {
    const rome = { ...OPTIONS, timeZone: 'Europe/Rome' };
    expect(textOf('weekday', rome)).toBe('Mon, 13:05');
    expect(textOf('full', { ...rome, timeZone: 'Pacific/Auckland' })).toBe('2026-12-22 01:05');
  });

  it('keeps the full date in the tooltip and the instant in dateTime', () => {
    const time = recordTime(document, '2026-12-21T12:05:00.000Z', 'day', OPTIONS);
    expect(time.title).toBe('Mon 21 Dec 2026, 12:05');
    expect(time.dateTime).toBe('2026-12-21T12:05:00.000Z');
  });
});
