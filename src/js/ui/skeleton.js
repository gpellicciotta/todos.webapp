/**
 * Loading skeletons: pulsing placeholders in the shape of a view or an editor panel that is not ready after
 * `INDICATOR_DELAY`, as ui-design.md Loading Skeletons specifies.
 * Placeholders show no text, hold nothing focusable, and hide from assistive technology;
 * a visually hidden "Loading…" status beside them speaks instead. app-chrome.css draws and pulses them.
 * A view whose rows sit below a toolbar or note supplies a head, built with `bone` and `textBone`,
 * so its first placeholder row lands on its first real row.
 */

/** The skeleton shape of each held view; Help shows at once, so it has none. */
const VIEW_SHAPES = Object.freeze({
  tasks: 'task-rows', list: 'task-rows', bin: 'task-rows', inbox: 'task-rows',
  lists: 'plain-rows', foods: 'plain-rows', stats: 'stats-rows', settings: 'sections', 'sync-log': 'sections', invitation: 'section',
});

/**
 * Create an element with placeholder children.
 * @param {Document} doc the document
 * @param {string} tag the tag name
 * @param {string} className the classes of the element
 * @param {string[]} [bones] the classes of each placeholder child
 * @returns {HTMLElement} the element
 */
export function bone(doc, tag, className, bones = []) {
  const element = doc.createElement(tag);
  element.className = className;
  for (const name of bones) {
    element.append(bone(doc, 'span', name));
  }
  return element;
}

/**
 * Create a bar the shape of a line of text: the text itself, drawn transparent over the placeholder fill.
 * It takes the room and wraps of the text it stands for, so a static string, such as a note, keeps its height.
 * @param {Document} doc the document
 * @param {string} text the text whose room the bar takes
 * @returns {HTMLElement} the `span.skeleton__text` element
 */
export function textBone(doc, text) {
  const element = bone(doc, 'span', 'skeleton__text');
  element.textContent = text;
  return element;
}

/**
 * Create a list of placeholder rows.
 * @param {Document} doc the document
 * @param {number} count the number of rows
 * @param {{dot?: boolean, more?: string[]}} [options] a status circle per row, and extra lines, such as the Stats dots
 * @returns {HTMLElement} the `ul.skeleton` element
 */
function rows(doc, count, { dot = false, more = [] } = {}) {
  const list = bone(doc, 'ul', 'skeleton');
  for (let index = 0; index < count; index += 1) {
    const row = bone(doc, 'li', dot ? 'skeleton__row' : 'skeleton__row skeleton__row--plain', dot ? ['skeleton__dot'] : []);
    row.append(bone(doc, 'span', 'skeleton__lines', ['skeleton__line skeleton__line--text', 'skeleton__line', ...more]));
    list.append(row);
  }
  return list;
}

/**
 * Create a placeholder label and field pair.
 * @param {Document} doc the document
 * @param {boolean} [tall] whether the field is a text area
 * @returns {HTMLElement} the field placeholder
 */
function field(doc, tall = false) {
  return bone(doc, 'span', 'skeleton__field', ['skeleton__line skeleton__line--label', tall ? 'skeleton__block skeleton__block--tall' : 'skeleton__block']);
}

/**
 * Create a group of placeholder fields.
 * @param {Document} doc the document
 * @param {string} className the classes of the group's frame, such as `settings__section`
 * @param {Node[]} parts the placeholders of the group
 * @returns {HTMLElement} the group
 */
function fields(doc, className, parts) {
  const frame = bone(doc, 'div', className);
  const group = bone(doc, 'div', 'skeleton skeleton--fields');
  group.append(...parts);
  frame.append(group);
  return frame;
}

/**
 * Create the skeleton of a view, which takes the place of the view while its first data loads.
 * @param {Document} doc the document
 * @param {string} view the view name, such as `tasks`
 * @param {{root: HTMLElement, rows: HTMLElement}} [head] the view's own frame above its rows, and the element of the rows
 * @returns {HTMLElement|null} the `.view-skeleton` element, or null for a view without a skeleton
 */
