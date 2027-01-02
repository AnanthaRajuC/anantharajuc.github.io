import type { APIContext } from 'astro';
import { getCollection } from 'astro:content';
import { getAllPosts, getSubjects, getTags, type Post } from '../lib/site';

const changed = (post: Post) => (post.data.updated ?? post.data.date).toISOString().slice(0, 10);

export async function GET({ site }: APIContext) {
  const entry = (path: string, lastmod?: string) =>
    `<url><loc>${new URL(path, site).href}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}</url>`;
  const urls = [
    entry('/'),
    entry('/writing/'),
    entry('/about/'),
    entry('/works-with/'),
    entry('/contact/'),
    entry('/projects/'),
    ...(await getCollection('projects')).map(({ id }) => entry(`/projects/${id}/`)),
    entry('/tags/'),
    entry('/archive/'),
    ...(await getAllPosts()).map((post) => entry(`/${post.id}/`, changed(post))),
    ...[...(await getTags()), ...(await getSubjects())].map((tag) => entry(`/tag/${tag.slug}/`, tag.posts.map(changed).sort().at(-1))),
  ];
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.join('')}</urlset>`,
    { headers: { 'Content-Type': 'application/xml' } },
  );
}
