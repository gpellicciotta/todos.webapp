/**
 * Spatial alignment and proximity assertions for UI browser specs.
 *
 * Pure `assert*` checks operate on `{ x, y, width, height }` bounding boxes;
 * async `expect*` wrappers read live boxes from Playwright locators.
 * See docs/specs/visual-style-guide.md, Layout and Alignment Rules.
 */

const round = (value) => Math.round(value * 100) / 100;

/**
 * Read a visible bounding box from a Playwright locator.
 * @param {import('@playwright/test').Locator} locator the locator
 * @param {string} name human-readable target name in failure messages
 * @returns {Promise<{x: number, y: number, width: number, height: number}>} the bounding box
 */
async function readBox(locator, name) {
  const box = await locator.boundingBox();
  if (!box || box.width <= 0 || box.height <= 0) {
    throw new Error(`Expected ${name} to have a visible bounding box, got ${JSON.stringify(box)}.`);
  }
  return box;
}

/**
 * Read the box that encloses every visible match of a Playwright locator, such as a row of wrapped items.
 * @param {import('@playwright/test').Locator} locator the locator
 * @param {string} name human-readable target name in failure messages
 * @returns {Promise<{x: number, y: number, width: number, height: number}>} the enclosing box
 */
async function readUnionBox(locator, name) {
  const boxes = (await Promise.all((await locator.all()).map((item) => item.boundingBox()))).filter((box) => box && box.width > 0 && box.height > 0);
  if (boxes.length === 0) {
    throw new Error(`Expected ${name} to have a visible bounding box.`);
  }
  const left = Math.min(...boxes.map((box) => box.x));
  const top = Math.min(...boxes.map((box) => box.y));
  const right = Math.max(...boxes.map((box) => box.x + box.width));
  const bottom = Math.max(...boxes.map((box) => box.y + box.height));
  return { x: left, y: top, width: right - left, height: bottom - top };
}

/**
 * Read the box that encloses the rendered contents of a message line, such as its icon and text, from a DOM range.
 * The element's own box can be wider or carry padding, so only its contents show where its text starts.
 * @param {import('@playwright/test').Locator} locator the message line
 * @returns {Promise<{x: number, y: number, width: number, height: number}>} the contents box
 */
async function textStartBox(locator) {
  const box = await locator.evaluate((element) => {
    const range = element.ownerDocument.createRange();
    range.selectNodeContents(element);
    const rects = [...range.getClientRects()].filter((rect) => rect.width > 0 && rect.height > 0);
    if (rects.length === 0) {
      return null;
    }
    const left = Math.min(...rects.map((rect) => rect.left));
    const top = Math.min(...rects.map((rect) => rect.top));
    const right = Math.max(...rects.map((rect) => rect.right));
    const bottom = Math.max(...rects.map((rect) => rect.bottom));
    return { x: left, y: top, width: right - left, height: bottom - top };
  });
  if (!box) {
    throw new Error('Expected the message to show text, got no rendered contents.');
  }
  return box;
}

/**
 * Read the content box of a field control, inside its border and inline padding, where the text inside it sits.
 * @param {import('@playwright/test').Locator} locator the control
 * @returns {Promise<{x: number, y: number, width: number, height: number}>} the content box
 */
async function controlTextStart(locator) {
  const box = await locator.evaluate((element) => {
    const rect = element.getBoundingClientRect();
    const style = getComputedStyle(element);
    const left = rect.left + parseFloat(style.borderLeftWidth) + parseFloat(style.paddingLeft);
    const right = rect.right - parseFloat(style.borderRightWidth) - parseFloat(style.paddingRight);
    return { x: left, y: rect.top, width: right - left, height: rect.height };
  });
  if (!box || box.width <= 0) {
    throw new Error(`Expected the field control to have a visible content box, got ${JSON.stringify(box)}.`);
  }
  return box;
}

/**
 * Assert that two boxes share the same top edge within `tolerance` CSS pixels.
 * @param {{x: number, y: number, width: number, height: number}} firstBox first box
 * @param {{x: number, y: number, width: number, height: number}} secondBox second box
 * @param {{tolerance?: number, label?: string}} [options] comparison options
 */