export function viewSkeleton(doc, view, head) {
  const shape = VIEW_SHAPES[view];
  if (!shape) {
    return null;
  }
  const element = bone(doc, 'div', 'view-skeleton');
  element.dataset.skeleton = shape;
  element.setAttribute('aria-hidden', 'true');
  if (head) {
    head.rows.append(rows(doc, shape === 'task-rows' ? 6 : 5, shape === 'task-rows' ? { dot: true } : { more: ['skeleton__line skeleton__line--wide'] }));
    element.append(head.root);
  }
  else if (shape === 'task-rows') {
    const root = bone(doc, 'div', view === 'list' ? 'task-view list-view' : 'task-view');
    const header = bone(doc, 'div', 'view-header');
    if (view === 'list') {
      header.append(bone(doc, 'div', 'skeleton skeleton--bar', ['skeleton__line skeleton__line--wide']));
    }
    const frame = bone(doc, 'div', 'task-list-frame');
    frame.append(rows(doc, 6, { dot: true }));
    root.append(header, frame);
    element.append(root);
  }
  else if (shape === 'plain-rows') {
    const root = bone(doc, 'div', 'lists-view');
    root.append(rows(doc, 5));
    element.append(root);
  }
  else if (shape === 'stats-rows') {
    const root = bone(doc, 'div', 'stats-view');
    root.append(bone(doc, 'span', 'skeleton__block'), rows(doc, 5, { more: ['skeleton__line skeleton__line--wide'] }));
    element.append(root);
  }
  else if (shape === 'section') {
    element.append(fields(doc, 'invitation', [bone(doc, 'span', 'skeleton__line skeleton__line--title'), bone(doc, 'span', 'skeleton__line skeleton__line--wide'), bone(doc, 'span', 'skeleton__line')]));
  }
  else {
    const root = bone(doc, 'div', 'settings');
    const title = () => bone(doc, 'span', 'skeleton__line skeleton__line--title');
    root.append(
      fields(doc, 'settings__section', [title(), field(doc), field(doc)]),
      fields(doc, 'settings__section', [title(), field(doc)]),
      fields(doc, 'settings__section', [title(), field(doc, true)]),
    );
    element.append(root);
  }
  return element;
}

/**
 * Create the placeholder of the task editor heading: the status circle and the description.
 * @param {Document} doc the document
 * @returns {HTMLElement} the heading placeholder
 */
export function headingSkeleton(doc) {
  const element = bone(doc, 'div', 'skeleton skeleton--heading', ['skeleton__dot', 'skeleton__line skeleton__line--title']);
  element.setAttribute('aria-hidden', 'true');
  return element;
}

/**
 * Create the placeholder sections of an editor panel body; the task editor adds its tabs.
 * @param {Document} doc the document
 * @param {boolean} task whether the panel is the task editor
 * @returns {HTMLElement[]} the placeholders, all hidden from assistive technology
 */
export function panelSkeleton(doc, task) {
  const line = (name) => bone(doc, 'span', `skeleton__line ${name}`);
  const section = (parts) => fields(doc, 'editor-panel__section', parts);
  const parts = task
    ? [
      bone(doc, 'div', 'skeleton skeleton--tabs', Array(4).fill('skeleton__line')),
      section([field(doc)]),
      section([field(doc), line('skeleton__line--wide')]),
      section([line('skeleton__line--wide'), bone(doc, 'span', 'skeleton__line')]),
    ]
    : [
      section([field(doc), field(doc, true)]),
      section([line('skeleton__line--title'), field(doc)]),
      section([line('skeleton__line--wide')]),
    ];
  for (const part of parts) {
    part.setAttribute('aria-hidden', 'true');
  }
  return parts;
}
