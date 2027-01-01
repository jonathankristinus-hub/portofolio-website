import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { cms } from './data/cms.js';

// Artikel dari WordPress kalau CMS sudah terhubung, selain itu dari file Markdown.
const fromCms = {
  name: 'cms',
  load: async ({ store, parseData, generateDigest }) => {
    store.clear();
    for (const { slug, html, headings, ...fields } of cms.articles) {
      const data = await parseData({ id: slug, data: fields });
      store.set({ id: slug, data, digest: generateDigest({ ...fields, html }), rendered: { html, metadata: { headings } } });
    }
  },
};

const articles = defineCollection({
  loader: cms.articles ? fromCms : glob({ pattern: '**/*.md', base: './src/content/articles' }),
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
