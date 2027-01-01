import { getCollection } from 'astro:content';
import { nav } from '../data/site.js';
import { services } from '../data/services.js';
import { tools } from '../data/tools.js';
import { clients } from '../data/clients.js';
import { cms } from '../data/cms.js';
import { buildCrumbs, pageMatcher } from './crumbs.js';

const exists = pageMatcher(Object.keys(import.meta.glob('../pages/**/*.{astro,md,mdx}')));

export async function crumbsFor(pathname) {
  const articles = await getCollection('articles');
  return buildCrumbs(pathname, Object.fromEntries([
    ...nav.map((n) => [n.href, n.label]),
    ['/contact/', 'Hubungi saya'],
    ...services.map((s) => [`/services/${s.slug}/`, s.name]),
    ...tools.map((t) => [`/tools/${t.slug}/`, t.name]),
    ...clients.map((c) => [`/clients/${c.slug}/`, c.short]),
    ...(cms.pages ?? []).map((p) => [`/${p.slug}/`, p.title]),
    ...articles.map((a) => [`/articles/${a.id}/`, a.data.title]),
  ]), exists);
}
