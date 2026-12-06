// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest';
import { renderLinks, renderNote } from '../../src/js/ui/markdown.js';

/**
 * Render note nodes to HTML text, for comparison.
 * @param {string} text the Markdown source
 * @returns {string} the HTML
 */
function html(text) {
  const host = document.createElement('div');
  host.append(...renderNote(text, document));
  return host.innerHTML;
}

/**
 * Render note nodes inside a container element for DOM assertions.
 * @param {string} text the Markdown source
 * @returns {HTMLDivElement} the container
 */
function box(text) {
  const host = document.createElement('div');
  host.append(...renderNote(text, document));
  return host;
}

describe('renderNote', () => {
  it('renders paragraphs and keeps line breaks inside a paragraph', () => {
    expect(html('First line\nSecond line\n\nSecond paragraph.')).toBe(
      '<p>First line<br>Second line</p><p>Second paragraph.</p>',
    );
  });

  it('renders bold, italic, and inline code without formatting inside code', () => {
    expect(html('Use **matte** paint, *two* coats, and `**raw** https://example.com`.')).toBe(
      '<p>Use <strong>matte</strong> paint, <em>two</em> coats, and <code>**raw** https://example.com</code>.</p>',
    );
  });

  it('renders one-level bullet and numbered lists with inline formatting', () => {
    expect(html('- **Primer**\n* *Top* coat\n\n1. Sand\n2. Wipe with `cloth`')).toBe(
      '<ul><li><strong>Primer</strong></li><li><em>Top</em> coat</li></ul>'
      + '<ol><li>Sand</li><li>Wipe with <code>cloth</code></li></ol>',
    );
  });

  it('renders headings # to ### as bold paragraph lines, never document headings', () => {
    const root = box('# Main\n## Sub *note*\n### Third\n#### Not a heading');
    expect(root.querySelector('h1, h2, h3, h4')).toBeNull();
    expect(root.innerHTML).toBe(
      '<p><strong>Main</strong></p>'
      + '<p><strong>Sub <em>note</em></strong></p>'
      + '<p><strong>Third</strong></p>'
      + '<p>#### Not a heading</p>',
    );
  });

  it('renders Markdown links for https, http, mailto, www, and app routes', () => {
    const root = box(
      '[Secure](https://example.com/a), [Plain](http://example.com/b), '
      + '[Mail](mailto:ann@example.com), [Web](www.example.com/c), '
      + '[Settings](#/settings), [Bin](https://todos.pellicciotta.com/#/bin).',
    );
    const links = [...root.querySelectorAll('a')].map((anchor) => ({
      text: anchor.textContent,
      href: anchor.getAttribute('href'),
      target: anchor.getAttribute('target'),
      rel: anchor.getAttribute('rel'),
    }));
    expect(links).toEqual([
      { text: 'Secure', href: 'https://example.com/a', target: '_blank', rel: 'noopener noreferrer' },
      { text: 'Plain', href: 'http://example.com/b', target: '_blank', rel: 'noopener noreferrer' },
      { text: 'Mail', href: 'mailto:ann@example.com', target: '_blank', rel: 'noopener noreferrer' },
      { text: 'Web', href: 'https://www.example.com/c', target: '_blank', rel: 'noopener noreferrer' },
      { text: 'Settings', href: '#/settings', target: null, rel: null },
      { text: 'Bin', href: '#/bin', target: null, rel: null },
    ]);
  });

  it('turns bare https://, http://, and www. addresses into clickable links', () => {
    const root = box(
      'See https://example.com/guide and http://example.com/old and www.example.com/shop '
      + 'plus https://todos.pellicciotta.com/#/tasks',
    );
    const links = [...root.querySelectorAll('a')].map((anchor) => ({
      text: anchor.textContent,
      href: anchor.getAttribute('href'),
      target: anchor.getAttribute('target'),
      rel: anchor.getAttribute('rel'),
    }));
    expect(links).toEqual([
      { text: 'https://example.com/guide', href: 'https://example.com/guide', target: '_blank', rel: 'noopener noreferrer' },
      { text: 'http://example.com/old', href: 'http://example.com/old', target: '_blank', rel: 'noopener noreferrer' },
      { text: 'www.example.com/shop', href: 'https://www.example.com/shop', target: '_blank', rel: 'noopener noreferrer' },
      { text: 'https://todos.pellicciotta.com/#/tasks', href: '#/tasks', target: null, rel: null },
    ]);
  });

  it('leaves trailing punctuation outside bare links while keeping balanced parentheses', () => {
    const root = box(
      'Check https://example.com/a., (see https://example.com/b), www.example.com/c! '
      + 'and (read https://en.wikipedia.org/wiki/Paint_(material)).',
    );
    const links = [...root.querySelectorAll('a')].map((anchor) => anchor.getAttribute('href'));
    expect(links).toEqual([
      'https://example.com/a',
      'https://example.com/b',
      'https://www.example.com/c',
      'https://en.wikipedia.org/wiki/Paint_(material)',
    ]);
    expect(root.textContent).toBe(
      'Check https://example.com/a., (see https://example.com/b), www.example.com/c! '
      + 'and (read https://en.wikipedia.org/wiki/Paint_(material)).',
    );
  });

  it('links bare URLs inside bold and italic text and ignores embedded tokens', () => {
    const root = box('**https://example.com/bold** and *www.example.com/em* not foohttps://example.com or a.www.example.com');
    expect([...root.querySelectorAll('a')].map((anchor) => anchor.getAttribute('href'))).toEqual([
      'https://example.com/bold',
      'https://www.example.com/em',
    ]);
    expect(root.querySelector('strong a')).not.toBeNull();
    expect(root.querySelector('em a')).not.toBeNull();
  });

  it('renders unsafe HTML, disallowed schemes, and image syntax as plain text without extra elements', () => {
    const root = box(
      '<script>alert(1)</script>\n'
      + '<img onerror="alert(1)" src=x>\n'
      + '[bad](javascript:alert(1)) [data](data:text/html,hi) [ftp](ftp://example.com) [rel](page.html)\n'
      + 'javascript:alert(1)\n'
      + '![photo](https://example.com/a.png) ![icon](img/icons/bin.svg) ![shot](img/add-task.png)',
    );
    expect(root.querySelector('script, img, svg, figure, a')).toBeNull();
    expect(root.textContent).toContain('<script>alert(1)</script>');
    expect(root.textContent).toContain('<img onerror="alert(1)" src=x>');
    expect(root.textContent).toContain('bad data ftp rel');
    expect(root.textContent).toContain('javascript:alert(1)');
    expect(root.textContent).toContain('photo icon shot');
  });

  it('returns an empty array for empty or blank notes', () => {
    expect(renderNote('', document)).toEqual([]);
    expect(renderNote('   \n\n  ', document)).toEqual([]);
  });
});

