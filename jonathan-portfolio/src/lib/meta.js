// Dipakai di browser (alat Meta Tag Generator) dan di server (api/meta.js).
const NAMED = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', ndash: '–', mdash: '—', hellip: '…', lsquo: '‘', rsquo: '’', ldquo: '“', rdquo: '”', middot: '·', bull: '•', copy: '©', reg: '®', trade: '™', raquo: '»', laquo: '«' };
export function decode(text) {
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (all, e) => {
    if (e[0] !== '#') return NAMED[e.toLowerCase()] ?? all;
    const n = /^#x/i.test(e) ? parseInt(e.slice(2), 16) : Number(e.slice(1));
    return n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : all;
  });
}
const tidy = (s) => decode(s ?? '').replace(/\s+/g, ' ').trim();

function attributes(tag) {
  const out = {};
  for (const [, name, a, b, c] of tag.matchAll(/([^\s"'<>/=]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/g)) out[name.toLowerCase()] ??= a ?? b ?? c;
  return out;
}
export function absolute(url, base) {
  try { const u = new URL(url, base || undefined); return /^https?:$/.test(u.protocol) ? u.href : ''; } catch { return ''; }
}

/** Membaca meta tag dari kode HTML. Hasil kosong berupa string kosong. */
export function parseMeta(source, base = '') {
  const html = source.replace(/<!--[\s\S]*?-->/g, '').replace(/<(script|style|noscript|svg)\b[\s\S]*?<\/\1\s*>/gi, '');
  const meta = {};
  for (const [tag] of html.matchAll(/<meta\b(?:"[^"]*"|'[^']*'|[^>"'])*>/gi)) {
    const a = attributes(tag);
    const key = (a.property ?? a.name ?? '').toLowerCase();
    if (key && a.content !== undefined) meta[key] ??= tidy(a.content);
  }
  let canonical = '';
  for (const [tag] of html.matchAll(/<link\b(?:"[^"]*"|'[^']*'|[^>"'])*>/gi)) {
    const a = attributes(tag);
    if (!canonical && a.rel?.toLowerCase() === 'canonical') canonical = tidy(a.href);
  }
  const url = absolute(canonical || meta['og:url'] || base, base);
  return {
    title: tidy(html.match(/<title\b[^>]*>([\s\S]*?)<\/title\s*>/i)?.[1]),
    description: meta.description ?? '',
    socialTitle: meta['og:title'] || meta['twitter:title'] || '',
    socialDescription: meta['og:description'] || meta['twitter:description'] || '',
    siteName: meta['og:site_name'] ?? '',
    image: absolute(meta['og:image'] || meta['og:image:url'] || meta['twitter:image'] || '', url || base),
    url,
  };
}

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
/** Menyusun tag siap tempel. Tag yang isinya kosong dilewati. */
export function buildTags(m) {
  const rows = [];
  const add = (key, value, html) => value && rows.push({ key, html: html(esc(String(value).trim())) });
  const name = (n) => (v) => `<meta name="${n}" content="${v}">`;
  const prop = (n) => (v) => `<meta property="${n}" content="${v}">`;
  add('title', m.title, (v) => `<title>${v}</title>`);
  add('description', m.description, name('description'));
  add('canonical', m.url, (v) => `<link rel="canonical" href="${v}">`);
  add('og:type', 'website', prop('og:type'));
  add('og:url', m.url, prop('og:url'));
  add('og:site_name', m.siteName, prop('og:site_name'));
  add('og:title', m.socialTitle || m.title, prop('og:title'));
  add('og:description', m.socialDescription || m.description, prop('og:description'));
  add('og:image', m.image, prop('og:image'));
  if (m.image && m.width && m.height) {
    add('og:image:width', m.width, prop('og:image:width'));
    add('og:image:height', m.height, prop('og:image:height'));
  }
  add('twitter:card', m.image ? 'summary_large_image' : 'summary', name('twitter:card'));
  return rows;
}
