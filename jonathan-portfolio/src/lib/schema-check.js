// Pemeriksa JSON-LD. `vocab` berasal dari src/data/schema-vocab.json.
import { schemaTypes } from './schema-types.js';

class JsonError extends Error { constructor(message, at) { super(message); this.at = at; } }

// JSON.parse tidak memberi nomor baris untuk tiap properti, jadi kodenya dibaca sendiri.
export function parseJson(src) {
  let i = 0;
  const fail = (message, at = i) => { throw new JsonError(message, at); };
  const space = () => {
    while (/\s/.test(src[i] ?? '')) i++;
    if (src.startsWith('//', i) || src.startsWith('/*', i)) fail('JSON tidak mengenal komentar. Hapus bagian ini.');
  };
  const show = () => (i < src.length ? `"${src[i]}"` : 'akhir kode');
  function string() {
    const start = i++;
    for (;;) {
      const c = src[i];
      if (c === undefined || c === '\n') fail('Teks ini belum ditutup dengan tanda kutip, atau berisi baris baru.', start);
      if (c === '"') break;
      if (c < ' ') fail('Ada karakter tab atau kontrol di dalam teks. Ganti dengan spasi.');
      if (c === '\\') {
        if (!/^\\(["\\/bfnrt]|u[0-9a-f]{4})/i.test(src.slice(i, i + 6))) fail('Garis miring terbalik (\\) di sini tidak sah. Tulis \\\\ kalau memang dibutuhkan.');
        i++;
      }
      i++;
    }
    return JSON.parse(src.slice(start, ++i));
  }
  const quotes = () => { if (/['‘’“”`]/.test(src[i] ?? '')) fail('Pakai tanda kutip ganda lurus ("), bukan kutip tunggal atau kutip miring.'); };
  function value() {
    space();
    const at = i, c = src[i];
    if (c === '{') return object(at);
    if (c === '[') return array(at);
    if (c === '"') return { kind: 'value', at, value: string() };
    quotes();
    const word = /^[^\s,\]}:]+/.exec(src.slice(i, i + 400))?.[0] ?? '';
    if (['true', 'false', 'null'].includes(word)) { i += word.length; return { kind: 'value', at, value: JSON.parse(word) }; }
    if (/^-?(0|[1-9]\d*)(\.\d+)?([eE][+-]?\d+)?$/.test(word)) { i += word.length; return { kind: 'value', at, value: Number(word) }; }
    if (!word) fail(`Nilai belum diisi, yang ditemukan ${show()}.`);
    return fail(`"${word.slice(0, 40)}" harus diapit tanda kutip ganda.`);
  }
  function object(at) {
    const props = [];
    i++; space();
    if (src[i] === '}') { i++; return { kind: 'object', at, props }; }
    for (;;) {
      space(); quotes();
      if (src[i] === '}') fail('Ada koma berlebih sebelum tanda }.');
      if (src[i] !== '"') fail(`Nama properti harus diapit tanda kutip ganda, yang ditemukan ${show()}.`);
      const start = i, key = string();
      space();
      if (src[i] !== ':') fail(`Kurang titik dua setelah "${key}".`, start);
      i++;
      props.push({ key, at: start, value: value() });
      const end = i;
      space();
      if (src[i] === ',') { i++; continue; }
      if (src[i] === '}') { i++; return { kind: 'object', at, props }; }
      if (src[i] === undefined) fail('Kurang tanda } untuk menutup bagian yang dibuka di sini.', at);
      fail(src[i] === '"' ? `Kurang koma setelah nilai "${key}".` : `Setelah nilai "${key}" seharusnya koma atau }, yang ditemukan ${show()}.`, src[i] === '"' ? end - 1 : i);
    }
  }
  function array(at) {
    const items = [];
    i++; space();
    if (src[i] === ']') { i++; return { kind: 'array', at, items }; }
    for (;;) {
      space();
      if (src[i] === ']') fail('Ada koma berlebih sebelum tanda ].');
      items.push(value());
      const end = i;
      space();
      if (src[i] === ',') { i++; continue; }
      if (src[i] === ']') { i++; return { kind: 'array', at, items }; }
      if (src[i] === undefined) fail('Kurang tanda ] untuk menutup daftar yang dibuka di sini.', at);
      fail(/["{[]/.test(src[i]) ? 'Kurang koma di antara isi daftar.' : `Di dalam daftar seharusnya koma atau ], yang ditemukan ${show()}.`, /["{[]/.test(src[i]) ? end - 1 : i);
    }
  }
  space();
  if (i >= src.length) fail('Blok JSON-LD ini kosong.', 0);
  const root = value();
  space();
  if (i < src.length) fail(src[i] === ',' || src[i] === '{' ? 'Ada lebih dari satu objek. Gabungkan di dalam tanda [ ].' : `Ada sisa kode setelah JSON selesai, mulai dari ${show()}.`);
  return root;
}

export function extractBlocks(code) {
  const first = code.search(/\S/);
  if (first < 0) return [];
  if (code[first] === '{' || code[first] === '[') return [{ at: 0, text: code }];
  const blocks = [];
  const open = /<script\b[^>]*application\/ld\+json[^>]*>/gi;
  for (let m; (m = open.exec(code));) {
    const at = open.lastIndex;
    const length = code.slice(at).search(/<\/script\s*>/i);
    blocks.push({ at, text: length < 0 ? code.slice(at) : code.slice(at, at + length), unclosed: length < 0 });
  }
  return blocks;
}

function distance(a, b) {
  let row = [...Array(b.length + 1).keys()];
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(next[j - 1] + 1, row[j] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    row = next;
  }
  return row[b.length];
}
function nearest(word, names) {
  const w = word.toLowerCase();
  let best = null, score = Math.min(3, Math.floor(w.length / 3) + 1);
  for (const n of names) {
    if (Math.abs(n.length - w.length) >= score) continue;
    const d = distance(w, n.toLowerCase());
    if (d < score) { best = n; score = d; }
  }
  return best;
}

const bare = (t) => String(t).replace(/^(https?:\/\/schema\.org\/|schema:)/i, '');
const split = (s) => (s ? s.split(',') : []);
const LITERALS = new Set(['Text', 'URL', 'Date', 'DateTime', 'Time', 'Number', 'Integer', 'Float', 'Boolean', 'PronounceableText', 'CssSelectorType', 'XPathType', 'Duration', 'Distance', 'Energy', 'Mass', 'QuantitativeValue']);

const validUrl = (s) => { try { return /^https?:$/.test(new URL(s).protocol) && !/\s/.test(s); } catch { return false; } };
function validDate(s) {
  const m = /^(\d{4})(?:-(\d{2})(?:-(\d{2})(?:T([01]\d|2[0-4]):[0-5]\d(:[0-5]\d(\.\d+)?)?(Z|[+-]\d{2}:?\d{2})?)?)?)?$/.exec(s);
  if (!m) return false;
  if (!m[2]) return true;
  const day = Number(m[3] ?? 1), d = new Date(Date.UTC(+m[1], m[2] - 1, day));
  return d.getUTCMonth() === m[2] - 1 && d.getUTCDate() === day;
}
function gtinOk(s) {
  if (![8, 12, 13, 14].includes(s.length)) return false;
  const sum = [...s].reverse().slice(1).reduce((t, d, i) => t + d * (i % 2 ? 1 : 3), 0);
  return (10 - (sum % 10)) % 10 === Number(s.at(-1));
}

// Pemeriksaan nilai untuk properti tertentu. Mengembalikan pesan kalau ada yang salah.
const plain = (v) => /^-?\d+(\.\d+)?$/.test(String(v));
const amount = (v) => (!plain(v) ? 'Tulis angka saja, tanpa Rp dan tanpa koma. Contoh: 85000.'
  : typeof v === 'string' && /^[1-9]\d{0,2}(\.000)+$/.test(v) ? `"${v}" dibaca sebagai ${Number(v)}. Hapus titik ribuannya.` : '');
const count = (v) => (/^\d+$/.test(String(v)) ? '' : 'Isi dengan bilangan bulat. Contoh: 132.');
const decimal = (v) => (plain(v) ? '' : 'Isi dengan angka, desimalnya memakai titik. Contoh: 4.7.');
const within = (max) => (v) => decimal(v) || (Math.abs(v) > max ? `Nilainya harus di antara -${max} dan ${max}.` : '');
const gtin = (v) => (gtinOk(String(v).replace(/[\s-]/g, '')) ? '' : 'Bukan GTIN yang sah. Cek jumlah angkanya (8, 12, 13, atau 14) dan angka terakhirnya.');
const VALUE_CHECKS = {
  price: amount, lowPrice: amount, highPrice: amount,
  priceCurrency: (v) => (/^[A-Z]{3}$/.test(v) ? '' : 'Pakai kode tiga huruf kapital. Contoh: IDR.'),
  ratingValue: decimal, bestRating: decimal, worstRating: decimal, reviewCount: count, ratingCount: count, offerCount: count, position: count,
  latitude: within(90), longitude: within(180),
  email: (v) => (/^(mailto:)?[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? '' : 'Alamat email tidak lengkap.'),
  telephone: (v) => (/\d{5}/.test(String(v).replace(/\D/g, '')) ? '' : 'Nomor telepon tidak lengkap. Contoh: +62-21-5550-1234.'),
  inLanguage: (v) => (/^[a-z]{2,3}(-[A-Za-z0-9]{2,8})*$/.test(v) ? '' : 'Pakai kode bahasa. Contoh: id atau id-ID.'),
  gtin: (v) => (validUrl(v) ? '' : gtin(v)), gtin8: gtin, gtin12: gtin, gtin13: gtin, gtin14: gtin,
  openingHours: (v) => (/^((Mo|Tu|We|Th|Fr|Sa|Su)([-,](Mo|Tu|We|Th|Fr|Sa|Su))*)(\s+\d{2}:\d{2}-\d{2}:\d{2})?$/.test(v) ? '' : 'Formatnya hari dan jam, misalnya "Mo-Fr 09:00-17:00".'),
  opens: (v) => (/^([01]\d|2[0-4]):[0-5]\d(:[0-5]\d)?/.test(v) ? '' : 'Tulis jam dengan format 09:00.'),
  closes: (v) => (/^([01]\d|2[0-4]):[0-5]\d(:[0-5]\d)?/.test(v) ? '' : 'Tulis jam dengan format 17:00.'),
};

export function checkSchema(code, vocab) {
  const issues = [], entities = [];
  const starts = [0];
  for (let i = 0; i < code.length; i++) if (code[i] === '\n') starts.push(i + 1);
  const lineOf = (at) => { let lo = 0, hi = starts.length - 1; while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (starts[mid] <= at) lo = mid; else hi = mid - 1; } return lo + 1; };
  const report = (level, at, text, path = '') => issues.push({ level, line: lineOf(at), text, path });

  const allTypes = Object.keys(vocab.types), allProps = Object.keys(vocab.props);
  const cache = new Map();
  const ancestors = (t) => {
    if (!cache.has(t)) cache.set(t, new Set([t, ...split(vocab.types[t]).flatMap((p) => [...ancestors(p)])]));
    return cache.get(t);
  };
  const isA = (types, parent) => types.some((t) => t in vocab.types && ancestors(t).has(parent));
  const accepts = (types, prop) => { const domains = split(vocab.props[prop][0]); return types.some((t) => domains.some((d) => ancestors(t).has(d))); };

  const blocks = extractBlocks(code);
  if (!code.trim()) return { issues, entities, blocks: 0 };
  if (!blocks.length) {
    report('error', 0, /\bitemscope\b|\btypeof=/i.test(code)
      ? 'Schema di kode ini ditulis sebagai Microdata atau RDFa. Pemeriksa ini hanya membaca JSON-LD.'
      : 'Tidak ada JSON-LD di kode ini. Cari bagian <script type="application/ld+json">.');
  }

  for (const block of blocks) {
    const base = block.at;
    if (block.unclosed) report('error', base, 'Tag <script> ini belum ditutup dengan </script>.');
    let root;
    try { root = parseJson(block.text); }
    catch (e) { if (!(e instanceof JsonError)) throw e; report('error', base + e.at, e.message); continue; }
    for (const node of root.kind === 'array' ? root.items : [root]) {
      if (node.kind !== 'object') { report('error', base + node.at, 'Isi utama JSON-LD harus berupa objek di dalam tanda { }.'); continue; }
      const context = node.props.find((p) => p.key === '@context');
      if (!context) report('error', base + node.at, 'Belum ada "@context": "https://schema.org".');
      else if (!hasSchemaOrg(context.value)) { report('error', base + context.at, '@context harus mengarah ke https://schema.org.', '@context'); }
      const graph = node.props.find((p) => p.key === '@graph');
      const typed = node.props.some((p) => p.key === '@type');
      if (graph) for (const item of graph.value.kind === 'array' ? graph.value.items : [graph.value]) {
        if (item.kind === 'object') entities.push(visit(item, base, '', null));
        else report('error', base + item.at, 'Isi @graph harus berupa objek.', '@graph');
      }
      if (!graph || typed) entities.push(visit(node, base, '', null));
    }
  }

  function hasSchemaOrg(v) {
    if (v.kind === 'value') return /^https?:\/\/(www\.)?schema\.org\/?(docs\/jsonldcontext\.jsonld)?$/.test(v.value);
    if (v.kind === 'array') return v.items.some(hasSchemaOrg);
    return v.props.some((p) => p.value.kind === 'value' && /^https?:\/\/schema\.org\/?$/.test(p.value.value));
  }

  function visit(node, base, path, parentProp) {
    const at = base + node.at;
    const get = (key) => node.props.find((p) => p.key === key);
    const typeProp = get('@type');
    const names = !typeProp ? [] : typeProp.value.kind === 'array' ? typeProp.value.items.map((x) => bare(x.value)) : typeProp.value.kind === 'value' ? [bare(typeProp.value.value)] : [];
    const entity = { types: names, line: lineOf(at), props: [] };
    const label = (key) => (path ? `${path} › ${key}` : key);
    const reference = get('@id') && node.props.every((p) => p.key.startsWith('@'));

    const types = [];
    for (const n of names) {
      if (vocab.old[n]) report('warn', base + typeProp.at, `Jenis ${n} sudah diganti ${vocab.old[n]}.`, label('@type'));
      if (n in vocab.types) types.push(n);
      else {
        const guess = nearest(n, allTypes);
        report('error', base + typeProp.at, `Jenis "${n}" tidak ada di schema.org.${guess ? ` Maksudnya ${guess}?` : ''}`, label('@type'));
      }
    }
    if (!names.length && !reference && !get('@value')) report(parentProp ? 'warn' : 'error', at, 'Objek ini belum punya @type.', path);

    const seen = new Set();
    for (const { key, at: keyAt, value } of node.props) {
      const where = base + keyAt;
      if (seen.has(key)) report('warn', where, `"${key}" ditulis dua kali. Hanya yang terakhir yang dibaca. Gabungkan dengan tanda [ ].`, label(key));
      seen.add(key);
      if (key === '@type') continue;
      if (key.startsWith('@')) {
        if (!['@context', '@id', '@graph', '@value', '@language', '@reverse', '@list', '@set'].includes(key)) report('error', where, `"${key}" bukan kata kunci JSON-LD.`, label(key));
        if (key === '@id' && value.kind === 'value') entity.id = value.value;
        continue;
      }
      const prop = bare(key).replace(/-(input|output)$/, '');
      const known = prop in vocab.props;
      if (!known) {
        const own = types.length ? allProps.filter((p) => accepts(types, p)) : [];
        const guess = nearest(prop, own) ?? nearest(prop, allProps);
        report('error', where, `Properti "${key}" tidak ada di schema.org.${guess ? ` Maksudnya ${guess}?` : ''}`, label(key));
      } else if (vocab.old[prop]) report('warn', where, `"${prop}" sudah diganti "${vocab.old[prop]}".`, label(key));
      else if (types.length && !accepts(types, prop)) {
        const homes = split(vocab.props[prop][0]).slice(0, 3).join(', ');
        report('warn', where, `"${prop}" bukan properti ${types.join(' atau ')}. Properti ini milik ${homes}.`, label(key));
      }
      entity.props.push({ key, line: lineOf(where), values: (value.kind === 'array' ? value.items : [value]).map((v) => check(v, prop, known, base, label(key), where)) });
      if (value.kind === 'array' && !value.items.length) report('warn', where, 'Daftarnya kosong. Isi atau hapus properti ini.', label(key));
    }
    if (!reference) complete(entity, types, get, at, base, path, parentProp);
    return entity;
  }

  function check(v, prop, known, base, path, where) {
    const ranges = known ? split(vocab.props[prop][1]) : [];
    const spot = v.kind === 'value' ? where : base + v.at;
    if (v.kind === 'array') { report('warn', spot, 'Ada daftar di dalam daftar. Cukup satu pasang tanda [ ].', path); return '[...]'; }
    if (v.kind === 'object') {
      const child = visit(v, base, path, prop);
      const ok = child.types.filter((t) => t in vocab.types);
      const wants = ranges.filter((r) => !LITERALS.has(r) || r === 'QuantitativeValue');
      const roleOrValue = ok.some((t) => ancestors(t).has('Role'));
      if (known && ok.length && !roleOrValue && !ranges.includes('Thing') && !ranges.some((r) => isA(ok, r)))
        report('warn', spot, wants.length ? `Isi "${prop}" biasanya ${wants.slice(0, 3).join(' atau ')}, bukan ${ok.join(', ')}.` : `Isi "${prop}" seharusnya teks atau URL, bukan objek.`, path);
      return child;
    }
    const x = v.value;
    if (x === null || x === '') { report('warn', spot, `"${prop}" masih kosong. Isi atau hapus properti ini.`, path); return ''; }
    if (!known) return String(x);
    const special = VALUE_CHECKS[prop]?.(x);
    if (special) report('error', spot, special, path);
    else if (ranges.some((r) => r === 'Date' || r === 'DateTime') && !ranges.includes('Text') && !validDate(String(x)))
      report('error', spot, `"${x}" bukan tanggal yang sah. Tulis tahun-bulan-tanggal, misalnya 2027-01-15.`, path);
    else if (ranges.includes('URL') && !ranges.includes('Text') && !validUrl(String(x)) && !String(x).startsWith('schema:'))
      report(/^(\/|\.|#)/.test(x) ? 'warn' : 'error', spot, 'Tulis URL lengkap mulai dari https://.', path);
    else if (ranges.length === 1 && ranges[0] === 'Boolean' && typeof x !== 'boolean' && !/^(true|false|https?:\/\/schema\.org\/(True|False))$/i.test(x))
      report('error', spot, 'Isi dengan true atau false.', path);
    else {
      const kinds = ranges.filter((r) => vocab.enums[r] && r !== 'Boolean');
      if (kinds.length && !ranges.some((r) => r === 'Text' || r === 'URL')) {
        const members = kinds.flatMap((k) => split(vocab.enums[k]));
        if (!members.includes(bare(x))) {
          const guess = nearest(bare(x), members);
          report('error', spot, `"${x}" bukan pilihan yang dikenal. ${guess ? `Maksudnya https://schema.org/${guess}?` : `Contoh: https://schema.org/${members.find((m) => m === 'InStock') ?? members[0]}.`}`, path);
        }
      } else if (ranges.length && !ranges.some((r) => LITERALS.has(r)) && !/^https?:/.test(x))
        report('warn', spot, `"${prop}" sebaiknya berupa objek ${ranges.filter((r) => r !== 'Role').slice(0, 2).join(' atau ')} dengan name, bukan teks biasa.`, path);
    }
    return String(x);
  }

  // Yang wajib menurut dokumentasi Google, lalu yang layak dilengkapi.
  function complete(entity, types, get, at, base, path, parentProp) {
    const need = (prop, text, level = 'error') => { if (!get(prop)) report(level, at, text, path ? `${path} › ${prop}` : prop); };
    const val = (prop) => { const p = get(prop); return p?.value.kind === 'value' ? p.value.value : undefined; };
    const top = !parentProp;
    if (isA(types, 'Product')) {
      need('name', 'Produk belum punya name.');
      if (top && !get('offers') && !get('review') && !get('aggregateRating')) report('warn', at, 'Google meminta salah satu dari offers, review, atau aggregateRating untuk cuplikan produk.', 'offers');
    }
    if (isA(types, 'AggregateOffer')) { need('lowPrice', 'AggregateOffer belum punya lowPrice.'); need('priceCurrency', 'Harga belum punya priceCurrency. Contoh: IDR.'); }
    else if (isA(types, 'Offer') && !get('priceSpecification')) {
      need('price', 'Offer belum punya price.');
      if (get('price')) need('priceCurrency', 'Harga belum punya priceCurrency. Contoh: IDR.');
      need('availability', 'Stok belum diisi lewat availability.', 'tip');
    }
    if (isA(types, 'Rating')) {
      need('ratingValue', 'Rating belum punya ratingValue.');
      const best = Number(val('bestRating') ?? 5), worst = Number(val('worstRating') ?? 1), r = Number(val('ratingValue'));
      if (r > best) report('error', base + get('ratingValue').at, `ratingValue ${r} melebihi nilai tertinggi ${best}. Isi bestRating kalau skalanya bukan 1 sampai 5.`, path ? `${path} › ratingValue` : 'ratingValue');
      else if (r < worst) report('error', base + get('ratingValue').at, `ratingValue ${r} di bawah nilai terendah ${worst}.`, path ? `${path} › ratingValue` : 'ratingValue');
      if (isA(types, 'AggregateRating') && !get('reviewCount') && !get('ratingCount')) report('error', at, 'AggregateRating butuh reviewCount atau ratingCount.', path ? `${path} › reviewCount` : 'reviewCount');
    }
    if (isA(types, 'Review') && !isA(types, 'ClaimReview')) {
      need('author', 'Ulasan belum punya author.');
      need('reviewRating', 'Ulasan belum punya reviewRating.', top ? 'error' : 'warn');
      if (top) need('itemReviewed', 'Ulasan belum menyebut itemReviewed, yaitu yang diulas.');
    }
    if (parentProp === 'itemReviewed') need('name', 'Yang diulas belum punya name.');
    if (['author', 'publisher', 'brand'].includes(parentProp)) need('name', `${parentProp} belum punya name.`, 'warn');
    if (isA(types, 'LocalBusiness') && top) { need('name', 'Usaha ini belum punya name.'); need('address', 'Usaha ini belum punya address.'); }
    if (isA(types, 'BreadcrumbList')) {
      need('itemListElement', 'Breadcrumb belum punya itemListElement.');
      const list = get('itemListElement')?.value;
      const all = list?.kind === 'array' ? list.items : list ? [list] : [];
      all.forEach((item, i) => {
        if (item.kind !== 'object') return;
        const has = (k) => item.props.some((p) => p.key === k);
        const spot = path ? `${path} › itemListElement` : 'itemListElement';
        if (!has('position')) report('error', base + item.at, `Tingkat ke-${i + 1} belum punya position.`, spot);
        if (!has('item') && i < all.length - 1) report('error', base + item.at, `Tingkat ke-${i + 1} belum punya item (URL). Hanya tingkat terakhir yang boleh tanpa URL.`, spot);
        if (!has('name') && !item.props.some((p) => p.key === 'item' && p.value.kind === 'object' && p.value.props.some((q) => q.key === 'name'))) report('error', base + item.at, `Tingkat ke-${i + 1} belum punya name.`, spot);
      });
    }
    const made = val('datePublished'), changed = val('dateModified');
    if (made && changed && validDate(String(made)) && validDate(String(changed)) && Date.parse(changed) < Date.parse(made) && String(changed).slice(0, 10) < String(made).slice(0, 10))
      report('warn', base + get('dateModified').at, 'dateModified lebih awal daripada datePublished.', path ? `${path} › dateModified` : 'dateModified');

    if (!top) return;
    // Jenis turunan, misalnya Restaurant, mengikuti panduan induk terdekatnya.
    const guide = schemaTypes.filter((t) => isA(types, t.id)).sort((a, b) => ancestors(b.id).size - ancestors(a.id).size)[0];
    if (!guide) return;
    const same = { openingHoursSpecification: 'openingHours', aggregateRating: 'review', gtin: 'gtin13', articleSection: 'keywords' };
    const already = new Set(issues.filter((i) => i.level !== 'tip').map((i) => i.path));
    const missing = guide.fields.map((f) => f.prop).filter((p) => !get(p) && !get(same[p]) && !already.has(p));
    if (missing.length) report('tip', at, `Bisa dilengkapi: ${missing.join(', ')}.`);
  }

  const order = { error: 0, warn: 1, tip: 2 };
  issues.sort((a, b) => order[a.level] - order[b.level] || a.line - b.line);
  return { issues, entities, blocks: blocks.length };
}
