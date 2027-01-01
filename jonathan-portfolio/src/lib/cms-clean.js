// SENSITIF: semua isi dari CMS lewat sini sebelum masuk ke situs.
// Anggapannya CMS bisa saja dibobol, jadi script, iframe, style, dan alamat berbahaya dibuang lagi walaupun WordPress sudah menyaringnya.
import sanitizeHtml from 'sanitize-html';

export class CmsError extends Error {}

// Alamat yang sudah dipakai halaman lain.
export const RESERVED = ['api', 'articles', 'clients', 'contact', 'index', 'login', 'services', 'tools', '404'];

const text = (v, max = 500) => (typeof v === 'string' ? v.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '').trim().slice(0, max) : '');
const list = (v, max = 60) => (Array.isArray(v) ? v.map((x) => text(x)).filter(Boolean).slice(0, max) : []);
const size = (v) => (Number.isInteger(Number(v)) && Number(v) > 0 && Number(v) < 10000 ? Number(v) : undefined);
const isSlug = (v) => typeof v === 'string' && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(v) && v.length <= 120;
const isDay = (v) => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v));
const isMonth = (v) => typeof v === 'string' && /^\d{4}-(0[1-9]|1[0-2])$/.test(v);

/** Alamat di dalam situs (/clients/) atau http(s) lengkap. Selain itu menjadi kosong. */
export function safeLink(value) {
  const href = text(value, 2000);
  if (/^\/(?![/\\])[^\s\\]*$/.test(href)) return href;
  try { const url = new URL(href); return /^https?:$/.test(url.protocol) ? url.href : ''; } catch { return ''; }
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const monthName = (m) => `${MONTHS[Number(m.slice(5)) - 1]} ${m.slice(0, 4)}`;
export const phoneLabel = (digits) => digits.replace(/^62/, '0').replace(/(\d{4})(?=\d)/g, '$1-');

const unescape = (s) => s.replace(/<[^>]+>/g, '').replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n))).replace(/&(amp|lt|gt|quot|nbsp);/g, (_, n) => ({ amp: '&', lt: '<', gt: '>', quot: '"', nbsp: ' ' })[n]);

/** HTML dari editor menjadi HTML yang aman, plus daftar judul untuk daftar isi. resolve mengganti tautan, onImage mencatat gambar. */
export function cleanHtml(html, { resolve = (href) => href, onImage = (src) => src } = {}) {
  const out = sanitizeHtml(typeof html === 'string' ? html : '', {
    allowedTags: ['p', 'h2', 'h3', 'h4', 'ul', 'ol', 'li', 'dl', 'dt', 'dd', 'a', 'strong', 'b', 'em', 'i', 'u', 's', 'del', 'ins', 'sub', 'sup', 'mark', 'small', 'code', 'pre', 'kbd',
      'blockquote', 'cite', 'figure', 'figcaption', 'img', 'table', 'thead', 'tbody', 'tfoot', 'tr', 'th', 'td', 'caption', 'br', 'hr', 'details', 'summary', 'abbr', 'time'],
    allowedAttributes: { a: ['href', 'title', 'target', 'rel'], img: ['src', 'alt', 'width', 'height', 'loading'], th: ['colspan', 'rowspan', 'scope'], td: ['colspan', 'rowspan'], ol: ['start', 'reversed'], time: ['datetime'], abbr: ['title'] },
    allowedSchemes: ['https', 'http', 'mailto', 'tel'],
    allowedSchemesByTag: { img: ['https', 'http'] },
    allowProtocolRelative: false,
    transformTags: {
      h1: 'h2',
      a: (tagName, { href, title, target, rel }) => ({
        tagName,
        attribs: {
          ...(href ? { href: resolve(href) } : {}), ...(title ? { title } : {}),
          ...(target === '_blank' ? { target, rel: [...new Set([...(rel ?? '').split(/\s+/).filter((r) => /^(nofollow|sponsored|ugc)$/.test(r)), 'noopener'])].join(' ') } : /\b(nofollow|sponsored|ugc)\b/.test(rel ?? '') ? { rel } : {}),
        },
      }),
      img: (tagName, { src, alt, width, height }) => ({
        tagName,
        attribs: { src: src ? onImage(src) : '', alt: alt ?? '', ...(size(width) && size(height) ? { width, height } : {}), loading: 'lazy' },
      }),
    },
    exclusiveFilter: (frame) => frame.tag === 'img' && !frame.attribs.src,
  });
  const headings = [];
  const used = new Map();
  // Keluaran sanitize-html rapi dan judulnya tidak punya atribut, jadi aman dicocokkan dengan pola.
  const withIds = out.replace(/<(h[234])>([\s\S]*?)<\/\1>/g, (whole, tag, inner) => {
    const label = unescape(inner).replace(/\s+/g, ' ').trim();
    if (!label) return '';
    const base = label.toLowerCase().normalize('NFKD').replace(/[^\p{L}\p{N}\s-]/gu, '').trim().replace(/\s+/g, '-') || 'bagian';
    const seen = used.get(base) ?? 0;
    used.set(base, seen + 1);
    const slug = seen ? `${base}-${seen}` : base;
    headings.push({ depth: Number(tag[1]), slug, text: label });
    return `<${tag} id="${slug}">${inner}</${tag}>`;
  });
  return { html: withIds.trim(), headings };
}

