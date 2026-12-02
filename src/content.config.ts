// News collection: one Markdown file per news item in src/content/news/; each becomes a card on the home page
import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';

const news = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/news' }),
  schema: z.object({
    // Headline shown on the card
    title: z.string(),
    // Date of the event (YYYY-MM-DD); cards are sorted newest first
    date: z.coerce.date(),
    // One or two sentences shown on the card
    summary: z.string(),
    // Short label above the headline
    tag: z.string(),
    // Optional link to a paper or external page
    link: z.url().optional(),
    linkLabel: z.string().optional(),
    // True makes the card span two columns
    wide: z.boolean().default(false),
    // Cover images under /public; two or more images form a gallery; pos is the CSS focal point
    images: z.array(z.object({
      src: z.string(),
      alt: z.string(),
      w: z.number(),
      h: z.number(),
      pos: z.string().optional(),
    })),
  }),
});

export const collections = { news };
