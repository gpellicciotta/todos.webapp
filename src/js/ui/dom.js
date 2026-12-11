/**
 * Element helper of the app views, over the `h` builder of the vendored `dom-builders.js`.
 *
 * `make` keeps the signature of the local helpers it replaced, so its call sites stay unchanged.
 * Text renders as a text node, never as markup.
 */

import { createDomBuilders } from '../../vendor/design/js/dom-builders.js';

/** Builders per document, so views that render into another document get elements of that document. */
const BUILDERS = new WeakMap();

/**
 * Return the `h` builder bound to a document.
 * @param {Document} doc the document
 * @returns {Function} the bound `h`
 */
function builderFor(doc) {
  let builders = BUILDERS.get(doc);
  if (!builders) {
    builders = createDomBuilders(doc);
    BUILDERS.set(doc, builders);
  }
  return builders.h;
}

/**
 * Create an element with a class and optional text.
 * @param {Document} doc the document
 * @param {string} tag the tag name
 * @param {string} className the class
 * @param {string} [text] the text content; empty, `null`, or missing text adds no child
 * @returns {HTMLElement} the element
 */
export function make(doc, tag, className, text) {
  const hasText = text !== undefined && text !== null && text !== '';
  const element = builderFor(doc)(tag, { class: className }, hasText ? String(text) : null);
  if (!className) {
    // `h` skips an empty class, while the replaced helpers always wrote the class attribute.
    element.className = className;
  }
  return element;
}

/** How long a panel waits for a server read before it shows local data; `api.send` has no timeout of its own. */
export const SERVER_WAIT = 5000;

/**
 * Wait for a server read at most `SERVER_WAIT` milliseconds.
 * @param {Promise<unknown>} read the read
 * @param {(value: unknown) => void} [onLate] gets the value of a read that settled after the wait
 * @returns {Promise<unknown>} the value, or `undefined` once the wait ran out
 */
export function within(read, onLate) {
  return new Promise((resolve, reject) => {
    let late = false;
    const timer = setTimeout(() => {
      late = true;
      resolve(undefined);
    }, SERVER_WAIT);
    read.then((value) => {
      if (late) {
        onLate?.(value);
        return;
      }
      clearTimeout(timer);
      resolve(value);
    }, (error) => {
      clearTimeout(timer);
      reject(error);
    });
  });
}

/** A panel or view that is ready within this many milliseconds shows no loading indicator. */
export const INDICATOR_DELAY = 300;

/**
 * Create the content of a loading indicator: a spinner with a hidden status text.
 * @param {Document} doc the document
 * @returns {HTMLElement[]} the spinner and the text, for a `role="status"` element
 */
export function loadingIndicator(doc) {
  const spinner = make(doc, 'span', 'spinner');
  spinner.setAttribute('aria-hidden', 'true');
  return [spinner, make(doc, 'span', 'visually-hidden', 'Loading…')];
}
