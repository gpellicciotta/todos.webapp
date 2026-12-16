/**
 * Spoken quick-add tags: turn trailing English clauses from final voice results into quick-add bracket tags (`VOI-14`).
 *
 * The converter is pure and works offline for languages starting with `en`; other languages keep plain dictation.
 * It reads `list <name>`, `due <when>`, and `repeat <rule>` from the end of the text, ignores commas and periods around
 * clauses, normalizes `a.m.`/`p.m.`, drops `at` before a time, and reads the number words one to twelve.
 * A clause converts only when `parseQuickAdd` reads the resulting tag without warnings and a list clause names an
 * addable list; any other clause stays as spoken words.
 */

import { can, listRole } from './permissions.js';
import { parseQuickAdd, tagKey } from './quick-add.js';

const ENGLISH = /^en(?:[-_]|$)/i;
const KEYWORD_PREFIX = /^\s*(?:list|due|repeat)\s*:/i;
const HOUR = /^\d{1,2}(?::[0-5]\d)?$/;
const AM_PM = /^(am|pm)$/i;
const TIME_TOKEN = /^(?:\d{1,2}(?::[0-5]\d)?(?:am|pm)|([01]?\d|2[0-3]):[0-5]\d)$/i;
const MERIDIEM_DOTS = /(^|[\s\d])([ap])\.\s*m\.?(?=\s|$|[,.])/gi;
const NUMBER_WORDS = Object.freeze({
  one: '1', two: '2', three: '3', four: '4', five: '5', six: '6',
  seven: '7', eight: '8', nine: '9', ten: '10', eleven: '11', twelve: '12',
});
const NUMBER_PATTERN = new RegExp(`(?<=^|[\\s,.])(${Object.keys(NUMBER_WORDS).join('|')})(?=$|[\\s,.])`, 'gi');

/**
 * Replace whole English number words from one to twelve with digits.
 * @param {string} text the clause text
 * @returns {string} the text with number words replaced
 */
function replaceNumberWords(text) {
  return text.replace(NUMBER_PATTERN, (word) => NUMBER_WORDS[word.toLowerCase()]);
}

/**
 * Split clause text into lowercase tokens, stripping commas and periods around each token.
 * @param {string} text the normalized text
 * @returns {string[]} non-empty tokens
 */
function clauseTokens(text) {
  return text
    .toLowerCase()
    .split(/\s+/)
    .map((token) => token.replace(/^[.,]+|[.,]+$/g, ''))
    .filter(Boolean);
}

/**
 * Normalize the value of a spoken `due` clause for `parseQuickAdd`.
 * @param {string} rawValue the text after `due`
 * @returns {string|null} the formatted `[due: ...]` tag, or null when empty
 */
function buildDueTag(rawValue) {
  const normalized = replaceNumberWords(rawValue).replace(MERIDIEM_DOTS, '$1$2m');
  const raw = clauseTokens(normalized);
  const merged = [];
  for (let index = 0; index < raw.length; index += 1) {
    if (HOUR.test(raw[index]) && raw[index + 1] !== undefined && AM_PM.test(raw[index + 1])) {
      merged.push(`${raw[index]}${raw[index + 1]}`);
      index += 1;
    }
    else {
      merged.push(raw[index]);
    }
  }
  const words = merged.filter((word, index) => !(word === 'at' && TIME_TOKEN.test(merged[index + 1] ?? '')));
  return words.length > 0 ? `[due: ${words.join(' ')}]` : null;
}

/**
 * Normalize the value of a spoken `repeat` clause for `parseQuickAdd`.
 * @param {string} rawValue the text after `repeat`
 * @returns {string|null} the formatted `[repeat: ...]` tag, or null when empty
 */
function buildRepeatTag(rawValue) {
  const words = clauseTokens(replaceNumberWords(rawValue));
  return words.length > 0 ? `[repeat: ${words.join(' ')}]` : null;
}

/**
 * Match a spoken `list` clause against the addable lists and format its tag.
 * @param {string} rawValue the text after `list`
 * @param {Map<string, object>} addable addable lists keyed by `tagKey`
 * @returns {{tag: string, list: object}|null} the tag and matched list, or null when no addable list matches
 */
