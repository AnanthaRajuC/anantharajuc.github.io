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
