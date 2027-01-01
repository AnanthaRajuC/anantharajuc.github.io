import { getCollection, getEntry, type CollectionEntry } from 'astro:content';
import { CATEGORIES } from './topics';

export const SITE = {
  title: 'Anantha Raju C',
  tagline: 'Backend systems, data and developer tooling.',
  email: 'arcswdev@gmail.com',
  links: [
    ['GitHub', 'https://github.com/AnanthaRajuC'],
    ['LinkedIn', 'https://in.linkedin.com/in/anantharajuc'],
    ['X', 'https://twitter.com/anantharajuc'],
    ['Medium', 'https://medium.com/@arcswdev'],
    ['dev.to', 'https://dev.to/anantharajuc'],
    ['Stack Overflow', 'https://stackoverflow.com/users/3711562/anantha-raju-c'],
  ],
};

export type Post = CollectionEntry<'posts'>;

/** Published posts, archived ones included, newest first. Drafts show only in `npm run dev`. */
export async function getAllPosts(): Promise<Post[]> {
  const posts = await getCollection('posts', ({ data }) => import.meta.env.DEV || !data.draft);
  return posts.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf() || a.id.localeCompare(b.id));
}

export const isArchived = (post: Post) => !!post.filePath?.includes('/posts/archive/');

/** The posts that are not archived: what the home and Writing pages, tags, related articles and the feed show. */
export const getPosts = async () => (await getAllPosts()).filter((post) => !isArchived(post));

export const getArchivedPosts = async () => (await getAllPosts()).filter(isArchived);

export const tagSlug = (tag: string) =>
  tag.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export async function getTags() {
  const tags = new Map<string, { slug: string; name: string; posts: Post[] }>();
  for (const post of await getPosts()) {
    for (const name of post.data.tags) {
      const slug = tagSlug(name);
      if (!tags.has(slug)) tags.set(slug, { slug, name, posts: [] });
      tags.get(slug)!.posts.push(post);
    }
  }
  return [...tags.values()].sort((a, b) => a.name.localeCompare(b.name));
}

/** The merged subjects, each with the posts of all its tags, newest first. */
export async function getSubjects() {
  const posts = await getPosts();
  return CATEGORIES.filter((category) => category.merged).map((category) => {
    const members = category.tags.map(tagSlug);
    return {
      slug: tagSlug(category.name),
      name: category.name,
      members,
      posts: posts.filter((post) => post.data.tags.some((tag) => members.includes(tagSlug(tag)))),
    };
  });
}

/** Where a tag on a post leads: its subject's page with the tag picked out, or its own page if it is in no merged subject. */
export function tagLink(tag: string) {
  const slug = tagSlug(tag);
  const subject = CATEGORIES.find((category) => category.merged && category.tags.some((name) => tagSlug(name) === slug));
  return subject ? `/tag/${tagSlug(subject.name)}/?tag=${slug}` : `/tag/${slug}/`;
}

export const formatDate = (date: Date, options: Intl.DateTimeFormatOptions) =>
  date.toLocaleDateString('en-GB', { timeZone: 'UTC', ...options });

const fromUnsplash = (url: string) => url.startsWith('https://images.unsplash.com/');

/**
 * Ask Unsplash for an image of this width instead of the 2000px original, in AVIF or WebP where the browser takes them.
 * With a `ratio` (height over width) it also crops to that shape, so nothing is downloaded only to be cut off.
 */
export const sizedImage = (url: string, width: number, ratio?: number) => {
  if (!fromUnsplash(url)) return url;
  const sized = url.replace(/([?&]w=)\d+/, `$1${width}`).replace(/([?&])fm=jpg(?=&|$)/, '$1auto=format');
  if (!ratio) return sized;
  return `${sized.replace(/([?&])fit=[^&]*&?/, '$1').replace(/&$/, '')}&fit=crop&h=${Math.round(width * ratio)}`;
};

/**
 * Attributes for an <img> that let each screen download the width it needs.
 * `sizes` says how wide the picture is shown, allowing for any cropping by `object-fit: cover`.
 */
