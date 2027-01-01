// Fungsi Vercel untuk form konsultasi: POST { name, wa, site, msg, needs, unsure } dikirim ke email lewat Resend.
// Environment variable: RESEND_API_KEY (wajib), CONTACT_EMAIL dan CONTACT_FROM (boleh kosong).
import { check, message, phone } from '../src/lib/consult.js';

const reply = (body, status = 200) => Response.json(body, { status, headers: { 'cache-control': 'no-store' } });
const LIMITS = { name: 100, wa: 30, site: 300, msg: 4000 };
const WINDOW = 10 * 60_000;
const MAX_PER_WINDOW = 5;
// Batas kiriman per IP. Hitungannya hanya berlaku di satu instance, jadi ini penahan spam ringan.
const seen = new Map();

function tooMany(ip) {
  const now = Date.now();
  for (const [key, times] of seen) if (now - times.at(-1) > WINDOW) seen.delete(key);
  const times = (seen.get(ip) ?? []).filter((t) => now - t < WINDOW);
  if (times.length >= MAX_PER_WINDOW) return true;
  seen.set(ip, [...times, now]);
  return false;
}

export async function POST(request) {
  const from = request.headers.get('sec-fetch-site');
  if (from && from !== 'same-origin') return reply({ error: 'Permintaan hanya diterima dari situs ini.' }, 403);
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== 'object') return reply({ error: 'Isian tidak terbaca.' }, 400);
  if (body.company) return reply({ ok: true }); // Kolom jebakan: hanya diisi bot.

  const data = {};
  for (const [key, max] of Object.entries(LIMITS)) {
    data[key] = typeof body[key] === 'string' ? body[key].trim() : '';
    if (data[key].length > max) return reply({ error: 'Isiannya terlalu panjang.' }, 400);
  }
  data.name = data.name.replace(/\s+/g, ' ');
  data.needs = (Array.isArray(body.needs) ? body.needs : []).filter((n) => typeof n === 'string' && n.length < 60).slice(0, 5);
  data.unsure = body.unsure === true;
  const problem = Object.values(check(data))[0];
  if (problem) return reply({ error: problem }, 400);

  const key = process.env.RESEND_API_KEY;
  if (!key) return reply({ error: 'Pengiriman email belum aktif.' }, 503);
  if (tooMany(request.headers.get('x-real-ip') ?? 'tanpa-ip')) return reply({ error: 'Terlalu banyak kiriman. Coba lagi 10 menit lagi.' }, 429);

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { authorization: `Bearer ${key}`, 'content-type': 'application/json' },
      body: JSON.stringify({
        from: process.env.CONTACT_FROM || 'Form Konsultasi <onboarding@resend.dev>',
        to: [process.env.CONTACT_EMAIL || 'jonathankristinus@gmail.com'],
        subject: `Hai, Saya Punya Pertanyaan Seputar SEO (${data.name})`,
        text: `${message(data)}\n\nBalas lewat WhatsApp: https://wa.me/${phone(data.wa)}`,
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (response.ok) return reply({ ok: true });
    console.error('Resend menolak kiriman:', response.status, await response.text());
  } catch (error) {
    console.error(error);
  }
  return reply({ error: 'Email gagal dikirim.' }, 502);
}
