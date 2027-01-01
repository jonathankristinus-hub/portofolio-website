import test from 'node:test';
import assert from 'node:assert/strict';
import { cleanHtml, cleanPayload, placeImages, safeLink, phoneLabel, CmsError } from '../src/lib/cms-clean.js';

const CMS = 'https://cms.contoh.com';
const entry = (slug, more = {}) => ({ slug, link: `${CMS}/?p=${slug.length}`, title: slug, published: '2027-01-02', html: '<p>isi</p>', ...more });
const payload = (more = {}) => ({ version: 1, ready: true, person: {}, articles: [], pages: [], clients: [], faq: [], jobs: [], ...more });

test('HTML dari CMS dibersihkan dari script dan alamat berbahaya', () => {
  const evil = [
    '<script>alert(1)</script>', '<img src=x onerror=alert(1)>', '<svg onload=alert(1)><a href="javascript:alert(1)">x</a></svg>',
    '<a href="java\nscript:alert(1)">x</a>', '<a href="&#106;avascript:alert(1)">x</a>', '<a href="data:text/html,<script>1</script>">x</a>',
    '<iframe src="https://jahat.contoh"></iframe>', '<form action="//jahat.contoh"><input name=p></form>', '<style>*{display:none}</style>',
    '<p style="position:fixed" onclick="x()">t</p>', '<math><mtext><style><img src=x onerror=alert(1)></style></mtext></math>', '<base href="//jahat.contoh">',
    '<meta http-equiv=refresh content="0;url=//jahat.contoh">', '<object data=x></object>', '<a href="//jahat.contoh">x</a>', '<noscript><p title="</noscript><img src=x onerror=alert(1)>">',
  ].join('');
  const { html } = cleanHtml(evil, { onImage: () => '' });
  // Tanda kurung sudut yang tersisa hanya milik tag yang diizinkan; teks di dalamnya sudah di-escape.
  const tags = html.match(/<[^>]*>/g) ?? [];
  assert.ok(tags.every((t) => /^<\/?(a|p|img)\b/.test(t)), tags.join(' '));
  assert.doesNotMatch(tags.join(''), /\son\w+=|javascript|data:|jahat|style/i);
});

test('judul mendapat id unik dan masuk daftar isi', () => {
  const { html, headings } = cleanHtml('<h1>Satu</h1><h2 class="x" id="y" onclick="z">A &amp; <em>B</em></h2><h2>A &amp; B</h2><h3></h3>');
  assert.deepEqual(headings.map((h) => [h.depth, h.slug, h.text]), [[2, 'satu', 'Satu'], [2, 'a-b', 'A & B'], [2, 'a-b-1', 'A & B']]);
  assert.match(html, /<h2 id="a-b">A &amp; <em>B<\/em><\/h2>/);
});

test('tautan di data hanya boleh ke dalam situs atau http(s)', () => {
  assert.equal(safeLink('/clients/sun-education/#ai'), '/clients/sun-education/#ai');
  assert.equal(safeLink('https://contoh.com/a'), 'https://contoh.com/a');
  for (const bad of ['javascript:alert(1)', '//jahat.contoh', '/\\jahat.contoh', 'data:text/html,x', 'contoh', '', null]) assert.equal(safeLink(bad), '');
});

test('alamat berbahaya atau bentrok dilewati dengan peringatan', () => {
  const { data, warnings } = cleanPayload(payload({
    articles: [entry('baik'), entry('../../etc'), entry('Besar'), entry('baik')],
    pages: [entry('tools'), entry('kebijakan-privasi'), entry('tanpa-tanggal', { published: '' })],
  }), CMS);
  assert.deepEqual(data.articles.map((a) => a.slug), ['baik']);
  assert.deepEqual(data.pages.map((p) => p.slug), ['kebijakan-privasi']);
  assert.equal(warnings.length, 5);
});

test('gambar CMS diunduh, gambar yang gagal dibuang, tautan antartulisan mengarah ke website', () => {
  const html = `<p><a href="${CMS}/?p=4">lain</a></p><img src="${CMS}/a.jpg" alt="A" width="10" height="5"><img src="${CMS}/rusak.jpg"><img src="http://luar.contoh/b.jpg">`;
  const { data, images } = cleanPayload(payload({ articles: [entry('satu', { html, link: `${CMS}/?p=9` }), entry('dua2', {})], clients: [entry('k', { logo: { src: `${CMS}/a.jpg`, width: 528, height: 180 } })] }), CMS);
  assert.deepEqual([...images.keys()], [`${CMS}/a.jpg`, `${CMS}/rusak.jpg`]);
  const done = placeImages(data, new Map([[images.get(`${CMS}/a.jpg`), '/cms/abc.jpg']]));
  assert.equal(done.articles[0].html, '<p><a href="/articles/dua2/">lain</a></p><img src="/cms/abc.jpg" alt="A" width="10" height="5" loading="lazy" />');
  assert.deepEqual([done.clients[0].logo, done.clients[0].logoSize], ['/cms/abc.jpg', [264, 90]]);
});

test('profil, pengalaman, dan FAQ dirapikan', () => {
  const { data, warnings } = cleanPayload(payload({
    person: { name: 'Jonathan', whatsapp: '+62 882-1326-8981', email: 'bukan email', linkedin: 'javascript:1', city: '' },
    jobs: [{ company: 'B', start: '2024-01', end: '' }, { company: 'A', start: '2021-11', end: '2022-08', points: ['x', ''] }, { company: 'C', start: '2024-05', end: '2023-01' }],
    faq: [['T', 'J'], ['kosong', '']],
  }), CMS);
  assert.deepEqual(data.person, { name: 'Jonathan', whatsapp: '6288213268981', whatsappLabel: '0882-1326-8981' });
  assert.deepEqual(data.jobs.map((j) => [j.company, j.period]), [['A', 'Nov 2021 sampai Agu 2022'], ['B', 'Jan 2024 sampai sekarang']]);
  assert.deepEqual(data.faq, [['T', 'J']]);
  assert.equal(warnings.length, 1);
  assert.equal(phoneLabel('6281234567890'), '0812-3456-7890');
});

test('CMS yang belum siap menghentikan build, bukan mengosongkan situs', () => {
  assert.throws(() => cleanPayload(payload({ ready: false }), CMS), CmsError);
  assert.throws(() => cleanPayload({ code: 'rest_no_route' }, CMS), CmsError);
});
