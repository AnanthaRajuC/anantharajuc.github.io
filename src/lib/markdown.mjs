// Presentation added to technical content at build time. Posts stay plain Markdown.

const element = (tagName, properties, children) => ({ type: 'element', tagName, properties, children });
const text = (value) => ({ type: 'text', value });
const span = (className, value) => element('span', { class: className }, [text(value)]);

const LABELS = {
  shell: 'Shell', sql: 'SQL', json: 'JSON', xml: 'XML', yml: 'YAML', yaml: 'YAML', java: 'Java',
  python: 'Python', javascript: 'JavaScript', properties: 'Properties', text: 'Text',
};

/** Wraps each code block in a panel with a language label. */
export const codePanel = {
  name: 'code-panel',
  // In plain-text blocks, such as directory trees, mute the branches and notes.
  line(line) {
    if (this.options.lang !== 'text') return;
    const value = line.children.map((c) => c.children?.map((t) => t.value).join('') ?? c.value).join('');
    const tree = value.match(/^([ │]*[├└]── )(\S+)(.*)$/);
    if (!tree) return;
    const [, branch, name, note] = tree;
    line.children = [span('tree-branch', branch), span('tree-name', name), span('tree-note', note)];
  },
  root(root) {
    const lang = this.options.lang;
    root.children = [
      element('figure', { class: 'code' }, [
        element('figcaption', {}, [span('lang', LABELS[lang] ?? lang)]),
        ...root.children,
      ]),
    ];
  },
};

const METHODS = 'GET|POST|PUT|PATCH|DELETE';
const method = (name) => span(`method ${name.toLowerCase()}`, name);
const methodList = new RegExp(`^(${METHODS})(, (${METHODS}))*$`);
const endpoint = new RegExp(`^(${METHODS}) (/\\S*)$`);
const status = /^([2-5])(00|01|02|03|04|05|09|15|22|29)( [A-Z][A-Za-z' -]+)?$/;

/** Colours HTTP methods and status codes in tables and inline code. */
export const httpBadges = {
  name: 'http-badges',
  element: [
    {
      filter: ['td'],
      visit(node, ctx) {
        const value = ctx.textContent(node).trim();
        if (!methodList.test(value) || node.children.some((c) => c.type !== 'text')) return;
        const badges = value.split(', ').flatMap((name) => [method(name), text(' ')]);
        return element('td', { ...node.properties }, badges.slice(0, -1));
      },
    },
    {
      filter: ['code'],
      visit(node, ctx) {
        const value = ctx.textContent(node);
        const code = status.exec(value);
        if (code) return element('code', { class: `status s${code[1]}` }, [text(value)]);
        const call = endpoint.exec(value);
        if (call) return element('code', {}, [method(call[1]), text(` ${call[2]}`)]);
      },
    },
  ],
};

const isLeadIn = (node) => node?.type === 'element' && node.tagName === 'strong';

/**
 * Picks out what a writer already stresses in bold, so it can be styled:
 * a paragraph opening with a bold sentence (a finding), a paragraph that is one
 * bold sentence (a takeaway), and a numbered list of bold questions (a checklist).
 */
export const emphasis = {
  name: 'emphasis',
  element: [
    {
      filter: ['p'],
      visit(node, ctx) {
        const [first] = node.children;
        if (!isLeadIn(first)) return;
        // Bold lines ending in a colon or starting with a number are used as headings; leave them.
        const lead = ctx.textContent(first).trim();
        // A space before the full stop means a command, as in `docker build .`.
        if (!/\S[.?]$/.test(lead) || /^\d/.test(lead)) return;
        const rest = ctx.textContent(node).trim().length - lead.length;
        if (rest > 60) ctx.setProperty(node, 'className', ['finding']);
        else if (rest === 0 && lead.length > 40) ctx.setProperty(node, 'className', ['takeaway']);
      },
    },
    {
      filter: ['ol'],
      visit(node, ctx) {
        const items = node.children.filter((child) => child.type === 'element');
        const asks = (item) => {
          const [first] = item.children;
          return isLeadIn(first) && ctx.textContent(item).includes('?');
        };
        if (items.length > 2 && items.every(asks)) ctx.setProperty(node, 'className', ['checklist']);
      },
    },
  ],
};
