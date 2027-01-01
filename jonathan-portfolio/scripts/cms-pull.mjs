// Menarik isi terbaru dari WordPress ke src/data/cms.json. Berjalan sebelum setiap build.
// Alamat CMS diambil dari environment variable CMS_URL. Tanpa itu, isi yang sudah tersimpan dipakai.
import { createHash } from 'node:crypto';
import { mkdir, rm, writeFile } from 'node:fs/promises';
import { cleanPayload, placeImages, CmsError } from '../src/lib/cms-clean.js';

const OUT = new URL('../src/data/cms.json', import.meta.url);
const IMAGES = new URL('../public/cms/', import.meta.url);
const MAX_IMAGE = 8 * 1024 * 1024;
// Jenis gambar dikenali dari isi filenya, bukan dari namanya. SVG tidak diterima karena bisa memuat script.
const kinds = [
  ['jpg', (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff],
  ['png', (b) => b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 13, 10, 26, 10]))],
  ['gif', (b) => b.toString('latin1', 0, 4) === 'GIF8'],
  ['webp', (b) => b.toString('latin1', 0, 4) === 'RIFF' && b.toString('latin1', 8, 12) === 'WEBP'],
  ['avif', (b) => b.toString('latin1', 4, 8) === 'ftyp' && /^avi[fs]/.test(b.toString('latin1', 8, 12))],
];

function cmsUrl(value) {
  let url;
  try { url = new URL(value); } catch { throw new CmsError('CMS_URL bukan alamat yang benar. Contoh: https://cms.domainanda.com'); }
  const local = ['localhost', '127.0.0.1'].includes(url.hostname);
  if (url.protocol !== 'https:' && !(local && url.protocol === 'http:')) throw new CmsError('CMS_URL harus memakai https.');
  if (url.username || url.password) throw new CmsError('CMS_URL tidak boleh berisi nama pengguna atau password.');
  return url;
}

// Pengalihan ditolak supaya isi situs tidak bisa datang dari server lain.
async function get(url, tries = 3) {
  for (let i = 1; ; i++) {
    try {
      const response = await fetch(url, { redirect: 'error', signal: AbortSignal.timeout(30_000) });
      if (response.ok) return response;
      if (response.status < 500 || i === tries) throw new CmsError(`CMS menjawab dengan kode ${response.status} untuk ${url.pathname}${url.search}`);
    } catch (error) {
      if (error instanceof CmsError) throw error;
      if (i === tries) throw new CmsError(`CMS tidak bisa dihubungi (${error.cause?.code ?? error.cause?.message ?? error.message}).`);
    }
    await new Promise((done) => setTimeout(done, 1000 * i));
  }
}

async function pull() {
  if (!process.env.CMS_URL) return console.log('CMS_URL belum diisi. Situs dibangun dari isi yang sudah tersimpan.');
  const base = cmsUrl(process.env.CMS_URL);
  // Bentuk ?rest_route= jalan di semua hosting, termasuk yang belum mendukung alamat /wp-json/.
  const api = new URL(base);
  api.pathname = `${base.pathname.replace(/\/$/, '')}/`;
  api.search = '?rest_route=/jonathan-cms/v1/site';
  const raw = await (await get(api)).json().catch(() => { throw new CmsError('Jawaban CMS bukan JSON. Pastikan plugin Jonathan CMS aktif.'); });
  const { data, images, warnings } = cleanPayload(raw, base.origin);

  const files = new Map();
  const places = new Map();
  for (const [address, token] of images) {
    try {
      const bytes = Buffer.from(await (await get(new URL(address))).arrayBuffer());
      const kind = kinds.find(([, test]) => test(bytes))?.[0];
      if (!kind || bytes.length > MAX_IMAGE) throw new CmsError('Pakai JPG, PNG, WebP, AVIF, atau GIF di bawah 8 MB.');
      const name = `${createHash('sha256').update(bytes).digest('hex').slice(0, 16)}.${kind}`;
      files.set(name, bytes);
      places.set(token, `/cms/${name}`);
    } catch (error) {
      if (!(error instanceof CmsError)) throw error;
      warnings.push(`Gambar ${address} tidak ditampilkan. ${error.message}`);
    }
  }
  // File ditulis paling akhir. Kalau ada yang gagal di atas, isi yang lama tidak tersentuh.
  await rm(IMAGES, { recursive: true, force: true });
  if (files.size) await mkdir(IMAGES, { recursive: true });
  for (const [name, bytes] of files) await writeFile(new URL(name, IMAGES), bytes);
  await writeFile(OUT, JSON.stringify(placeImages(data, places), null, 2) + '\n');
  for (const w of warnings) console.warn(`Perhatian: ${w}`);
  console.log(`Isi CMS tersimpan: ${data.articles.length} artikel, ${data.pages.length} halaman, ${data.clients.length} klien, ${data.faq.length} FAQ, ${files.size} gambar.`);
}

try { await pull(); } catch (error) {
  if (!(error instanceof CmsError)) throw error;
  // Build dihentikan, jadi versi website yang sedang tayang tetap aman.
  console.error(`Gagal menarik isi CMS. ${error.message}`);
  process.exitCode = 1;
}
