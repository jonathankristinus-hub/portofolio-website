import test from 'node:test';
import assert from 'node:assert/strict';
import { search } from '../src/lib/search.js';
import { answers } from '../src/data/answers.js';
import { ngrams, countPhrase, analyze, getSentences } from '../src/lib/text.js';
import { classify, profile, parseLines } from '../src/lib/anchor.js';
import http from 'node:http';
import { readFileSync } from 'node:fs';
import { schemaTypes, buildSchema, toCode, parseHours } from '../src/lib/schema-types.js';
import { checkSchema, parseJson } from '../src/lib/schema-check.js';
import { parseMeta, buildTags } from '../src/lib/meta.js';
import { fetchPage, isPublicAddress, PageError } from '../src/lib/fetch-page.js';
import { POST } from '../api/meta.js';
import { buildCrumbs, pageMatcher } from '../src/lib/crumbs.js';
import { truncate, breadcrumb } from '../src/lib/serp.js';
import { findTopics, findIndustry, readKeyword, tableRows } from '../src/lib/topic-finder.js';
import { stages, pages, intents, natures, industries } from '../src/data/topic-finder.js';
import { toXlsx, toCsv } from '../src/lib/spreadsheet.js';
import { parseRobots, testRobots, checkRobots, buildRobots, importRobots, toPath, matches } from '../src/lib/robots.js';
import { bots, botGroups, platforms } from '../src/data/bots.js';
import { probeSite } from '../src/lib/probe-site.js';
import { POST as robotsApi } from '../api/robots.js';
import { buildUtm, readUtm, guessChannel, starters as utmStarters } from '../src/lib/utm.js';

const top = (q) => search(q, answers)[0]?.u;

test('pencarian menemukan halaman yang tepat', () => {
  assert.equal(top('berapa traffic organiknya'), '/clients/sun-education/');
  assert.equal(top('nomor wa'), '/contact/');
  assert.equal(top('harga'), '/contact/');
  assert.equal(top('jasa backlink'), '/services/off-page/');
  assert.equal(top('core web vitals'), '/services/technical-on-page/');
  assert.equal(top('bisa nulis artikel?'), '/services/content-writing/');
  assert.equal(top('google maps'), '/services/off-page/');
  assert.equal(top('AI Overview'), '/clients/');
  assert.equal(top('klien'), '/clients/');
  assert.equal(top('schema generator'), '/tools/');
  assert.equal(top('ide topik konten'), '/tools/');
  assert.equal(top('leads'), '/clients/sun-education/#konversi');
  assert.equal(top('apa itu seo specialist'), '/articles/apa-itu-seo-specialist/');
});
test('setiap pertanyaan menemukan dirinya sendiri', () => {
  for (const a of answers) assert.equal(search(a.q, answers)[0].q, a.q);
});
test('pencarian kosong dan tidak dikenal', () => {
  assert.deepEqual(search('  ', answers), []);
  assert.deepEqual(search('resep rendang', answers), []);
});
test('n-gram membuang kata umum dan tidak melompati kalimat', () => {
  const t = 'Ikan koi sehat. Ikan koi makan. Untuk ikan koi, air bersih.';
  assert.deepEqual(ngrams(t, 2)[0], { gram: 'ikan koi', count: 3 });
  assert.ok(!ngrams('koi sehat. air koi sehat. air', 2).some((g) => g.gram === 'sehat air'));
});
test('hitungan naskah', () => {
  assert.equal(countPhrase('Ikan Koi dan ikan koi, ikankoi', 'ikan koi'), 2);
  assert.equal(getSentences('Naik 3.350 di situs.com. Lalu turun.').length, 2);
  assert.equal(analyze('').words, 0);
  assert.equal(analyze(Array(30).fill('kata').join(' ')).long.length, 1);
});
test('klasifikasi anchor', () => {
  const b = ['sun education'], k = ['konsultan pendidikan'];
  assert.equal(classify('SUN Education Group', b, k), 'brand');
  assert.equal(classify('Konsultan Pendidikan', b, k), 'exact');
  assert.equal(classify('konsultan pendidikan terbaik', b, k), 'partial');
  assert.equal(classify('https://suneducationgroup.com/', b, k), 'url');
  assert.equal(classify('suneducationgroup.com', b, k), 'url');
  assert.equal(classify('klik di sini', b, k), 'generic');
  assert.equal(classify('beasiswa', b, k), 'other');
});
test('jumlah anchor dan total', () => {
  assert.deepEqual(parseLines('klik di sini, 12\nsun\t3\nJakarta, Indonesia')[2], { anchor: 'Jakarta, Indonesia', count: 1 });
  const p = profile('klik di sini, 3\nsun; 1', 'sun', '');
  assert.equal(p.total, 4);
  assert.equal(p.groups.find((g) => g.id === 'generic').share, 75);
});
test('pemotongan title', () => {
  const m = (s) => s.length * 10;
  assert.equal(truncate('pendek', 100, m).cut, '');
  const r = truncate('satu dua tiga empat', 130, m);
  assert.equal(r.text, 'satu dua ...'.trim());
  assert.equal(r.cut, 'tiga empat');
  assert.deepEqual(breadcrumb('https://a.com/b/c/?x=1'), { host: 'a.com', path: ['b', 'c'] });
});

