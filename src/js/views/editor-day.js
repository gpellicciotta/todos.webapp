import { isValidTimezone } from '../core/periods.js';

/**
 * Name a calendar day in the task timezone and supply its exact time for a tooltip.
 * @param {string|number|Date} value the instant
 * @param {{locale?: string, timeZone?: string, now?: Date, lower?: boolean}} [options] display options
 * @returns {{text: string, clock: string, title: string}} the day name, the clock, and the full date and time
 */
export function editorDay(value, { locale = 'en-GB', timeZone, now = new Date(), lower = false } = {}) {
  const zone = isValidTimezone(timeZone ?? '') ? timeZone : undefined;
  const instant = new Date(value);
  const parts = (date, options) => Object.fromEntries(new Intl.DateTimeFormat(locale, { ...options, timeZone: zone })
    .formatToParts(date).filter((part) => part.type !== 'literal').map((part) => [part.type, part.value]));
  const numeric = (date) => {
    const fields = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: zone, year: 'numeric', month: 'numeric', day: 'numeric' })
      .formatToParts(date).filter((part) => part.type !== 'literal').map((part) => [part.type, Number(part.value)]));
    return Date.UTC(fields.year, fields.month - 1, fields.day) / 86_400_000;
  };
  const fields = parts(instant, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
  const date = `${fields.day} ${fields.month} ${fields.year}`;
  const near = { '-1': 'Yesterday', 0: 'Today', 1: 'Tomorrow' }[numeric(instant) - numeric(now)];
  return { text: near && lower ? near.toLowerCase() : near ?? date, clock: `${fields.hour}:${fields.minute}`, title: `${fields.weekday} ${date}, ${fields.hour}:${fields.minute}` };
}

/** Create a time element with a day name and an exact tooltip. */
export function editorTime(doc, value, options) {
  const time = doc.createElement('time');
  const day = editorDay(value, options);
  time.dateTime = new Date(value).toISOString();
  time.textContent = day.text;
  time.title = day.title;
  return time;
}
