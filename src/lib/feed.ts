import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getPosts, SITE } from './site';

export async function feed({ site }: APIContext) {
  return rss({
    title: SITE.title,
    description: SITE.tagline,
    site: site!,
    items: (await getPosts()).map((post) => ({
      title: post.data.title,
      pubDate: post.data.date,
      description: post.data.description,
      categories: post.data.tags,
      link: `/${post.id}/`,
    })),
  });
}