function buildListTag(rawValue, addable) {
  const trimmed = rawValue.trim();
  const cleaned = trimmed.replace(/^[.,\s]+|[.,\s]+$/g, '');
  const list = addable.get(tagKey(trimmed)) ?? addable.get(tagKey(cleaned));
  if (!list) {
    return null;
  }
  const escaped = list.name.replace(/\]/g, '\\]');
  const tag = KEYWORD_PREFIX.test(list.name) ? `[list: ${escaped}]` : `[${escaped}]`;
  return { tag, list };
}

/**
 * Find every spoken clause keyword (`list`, `due`, `repeat`) outside bracket groups.
 * @param {string} text the text to scan
 * @returns {{keyword: 'list'|'due'|'repeat', start: number, valueStart: number}[]} keyword positions from left to right
 */
function findKeywords(text) {
  const matches = [];
  let depth = 0;
  for (let index = 0; index < text.length; index += 1) {
    const ch = text[index];
    if (ch === '\\' && text[index + 1] === ']') {
      index += 1;
      continue;
    }
    if (ch === '[' && text[index - 1] !== '\\') {
      depth += 1;
      continue;
    }
    if (ch === ']' && depth > 0) {
      depth -= 1;
      continue;
    }
    if (depth > 0) {
      continue;
    }
    const prev = index === 0 ? '' : text[index - 1];
    if (prev !== '' && !/[\s,.]/.test(prev)) {
      continue;
    }
    const head = /^(list|due|repeat)(?=\s|$|[,.])/i.exec(text.slice(index));
    if (head) {
      matches.push({ keyword: head[1].toLowerCase(), start: index, valueStart: index + head[0].length });
      index += head[0].length - 1;
    }
  }
  return matches;
}

/**
 * Convert trailing spoken English clauses (`list`, `due`, `repeat`) in a final voice transcript into quick-add tags.
 * @param {string} text the final spoken utterance
 * @param {object} [options] conversion options
 * @param {string} [options.language] the active voice recognition language (only `en*` converts)
 * @param {object[]} [options.lists] the live lists; only addable lists match (`SHR-4`)
 * @param {Date} [options.now] the current time, for validating due tags
 * @param {string} [options.base] existing text already in the field before this utterance, kept intact
 * @returns {string} the converted utterance, or `text` unchanged when no clause converts
 */
export function voiceToQuickAdd(text, { language = '', lists = [], now = new Date(), base = '' } = {}) {
  if (!ENGLISH.test(String(language ?? '').trim())) {
    return text;
  }
  const addable = new Map();
  for (const list of lists) {
    const key = tagKey(list.name ?? '');
    if (key && !addable.has(key) && can(listRole(list), 'add-to-list')) {
      addable.set(key, list);
    }
  }
  const baseTrimmed = base.trimEnd();
  const baseWarnings = baseTrimmed ? parseQuickAdd(baseTrimmed, { now, lists }).warnings.length : 0;
  let remaining = text.trim();
  let tags = [];
  while (remaining !== '') {
    const candidates = findKeywords(remaining);
    let accepted = false;
    for (let index = candidates.length - 1; index >= 0; index -= 1) {
      const { keyword, start, valueStart } = candidates[index];
      const rawValue = remaining.slice(valueStart);
      let built;
      if (keyword === 'due') {
        const tag = buildDueTag(rawValue);
        built = tag ? { tag, list: null } : null;
      }
      else if (keyword === 'repeat') {
        const tag = buildRepeatTag(rawValue);
        built = tag ? { tag, list: null } : null;
      }
      else {
        built = buildListTag(rawValue, addable);
      }
      if (!built) {
        continue;
      }
      const before = remaining.slice(0, start).replace(/[.,\s]+$/, '');
      if (before === '' && baseTrimmed === '') {
        continue;
      }
      const nextTags = [built.tag, ...tags];
      const utterance = before ? `${before} ${nextTags.join(' ')}` : nextTags.join(' ');
      const full = baseTrimmed ? `${baseTrimmed} ${utterance}` : utterance;
      const parsed = parseQuickAdd(full, { now, lists });
      const active = keyword === 'due'
        ? parsed.due !== null
        : keyword === 'repeat'
          ? parsed.recurrence !== null
          : parsed.lists.includes(built.list);
      if (parsed.warnings.length === baseWarnings && active) {
        tags = nextTags;
        remaining = before;
        accepted = true;
        break;
      }
    }
    if (!accepted) {
      break;
    }
  }
  if (tags.length === 0) {
    return text;
  }
  return remaining ? `${remaining} ${tags.join(' ')}` : tags.join(' ');
}
