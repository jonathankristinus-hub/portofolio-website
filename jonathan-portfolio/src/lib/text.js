const STOP = new Set((
  'yang di ke dari dan atau dengan untuk pada adalah itu ini juga agar supaya karena jika kalau bila saat ketika ' +
  'oleh dalam akan bisa dapat tidak bukan lebih sudah telah masih hanya saja lagi pun para sebuah suatu seperti ' +
  'antara tetapi tapi namun sehingga maka serta bagi anda kamu kami kita saya mereka ia dia nya ada harus sangat ' +
  'secara tanpa setiap tiap lalu kemudian yaitu yakni sebagai jadi apa atas bawah the a an and or of to in on for ' +
  'is are was were be been it its this that these those with as at by from you your we our they their not can will'
).split(/\s+/));

export const getWords = (text) => text.toLowerCase().match(/[\p{L}\p{N}]+(?:[-'’][\p{L}\p{N}]+)*/gu) ?? [];

// Titik di dalam angka atau alamat ("3.350", "situs.com") bukan akhir kalimat.
export const getSentences = (text) =>
  text.split(/(?<=[.!?])\s+|\n+/).map((s) => s.trim()).filter((s) => getWords(s).length > 0);

/** Frasa tidak melompati batas kalimat, dan tidak diawali atau diakhiri kata umum. */
export function ngrams(text, n, limit = 10) {
  const count = new Map();
  for (const sentence of getSentences(text)) {
    for (const clause of sentence.split(/[,;:()"“”]+(?:\s|$)|\s[-–—]\s/)) {
      const w = getWords(clause);
      for (let i = 0; i + n <= w.length; i++) {
        const gram = w.slice(i, i + n);
        if (STOP.has(gram[0]) || STOP.has(gram[n - 1])) continue;
        if (n === 1 && (gram[0].length < 3 || /^\d+$/.test(gram[0]))) continue;
        const key = gram.join(' ');
        count.set(key, (count.get(key) ?? 0) + 1);
      }
    }
  }
  return [...count].filter(([, c]) => n === 1 || c > 1)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, limit)
    .map(([gram, c]) => ({ gram, count: c }));
}

export function countPhrase(text, phrase) {
  const w = getWords(text);
  const p = getWords(phrase);
  if (!p.length) return 0;
  let c = 0;
  for (let i = 0; i + p.length <= w.length; i++) if (p.every((x, j) => w[i + j] === x)) c++;
  return c;
}

export function analyze(text, longLimit = 25) {
  const total = getWords(text).length;
  const sentences = getSentences(text).map((s) => ({ text: s, words: getWords(s).length }));
  return {
    words: total,
    sentences: sentences.length,
    average: sentences.length ? total / sentences.length : 0,
    minutes: total ? Math.max(1, Math.round(total / 200)) : 0,
    long: sentences.filter((s) => s.words > longLimit).sort((a, b) => b.words - a.words),
  };
}