/**
 * Jawaban API CMS menjadi isi src/data/cms.json.
 * images: Map alamat gambar di CMS ke penandanya. Skrip penarik mengunduhnya lalu mengganti penanda dengan alamat lokal.
 */
export function cleanPayload(raw, origin) {
  if (!raw || raw.version !== 1 || !Array.isArray(raw.articles) || !Array.isArray(raw.clients)) throw new CmsError('Jawaban CMS tidak dikenali. Pastikan plugin Jonathan CMS aktif.');
  if (!raw.ready) throw new CmsError('Isi CMS masih kosong. Buka menu Website di WordPress, lalu klik "Impor isi website".');
  const warnings = [];
  const images = new Map();
  const onImage = (src) => {
    let url;
    try { url = new URL(src, origin); } catch { return ''; }
    if (url.origin !== origin) return url.protocol === 'https:' ? url.href : '';
    if (!images.has(url.href)) images.set(url.href, `/cms-image/${images.size}/`);
    return images.get(url.href);
  };

  const folders = { articles: '/articles/', pages: '/', clients: '/clients/' };
  const entries = {};
  const links = new Map();
  for (const [kind, folder] of Object.entries(folders)) {
    const seen = new Set();
    entries[kind] = (Array.isArray(raw[kind]) ? raw[kind] : []).filter((e) => {
      const name = text(e?.title) || 'tanpa judul';
      if (!isSlug(e?.slug)) { warnings.push(`"${name}" dilewati: alamatnya hanya boleh huruf kecil, angka, dan tanda hubung.`); return false; }
      if (seen.has(e.slug)) { warnings.push(`"${name}" dilewati: alamat ${e.slug} dipakai dua kali.`); return false; }
      if (kind === 'pages' && RESERVED.includes(e.slug)) { warnings.push(`Halaman "${name}" dilewati: /${e.slug}/ sudah dipakai website.`); return false; }
      if (!text(e.title)) { warnings.push(`${folder}${e.slug}/ dilewati: judulnya kosong.`); return false; }
      if (kind !== 'clients' && !isDay(e.published)) { warnings.push(`"${name}" dilewati: tanggal terbitnya tidak terbaca.`); return false; }
      seen.add(e.slug);
      if (typeof e.link === 'string') links.set(e.link.replace(/\/$/, ''), `${folder}${e.slug}/`);
      return true;
    });
  }
  // Tautan ke tulisan lain di CMS diarahkan ke halamannya di website.
  const resolve = (href) => links.get(href.replace(/[#?].*$|\/$/g, '').replace(/\/$/, '')) ?? links.get(href.replace(/\/$/, '')) ?? href;
  const common = (e) => ({
    slug: e.slug, title: text(e.title, 300), ...(text(e.seoTitle) ? { seoTitle: text(e.seoTitle, 300) } : {}),
    description: text(e.description, 600), ...cleanHtml(e.html, { resolve, onImage }),
  });
  const dates = (e) => ({ published: e.published, ...(isDay(e.updated) ? { updated: e.updated } : {}) });

  const p = raw.person ?? {};
  const digits = text(p.whatsapp).replace(/\D/g, '');
  const email = /^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']+$/.test(text(p.email)) ? text(p.email) : '';
  const person = {
    ...Object.fromEntries(['name', 'role', 'city', 'country', 'since', 'languages', 'education'].map((k) => [k, text(p[k], 200)])),
    email, linkedin: /^https:/.test(safeLink(p.linkedin)) ? safeLink(p.linkedin) : '',
    whatsapp: digits.length >= 9 ? digits : '', whatsappLabel: digits.length >= 9 ? phoneLabel(digits) : '', tools: list(p.tools),
  };

  const data = {
    person: Object.fromEntries(Object.entries(person).filter(([, v]) => v.length)),
    articles: entries.articles.map((e, i) => {
      const related = { href: safeLink(e.related?.href), label: text(e.related?.label), text: text(e.related?.text) };
      return { ...common(e), ...dates(e), order: i, ...(related.href && related.label ? { related } : {}) };
    }),
    pages: entries.pages.map((e) => ({ ...common(e), ...dates(e) })),
    clients: entries.clients.map((e) => {
      const { title, ...rest } = common(e);
      const logo = e.logo?.src ? onImage(e.logo.src) : '';
      return {
        ...rest, name: title, short: text(e.short) || title, url: /^https?:/.test(safeLink(e.url)) ? safeLink(e.url) : '',
        about: text(e.about, 600), role: text(e.role), period: text(e.period), teaser: text(e.teaser, 900), work: text(e.work),
        highlights: list(e.highlights, 6).map((l) => l.split('|').map((x) => x.trim())).filter((x) => x.length === 2 && x[0] && x[1]),
        ...(logo ? { logo, logoSize: fit(size(e.logo.width), size(e.logo.height)) } : {}),
      };
    }),
    faq: (Array.isArray(raw.faq) ? raw.faq : []).map((f) => [text(f?.[0], 300), text(f?.[1], 2000)]).filter(([q, a]) => q && a),
    jobs: (Array.isArray(raw.jobs) ? raw.jobs : []).filter((j) => {
      const ok = text(j?.company) && isMonth(j?.start) && (!j.end || (isMonth(j.end) && j.end >= j.start));
      if (!ok) warnings.push(`Pengalaman "${text(j?.company) || 'tanpa nama'}" dilewati: isi bulan mulai, dan bulan selesai tidak boleh lebih awal.`);
      return ok;
    }).sort((a, b) => a.start.localeCompare(b.start)).map((j) => ({
      company: text(j.company), role: text(j.role), start: j.start, end: j.end || null,
      period: `${monthName(j.start)} sampai ${j.end ? monthName(j.end) : 'sekarang'}`, points: list(j.points), ...(safeLink(j.more) ? { more: safeLink(j.more) } : {}),
    })),
  };
  return { data, images, warnings };
}

/** Mengganti penanda gambar dengan alamat file yang sudah diunduh. Gambar yang gagal diunduh dibuang. files: Map penanda ke alamat lokal. */
export function placeImages(data, files) {
  const html = (v) => v.replace(/<img src="(\/cms-image\/\d+\/)"([^>]*)>/g, (_, token, rest) => (files.has(token) ? `<img src="${files.get(token)}"${rest}>` : '')).replace(/<figure>\s*<\/figure>/g, '');
  const entry = ({ logo, logoSize, ...e }) => {
    const src = logo?.startsWith('/cms-image/') ? files.get(logo) : logo;
    return { ...e, html: html(e.html), ...(src ? { logo: src, logoSize } : {}) };
  };
  return { ...data, articles: data.articles.map(entry), pages: data.pages.map(entry), clients: data.clients.map(entry) };
}

// Logo ditampilkan setinggi 90 piksel, lebar paling besar 290.
function fit(width, height) {
  if (!width || !height) return [290, 67];
  const scale = Math.min(290 / width, 90 / height, 1);
  return [Math.round(width * scale), Math.round(height * scale)];
}
