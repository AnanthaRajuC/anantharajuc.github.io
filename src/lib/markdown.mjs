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

const CLOTHS = ['rust', 'ink', 'green', 'ochre', 'plum', 'teal'];
const SKIP = new Set(['the', 'a', 'an', 'with', 'by', 'and', 'on']);

/** Two letters to stand in for a show's artwork. */
const initials = (name) =>
  name.split(/[\s-]+/).filter((word) => /^[A-Za-z]/.test(word) && !SKIP.has(word.toLowerCase()))
    .slice(0, 2).map((word) => word[0].toUpperCase()).join('');

/**
 * Lays out a podcast as a horizontal card. A card is one paragraph: the show's name in bold,
 * then bold "Host(s):", "Topic:" and "Description:" labels, each followed by its value.
 */
export const podcastCards = {
  name: 'podcast-cards',
  element: {
    filter: ['p'],
    visit(node, ctx) {
      const [first, ...rest] = node.children;
      if (!isLeadIn(first)) return;
      const fields = {};
      let field;
      for (const child of rest) {
        const label = isLeadIn(child) && /(Host|Topic|Description)/.exec(ctx.textContent(child));
        if (label) field = fields[label[1]] = [];
        else if (field && child.tagName !== 'br') field.push(child);
      }
      const { Host: host, Topic: topic, Description: about } = fields;
      if (!topic || !about) return;

      const name = ctx.textContent(first).trim();
      const plain = (nodes = []) => nodes.map((n) => ctx.textContent(n)).join('').trim();
      // Copy the text and links across, dropping the line-break backslashes around them.
      const inline = (nodes) =>
        nodes.map((n) =>
          n.tagName === 'a'
            ? element('a', { href: n.properties.href }, [text(ctx.textContent(n))])
            : text(ctx.textContent(n)),
        );
      const link = first.children.find((child) => child.tagName === 'a');
      const colour = [...name].reduce((sum, letter) => sum + letter.charCodeAt(0), 0) % CLOTHS.length;
      const topics = plain(topic).split(',').map((t) => t.trim()).filter(Boolean);

      return element('div', { class: 'podcast' }, [
        element('span', { class: `podcast-art cloth-${CLOTHS[colour]}`, 'aria-hidden': 'true' }, [text(initials(name))]),
        element('div', { class: 'podcast-body' }, [
          element('p', { class: 'podcast-name' }, [
            link ? element('a', { href: link.properties.href }, [text(name)]) : text(name),
          ]),
          // A dash means no host was recorded.
          ...(plain(host) && plain(host) !== '-'
            ? [element('p', { class: 'podcast-host' }, [text('Hosted by '), ...inline(host)])]
            : []),
          element('p', { class: 'podcast-about' }, inline(about)),
          element('p', { class: 'podcast-topics' }, topics.map((t) => element('span', {}, [text(t)]))),
        ]),
      ]);
    },
  },
};
