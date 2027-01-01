// Membuat cms/jonathan-cms/seed.json dari isi bawaan situs, untuk tombol "Impor isi website" di WordPress.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { markdownToHast, hastToHtml } from 'satteri';
import { local as person, localJobs } from '../src/data/site.js';
import { localFaq } from '../src/data/faq.js';
import { localClients } from '../src/data/clients.js';

const dir = new URL('../src/content/articles/', import.meta.url);
const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 100);
const html = (children) => hastToHtml({ type: 'root', children });
const inner = (node) => html(node.children).trim();
const elements = (node) => node.children.filter((n) => n.type === 'element');

// Markdown menjadi blok WordPress, supaya artikelnya langsung bisa diedit per bagian.
function block(node) {
  const { tagName: tag } = node;
  if (tag === 'p') return `<!-- wp:paragraph -->\n<p>${inner(node)}</p>\n<!-- /wp:paragraph -->`;
  if (/^h[2-4]$/.test(tag)) return `<!-- wp:heading${tag === 'h2' ? '' : ` {"level":${tag[1]}}`} -->\n<${tag} class="wp-block-heading">${inner(node)}</${tag}>\n<!-- /wp:heading -->`;
  if (tag === 'ul' || tag === 'ol') {
    const items = elements(node).map((li) => {
      const loose = elements(li).filter((n) => n.tagName === 'p');
      if (elements(li).some((n) => !['a', 'strong', 'em', 'code', 'p', 'br'].includes(n.tagName)) || loose.length > 1) throw new Error('Daftar bertingkat belum didukung.');
      return `<!-- wp:list-item -->\n<li>${loose.length ? inner(loose[0]) : inner(li)}</li>\n<!-- /wp:list-item -->`;
    }).join('\n\n');
    return `<!-- wp:list${tag === 'ol' ? ' {"ordered":true}' : ''} -->\n<${tag} class="wp-block-list">${items}</${tag}>\n<!-- /wp:list -->`;
  }
  if (tag === 'table') {
    const row = (tr) => `<tr>${elements(tr).map((c) => `<${c.tagName}>${inner(c)}</${c.tagName}>`).join('')}</tr>`;
    const part = (name) => { const found = elements(node).find((n) => n.tagName === name); return found ? `<${name}>${elements(found).map(row).join('')}</${name}>` : ''; };
    return `<!-- wp:table {"hasFixedLayout":false} -->\n<figure class="wp-block-table"><table>${part('thead')}${part('tbody')}</table></figure>\n<!-- /wp:table -->`;
  }
  if (tag === 'blockquote') return `<!-- wp:quote -->\n<blockquote class="wp-block-quote">${elements(node).map(block).join('\n\n')}</blockquote>\n<!-- /wp:quote -->`;
  if (tag === 'pre') return `<!-- wp:code -->\n<pre class="wp-block-code">${inner(node).replace(/<code[^>]*>/, '<code>').replace(/\n<\/code>$/, '</code>')}</pre>\n<!-- /wp:code -->`;
  throw new Error(`Bagian <${tag}> belum didukung.`);
}

// Frontmatter situs ini hanya memakai "kunci: nilai" dan satu tingkat "related".
function frontmatter(source) {
  const [, head, body] = source.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  const data = {};
  for (const line of head.split('\n')) {
    const [, key, value] = line.match(/^\s*(\w+):\s*(.*)$/);
    if (value) data[key] = value.startsWith('"') ? JSON.parse(value) : value;
  }
  return { data, body };
}

const articles = readdirSync(dir).filter((f) => f.endsWith('.md')).map((file) => {
  const { data, body } = frontmatter(readFileSync(new URL(file, dir), 'utf8'));
  return {
    type: 'post', slug: file.slice(0, -3), title: data.title, date: `${data.published} 09:${String(30 - Number(data.order ?? 0)).padStart(2, '0')}:00`,
    content: elements(markdownToHast(body)).map(block).join('\n\n'),
    fields: { seo_title: data.seoTitle ?? '', description: data.description, related_text: data.text ?? '', related_label: data.label ?? '', related_href: data.href ?? '' },
  };
});
const items = [
  ...articles,
  ...localClients.map((c, i) => ({
    type: 'jcms_client', slug: c.slug, title: c.name, order: i + 1,
    fields: { short: c.short, url: c.url, about: c.about, role: c.role, period: c.period, work: c.work, teaser: c.teaser, highlights: c.highlights.map((h) => h.join(' | ')).join('\n') },
  })),
  ...localFaq.map(([q, answer], i) => ({ type: 'jcms_faq', slug: slugify(q), title: q, order: i + 1, fields: { answer } })),
  ...localJobs.map((j) => ({ type: 'jcms_job', slug: slugify(j.company), title: j.company, fields: { role: j.role, start: j.start, end: j.end ?? '', points: j.points.join('\n'), more: j.more ?? '' } })),
];
const { whatsappLabel, tools, ...rest } = person;
writeFileSync(new URL('../cms/jonathan-cms/seed.json', import.meta.url), JSON.stringify({ profile: { ...rest, tools: tools.join('\n') }, items }, null, 1) + '\n');
console.log(`seed.json dibuat: ${items.length} isi.`);