test('breadcrumb mengikuti alamat halaman', () => {
  assert.equal(buildCrumbs('/'), null);
  assert.deepEqual(buildCrumbs('/clients/sun-education/', { '/clients/': 'Clients', '/clients/sun-education/': 'SUN Education' }), [['Beranda', '/'], ['Clients', '/clients/'], ['SUN Education']]);
  const exists = pageMatcher(['../pages/clients/index.astro', '../pages/services/[slug].astro']);
  assert.deepEqual(buildCrumbs('/clients/arsip/toko-baru/', {}, exists), [['Beranda', '/'], ['Clients', '/clients/'], ['Toko baru']]);
  assert.deepEqual(buildCrumbs('/services/off-page/harga/', {}, exists), [['Beranda', '/'], ['Off page', '/services/off-page/'], ['Harga']]);
});

test('membaca meta tag dari HTML', () => {
  const m = parseMeta(`<head><!-- <title>salah</title> --><script>"<title>salah</title>"</script>
    <title data-x="">Kopi &amp; Teh &#8212;\n Enak</title><meta name='description' content='Isi "kutip" > tanda'>
    <meta content="Judul OG" property="og:title"/><meta property=og:image content=/a.png><link rel="canonical" href="/kopi/"></head>`, 'https://contoh.id/x?y=1');
  assert.equal(m.title, 'Kopi & Teh — Enak');
  assert.equal(m.description, 'Isi "kutip" > tanda');
  assert.equal(m.socialTitle, 'Judul OG');
  assert.equal(m.image, 'https://contoh.id/a.png');
  assert.equal(m.url, 'https://contoh.id/kopi/');
  assert.equal(parseMeta('<meta property="og:image" content="javascript:alert(1)">').image, '');
});
test('kode yang dihasilkan aman dan bisa dibaca lagi', () => {
  const m = { title: 'A "B" <C> & D', description: 'Teks', url: 'https://contoh.id/', image: 'https://contoh.id/a.png', siteName: 'Contoh', socialTitle: 'Lain', socialDescription: '' };
  const html = buildTags(m).map((t) => t.html).join('\n');
  assert.ok(!html.includes('<C>'));
  assert.deepEqual(parseMeta(html), { ...m, socialDescription: 'Teks' });
  assert.ok(buildTags({ title: 'A' }).some((t) => t.html.includes('"summary"')));
});
test('pengambil halaman menolak alamat internal', async () => {
  for (const ip of ['127.0.0.1', '10.1.2.3', '169.254.169.254', '192.168.1.1', '::1', '::ffff:127.0.0.1', 'fd00::1', '2002:7f00:1::', '64:ff9b::7f00:1']) assert.equal(isPublicAddress(ip), false, ip);
  for (const ip of ['8.8.8.8', '2606:4700::1111']) assert.equal(isPublicAddress(ip), true, ip);
  for (const u of ['http://127.0.0.1/', 'http://localhost/', 'http://2130706433/', 'http://[::1]/', 'http://[::ffff:7f00:1]/', 'file:///etc/passwd', 'http://contoh.id:22/', 'http://a:b@contoh.id/']) await assert.rejects(fetchPage(u), (e) => e instanceof PageError && /tidak bisa diakses|http atau https/.test(e.message), u);
});
test('pengambil halaman mengikuti redirect dan menolak yang bukan HTML', async () => {
  const server = http.createServer((q, r) => {
    if (q.url === '/a') return r.writeHead(301, { location: '/b' }).end();
    if (q.url === '/loop') return r.writeHead(302, { location: '/loop' }).end();
    if (q.url === '/b') return r.writeHead(200, { 'content-type': 'text/html' }).end('<title>Hai</title>');
    if (q.url === '/big') { r.writeHead(200, { 'content-type': 'text/html' }); return r.end('<title>Besar</title>' + 'x'.repeat(3e6)); }
    return r.writeHead(200, { 'content-type': 'image/png' }).end('x');
  });
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
  const base = `http://localhost:${server.address().port}`;
  const open = { allow: () => true, checkPort: false };
  try {
    const page = await fetchPage(base + '/a', open);
    assert.equal(page.url, base + '/b');
    assert.equal(parseMeta(page.html).title, 'Hai');
    assert.ok((await fetchPage(base + '/big', open)).html.length < 1e6);
    await assert.rejects(fetchPage(base + '/png', open), /bukan halaman HTML/);
    await assert.rejects(fetchPage(base + '/loop', open), /terlalu banyak/);
    await assert.rejects(fetchPage(base + '/b', { checkPort: false }), /tidak bisa diakses/);
  } finally { server.close(); server.closeAllConnections(); }
});
test('api menolak permintaan kosong, dari situs lain, dan alamat internal', async () => {
  const call = (body, headers = {}) => POST(new Request('https://x.id/api/meta', { method: 'POST', body: JSON.stringify(body), headers }));
  assert.equal((await call({})).status, 400);
  assert.equal((await call({ url: 'https://a.id' }, { 'sec-fetch-site': 'cross-site' })).status, 403);
  const r = await call({ url: 'http://169.254.169.254/latest/meta-data/' });
  assert.equal(r.status, 422);
  assert.match((await r.json()).error, /tidak bisa diakses/);
});

