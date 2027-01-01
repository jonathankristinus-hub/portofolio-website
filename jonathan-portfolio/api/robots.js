// Fungsi Vercel untuk Robots.txt Tester: POST { url } menghasilkan robots.txt dan jawaban server untuk tiap bot.
import { PageError } from '../src/lib/fetch-page.js';
import { probeSite } from '../src/lib/probe-site.js';

const reply = (body, status = 200) => Response.json(body, { status, headers: { 'cache-control': 'no-store' } });

export async function POST(request) {
  const from = request.headers.get('sec-fetch-site');
  if (from && from !== 'same-origin') return reply({ error: 'Permintaan hanya diterima dari situs ini.' }, 403);
  const body = await request.json().catch(() => null);
  const input = typeof body?.url === 'string' ? body.url.trim() : '';
  if (!input || input.length > 2000) return reply({ error: 'Isi alamat halamannya dulu.' }, 400);
  try { return reply(await probeSite(input)); } catch (error) {
    if (error instanceof PageError) return reply({ error: error.message }, 422);
    console.error(error);
    return reply({ error: 'Situs itu gagal diperiksa.' }, 500);
  }
}
