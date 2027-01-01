import { getWords } from './text.js';

export const TYPES = [
  { id: 'brand', label: 'Merek', help: 'Menyebut nama merek' },
  { id: 'exact', label: 'Exact match', help: 'Sama persis dengan keyword target' },
  { id: 'partial', label: 'Partial match', help: 'Memuat semua kata keyword, ditambah kata lain' },
  { id: 'url', label: 'URL polos', help: 'Alamat situs tanpa teks' },
  { id: 'generic', label: 'Umum', help: '"klik di sini", "website", dan sejenisnya' },
  { id: 'other', label: 'Lainnya', help: 'Tidak masuk kelompok di atas' },
];

const GENERIC = new Set([
  'klik di sini', 'klik disini', 'di sini', 'disini', 'klik', 'baca selengkapnya', 'selengkapnya', 'baca juga', 'lihat',
  'lihat detail', 'website', 'situs', 'situs web', 'situs resmi', 'link', 'tautan', 'sumber', 'kunjungi', 'kunjungi situs',
  'click here', 'here', 'read more', 'learn more', 'more', 'visit', 'visit website', 'visit site', 'source', 'web', 'this site',
]);

const list = (s) => s.split(/[,\n]/).map((x) => getWords(x).join(' ')).filter(Boolean);
const isUrl = (s) => /^(https?:\/\/|www\.)\S+$/i.test(s) || /^[a-z0-9-]+(\.[a-z0-9-]+)+(\/\S*)?$/i.test(s);

export function classify(anchor, brands, keywords) {
  const raw = anchor.trim();
  if (isUrl(raw)) return 'url';
  const text = getWords(raw).join(' ');
  if (keywords.includes(text)) return 'exact';
  const padded = ` ${text} `;
  if (brands.some((b) => padded.includes(` ${b} `))) return 'brand';
  if (GENERIC.has(text)) return 'generic';
  const set = new Set(text.split(' '));
  if (keywords.some((k) => k.split(' ').every((w) => set.has(w)))) return 'partial';
  return 'other';
}

/** Satu anchor per baris. Jumlah boleh ditambahkan setelah tab, titik koma, atau koma: "klik di sini, 12". */
export function parseLines(input) {
  return input.split('\n').map((l) => l.trim()).filter(Boolean).map((line) => {
    const m = line.match(/^(.*?)\s*[\t;,]\s*(\d+)$/);
    return m && m[1] ? { anchor: m[1], count: Number(m[2]) } : { anchor: line, count: 1 };
  });
}

export function profile(input, brandInput, keywordInput) {
  const brands = list(brandInput);
  const keywords = list(keywordInput);
  const rows = parseLines(input).map((r) => ({ ...r, type: classify(r.anchor, brands, keywords) }));
  const total = rows.reduce((s, r) => s + r.count, 0);
  const groups = TYPES.map((t) => {
    const mine = rows.filter((r) => r.type === t.id).sort((a, b) => b.count - a.count);
    const count = mine.reduce((s, r) => s + r.count, 0);
    return { ...t, count, share: total ? (count / total) * 100 : 0, anchors: mine };
  });
  return { total, groups };
}