// Schema markup
const vocab = JSON.parse(readFileSync(new URL('../src/data/schema-vocab.json', import.meta.url)));
const problems = (code, level) => checkSchema(typeof code === 'string' ? code : JSON.stringify(code), vocab).issues.filter((i) => !level || i.level === level);
const ld = (o) => ({ '@context': 'https://schema.org', ...o });
// Contoh di placeholder dipakai sebagai isian.
const sampleOf = (f) => (f.kind === 'pick' ? f.options[0][0] : f.ph.split(/Contoh:\s*/)[1]);

test('tiap jenis schema punya sepuluh properti, semuanya dengan contoh', () => {
  assert.equal(schemaTypes.length, 9);
  for (const t of schemaTypes) {
    assert.equal(t.fields.length, 10, t.id);
    for (const f of t.fields.flatMap((x) => x.parts ?? [x])) assert.match(f.ph, f.kind === 'pick' ? /misalnya/ : /Contoh:/, `${t.id} ${f.prop}`);
  }
});
test('contoh di placeholder menghasilkan schema tanpa masalah', () => {
  for (const t of schemaTypes) {
    const values = {};
    for (const f of t.fields) {
      if (f.parts) for (const p of f.parts) values[`${f.prop}.${p.prop}`] = sampleOf(p);
      else values[f.prop] = sampleOf(f);
    }
    const { schema, issues } = buildSchema(t.id, values);
    assert.deepEqual(issues, [], t.id);
    assert.deepEqual(problems(toCode(schema).map((r) => r.text).join('')), [], t.id);
  }
});
test('kolom kosong tidak ikut ditulis dan teks aman di dalam script', () => {
  const { schema } = buildSchema('Review', { 'author.@type': 'Organization', name: ' ' });
  assert.deepEqual(schema, { '@context': 'https://schema.org', '@type': 'Review' });
  const code = toCode(buildSchema('Person', { name: '</script><b>' }).schema).map((r) => r.text).join('');
  assert.equal(code.match(/<\/script>/g).length, 1);
});
test('jam buka dibaca dari bahasa Indonesia', () => {
  assert.deepEqual(parseHours("Jum'at, Minggu 9.00 - 17.30"), { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Friday', 'Sunday'], opens: '09:00', closes: '17:30' });
  assert.deepEqual(parseHours('Sabtu-Senin 10:00-14:00').dayOfWeek, ['Monday', 'Saturday', 'Sunday']);
  assert.equal(parseHours('Setiap hari 24 jam').dayOfWeek.length, 7);
  assert.equal(parseHours('Senin 25:00-26:00'), null);
  assert.equal(parseHours('besok pagi'), null);
});
test('validator menunjukkan letak kesalahan JSON', () => {
  const first = (code) => { const [i] = problems(code); return [i.line, i.text]; };
  assert.deepEqual(first('{\n"a": 1,\n}'), [3, 'Ada koma berlebih sebelum tanda }.']);
  assert.deepEqual(first('<head>\n<script type="application/ld+json">\n{"a": "x"\n"b": 1}</script>'), [3, 'Kurang koma setelah nilai "a".']);
  assert.match(first("{'a': 1}")[1], /kutip ganda/);
  assert.match(first('<p itemscope>')[1], /Microdata/);
  for (const ok of ['{"a":[1,-2.5e3,true,null,{}],"b":"\\u00e9 \\"x\\""}', '[]', ' [ {"a" : [ ] } ] ']) assert.doesNotThrow(() => { JSON.parse(ok); parseJson(ok); });
  for (const bad of ['{"a":01}', '[1,]', '{"a" 1}', '{} {}', '{"a":"x\ny"}', '{"a":undefined}', '{"a":1', '["\\x"]', '{"a":}']) { assert.throws(() => JSON.parse(bad)); assert.throws(() => parseJson(bad), bad); }
});
test('validator mengenali salah ketik, properti usang, dan nilai yang keliru', () => {
  const text = (o, level) => problems(ld(o), level).map((i) => i.text).join(' ');
  assert.match(text({ '@type': 'Persn' }), /Maksudnya Person/);
  assert.match(text({ '@type': 'Person', jobtitle: 'x' }), /Maksudnya jobTitle/);
  assert.match(text({ '@type': 'Person', awards: 'x' }, 'warn'), /diganti "award"/);
  assert.match(text({ '@type': 'Person', sku: 'x' }, 'warn'), /bukan properti Person/);
  assert.match(text({ '@type': 'Product', name: 'x', offers: { '@type': 'Offer', price: '85.000', priceCurrency: 'IDR' } }, 'error'), /dibaca sebagai 85/);
  assert.match(text({ '@type': 'Article', datePublished: '2027-02-30' }, 'error'), /bukan tanggal/);
  assert.equal(text({ '@type': 'Article', isAccessibleForFree: true }, 'error'), '');
  assert.match(text({ '@type': 'Article', isAccessibleForFree: 'ya' }, 'error'), /true atau false/);
  assert.match(text({ '@type': 'Article', author: 'Budi' }, 'warn'), /berupa objek/);
  assert.match(text({ '@type': 'Product', name: 'x', gtin: '8991234567890' }, 'error'), /GTIN/);
  assert.match(text({ '@type': 'Product', name: 'x', aggregateRating: { '@type': 'AggregateRating', ratingValue: 9, reviewCount: 2 } }, 'error'), /melebihi/);
  assert.match(problems({ '@type': 'Person' }, 'error')[0].text, /@context/);
  assert.deepEqual(problems(ld({ '@graph': [{ '@type': 'WebSite', url: 'https://a.id/', potentialAction: { '@type': 'SearchAction', target: 'https://a.id/?q={q}', 'query-input': 'required name=q' } }] }), 'error'), []);
});

test('pencari topik selalu memberi 15 topik berbeda di empat tahap', () => {
  const keys = ['sewa hiace jakarta', 'jasa SEO', 'klinik gigi tangerang', 'jerawat', 'kopi gayo', 'tour bali', 'biaya hidup di singapura', 'visa jepang', 'umroh', 'AC tidak dingin', 'HARGA', 'cara merawat koi'];
  for (const key of keys) for (const { id } of industries) for (const nature of ['', ...Object.keys(natures)]) {
    const { topics } = findTopics(key, id, nature);
    const where = `${key} / ${id} / ${nature}`;
    assert.equal(topics.length, 15, where);
    assert.equal(new Set(topics.map((t) => t.query)).size, 15, where);
    assert.deepEqual([...new Set(topics.map((t) => t.stage))], ['a', 'c', 'r', 'd'], where);
    for (const t of topics) assert.ok(stages[t.stage] && pages[t.page] && intents[t.intent] && !/[{}]|undefined| {2}/.test(t.title + t.query), `${where}: ${t.title}`);
  }
  assert.equal(findTopics('', 'other'), null);
  assert.deepEqual([...new Set(tableRows(findTopics('kopi', 'food').topics).slice(1).map((r) => r[5]))], ['Awareness (ToFu)', 'Consideration (MoFu)', 'Research (MoFu>BoFu)', 'Decision (BoFu)']);
});

test('pencari topik membaca jenis kata kunci, kota, dan industri', () => {
  const nature = (key, id) => readKeyword(key, id).nature;
  assert.equal(nature('sewa hiace jakarta', 'transport'), 'rental');
  assert.equal(nature('rumah sakit mata', 'health'), 'service');
  assert.equal(nature('sampo anti ketombe', 'beauty'), 'product');
  assert.equal(nature('AC tidak dingin', 'retail'), 'problem');
  assert.equal(nature('cara merawat koi', 'pets'), 'activity');
  assert.equal(nature('biaya hidup di singapura', 'education'), 'topic');
  assert.equal(readKeyword('klinik gigi tangerang', 'health').place, 'tangerang');
  assert.equal(readKeyword('harga kanopi', 'construction').page, 'price');
  assert.equal(findIndustry('klinik gigi').id, 'health');
  assert.equal(findIndustry('Travel dan pariwisata').id, 'travel');
  assert.equal(findIndustry('entah apa').id, 'other');
});

test('file unduhan aman dan berbentuk benar', () => {
  const csv = toCsv([['a', 'b, "c"'], [1, '=HYPERLINK("x")']]);
  assert.equal(csv, '\ufeffa,"b, ""c"""\r\n1,"\'=HYPERLINK(""x"")"\r\n');
  const file = toXlsx([{ name: 'Topik', rows: [['No', 'Topik'], [1, 'a & <b>']], widths: [5, 20], filter: true }]);
  assert.deepEqual([...file.slice(0, 4)], [0x50, 0x4b, 3, 4]);
  assert.ok(Buffer.from(file).includes('a &amp; &lt;b&gt;'));
});

const bot = (name) => bots.find((b) => b.name === name) ?? { name };
const allowed = (txt, name, path) => testRobots(parseRobots(txt), bot(name), path).allowed;
test('robots.txt: aturan terpanjang menang, seri berarti Allow', () => {
  const txt = 'User-agent: *\nDisallow: /paket-wisata/\nAllow: /paket-wisata/jakarta/\nDisallow: /a\nAllow: /a';
  assert.equal(allowed(txt, 'Googlebot', '/paket-wisata/bali/'), false);
  assert.equal(allowed(txt, 'Googlebot', '/paket-wisata/jakarta/x'), true);
  assert.equal(allowed(txt, 'Googlebot', '/a'), true);
  assert.equal(allowed(txt, 'Googlebot', '/Paket-wisata/'), true);
});
test('robots.txt: wildcard, akhir URL, dan huruf non-ASCII', () => {
  assert.ok(matches('/*.pdf$', '/a/b.pdf') && !matches('/*.pdf$', '/a.pdf?x=1'));
  assert.ok(matches('/fish', '/fishheads') && !matches('/fish/', '/fish') && !matches('/*?sort=', '/x?a=1&sort=2'));
  assert.equal(allowed('User-agent: *\nDisallow: /caf%c3%a9/', 'Bingbot', toPath('https://a.id/café/menu')), false);
  assert.equal(toPath('situs.com'), '/');
  assert.equal(toPath('blog/a?b=1#c'), '/blog/a?b=1');
});
test('robots.txt: grup khusus mengalahkan grup umum', () => {
  const txt = 'User-agent: *\nDisallow: /admin/\n\nUser-agent: Googlebot\nUser-agent: GPTBot\nDisallow: /x/\n\nUser-agent: googlebot\nDisallow: /y/';
  assert.equal(allowed(txt, 'Googlebot', '/admin/'), true);
  assert.equal(allowed(txt, 'Googlebot', '/x/'), false);
  assert.equal(allowed(txt, 'Googlebot', '/y/'), false);
  assert.equal(allowed(txt, 'GPTBot', '/y/'), true);
  assert.equal(allowed(txt, 'Googlebot-Image', '/x/'), false);
  assert.equal(allowed(txt, 'Bingbot', '/admin/'), false);
  assert.equal(allowed('User-agent: *\nDisallow: /', '__usage_ai-training', '/'), true);
});
test('robots.txt: semua titik awal bersih dan bisa dibaca balik', () => {
  for (const p of platforms) {
    const txt = buildRobots({ rules: p.rules, policy: { GPTBot: 'block', Googlebot: 'open' }, custom: [{ agents: 'Bytespider', inherit: true, rules: 'Disallow: /z/' }], sitemaps: ['https://a.id/sitemap.xml'] }, botGroups);
    assert.deepEqual(checkRobots(txt).filter((i) => i.level === 'error'), [], p.id);
    assert.equal(allowed(txt, 'GPTBot', '/'), false);
    assert.equal(allowed(txt, 'Googlebot', '/wp-admin/'), true);
    assert.equal(allowed(txt, 'Bytespider', '/z/'), false);
    assert.equal(buildRobots(importRobots(txt), botGroups), txt);
  }
  const wp = buildRobots({ rules: platforms[1].rules }, botGroups);
  for (const path of ['/wp-admin/admin-ajax.php', '/wp-content/uploads/a.webp', '/wp-includes/js/a.js?ver=6', '/produk/?utm_source=x']) assert.equal(allowed(wp, 'Googlebot', path), true, path);
  for (const path of ['/wp-admin/', '/?s=sepatu', '/search/sepatu/']) assert.equal(allowed(wp, 'Googlebot', path), false, path);
});
test('robots.txt: pemeriksa menemukan kesalahan umum', () => {
  const say = (txt) => checkRobots(txt).map((i) => `${i.level}:${i.text}`).join('\n');
  assert.match(say('User-agent: *\nDisalow: /a/'), /error:.*Disallow/);
  assert.match(say('User-agent: *\nDisallow: admin/'), /\/admin\//);
  assert.match(say('User-agent: *\nDisallow: /wp-content/'), /CSS, JavaScript/);
  assert.match(say('User-agent: *\nDisallow: /'), /beranda/);
  assert.match(say('User-agent: *\nNoindex: /a/'), /2019/);
  assert.match(say('<!doctype html><p>'), /HTML/);
});
test('tes situs membedakan jawaban untuk bot dan browser', async () => {
  const server = http.createServer((q, r) => {
    const ua = q.headers['user-agent'];
    if (q.url === '/robots.txt') return r.end('User-agent: GPTBot\nDisallow: /');
    if (q.url === '/') return r.writeHead(302, { location: '/home' }).end();
    if (/GPTBot/.test(ua)) return r.writeHead(403).end();
    if (/Perplexity/.test(ua)) return r.writeHead(403, { 'cf-mitigated': 'challenge' }).end();
    return r.writeHead(200, { 'content-type': 'text/html' }).end('<meta name="robots" content="noindex">');
  });
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
  const base = `http://localhost:${server.address().port}`;
  try {
    const got = await probeSite(base, { allow: () => true, checkPort: false });
    const of = (name) => got.bots.find((b) => b.name === name);
    assert.equal(got.url, base + '/home');
    assert.match(got.robots.text, /GPTBot/);
    assert.deepEqual([got.browser.status, of('Googlebot').status, of('GPTBot').status, of('PerplexityBot').challenge, got.noindex], [200, 200, 403, true, true]);
    await assert.rejects(probeSite(base, { checkPort: false }), /tidak bisa diakses/);
  } finally { server.close(); server.closeAllConnections(); }
  const call = (body) => robotsApi(new Request('https://x.id/api/robots', { method: 'POST', body: JSON.stringify(body) }));
  assert.equal((await call({})).status, 400);
  assert.equal((await call({ url: 'http://169.254.169.254/' })).status, 422);
});
test('UTM: parameter lain dan #bagian dipertahankan, UTM lama diganti', () => {
  const v = { utm_source: ' Instagram ', utm_medium: 'social', utm_campaign: 'Promo Ramadan & Lebaran' };
  assert.equal(buildUtm('situs.com/a?x=1&utm_source=lama#b', v).link, 'https://situs.com/a?x=1&utm_source=instagram&utm_medium=social&utm_campaign=promo-ramadan-%26-lebaran#b');
  assert.match(buildUtm('https://situs.com/', v, { lower: false, space: ' ' }).link, /utm_source=Instagram.*Promo%20Ramadan/);
  assert.deepEqual(buildUtm('situs.com', {}).missing, ['utm_source', 'utm_medium', 'utm_campaign']);
  for (const bad of ['', 'halo', 'javascript:alert(1)', 'a b.com']) assert.equal(buildUtm(bad, v).link, '', bad);
  assert.deepEqual(readUtm('https://a.id/?utm_source=x&utm_campaign=a+b%20c'), { utm_source: 'x', utm_campaign: 'a b c' });
});
test('UTM: perkiraan channel GA4', () => {
  for (const [s, m, want] of [['google', 'cpc', 'Paid Search'], ['instagram', 'paid-social', 'Paid Social'], ['instagram', 'social', 'Organic Social'], ['newsletter', 'email', 'Email'], ['mitra', 'affiliate', 'Affiliates'], ['youtube', 'video', 'Organic Video'], ['brosur', 'qr', 'Unassigned'], ['situs', 'cpc', 'Paid Other'], ['situs', 'referral', 'Referral']]) assert.equal(guessChannel(s, m), want, s + m);
  for (const u of utmStarters) assert.ok(guessChannel(u.utm_source, u.utm_medium), u.name);
});
test('alat baru ketemu di pencarian', () => { for (const q of ['utm builder', 'robots txt generator']) assert.equal(top(q), '/tools/', q); });
