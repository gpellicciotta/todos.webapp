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
