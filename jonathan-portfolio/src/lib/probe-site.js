// Memeriksa apakah server sebuah situs menerima bot tertentu. Hanya untuk server.
import { request, publicUrl, checkUrl, networkError, isPublicAddress, PageError } from './fetch-page.js';
import { bots } from '../data/bots.js';

const BROWSER = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36';
export const probed = bots.filter((b) => b.ua);
const html = { accept: 'text/html,application/xhtml+xml,*/*;q=0.8', 'accept-language': 'id,en;q=0.8' };
// Cloudflare menandai halaman CAPTCHA dengan cf-mitigated, sering kali bersama kode 403.
const answer = ({ status, headers }) => ({ status, challenge: headers['cf-mitigated'] === 'challenge' });

export async function probeSite(input, { allow = isPublicAddress, checkPort = true, timeout = 9000 } = {}) {
  let url = publicUrl(input, checkPort);
  const signal = AbortSignal.timeout(timeout);
  const get = (target, headers, wantBody) => request(target, { allow, signal, headers, wantBody });
  // Pengalihan diikuti dengan identitas browser, lalu alamat terakhirnya yang dites.
  const follow = async (start, headers, wantBody) => {
    for (let hop = 0, at = start; hop < 6; hop++) {
      const got = await get(at, headers, wantBody);
      if (got.status < 300 || got.status >= 400 || !got.headers.location) return { ...got, url: at };
      try { at = new URL(got.headers.location, at); } catch { throw new PageError('Situs itu mengalihkan ke alamat yang rusak.'); }
      checkUrl(at, checkPort);
    }
    throw new PageError('Situs itu terlalu banyak mengalihkan halaman.');
  };

  let page;
  try { page = await follow(url, { 'user-agent': BROWSER, ...html }, (status, h) => status < 300 && /html/i.test(h['content-type'] ?? '')); }
  catch (error) { throw networkError(error, signal); }
  url = page.url;

  const [robots, ...results] = await Promise.all([
    follow(new URL('/robots.txt', url), { 'user-agent': BROWSER, accept: 'text/plain,*/*;q=0.5' }, (status) => status < 300)
      .then((r) => ({ status: r.status, text: r.body })).catch(() => ({ status: 0, text: '' })),
    ...probed.map((bot) => get(url, { 'user-agent': bot.ua, ...html }).then(answer).catch(() => ({ status: 0, challenge: false }))),
  ]);
  const metas = page.body.match(/<meta\b[^>]*>/gi) ?? [];
  const noindex = /noindex|none/i.test(page.headers['x-robots-tag'] ?? '') || metas.some((m) => /name\s*=\s*["']?(robots|googlebot)\b/i.test(m) && /noindex|content\s*=\s*["']?none/i.test(m));
  return { url: url.href, robots, browser: answer(page), noindex, bots: probed.map((b, i) => ({ name: b.name, ...results[i] })) };
}