export function assertTopAligned(firstBox, secondBox, { tolerance = 2, label = 'top edges' } = {}) {
  const delta = Math.abs(firstBox.y - secondBox.y);
  if (delta > tolerance) {
    throw new Error(`Expected ${label} within ${tolerance}px, got ${round(firstBox.y)}px vs ${round(secondBox.y)}px (delta ${round(delta)}px).`);
  }
}

/**
 * Assert that two boxes share the same vertical center line within `tolerance` CSS pixels.
 * @param {{x: number, y: number, width: number, height: number}} firstBox first box
 * @param {{x: number, y: number, width: number, height: number}} secondBox second box
 * @param {{tolerance?: number, label?: string}} [options] comparison options
 */
export function assertCenterAligned(firstBox, secondBox, { tolerance = 1, label = 'center lines' } = {}) {
  const firstCenter = firstBox.y + firstBox.height / 2;
  const secondCenter = secondBox.y + secondBox.height / 2;
  const delta = Math.abs(firstCenter - secondCenter);
  if (delta > tolerance) {
    throw new Error(`Expected ${label} within ${tolerance}px, got ${round(firstCenter)}px vs ${round(secondCenter)}px (delta ${round(delta)}px).`);
  }
}

/**
 * Assert that two boxes share the same left edge within `tolerance` CSS pixels.
 * @param {{x: number, y: number, width: number, height: number}} firstBox first box
 * @param {{x: number, y: number, width: number, height: number}} secondBox second box
 * @param {{tolerance?: number, label?: string}} [options] comparison options
 */
export function assertLeftAligned(firstBox, secondBox, { tolerance = 2, label = 'left edges' } = {}) {
  const delta = Math.abs(firstBox.x - secondBox.x);
  if (delta > tolerance) {
    throw new Error(`Expected ${label} within ${tolerance}px, got ${round(firstBox.x)}px vs ${round(secondBox.x)}px (delta ${round(delta)}px).`);
  }
}

/**
 * Assert that two boxes share the same right edge within `tolerance` CSS pixels.
 * Pass the `<svg>` locator when checking optical alignment of a borderless `.icon-button`.
 * @param {{x: number, y: number, width: number, height: number}} firstBox first box
 * @param {{x: number, y: number, width: number, height: number}} secondBox second box
 * @param {{tolerance?: number, label?: string}} [options] comparison options
 */
export function assertRightAligned(firstBox, secondBox, { tolerance = 2, label = 'right edges' } = {}) {
  const firstRight = firstBox.x + firstBox.width;
  const secondRight = secondBox.x + secondBox.width;
  const delta = Math.abs(firstRight - secondRight);
  if (delta > tolerance) {
    throw new Error(`Expected ${label} within ${tolerance}px, got ${round(firstRight)}px vs ${round(secondRight)}px (delta ${round(delta)}px).`);
  }
}

/**
 * Assert that two boxes share the same horizontal center within `tolerance` CSS pixels.
 * @param {{x: number, y: number, width: number, height: number}} firstBox first box
 * @param {{x: number, y: number, width: number, height: number}} secondBox second box
 * @param {{tolerance?: number, label?: string}} [options] comparison options
 */
export function assertHorizontallyCentered(firstBox, secondBox, { tolerance = 1, label = 'horizontal centers' } = {}) {
  const firstCenter = firstBox.x + firstBox.width / 2;
  const secondCenter = secondBox.x + secondBox.width / 2;
  const delta = Math.abs(firstCenter - secondCenter);
  if (delta > tolerance) {
    throw new Error(`Expected ${label} within ${tolerance}px, got ${round(firstCenter)}px vs ${round(secondCenter)}px (delta ${round(delta)}px).`);
  }
}

/**
 * Assert that `lowerBox` starts below `upperBox` by at least `minGap` CSS pixels.
 * @param {{x: number, y: number, width: number, height: number}} upperBox upper box
 * @param {{x: number, y: number, width: number, height: number}} lowerBox lower box
 * @param {{minGap?: number, label?: string}} [options] comparison options
 */
export function assertStackedBelow(upperBox, lowerBox, { minGap = 0, label = 'vertical stack' } = {}) {
  const gap = lowerBox.y - (upperBox.y + upperBox.height);
  if (gap < minGap - 0.5) {
    throw new Error(`Expected ${label} with at least ${minGap}px gap, got ${round(gap)}px (upper bottom ${round(upperBox.y + upperBox.height)}px, lower top ${round(lowerBox.y)}px).`);
  }
}

