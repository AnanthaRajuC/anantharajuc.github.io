import { existsSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { defineCollection } from 'astro:content';
import { glob, type Loader } from 'astro/loaders';
import { z } from 'astro/zod';
import { CLOTHS } from './lib/books';

// The file name is the URL, kept exactly as written (including capitals).
const markdown = (base: string, pattern = '*.md') =>
  glob({ base, pattern, generateId: ({ entry }) => entry.replace(/^archive\//, '').replace(/\.md$/, '') });

/**
 * A post moved into or out of archive/ keeps its id and contents, so Astro would go on
 * using what it cached under the old path, and the post would not count as moved. Its
 * cache is carried between deploys, so entries whose file has gone are dropped first.
 *
 * Under `npm run dev` the move also drops the post, so once the old file has gone,
 * have the new one read again.
 */
const movable = (loader: Loader): Loader => ({
  ...loader,
  async load(context) {
    for (const [id, { filePath }] of context.store.entries()) {
      if (filePath && !existsSync(new URL(filePath, context.config.root))) context.store.delete(id);
    }
    await loader.load(context);
    context.watcher?.on('unlink', (path) => {
      const folder = dirname(path);
      const other = join(basename(folder) === 'archive' ? dirname(folder) : join(folder, 'archive'), basename(path));
      setTimeout(() => existsSync(other) && context.watcher!.emit('change', other), 200);
    });
  },
});

const posts = defineCollection({
  // Posts moved into archive/ keep their URL.
  loader: movable(markdown('./src/content/posts', '{*.md,archive/*.md}')),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    description: z.string().optional(),
    tags: z.array(z.string()).default([]),
    image: z.string().optional(),
    imageCredit: z.object({ name: z.string(), url: z.string() }).optional(),
    draft: z.boolean().default(false),
    // Used by the Bookshelf post (src/components/Books.astro).
    books: z
      .array(
        z.object({
          title: z.string(),
          author: z.string(),
          shelf: z.enum(['tech', 'biz', 'lives', 'fiction', 'sci']),
          cloth: z.enum(CLOTHS).optional(),
          favourite: z.boolean().default(false),
          verdict: z.string().optional(),
          note: z.string().optional(),
        }),
      )
      .optional(),
  }),
});

const pages = defineCollection({
  loader: markdown('./src/content/pages'),
  schema: z.object({
    title: z.string(),
    description: z.string().optional(),
    projects: z
      .array(
        z.object({
          name: z.string(),
          text: z.string(),
          kind: z.string().optional(),
          icon: z.enum(['gateway', 'spring']).optional(),
          stats: z.string().optional(),
          flow: z.array(z.string()).optional(),
          install: z.string().optional(),
          points: z.array(z.string()).optional(),
          stack: z.array(z.string()).optional(),
          links: z.array(z.object({ label: z.string(), url: z.string() })).optional(),
        }),
      )
      .optional(),
    // Used by the page of tools I work with (src/pages/works-with.astro).
    tools: z
      .array(
        z.object({
          name: z.string(),
          about: z.string(),
          items: z.array(z.object({ icon: z.string(), name: z.string(), text: z.string(), link: z.string().optional() })),
        }),
      )
      .optional(),
    // Used by the Contact page (src/pages/contact.astro).
    ways: z
      .array(
        z.object({
          icon: z.enum(['bug', 'post', 'together']),
          name: z.string(),
          text: z.string(),
          subject: z.string().optional(),
          links: z.array(z.object({ label: z.string(), url: z.string() })),
        }),
      )
      .optional(),
  }),
});

// Case studies, shown at /projects/<file name>/.
const projects = defineCollection({
  loader: markdown('./src/content/projects'),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    facts: z.array(z.object({ label: z.string(), text: z.string() })),
    links: z.array(z.object({ label: z.string(), url: z.string() })),
  }),
});

export const collections = { posts, pages, projects };