export const responsiveImage = (url: string, widths: number[], sizes: string, ratio?: number) => ({
  src: sizedImage(url, widths.at(-1)!, ratio),
  ...(fromUnsplash(url) && {
    srcset: widths.map((width) => `${sizedImage(url, width, ratio)} ${width}w`).join(', '),
    sizes,
  }),
});

/** The post's description, or else the start of its first real paragraph. */
export function summary(post: Post) {
  if (post.data.description) return post.data.description;
  const text = (post.body ?? '')
    .replace(/^```[\s\S]*?^```/gm, '')
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    // Skip headings, lists, tables, quotes, images and raw HTML.
    .filter((block) => !/^([#>|<!]|[-*+] |\d+\. )/.test(block))
    .map((block) =>
      block
        .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
        .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
        .replace(/<(https?:[^>]+)>/g, '$1')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/[*`\\]|\b_|_\b/g, '')
        .replace(/\s+/g, ' ')
        .trim(),
    )
    .find((block) => block.length > 40);
  if (!text || text.length <= 160) return text ?? '';
  return `${text.slice(0, text.lastIndexOf(' ', 160)).replace(/[,.;:]$/, '')}…`;
}

/** A post's words without the Markdown around them. Code is kept, so it can be searched. */
export function plainText(post: { body?: string }) {
  return (post.body ?? '')
    .split(/^\s*```.*$/m)
    .map((part, i) =>
      i % 2
        ? part // inside a code block
        : part
            .replace(/<!--[\s\S]*?-->/g, ' ')
            .replace(/<(script|noscript|iframe)[\s\S]*?<\/\1>/g, ' ')
            .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
            .replace(/\[((?:\\.|\[[^\[\]]*\]|[^\[\]\\])*)\]\([^)]*\)/g, '$1')
            .replace(/^\s*\|?[\s:|-]+\|[\s:|-]*$/gm, ' ')
            .replace(/^#{1,6}\s+|^\s*[-*+>]\s+|[*`|]|\\$/gm, ' ')
            .replace(/\\(.)/g, '$1')
            .replace(/&lt;/g, '<')
            .replace(/&gt;/g, '>')
            .replace(/&amp;/g, '&'),
    )
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export const readingMinutes = (post: { body?: string }) => Math.max(1, Math.round(plainText(post).split(' ').length / 220));

/** Posts sharing tags with this one. A rare shared tag counts for more than a common one. */
export function relatedPosts(post: Post, posts: Post[], limit = 3) {
  const uses = new Map<string, number>();
  for (const tag of posts.flatMap((p) => p.data.tags)) uses.set(tag, (uses.get(tag) ?? 0) + 1);
  return posts
    .filter((other) => other.id !== post.id)
    .map((other) => ({
      other,
      score: other.data.tags.filter((tag) => post.data.tags.includes(tag)).reduce((sum, tag) => sum + 1 / uses.get(tag)!, 0),
    }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score) // ties stay newest first
    .slice(0, limit)
    .map(({ other }) => other);
}

export async function getProjects() {
  const { data } = (await getEntry('pages', 'projects'))!;
  return { description: data.description, projects: data.projects ?? [] };
}

export type Project = NonNullable<CollectionEntry<'pages'>['data']['projects']>[number];

const tagAliases: Record<string, string> = { 'dbt-core': 'dbt', kafka: 'apache-kafka', maven: 'apache-maven' };

/** The slug of the tag a skill or technology goes by. */
export const aliasSlug = (name: string) => tagAliases[tagSlug(name)] ?? tagSlug(name);

/** The tag page for a skill or technology, if any post is tagged with it. */
export function topicLink(name: string, tagSlugs: Set<string>) {
  const slug = aliasSlug(name);
  return tagSlugs.has(slug) ? `/tag/${slug}/` : undefined;
}

const WORDS = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen', 'Twenty', 'Twenty-one', 'Twenty-two', 'Twenty-three', 'Twenty-four', 'Twenty-five', 'Twenty-six', 'Twenty-seven', 'Twenty-eight', 'Twenty-nine', 'Thirty'];

/** A number to start a sentence with, in words up to thirty. */
export const inWords = (count: number) => WORDS[count] ?? String(count);
