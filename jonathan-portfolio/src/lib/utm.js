// Menyusun tautan UTM dan memperkirakan channel-nya di Google Analytics 4.
export const utmFields = [
  { key: 'utm_source', name: 'Campaign Source', required: true, hint: 'Asal pengunjung: platform, situs, atau sumber yang mengirim klik. Contoh: instagram' },
  { key: 'utm_medium', name: 'Campaign Medium', required: true, hint: 'Jenis kanal yang dipakai. Menentukan pengelompokan channel di analitik. Contoh: social' },
  { key: 'utm_campaign', name: 'Campaign Name', required: true, hint: 'Nama program, promo, atau peluncuran yang sedang berjalan. Contoh: promo-ramadan-2027' },
  { key: 'utm_id', name: 'Campaign ID', hint: 'Kode unik kampanye, untuk mencocokkan data biaya atau sistem lain. Contoh: rmd27-01' },
  { key: 'utm_term', name: 'Campaign Term', hint: 'Kata kunci, topik, atau segmen yang ditarget. Contoh: sewa-hiace-jakarta' },
  { key: 'utm_content', name: 'Campaign Content', hint: 'Pembeda materi atau posisi tautan di kampanye yang sama. Contoh: tombol-atas' },
  { key: 'utm_source_platform', name: 'Source Platform', hint: 'Platform yang mengatur pembelian atau penyebaran iklannya. Contoh: meta-ads-manager' },
  { key: 'utm_creative_format', name: 'Creative Format', hint: 'Format materi yang dipakai. Contoh: video-pendek', hidden: true },
  { key: 'utm_marketing_tactic', name: 'Marketing Tactic', hint: 'Pendekatan penargetan audiensnya. Contoh: retargeting', hidden: true },
];

export const starters = [
  { name: 'Bio Instagram', utm_source: 'instagram', utm_medium: 'social', utm_content: 'link-bio' },
  { name: 'Iklan Instagram', utm_source: 'instagram', utm_medium: 'paid-social', utm_source_platform: 'meta-ads-manager' },
  { name: 'Iklan Facebook', utm_source: 'facebook', utm_medium: 'paid-social', utm_source_platform: 'meta-ads-manager' },
  { name: 'Iklan TikTok', utm_source: 'tiktok', utm_medium: 'paid-social', utm_source_platform: 'tiktok-ads-manager' },
  { name: 'Pesan WhatsApp', utm_source: 'whatsapp', utm_medium: 'social' },
  { name: 'Newsletter email', utm_source: 'newsletter', utm_medium: 'email' },
  { name: 'Mitra afiliasi', utm_source: 'nama-mitra', utm_medium: 'affiliate' },
  { name: 'QR code di brosur', utm_source: 'brosur', utm_medium: 'qr' },
];

export function cleanValue(raw, { lower = true, space = '-' } = {}) {
  let s = String(raw ?? '').normalize('NFC').replace(/\s+/g, ' ').trim();
  if (lower) s = s.toLowerCase();
  return space === ' ' ? s : s.replace(/ /g, space);
}

/** Menerima "situs.com/halaman" maupun alamat lengkap. Mengembalikan null kalau tidak bisa dipakai. */
export function readUrl(raw) {
  const s = String(raw ?? '').trim();
  if (!s || /\s/.test(s)) return null;
  try {
    const u = new URL(/^[a-z][a-z0-9+.-]*:/i.test(s) && !/^[^/]+:\d/.test(s) ? s : `https://${s}`);
    return /^https?:$/.test(u.protocol) && /\.[a-z0-9-]{2,}$/i.test(u.hostname) && !u.username ? u : null;
  } catch { return null; }
}

