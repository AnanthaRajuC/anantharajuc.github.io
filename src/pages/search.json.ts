import { getCollection, getEntry } from 'astro:content';
import { SHELVES } from '../lib/books';
import { formatDate, getAllPosts, getProjects, getSubjects, getTags, isArchived, plainText, summary, type Post } from '../lib/site';

// Everything the search popup looks through, fetched the first time it is opened.
// Posts are split at their headings, so a result can open at the right section.

export interface Section {
  k: 'post' | 'topic' | 'page';
  t: string; // page title
  h: string; // section heading, empty for the opening of a page
  u: string; // address, with #anchor for a section
  c: string; // short context shown after the title
  x: string; // text
}

const entities: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };

/** Rendered HTML as the words a reader sees. */
const toText = (html: string) =>
  html
    .replace(/<(script|style|noscript|figcaption|button)\b[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<\/?(p|div|li|ul|ol|br|hr|tr|td|th|table|pre|blockquote|figure|section|h[1-6])\b[^>]*>/gi, ' ')
    .replace(/<[^>]+>/g, '')
    .replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (match, name: string) => {
      if (name[0] !== '#') return entities[name.toLowerCase()] ?? match;
      return String.fromCodePoint(Number(name[1].toLowerCase() === 'x' ? `0${name.slice(1)}` : name.slice(1)));
    })
    .replace(/\s+/g, ' ')
    .trim();

/** A page split at its headings: its opening, then one entry for each section. */
function split(base: Omit<Section, 'h' | 'x'>, html = '', opening = ''): Section[] {
  // Splitting on the headings leaves: opening, heading, its text, heading, its text...
  const parts = html.split(/(<h[1-6]\b[^>]*\sid="[^"]*"[^>]*>[\s\S]*?<\/h[1-6]>)/);
  const list: Section[] = [{ ...base, h: '', x: toText(parts[0]) || opening }];
  for (let i = 1; i < parts.length; i += 2) {
    const id = parts[i].match(/\sid="([^"]*)"/)![1];
    list.push({ ...base, h: toText(parts[i]), u: `${base.u}#${id}`, x: toText(parts[i + 1]) });
  }
  return list;
}

function sections(post: Post): Section[] {
  const when = formatDate(post.data.date, { month: 'short', year: 'numeric' });
  const base = { k: 'post' as const, t: post.data.title, c: isArchived(post) ? `Archived · ${when}` : when };
  const list = split({ ...base, u: `/${post.id}/` }, post.rendered?.html, summary(post));
  // The books are data rather than text, so they are added shelf by shelf.
  for (const [id, name] of SHELVES) {
    const books = post.data.books?.filter((book) => book.shelf === id) ?? [];
    if (books.length) list.push({ ...base, h: name, u: `/${post.id}/#shelf-${id}`, x: books.map((b) => `${b.title}, ${b.author}`).join('. ') });
  }
  return list;
}

export async function GET() {
  const { description, projects } = await getProjects();
  const about = (await getEntry('pages', 'about'))!;
  const { title: toolsTitle, tools = [] } = (await getEntry('pages', 'works-with'))!.data;
  const page = (t: string, u: string, x: string): Section => ({ k: 'page', t, h: '', u, c: 'Page', x });

  return Response.json([
    ...(await getAllPosts()).flatMap(sections),
    ...[...(await getTags()), ...(await getSubjects())].map((tag): Section => ({
      k: 'topic',
      t: tag.name,
      h: '',
      u: `/tag/${tag.slug}/`,
      c: `${tag.posts.length} ${tag.posts.length === 1 ? 'post' : 'posts'}`,
      x: '',
    })),
    page('Projects', '/projects/', [description, ...projects.map((p) => `${p.name}: ${p.text}`)].join(' ')),
    ...(await getCollection('projects')).flatMap(({ id, data, rendered }) =>
      split({ k: 'page', t: data.title, u: `/projects/${id}/`, c: 'Case study' }, rendered?.html, data.description)),
    page('About', '/about/', plainText(about)),
    page(toolsTitle, '/works-with/', tools.flatMap(({ name, items }) => [`${name}.`, ...items.map((tool) => `${tool.name}: ${tool.text}`)]).join(' ')),
    page('Contact', '/contact/', 'Email, report a problem with a project, or a mistake in a post.'),
    page('Writing', '/writing/', 'Every post, newest first.'),
    page('Tags', '/tags/', 'Every topic on the blog.'),
    page('Archive', '/archive/', 'Older posts that may be out of date.'),
  ]);
}
