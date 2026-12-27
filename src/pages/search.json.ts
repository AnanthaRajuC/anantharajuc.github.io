import { getEntry } from 'astro:content';
import { formatDate, getPosts, getProjects, getTags, summary, type Post } from '../lib/site';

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

function sections(post: Post): Section[] {
  const base = { k: 'post' as const, t: post.data.title, c: formatDate(post.data.date, { month: 'short', year: 'numeric' }) };
  // Splitting on the headings leaves: opening, heading, its text, heading, its text...
  const parts = (post.rendered?.html ?? '').split(/(<h[1-6]\b[^>]*\sid="[^"]*"[^>]*>[\s\S]*?<\/h[1-6]>)/);
  const list: Section[] = [{ ...base, h: '', u: `/${post.id}/`, x: toText(parts[0]) || summary(post) }];
  for (let i = 1; i < parts.length; i += 2) {
    const id = parts[i].match(/\sid="([^"]*)"/)![1];
    list.push({ ...base, h: toText(parts[i]), u: `/${post.id}/#${id}`, x: toText(parts[i + 1]) });
  }
  return list;
}

export async function GET() {
  const { description, projects } = await getProjects();
  const about = (await getEntry('pages', 'about'))!.data;
  const page = (t: string, u: string, x: string): Section => ({ k: 'page', t, h: '', u, c: 'Page', x });

  return Response.json([
    ...(await getPosts()).flatMap(sections),
    ...(await getTags()).map((tag): Section => ({
      k: 'topic',
      t: tag.name,
      h: '',
      u: `/tag/${tag.slug}/`,
      c: `${tag.posts.length} ${tag.posts.length === 1 ? 'post' : 'posts'}`,
      x: '',
    })),
    page('Projects', '/projects/', [description, ...projects.map((p) => `${p.name}: ${p.text}`)].join(' ')),
    page('About', '/about/', [
      about.role,
      about.focus,
      ...(about.experience ?? []).map((job) => `${job.role}, ${job.company}. ${job.summary}`),
      ...(about.skills ?? []).flatMap((skill) => skill.items),
    ].join(' ')),
    page('Contact', '/contact/', 'Email, report a problem with a project, or a mistake in a post.'),
    page('Tags', '/tags/', 'Every topic on the blog.'),
  ]);
}
