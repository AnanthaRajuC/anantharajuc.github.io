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
    ...Object.fromEntries([2, 3, 4, 5].map((n) => [`/author/anantha/page/${n}/`, '/about/'])),
    // The usual address for a page like this.
    '/uses/': '/works-with/',
    '/tag/': '/tags/',
    '/tag/lists/page/2/': '/tag/resources/',
    '/tag/spring-boot/page/2/': '/tag/spring-boot/',
    // Tags that have been renamed, or whose posts are all archived.
    '/tag/amazon-web-services/': '/tag/aws/',
    '/tag/softwares/': '/tag/tools/',
    '/tag/lists/': '/tag/resources/',
    '/tag/database/': '/tag/databases/',
    '/tag/windows-subsystem-for-linux/': '/archive/',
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
