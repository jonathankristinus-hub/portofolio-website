// Patokan lebar tampilan, bukan aturan resmi Google.
export const LIMITS = {
  desktop: { title: 580, description: 920, label: 'desktop' },
  mobile: { title: 920, description: 1040, label: 'ponsel' },
};

/** Memotong di batas kata supaya muat dalam lebar maksimum. measure(teks) mengembalikan piksel. */
export function truncate(text, max, measure) {
  if (measure(text) <= max) return { text, cut: '' };
  const parts = text.split(/(\s+)/);
  let kept = '';
  for (const p of parts) {
    if (measure((kept + p).trimEnd() + ' ...') > max) break;
    kept += p;
  }
  if (!kept.trim()) {
    kept = '';
    for (const ch of text) { if (measure(kept + ch + ' ...') > max) break; kept += ch; }
  }
  return { text: kept.trimEnd() + ' ...', cut: text.slice(kept.length).trim() };
}

export function breadcrumb(url) {
  const clean = url.trim().replace(/^https?:\/\//i, '').replace(/[?#].*$/, '').replace(/\/+$/, '');
  const [host, ...path] = clean.split('/').filter(Boolean);
  return { host: host || 'situsanda.com', path };
}