/**
 * Assert Gestalt proximity: the gap inside one item (`headBox` to `detailBox`) is strictly smaller
 * than the gap to the next sibling item (`detailBox` to `nextItemBox`).
 * @param {{x: number, y: number, width: number, height: number}} headBox item first-line text box
 * @param {{x: number, y: number, width: number, height: number}} detailBox item secondary/comment box
 * @param {{x: number, y: number, width: number, height: number}} nextItemBox next sibling item box
 * @param {{label?: string}} [options] comparison options
 */
export function assertCloserThan(headBox, detailBox, nextItemBox, { label = 'intra-item vs inter-item proximity' } = {}) {
  const innerGap = detailBox.y - (headBox.y + headBox.height);
  const outerGap = nextItemBox.y - (detailBox.y + detailBox.height);
  if (innerGap < -1) {
    throw new Error(`Expected ${label} without overlap, got inner gap (${round(innerGap)}px).`);
  }
  if (innerGap >= outerGap) {
    throw new Error(`Expected ${label}: inner gap (${round(innerGap)}px) must be smaller than outer gap (${round(outerGap)}px).`);
  }
}

/**
 * Assert that a message line starts where the text inside its field starts, within `tolerance` CSS pixels.
 * @param {number} messageStart the x position where the message's contents start
 * @param {number} controlStart the x position where the control's text starts, inside its border and padding
 * @param {{tolerance?: number, label?: string}} [options] comparison options
 */
export function assertTextStartAligned(messageStart, controlStart, { tolerance = 1, label = 'text starts' } = {}) {
  const delta = Math.abs(messageStart - controlStart);
  if (delta > tolerance) {
    throw new Error(`Expected ${label} within ${tolerance}px, got message ${round(messageStart)}px vs field ${round(controlStart)}px (delta ${round(delta)}px).`);
  }
}

/**
 * Assert that an end-aligned message line, such as a counter, ends where the text inside its field ends.
 * @param {number} messageEnd the x position where the message's contents end
 * @param {number} controlEnd the x position where the control's text ends, inside its border and padding
 * @param {{tolerance?: number, label?: string}} [options] comparison options
 */
export function assertTextEndAligned(messageEnd, controlEnd, { tolerance = 1, label = 'text ends' } = {}) {
  const delta = Math.abs(messageEnd - controlEnd);
  if (delta > tolerance) {
    throw new Error(`Expected ${label} within ${tolerance}px, got message ${round(messageEnd)}px vs field ${round(controlEnd)}px (delta ${round(delta)}px).`);
  }
}

/**
 * Verify that two Playwright locators share the same top edge.
 * @param {import('@playwright/test').Locator} first first locator
 * @param {import('@playwright/test').Locator} second second locator
 * @param {{tolerance?: number, label?: string}} [options] comparison options
 */
export async function expectTopAligned(first, second, options) {
  const [firstBox, secondBox] = await Promise.all([readBox(first, 'first element'), readBox(second, 'second element')]);
  assertTopAligned(firstBox, secondBox, options);
}

/**
 * Verify that two Playwright locators share the same vertical center line.
 * @param {import('@playwright/test').Locator} first first locator
 * @param {import('@playwright/test').Locator} second second locator
 * @param {{tolerance?: number, label?: string}} [options] comparison options
 */
export async function expectCenterAligned(first, second, options) {
  const [firstBox, secondBox] = await Promise.all([readBox(first, 'first element'), readBox(second, 'second element')]);
  assertCenterAligned(firstBox, secondBox, options);
}

/**
 * Verify that two Playwright locators share the same left edge.
 * @param {import('@playwright/test').Locator} first first locator
 * @param {import('@playwright/test').Locator} second second locator
 * @param {{tolerance?: number, label?: string}} [options] comparison options
 */
export async function expectLeftAligned(first, second, options) {
  const [firstBox, secondBox] = await Promise.all([readBox(first, 'first element'), readBox(second, 'second element')]);
  assertLeftAligned(firstBox, secondBox, options);
}

/**
 * Verify that two Playwright locators share the same right edge.
 * @param {import('@playwright/test').Locator} first first locator
 * @param {import('@playwright/test').Locator} second second locator
 * @param {{tolerance?: number, label?: string}} [options] comparison options
 */
