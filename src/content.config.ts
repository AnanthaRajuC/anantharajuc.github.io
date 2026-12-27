import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// The file name is the URL, kept exactly as written (including capitals).
const markdown = (base: string) =>
  glob({ base, pattern: '*.md', generateId: ({ entry }) => entry.replace(/\.md$/, '') });

const posts = defineCollection({
  loader: markdown('./src/content/posts'),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    description: z.string().optional(),
    tags: z.array(z.string()).default([]),
    image: z.string().optional(),
    imageCredit: z.object({ name: z.string(), url: z.string() }).optional(),
    draft: z.boolean().default(false),
  }),
});

const pages = defineCollection({
  loader: markdown('./src/content/pages'),
  schema: z.object({
    title: z.string(),
    description: z.string().optional(),
    // Used by the About page (src/pages/about.astro).
    role: z.string().optional(),
    focus: z.string().optional(),
    facts: z.array(z.object({ value: z.string(), label: z.string() })).optional(),
    impact: z.array(z.object({ title: z.string(), text: z.string() })).optional(),
    experience: z
      .array(
        z.object({
          role: z.string(),
          company: z.string(),
          period: z.string(),
          place: z.string(),
          summary: z.string(),
          points: z.array(z.string()),
        }),
      )
      .optional(),
    skills: z.array(z.object({ group: z.string(), items: z.array(z.string()) })).optional(),
    projects: z
      .array(
        z.object({
          name: z.string(),
          text: z.string(),
          kind: z.string().optional(),
          icon: z.enum(['gateway', 'spring', 'pipeline', 'crop']).optional(),
          stats: z.string().optional(),
          flow: z.array(z.string()).optional(),
          install: z.string().optional(),
          points: z.array(z.string()).optional(),
          stack: z.array(z.string()).optional(),
          links: z.array(z.object({ label: z.string(), url: z.string() })).optional(),
        }),
      )
      .optional(),
    // Used by the Contact page (src/pages/contact.astro).
    ways: z
      .array(
        z.object({
          name: z.string(),
          text: z.string(),
          links: z.array(z.object({ label: z.string(), url: z.string() })),
        }),
      )
      .optional(),
    publication: z.string().optional(),
    university: z.string().optional(),
  }),
});

export const collections = { posts, pages };
