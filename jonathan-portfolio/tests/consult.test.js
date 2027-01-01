import test from 'node:test';
import assert from 'node:assert/strict';
import { phone, check, message } from '../src/lib/consult.js';

test('nomor WhatsApp dikenali dari beberapa cara tulis', () => {
  for (const v of ['0812-3456-7890', '+62 812 3456 7890', '6281234567890', '812 3456 7890']) assert.equal(phone(v), '6281234567890');
  assert.equal(phone('+65 9123 4567'), '6591234567');
  for (const v of ['', '0812', 'nomor saya 081234567890', '08123456789012345']) assert.equal(phone(v), '');
});

test('isian wajib diperiksa, website boleh kosong', () => {
  assert.deepEqual(Object.keys(check({})), ['name', 'wa', 'msg']);
  const ok = { name: 'Rina', wa: '081234567890', msg: 'Halo' };
  assert.deepEqual(check(ok), {});
  for (const site of ['toko.com', 'https://www.toko.co.id/a?b=1', ' toko.com ']) assert.deepEqual(check({ ...ok, site }), {});
  for (const site of ['toko', 'toko com']) assert.ok(check({ ...ok, site }).site);
});

test('pesan memuat semua isian', () => {
  assert.equal(
    message({ name: 'Rina', wa: '0812', site: 'toko.com', msg: 'Trafik & konten?' }),
    'Halo Jonathan, saya Rina.\nSaya mau konsultasi soal website saya.\nWhatsApp: 0812\nWebsite: toko.com\nPertanyaan: Trafik & konten?',
  );
  assert.match(message({ needs: ['Off-Page', 'Content Writing'] }), /bantuan untuk Off-Page dan Content Writing\./);
});

test('api/consult mengirim email hanya untuk isian yang benar', async (t) => {
  const { POST } = await import('../api/consult.js');
  const ok = { name: 'Rina\nBcc: x@y.z', wa: '0812-3456-7890', msg: 'Halo <b>' };
  const post = (body, headers = {}) => POST(new Request('https://situs.test/api/consult/', { method: 'POST', body: JSON.stringify(body), headers }));
  const sent = [];
  let status = 200;
  t.mock.method(globalThis, 'fetch', async (url, init) => { sent.push([url, JSON.parse(init.body)]); return new Response('{}', { status }); });
  t.mock.method(console, 'error', () => {});
  delete process.env.RESEND_API_KEY;
  assert.equal((await post(ok)).status, 503);
  process.env.RESEND_API_KEY = 'uji';
  t.after(() => { delete process.env.RESEND_API_KEY; });
  assert.equal((await post(ok, { 'sec-fetch-site': 'cross-site' })).status, 403);
  assert.equal((await post({ ...ok, wa: '12' })).status, 400);
  assert.equal((await post({ ...ok, msg: 'a'.repeat(4001) })).status, 400);
  assert.equal((await post({ ...ok, company: 'bot' })).status, 200);
  assert.equal(sent.length, 0);
  assert.equal((await post(ok)).status, 200);
  assert.equal(sent[0][0], 'https://api.resend.com/emails');
  assert.deepEqual(sent[0][1].to, ['jonathankristinus@gmail.com']);
  assert.equal(sent[0][1].subject, 'Hai, Saya Punya Pertanyaan Seputar SEO (Rina Bcc: x@y.z)');
  assert.match(sent[0][1].text, /wa\.me\/6281234567890$/);
  status = 500;
  assert.equal((await post(ok)).status, 502);
  status = 200;
  for (let i = 0; i < 3; i++) await post(ok);
  assert.equal((await post(ok)).status, 429);
});
