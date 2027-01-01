// Mengambil bagian atas sebuah halaman publik. Hanya untuk server.
import http from 'node:http';
import https from 'node:https';
import dns from 'node:dns';
import { BlockList, isIP } from 'node:net';

const MAX_BYTES = 600_000;
const blocked = new BlockList();
for (const [ip, bits] of [['0.0.0.0', 8], ['10.0.0.0', 8], ['100.64.0.0', 10], ['127.0.0.0', 8], ['169.254.0.0', 16], ['172.16.0.0', 12], ['192.0.0.0', 24], ['192.0.2.0', 24], ['192.168.0.0', 16], ['198.18.0.0', 15], ['198.51.100.0', 24], ['203.0.113.0', 24], ['224.0.0.0', 3]]) blocked.addSubnet(ip, bits, 'ipv4');
const publicV6 = new BlockList();
publicV6.addSubnet('2000::', 3, 'ipv6');
// 6to4, Teredo, dan NAT64 bisa membungkus alamat IPv4 internal.
const wrapped = new BlockList();
for (const [ip, bits] of [['2002::', 16], ['2001::', 32], ['2001:db8::', 32]]) wrapped.addSubnet(ip, bits, 'ipv6');

export function isPublicAddress(ip) {
  const type = isIP(ip);
  if (type === 4) return !blocked.check(ip, 'ipv4');
  if (type === 6) return publicV6.check(ip, 'ipv6') && !wrapped.check(ip, 'ipv6');
  return false;
}
export class PageError extends Error {}

// Pemeriksaan dilakukan pada alamat yang benar-benar dihubungi, jadi DNS tidak bisa berganti di tengah jalan.
const guardedLookup = (allow) => (host, options, done) => dns.lookup(host, { ...options, all: true }, (error, list) => {
  if (error) return done(error);
  if (!list.length || !list.every((a) => allow(a.address))) return done(new PageError('Alamat itu tidak bisa diakses dari internet.'));
  return options.all ? done(null, list) : done(null, list[0].address, list[0].family);
});

/** Satu permintaan tanpa mengikuti pengalihan. body hanya dibaca kalau wantBody(status, headers) benar. */
export function request(url, { allow = isPublicAddress, signal, headers = {}, wantBody = () => false, max = MAX_BYTES }) {
  return new Promise((resolve, reject) => {
    const host = url.hostname.replace(/^\[|\]$/g, '');
    if (isIP(host) && !allow(host)) return reject(new PageError('Alamat itu tidak bisa diakses dari internet.'));
    const sent = (url.protocol === 'https:' ? https : http).get(url, {
      signal, lookup: guardedLookup(allow), agent: false, headers: { 'accept-encoding': 'identity', ...headers },
    }, (response) => {
      const { statusCode: status, headers: got } = response;
      if (!wantBody(status, got)) { response.destroy(); return resolve({ status, headers: got, body: '' }); }
      const chunks = [];
      let size = 0;
      const finish = () => resolve({ status, headers: got, body: Buffer.concat(chunks).toString('utf8') });
      response.on('data', (chunk) => {
        chunks.push(chunk);
        size += chunk.length;
        if (size >= max) { finish(); response.destroy(); }
      });
      response.on('end', finish);
      response.on('error', reject);
    });
    sent.on('error', reject);
  });
}

async function once(url, allow, signal) {
  const isPage = (status, headers) => status < 300 && /html/i.test(headers['content-type'] ?? '');
  const { status, headers, body } = await request(url, {
    allow, signal, wantBody: isPage,
    headers: { 'user-agent': 'Mozilla/5.0 (compatible; MetaTagPreview/1.0)', accept: 'text/html,application/xhtml+xml' },
  });
  if (status >= 300 && status < 400 && headers.location) return { location: headers.location };
  if (status >= 400) throw new PageError(`Situs itu menjawab dengan kode ${status}.`);
  if (!isPage(status, headers)) throw new PageError('Alamat itu bukan halaman HTML.');
  return { html: body };
}

/** Membaca alamat dari pengunjung dan menolak yang bukan http(s) biasa. */
export function publicUrl(input, checkPort = true) {
  let url;
  try { url = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(input) ? input : `https://${input}`); } catch { throw new PageError('Alamatnya belum benar. Contoh: https://situsanda.com/halaman/'); }
  return checkUrl(url, checkPort);
}
export function checkUrl(url, checkPort = true) {
  if (!/^https?:$/.test(url.protocol) || url.username || url.password || (checkPort && url.port)) throw new PageError('Pakai alamat http atau https biasa.');
  return url;
}
export const networkError = (error, signal) => (error instanceof PageError ? error
  : new PageError(signal.aborted ? 'Situs itu terlalu lama menjawab.' : 'Situs itu tidak bisa dihubungi. Cek lagi alamatnya.'));

export async function fetchPage(input, { allow = isPublicAddress, checkPort = true, timeout = 8000 } = {}) {
  let url = publicUrl(input, checkPort);
  const signal = AbortSignal.timeout(timeout);
  for (let hop = 0; hop < 5; hop++) {
    checkUrl(url, checkPort);
    let result;
    try { result = await once(url, allow, signal); } catch (error) { throw networkError(error, signal); }
    if (result.html !== undefined) return { html: result.html, url: url.href };
    try { url = new URL(result.location, url); } catch { throw new PageError('Situs itu mengalihkan ke alamat yang rusak.'); }
  }
  throw new PageError('Situs itu terlalu banyak mengalihkan halaman.');
}