export async function expectRightAligned(first, second, options) {
  const [firstBox, secondBox] = await Promise.all([readBox(first, 'first element'), readBox(second, 'second element')]);
  assertRightAligned(firstBox, secondBox, options);
}

/**
 * Verify that two Playwright locators share the same horizontal center; each side spans all of its matches.
 * @param {import('@playwright/test').Locator} first first locator
 * @param {import('@playwright/test').Locator} second second locator
 * @param {{tolerance?: number, label?: string}} [options] comparison options
 */
export async function expectHorizontallyCentered(first, second, options) {
  const [firstBox, secondBox] = await Promise.all([readUnionBox(first, 'first element'), readUnionBox(second, 'second element')]);
  assertHorizontallyCentered(firstBox, secondBox, options);
}

/**
 * Verify that `lower` sits vertically below `upper`.
 * @param {import('@playwright/test').Locator} upper upper locator
 * @param {import('@playwright/test').Locator} lower lower locator
 * @param {{minGap?: number, label?: string}} [options] comparison options
 */
export async function expectStackedBelow(upper, lower, options) {
  const [upperBox, lowerBox] = await Promise.all([readBox(upper, 'upper element'), readBox(lower, 'lower element')]);
  assertStackedBelow(upperBox, lowerBox, options);
}

/**
 * Verify that an item's detail line sits closer to its own header than to the next item.
 * @param {import('@playwright/test').Locator} head item first-line text locator
 * @param {import('@playwright/test').Locator} detail item detail/comment locator
 * @param {import('@playwright/test').Locator} nextItem next sibling item locator
 * @param {{label?: string}} [options] comparison options
 */
export async function expectCloserThan(head, detail, nextItem, options) {
  const [headBox, detailBox, nextBox] = await Promise.all([
    readBox(head, 'item header'),
    readBox(detail, 'item detail'),
    readBox(nextItem, 'next item'),
  ]);
  assertCloserThan(headBox, detailBox, nextBox, options);
}

/**
 * Verify that a hint, error, counter, or status line starts where the text inside its field starts.
 * @param {import('@playwright/test').Locator} message the message line
 * @param {import('@playwright/test').Locator} control the field control it describes
 * @param {{tolerance?: number, label?: string}} [options] comparison options
 */
export async function expectTextStartAligned(message, control, options) {
  const [messageBox, controlBox] = await Promise.all([textStartBox(message), controlTextStart(control)]);
  assertTextStartAligned(messageBox.x, controlBox.x, options);
}

/**
 * Verify that an end-aligned message line, such as a counter, ends where the text inside its field ends.
 * @param {import('@playwright/test').Locator} message the message line
 * @param {import('@playwright/test').Locator} control the field control it describes
 * @param {{tolerance?: number, label?: string}} [options] comparison options
 */
export async function expectTextEndAligned(message, control, options) {
  const [messageBox, controlBox] = await Promise.all([textStartBox(message), controlTextStart(control)]);
  assertTextEndAligned(messageBox.x + messageBox.width, controlBox.x + controlBox.width, options);
}

/**
 * Assert that a control's painted box stays clear of every surrounding border band.
 * @param {{x: number, y: number, width: number, height: number}} paintedBox painted visual box of the control
 * @param {Array<{x: number, y: number, width: number, height: number, side?: 'top'|'right'|'bottom'|'left', owner?: string}>} borderBands visible border strips in the same stacking layer
 * @param {{minClearance?: number, label?: string}} [options] comparison options
 */
export function assertNoBorderOverlap(paintedBox, borderBands, { minClearance = 0, label = 'painted control' } = {}) {
  for (const band of borderBands) {
    const horiz = band.side === 'top' || band.side === 'bottom' || (!band.side && band.width >= band.height);
    const [a0, a1, b0, b1] = horiz
      ? [paintedBox.x, paintedBox.x + paintedBox.width, band.x, band.x + band.width]
      : [paintedBox.y, paintedBox.y + paintedBox.height, band.y, band.y + band.height];
    if (Math.min(a1, b1) - Math.max(a0, b0) <= 0) {
      continue;
    }
    const clearance = horiz
      ? Math.max(paintedBox.y - (band.y + band.height), band.y - (paintedBox.y + paintedBox.height))
      : Math.max(paintedBox.x - (band.x + band.width), band.x - (paintedBox.x + paintedBox.width));
    if (clearance < minClearance - 0.05) {
      const target = [band.owner, band.side ?? (horiz ? 'horizontal' : 'vertical'), 'border'].filter(Boolean).join(' ');
      const detail = clearance < 0
        ? `overlaps ${target} by ${round(-clearance)}px`
        : `clears ${target} by ${round(clearance)}px (need at least ${minClearance}px)`;
      throw new Error(`Expected ${label} clear of container borders, but it ${detail}.`);
    }
  }
}

