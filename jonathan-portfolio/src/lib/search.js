const STOP = new Set('yang di ke dari dan atau dengan untuk apa apakah bagaimana gimana cara bisa ada itu ini saya aku kamu anda dia nya jonathan kristinus pernah kah dong sih the a an is do does how what can you your of to in for'.split(' '));

export const tokenize = (text) =>
  text.toLowerCase().normalize('NFKD').replace(/[^a-z0-9-]+/g, ' ').split(' ').filter(Boolean);

const words = (text) => tokenize(text).filter((w) => !STOP.has(w));

function hit(queryWord, docWord) {
  if (queryWord === docWord) return 3;
  if (queryWord.length >= 4 && docWord.startsWith(queryWord)) return 2;
  if (docWord.length >= 4 && queryWord.startsWith(docWord)) return 2;
  return 0;
}

/** Mengurutkan entri jawaban. Pertanyaan yang diketik persis selalu menang. */
export function search(query, docs, limit = 4) {
  const raw = query.trim().toLowerCase();
  if (!raw) return [];
  const exact = docs.find((d) => d.q.toLowerCase() === raw);
  let terms = words(raw);
  if (!terms.length) terms = tokenize(raw).filter((w) => w.length > 2);
  const scored = docs.map((doc) => {
    const title = words(doc.q);
    const keys = tokenize(doc.k);
    let score = doc === exact ? 100 : 0;
    for (const t of terms) {
      const inTitle = Math.max(0, ...title.map((w) => hit(t, w)));
      const inKeys = Math.max(0, ...keys.map((w) => hit(t, w)));
      score += inTitle * 1.5 + inKeys;
    }
    return { doc, score };
  });
  return scored.filter((s) => s.score > 0).sort((a, b) => b.score - a.score).slice(0, limit).map((s) => s.doc);
}