/** Parameter lain dan #bagian di alamat asli dipertahankan, UTM lama diganti. */
export function buildUtm(rawUrl, values, options) {
  const url = readUrl(rawUrl);
  const params = utmFields.map((f) => [f.key, cleanValue(values[f.key], options)]).filter(([, v]) => v);
  const missing = utmFields.filter((f) => f.required && !params.some(([k]) => k === f.key)).map((f) => f.key);
  if (!url) return { link: '', parts: [], params, missing, url: null };
  const kept = url.search.slice(1).split('&').filter((p) => p && !/^utm_/i.test(p));
  const base = url.origin + url.pathname + (kept.length ? `?${kept.join('&')}` : '');
  const parts = params.map(([key, value], i) => ({ key, text: `${!i && !kept.length ? '?' : '&'}${key}=${encodeURIComponent(value)}` }));
  return { link: base + parts.map((p) => p.text).join('') + url.hash, base, parts, hash: url.hash, params, missing, url };
}

const readParam = (s) => { try { return decodeURIComponent(s.replace(/\+/g, ' ')); } catch { return s; } };
/** UTM yang sudah menempel di sebuah tautan. */
export function readUtm(rawUrl) {
  const url = readUrl(rawUrl);
  const found = {};
  for (const pair of url?.search.slice(1).split('&') ?? []) {
    const [key, ...rest] = pair.split('=');
    if (utmFields.some((f) => f.key === key.toLowerCase()) && rest.length) found[key.toLowerCase()] = readParam(rest.join('='));
  }
  return found;
}

const SEARCH = /^(google|bing|yahoo|duckduckgo|baidu|yandex|ecosia)(\.|$)/;
const SOCIAL = /^(facebook|fb|instagram|ig|tiktok|twitter|linkedin|pinterest|threads|reddit|quora|l\.facebook\.com|m\.facebook\.com|l\.instagram\.com|t\.co|lnkd\.in)(\.com|\.net)?$/;
const VIDEO = /^(youtube|vimeo|dailymotion|twitch)(\.com|\.tv)?$/;
const SHOP = /^(shopee|tokopedia|lazada|amazon|etsy|ebay|shopify)(\.|$)/;
const PAID = /^(.*cp.*|ppc|retargeting|paid.*)$/;

/** Perkiraan channel bawaan GA4. Daftar sumber milik Google jauh lebih panjang dari ini. */
export function guessChannel(source, medium, campaign = '') {
  const s = source.toLowerCase(), m = medium.toLowerCase(), c = campaign.toLowerCase();
  if (!s || !m) return null;
  if (c.includes('cross-network')) return 'Cross-network';
  const paid = PAID.test(m);
  if (paid && (SHOP.test(s) || /(^|[^a-df-z])shop|shopping/.test(c))) return 'Paid Shopping';
  if (paid && SEARCH.test(s)) return 'Paid Search';
  if (paid && SOCIAL.test(s)) return 'Paid Social';
  if (paid && VIDEO.test(s)) return 'Paid Video';
  if (['display', 'banner', 'expandable', 'interstitial', 'cpm'].includes(m)) return 'Display';
  if (paid) return 'Paid Other';
  if (SHOP.test(s) || /(^|[^a-df-z])shop|shopping/.test(c)) return 'Organic Shopping';
  if (SOCIAL.test(s) || ['social', 'social-network', 'social-media', 'sm', 'social network', 'social media'].includes(m)) return 'Organic Social';
  if (VIDEO.test(s) || m.includes('video')) return 'Organic Video';
  if (SEARCH.test(s) || m === 'organic') return 'Organic Search';
  if (['referral', 'app', 'link'].includes(m)) return 'Referral';
  const mail = /^(email|e-mail|e_mail|e mail)$/;
  if (mail.test(s) || mail.test(m)) return 'Email';
  if (m === 'affiliate') return 'Affiliates';
  if (m === 'audio') return 'Audio';
  if (s === 'sms' || m === 'sms') return 'SMS';
  if (m.endsWith('push') || /mobile|notification/.test(m) || s === 'firebase') return 'Mobile Push Notifications';
  return 'Unassigned';
}