const DEFAULT_BORDER_SKIP = '[popover], .menu, .add-bar__popup, .combo-box__list, .toast, dialog, .sync-indicator';
const INTERACTIVE_SELECTOR = 'button, a[href], input:not([type="hidden"]), select, textarea, summary, [role="button"], [role="tab"], [role="switch"], [role="checkbox"], [role="radio"]';

/**
 * Verify that every visible interactive control under `root` keeps its default, hover, active,
 * and focus painted chrome clear of surrounding same-layer borders under reduced motion.
 * @param {import('@playwright/test').Page | import('@playwright/test').FrameLocator | import('@playwright/test').Locator} root page, frame, or container locator
 * @param {{minClearance?: number, label?: string, skip?: string, states?: Array<'default'|'hover'|'active'|'focus'>}} [options] check options
 */
export async function expectNoBorderOverlap(root, {
  minClearance = 0,
  label = 'page',
  skip = '',
  states = ['default', 'hover', 'active', 'focus'],
} = {}) {
  const target = typeof root.mainFrame === 'function' || typeof root.evaluate !== 'function' ? root.locator('body') : root;
  const skipSelector = skip ? `${DEFAULT_BORDER_SKIP}, ${skip}` : DEFAULT_BORDER_SKIP;
  const findings = await target.evaluate((container, config) => {
    const doc = container.ownerDocument;
    const win = doc.defaultView;
    const freeze = doc.createElement('style');
    freeze.textContent = '*, *::before, *::after { transition-duration: 0s !important; animation-duration: 0s !important; }';
    doc.head.append(freeze);

    const isTransparent = (color) => !color || color === 'transparent'
      || (/rgba?\(([^)]+)\)/.test(color) && parseFloat(color.match(/rgba?\(([^)]+)\)/)[1].split(/[\s,/]+/).filter(Boolean)[3]) === 0);
    const COLOR_FN = /(?:rgba?|hsla?|color|oklch|oklab|lab|lch|hwb)\([^)]*\)/g;
    const SIDES = [['top', 'Top'], ['right', 'Right'], ['bottom', 'Bottom'], ['left', 'Left']];
    const CLIP = new Set(['hidden', 'clip', 'auto', 'scroll']);

    const parseShadow = (boxShadow) => {
      const out = { top: 0, right: 0, bottom: 0, left: 0, painted: false };
      if (!boxShadow || boxShadow === 'none') {
        return out;
      }
      for (const layer of boxShadow.split(/,(?![^(]*\))/)) {
        const colors = layer.match(COLOR_FN);
        if (colors && isTransparent(colors[0])) {
          continue;
        }
        out.painted = true;
        if (/\binset\b/.test(layer)) {
          continue;
        }
        const [ox = 0, oy = 0, blur = 0, spread = 0] = [...layer.replace(COLOR_FN, '').matchAll(/-?\d+(?:\.\d+)?px/g)].map((m) => parseFloat(m[0]));
        const reach = spread + blur / 2;
        out.left = Math.max(out.left, reach - ox);
        out.right = Math.max(out.right, reach + ox);
        out.top = Math.max(out.top, reach - oy);
        out.bottom = Math.max(out.bottom, reach + oy);
      }
      return out;
    };

    const describe = (el) => {
      const cls = [...el.classList].filter((c) => !['is-hover', 'is-active', 'is-focus'].includes(c)).slice(0, 3).map((c) => `.${c}`).join('');
      const aria = el.getAttribute('aria-label') ? `[aria-label="${el.getAttribute('aria-label')}"]` : '';
      const pressed = el.getAttribute('aria-pressed') ? `[aria-pressed="${el.getAttribute('aria-pressed')}"]` : '';
      return `${el.tagName.toLowerCase()}${cls}${aria}${pressed}`;
    };

    const layerRoot = (el) => {
      for (let n = el; n && n !== doc.body && n !== doc.documentElement; n = n.parentElement) {
        const s = win.getComputedStyle(n);
        if (s.position === 'fixed' || s.position === 'sticky' || (Number(s.zIndex) > 0)) {
          return n;
        }
      }
      return doc.body;
    };

    const clipBounds = (el) => {
      let [left, top, right, bottom] = [-Infinity, -Infinity, Infinity, Infinity];
      for (let p = el.parentElement; p && p !== doc.documentElement; p = p.parentElement) {
        const s = win.getComputedStyle(p);
        if (CLIP.has(s.overflowX) || CLIP.has(s.overflowY)) {
          const r = p.getBoundingClientRect();
          if (CLIP.has(s.overflowX)) {
            left = Math.max(left, r.left + parseFloat(s.borderLeftWidth));
            right = Math.min(right, r.right - parseFloat(s.borderRightWidth));
          }
          if (CLIP.has(s.overflowY)) {
            top = Math.max(top, r.top + parseFloat(s.borderTopWidth));
            bottom = Math.min(bottom, r.bottom - parseFloat(s.borderBottomWidth));
          }
        }
      }
      return { left, top, right, bottom };
    };

    const intersect = (box, clip) => {
      const [x, y, r, b] = [Math.max(box.x, clip.left), Math.max(box.y, clip.top), Math.min(box.x + box.width, clip.right), Math.min(box.y + box.height, clip.bottom)];
      return r > x && b > y ? { ...box, x, y, width: r - x, height: b - y } : null;
    };

    const isVisible = (el) => (!el.checkVisibility || el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }))
      && Boolean(intersect({ x: el.getBoundingClientRect().left, y: el.getBoundingClientRect().top, width: el.getBoundingClientRect().width, height: el.getBoundingClientRect().height }, clipBounds(el)));

    const hasOutline = (s) => parseFloat(s.outlineWidth) > 0 && s.outlineStyle !== 'none' && !isTransparent(s.outlineColor);
    const hasBorder = (s) => SIDES.some(([, k]) => parseFloat(s[`border${k}Width`]) > 0 && s[`border${k}Style`] !== 'none' && !isTransparent(s[`border${k}Color`]));
    const expand = (box, s, sh) => {
      const out = hasOutline(s) ? Math.max(0, parseFloat(s.outlineOffset) + parseFloat(s.outlineWidth)) : 0;
      const [t, r, b, l] = [Math.max(sh.top, out), Math.max(sh.right, out), Math.max(sh.bottom, out), Math.max(sh.left, out)];
      return { x: box.x - l, y: box.y - t, width: box.width + l + r, height: box.height + t + b };
    };

    const pseudoBox = (el, name) => {
      const p = win.getComputedStyle(el, name);
      if (!p.content || p.content === 'none' || p.content === 'normal') {
        return null;
      }
      const sh = parseShadow(p.boxShadow);
      if (isTransparent(p.backgroundColor) && p.backgroundImage === 'none' && !hasBorder(p) && !sh.painted && !hasOutline(p)) {
        return null;
      }
      const er = el.getBoundingClientRect();
      const es = win.getComputedStyle(el);
      const cb = { left: er.left + parseFloat(es.borderLeftWidth), top: er.top + parseFloat(es.borderTopWidth), right: er.right - parseFloat(es.borderRightWidth), bottom: er.bottom - parseFloat(es.borderBottomWidth) };
      const [l, t, r, b, w0, h0] = [p.left, p.top, p.right, p.bottom, p.width, p.height].map(parseFloat);
      const padH = p.boxSizing === 'content-box' ? parseFloat(p.paddingLeft) + parseFloat(p.paddingRight) + parseFloat(p.borderLeftWidth) + parseFloat(p.borderRightWidth) : 0;
      const padV = p.boxSizing === 'content-box' ? parseFloat(p.paddingTop) + parseFloat(p.paddingBottom) + parseFloat(p.borderTopWidth) + parseFloat(p.borderBottomWidth) : 0;
      const x = Number.isFinite(l) ? cb.left + l : (Number.isFinite(r) && Number.isFinite(w0) ? cb.right - r - w0 - padH : cb.left);
      const y = Number.isFinite(t) ? cb.top + t : (Number.isFinite(b) && Number.isFinite(h0) ? cb.bottom - b - h0 - padV : cb.top);
      const width = Number.isFinite(l) && Number.isFinite(r) ? cb.right - r - (cb.left + l) : (Number.isFinite(w0) ? w0 + padH : 0);
      const height = Number.isFinite(t) && Number.isFinite(b) ? cb.bottom - b - (cb.top + t) : (Number.isFinite(h0) ? h0 + padV : 0);
      return width > 0 && height > 0 ? expand({ x, y, width, height }, p, sh) : null;
    };

    const paintedBox = (el) => {
      const s = win.getComputedStyle(el);
      const sh = parseShadow(s.boxShadow);
      const paints = !isTransparent(s.backgroundColor) || s.backgroundImage !== 'none' || hasBorder(s) || sh.painted || hasOutline(s);
      const r = el.getBoundingClientRect();
      const raw = paints ? expand({ x: r.left, y: r.top, width: r.width, height: r.height }, s, sh) : (pseudoBox(el, '::before') ?? pseudoBox(el, '::after'));
      return raw ? intersect(raw, clipBounds(el)) : null;
    };

    try {
      const owners = [];
      for (const el of container.querySelectorAll('*')) {
        if (el.closest(config.skipSelector) || !isVisible(el)) {
          continue;
        }
        const s = win.getComputedStyle(el);
        const r = el.getBoundingClientRect();
        const clip = clipBounds(el);
        const owner = describe(el);
        const bands = [];
        for (const [side, key] of SIDES) {
          const w = parseFloat(s[`border${key}Width`]);
          if (w <= 0 || s[`border${key}Style`] === 'none' || s[`border${key}Style`] === 'hidden' || isTransparent(s[`border${key}Color`])) {
            continue;
          }
          const raw = side === 'top' ? { x: r.left, y: r.top, width: r.width, height: w }
            : side === 'bottom' ? { x: r.left, y: r.bottom - w, width: r.width, height: w }
              : side === 'left' ? { x: r.left, y: r.top, width: w, height: r.height }
                : { x: r.right - w, y: r.top, width: w, height: r.height };
          const clipped = intersect({ ...raw, side, owner }, clip);
          if (clipped) {
            bands.push(clipped);
          }
        }
        if (bands.length > 0) {
          owners.push({ el, layer: layerRoot(el), bands });
        }
      }

      const samples = [];
      const stateClass = { default: null, hover: 'is-hover', active: 'is-active', focus: 'is-focus' };
      for (const control of container.querySelectorAll(config.interactiveSelector)) {
        if (control.closest(config.skipSelector) || !isVisible(control)) {
          continue;
        }
        const layer = layerRoot(control);
        const bands = owners.filter((o) => o.layer === layer && o.el !== control && !control.contains(o.el)).flatMap((o) => o.bands);
        if (bands.length === 0) {
          continue;
        }
        const disabled = control.matches(':disabled') || control.getAttribute('aria-disabled') === 'true';
        const desc = describe(control);
        for (const state of config.states) {
          if (state !== 'default' && disabled && !(state === 'focus' && !control.matches(':disabled'))) {
            continue;
          }
          const cls = stateClass[state];
          const add = cls && !control.classList.contains(cls);
          if (add) {
            control.classList.add(cls);
          }
          const box = paintedBox(control);
          if (add) {
            control.classList.remove(cls);
          }
          if (box) {
            samples.push({ label: `${config.label}: ${desc} (${state})`, paintedBox: box, bands });
          }
        }
      }
      return samples;
    }
    finally {
      freeze.remove();
    }
  }, { interactiveSelector: INTERACTIVE_SELECTOR, skipSelector, label, states });

  const errors = [];
  const seen = new Set();
  for (const sample of findings) {
    try {
      assertNoBorderOverlap(sample.paintedBox, sample.bands, { minClearance, label: sample.label });
    }
    catch (error) {
      const key = error.message.replace(/\[aria-label="[^"]*"\]/g, '');
      if (!seen.has(key)) {
        seen.add(key);
        errors.push(error.message);
      }
    }
  }
  if (errors.length > 0) {
    const shown = errors.slice(0, 40).join('\n');
    const extra = errors.length > 40 ? `\n... and ${errors.length - 40} more unique` : '';
    throw new Error(`${errors.length} unique border overlap(s) detected:\n${shown}${extra}`);
  }
}