/**
 * Render plain-text link nodes inside a container element for DOM assertions.
 * @param {string} text the plain text
 * @returns {HTMLDivElement} the container
 */
function plainBox(text) {
  const host = document.createElement('div');
  host.append(...renderLinks(text, document));
  return host;
}

describe('renderLinks', () => {
  it('turns bare https, http, www, mailto, and app-route addresses into clickable links', () => {
    const root = plainBox(
      'See https://example.com/guide, http://example.com/old, www.example.com/shop, '
      + 'mailto:ann@example.com, and https://todos.pellicciotta.com/#/tasks',
    );
    const links = [...root.querySelectorAll('a')].map((anchor) => ({
      text: anchor.textContent,
      href: anchor.getAttribute('href'),
      target: anchor.getAttribute('target'),
      rel: anchor.getAttribute('rel'),
    }));
    expect(links).toEqual([
      { text: 'https://example.com/guide', href: 'https://example.com/guide', target: '_blank', rel: 'noopener noreferrer' },
      { text: 'http://example.com/old', href: 'http://example.com/old', target: '_blank', rel: 'noopener noreferrer' },
      { text: 'www.example.com/shop', href: 'https://www.example.com/shop', target: '_blank', rel: 'noopener noreferrer' },
      { text: 'mailto:ann@example.com', href: 'mailto:ann@example.com', target: '_blank', rel: 'noopener noreferrer' },
      { text: 'https://todos.pellicciotta.com/#/tasks', href: '#/tasks', target: null, rel: null },
    ]);
  });

  it('leaves trailing punctuation outside bare links while keeping balanced parentheses', () => {
    const root = plainBox(
      'Check https://example.com/a., (see https://example.com/b), www.example.com/c!, '
      + 'mailto:ann@example.com., and (read https://en.wikipedia.org/wiki/Paint_(material)).',
    );
    const links = [...root.querySelectorAll('a')].map((anchor) => anchor.getAttribute('href'));
    expect(links).toEqual([
      'https://example.com/a',
      'https://example.com/b',
      'https://www.example.com/c',
      'mailto:ann@example.com',
      'https://en.wikipedia.org/wiki/Paint_(material)',
    ]);
    expect(root.textContent).toBe(
      'Check https://example.com/a., (see https://example.com/b), www.example.com/c!, '
      + 'mailto:ann@example.com., and (read https://en.wikipedia.org/wiki/Paint_(material)).',
    );
  });

  it('keeps Markdown syntax and line breaks literal, linking only bare addresses inside [label](url)', () => {
    const text = '# Heading\n**bold** *italic* `code` [label](https://example.com/doc) and ![alt](www.example.com/pic.png)';
    const root = plainBox(text);
    expect(root.querySelector('h1, strong, em, code, img, p, br')).toBeNull();
    expect(root.textContent).toBe(text);
    const links = [...root.querySelectorAll('a')].map((anchor) => ({
      text: anchor.textContent,
      href: anchor.getAttribute('href'),
    }));
    expect(links).toEqual([
      { text: 'https://example.com/doc', href: 'https://example.com/doc' },
      { text: 'www.example.com/pic.png', href: 'https://www.example.com/pic.png' },
    ]);
  });

  it('keeps unsafe HTML, disallowed schemes, and embedded tokens as literal plain text', () => {
    const root = plainBox(
      '<script>alert(1)</script> '
      + '<img onerror="alert(1)" src=x> '
      + 'javascript:alert(1) data:text/html,hi ftp://example.com '
      + 'foohttps://example.com a.www.example.com foomailto:a@b.com mailto:not-an-email',
    );
    expect(root.querySelector('script, img, a')).toBeNull();
    expect(root.textContent).toContain('<script>alert(1)</script>');
    expect(root.textContent).toContain('<img onerror="alert(1)" src=x>');
    expect(root.textContent).toContain('javascript:alert(1)');
    expect(root.textContent).toContain('data:text/html,hi');
    expect(root.textContent).toContain('ftp://example.com');
  });

  it('returns an empty array for empty, null, or undefined input', () => {
    expect(renderLinks('', document)).toEqual([]);
    expect(renderLinks(null, document)).toEqual([]);
    expect(renderLinks(undefined, document)).toEqual([]);
  });
});
