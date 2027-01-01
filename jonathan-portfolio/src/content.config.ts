import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const articles = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/articles' }),
  schema: z.object({
    title: z.string(),
    seoTitle: z.string().optional(),
    description: z.string(),
    published: z.coerce.date(),
    updated: z.coerce.date().optional(),
    order: z.number().default(0),
    related: z.object({ href: z.string(), label: z.string(), text: z.string() }).optional(),
  }),
});
export const collections = { articles };
