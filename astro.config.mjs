import { defineConfig } from 'astro/config';
import { satteri } from '@astrojs/markdown-satteri';
import { codePanel, emphasis, httpBadges, podcastCards } from './src/lib/markdown.mjs';

const lazyImages = {
  name: 'lazy-images',
  element: {
    filter: ['img'],
    visit(node, ctx) {
      ctx.setProperty(node, 'loading', 'lazy');
    },
  },
};

export default defineConfig({
  site: 'https://anantharajuc.github.io',
  trailingSlash: 'always',
  redirects: {
    '/author/anantha/': '/about/',
    ...Object.fromEntries([2, 3, 4, 5, 6].map((n) => [`/page/${n}/`, '/'])),
  },
  markdown: {
    processor: satteri({ hastPlugins: [lazyImages, httpBadges, podcastCards, emphasis] }),
    shikiConfig: {
      // Code sits on a dark panel in both light and dark mode.
      theme: 'github-dark',
      transformers: [codePanel],
    },
  },
});
