// Membaca, menguji, memeriksa, dan menyusun robots.txt menurut RFC 9309 dan cara Google menafsirkannya.
import { bots } from '../data/bots.js';

const MAX_BYTES = 500 * 1024;
const size = (s) => new TextEncoder().encode(s).length;
const token = (s) => s.trim() === '*' || /^\*\s/.test(s.trim()) ? '*' : (/^[a-z_-]+/i.exec(s.trim())?.[0] ?? '').toLowerCase();
// Nama seperti MJ12bot memuat angka, jadi dibandingkan utuh tanpa nomor versi.
const agentName = (s) => (token(s) === '*' ? '*' : s.trim().split(/[\s/]/)[0].toLowerCase());

/** Menyamakan huruf non-ASCII dan %xx supaya "/kopi-é" dan "/kopi-%C3%A9" dianggap sama. */
export function encodePath(path) {
  return path.replace(/%([0-9a-f]{2})/gi, (_, h) => { const c = parseInt(h, 16); return c > 32 && c < 127 && /[a-z0-9._~-]/i.test(String.fromCharCode(c)) ? String.fromCharCode(c) : `%${h.toUpperCase()}`; })
    .replace(/[^\x21-\x7e]+/gu, (s) => { try { return encodeURIComponent(s); } catch { return s; } });
}

/** Mencocokkan pola "*" dan "$" tanpa regex, supaya pola aneh tidak membuat browser macet. */
export function matches(pattern, path) {
  const end = pattern.endsWith('$');
  const parts = encodePath(end ? pattern.slice(0, -1) : pattern).split('*');
  if (!path.startsWith(parts[0])) return false;
  let at = parts[0].length;
  if (parts.length === 1) return !end || at === path.length;
  for (const part of parts.slice(1, -1)) {
    const found = path.indexOf(part, at);
    if (found < 0) return false;
    at = found + part.length;
  }
  const last = parts.at(-1);
  return end ? path.length - last.length >= at && path.endsWith(last) : path.indexOf(last, at) >= 0;
}

export function parseRobots(text) {
  const groups = [], sitemaps = [], lines = [];
  let group = null, open = false;
  String(text).replace(/^\ufeff/, '').split(/\r\n|\r|\n/).forEach((raw, i) => {
    const line = i + 1, clean = raw.replace(/#.*/, '').trim();
    if (!clean) return;
    const m = /^([^:]+?)\s*:\s*(.*)$/.exec(clean);
    const key = m?.[1].toLowerCase(), value = m?.[2].trim() ?? '';
    lines.push({ line, raw: clean, key, value });
    if (key === 'user-agent') {
      if (!open) { group = { agents: [], rules: [], delay: null, line }; groups.push(group); open = true; }
      group.agents.push({ name: value, line });
    } else if (key === 'allow' || key === 'disallow') {
      open = false;
      if (group && value) group.rules.push({ type: key, path: value, line });
    } else if (key === 'crawl-delay') { if (group) group.delay = { value, line }; }
    else if (key === 'sitemap') sitemaps.push({ url: value, line });
  });
  return { groups, sitemaps, lines };
}

/** Grup yang dibaca sebuah bot. Grup dengan nama yang sama digabung, sisanya diabaikan. */
export function groupFor(parsed, bot) {
  const named = (name) => parsed.groups.filter((g) => g.agents.some((a) => agentName(a.name) === name.toLowerCase()));
  for (const name of [bot.name, ...(bot.also ?? [])]) { const found = named(name); if (found.length) return { name, groups: found }; }
  const all = bot.policy ? [] : named('*');
  return all.length ? { name: '*', groups: all } : null;
}

/** Path yang diuji, dari alamat lengkap atau path saja. */
export function toPath(input) {
  const s = input.trim();
  if (!s) return null;
  try {
    const u = new URL(/^[a-z]+:\/\//i.test(s) ? s : s.startsWith('/') ? `https://x${s}` : /^[^/?#]+\.[a-z]{2,}([/?#]|$)/i.test(s) ? `https://${s}` : `https://x/${s}`);
    return encodePath(u.pathname + u.search);
  } catch { return null; }
}

export function testRobots(parsed, bot, path) {
  if (path === '/robots.txt') return { allowed: true, rule: null, group: null };
  const found = groupFor(parsed, bot);
  let best = null;
  for (const rule of found?.groups.flatMap((g) => g.rules) ?? []) {
    if (!/^[/*]/.test(rule.path) || !matches(rule.path, path)) continue;
    const length = encodePath(rule.path).length;
    // Aturan terpanjang menang. Kalau sama panjang, Allow yang menang.
    if (!best || length > best.length || (length === best.length && rule.type === 'allow' && best.rule.type !== 'allow')) best = { rule, length };
  }
  return { allowed: best?.rule.type !== 'disallow', rule: best?.rule ?? null, group: found?.name ?? null };
}

const KNOWN = ['user-agent', 'allow', 'disallow', 'sitemap', 'crawl-delay'];
const distance = (a, b) => {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) row = row.reduce((out, up, j) => { out.push(j ? Math.min(up + 1, out[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)) : i); return out; }, []);
  return row.at(-1);
};
const ASSETS = ['/wp-includes/js/jquery/jquery.min.js?ver=3.7.1', '/wp-content/themes/tema/style.css?ver=6.8', '/wp-content/plugins/plugin/app.js?ver=1.0', '/wp-content/uploads/2027/01/foto.webp', '/assets/style.css', '/assets/app.js'];

/** Masalah di isi robots.txt: error (aturan tidak jalan), warn (berisiko), tip (perlu tahu). */
export function checkRobots(text) {
  const issues = [];
  const add = (level, line, message) => { if (!issues.some((i) => i.text === message)) issues.push({ level, line, text: message }); };
  if (!text.trim()) return issues;
  if (/^\s*<(!doctype|html|\?xml)/i.test(text)) return [{ level: 'error', line: 1, text: 'Ini kode HTML atau XML, bukan robots.txt. Biasanya terjadi karena file robots.txt-nya belum ada di server.' }];
  if (size(text) > MAX_BYTES) add('warn', 1, 'Ukuran filenya lebih dari 500 KiB. Google mengabaikan semua baris setelah batas itu.');
  const parsed = parseRobots(text);
  let started = false;
  for (const { line, raw, key, value } of parsed.lines) {
    if (!key) { add('error', line, `"${raw.slice(0, 60)}" tidak terbaca karena tidak memakai titik dua. Contoh yang benar: Disallow: /folder/`); continue; }
    if (key === 'user-agent') { started = true; if (!value) add('error', line, 'Nama bot belum diisi. Pakai * untuk semua bot.'); continue; }
    if (key === 'noindex') { add('error', line, 'Google tidak lagi mendukung Noindex di robots.txt sejak 2019. Pakai meta robots noindex di halamannya, dan jangan blokir halaman itu di sini.'); continue; }
    if (key === 'crawl-delay') { add('tip', line, 'Google mengabaikan Crawl-delay. Bot lain seperti Bingbot dan ClaudeBot membacanya.'); continue; }
    if (key === 'sitemap') { if (!/^https?:\/\/[^/]+\/./i.test(value)) add('error', line, 'Alamat sitemap harus lengkap, mulai dari https://.'); continue; }
    if (key === 'allow' || key === 'disallow') {
      if (!started) { add('error', line, 'Aturan ini berada di atas User-agent, jadi tidak dibaca bot mana pun.'); continue; }
      if (!value) continue;
      if (/^https?:/i.test(value)) { add('error', line, 'Tulis path-nya saja tanpa nama domain, misalnya /folder/.'); continue; }
      if (!/^[/*]/.test(value)) { add('error', line, `Path harus diawali garis miring. Ubah menjadi /${value}`); continue; }
      if (/\$./.test(value)) add('warn', line, 'Tanda $ hanya berarti "akhir URL" kalau ditaruh paling belakang.');
      if (key === 'allow') continue;
      const param = /^\/\*\?([^=*$]+)=/.exec(value);
      if (/(utm_|fbclid|gclid)/i.test(value)) add('warn', line, 'Parameter pelacakan lebih baik dibiarkan terbuka dan diurus lewat rel="canonical", supaya nilai backlink ke tautan itu tidak terputus.');
      else if (param && !parsed.lines.some((l) => l.key === 'disallow' && l.value.startsWith(`/*&${param[1]}=`))) add('tip', line, `Parameter ${param[1]} juga bisa muncul di tengah URL. Tambahkan Disallow: /*&${param[1]}=`);
      if (/^\/wp-json/.test(value)) add('warn', line, 'Banyak tema dan formulir WordPress mengambil data dari /wp-json/. Pastikan halaman Anda tetap tampil utuh tanpa itu.');
      else if (/^\/wp-content\/cache/.test(value)) add('warn', line, 'Sebagian plugin cache menyimpan CSS dan JavaScript di folder ini. Cek dulu lewat URL Inspection di Search Console.');
      else if (/^\/(wp-login|wp-register|tag|author|cart|checkout|my-account|keranjang|login|thank-you|terima-kasih)([./]|$)/i.test(value)) add('tip', line, 'Kalau tujuannya supaya halaman ini tidak muncul di Google, pakai noindex dan biarkan terbuka di sini. Bot tidak bisa membaca noindex di halaman yang diblokir.');
      else if (/rahasia|secret|private|backup|\.env|\.sql|password|confidential/i.test(value)) add('warn', line, 'robots.txt bisa dibuka siapa saja, jadi baris ini justru menunjukkan letak foldernya. Lindungi dengan login atau kata sandi di server.');
      else if (/^\/[^*$?.]*[^/*$?.]$/.test(value)) add('tip', line, `Tanpa garis miring di belakang, aturan ini juga mengenai ${value}-lain dan semua URL yang diawali ${value}. Tulis ${value}/ kalau yang dimaksud hanya foldernya.`);
      continue;
    }
    const close = KNOWN.find((k) => distance(key.replace(/\s/g, '-'), k) <= 2);
    add(close ? 'error' : 'tip', line, close ? `"${raw.split(':')[0]}" sepertinya salah ketik. Maksudnya ${close[0].toUpperCase() + close.slice(1)}?` : `"${raw.split(':')[0]}" bukan perintah standar, jadi sebagian besar bot mengabaikannya.`);
  }
  if (!parsed.groups.length) { if (!issues.some((i) => i.level === 'error')) add('warn', 1, 'Belum ada User-agent, jadi semua bot boleh membuka seluruh situs.'); return issues; }

  const find = (name) => bots.find((b) => b.name === name);
  const google = testRobots(parsed, find('Googlebot'), '/');
  if (!google.allowed) add('warn', google.rule.line, 'Baris ini menutup beranda untuk Googlebot. Pastikan itu memang disengaja, karena situs bisa hilang dari hasil pencarian.');
  else {
    const asset = ASSETS.map((a) => testRobots(parsed, find('Googlebot'), a)).filter((r) => !r.allowed);
    for (const line of new Set(asset.map((r) => r.rule.line))) add('warn', line, 'Baris ini ikut memblokir CSS, JavaScript, atau gambar. Google butuh file itu untuk melihat halaman seperti pengunjung melihatnya.');
    const ajax = testRobots(parsed, find('Googlebot'), '/wp-admin/admin-ajax.php');
    if (!ajax.allowed && /^\/wp-admin/.test(ajax.rule.path)) add('warn', ajax.rule.line, 'Tambahkan Allow: /wp-admin/admin-ajax.php, karena banyak tema dan plugin memakainya untuk memuat isi halaman.');
  }
  const general = parsed.groups.filter((g) => g.agents.some((a) => agentName(a.name) === '*'));
  const wanted = general.flatMap((g) => g.rules).filter((r) => r.type === 'disallow');
  for (const g of parsed.groups) {
    if (general.includes(g) || !wanted.length || g.rules.some((r) => r.type === 'disallow' && r.path === '/')) continue;
    const missing = wanted.filter((w) => w.path !== '/' && !g.rules.some((r) => r.path === w.path));
    if (missing.length) add('tip', g.line, `${g.agents.map((a) => a.name).join(', ')} hanya membaca grup ini. Aturan dari User-agent: * tidak ikut berlaku${missing.length > 2 ? '' : `, termasuk ${missing.map((r) => r.path).join(' dan ')}`}.`);
  }
  for (const [name, effect] of [['OAI-SearchBot', 'Situs ini tidak akan dikutip di pencarian ChatGPT.'], ['Claude-SearchBot', 'Situs ini akan lebih jarang muncul di pencarian Claude.'], ['PerplexityBot', 'Isi situs ini tidak akan dikutip di Perplexity.']]) {
    const r = google.allowed && testRobots(parsed, find(name), '/');
    if (r && !r.allowed) add('tip', r.rule.line, `${name} diblokir. ${effect}`);
  }
  const order = { error: 0, warn: 1, tip: 2 };
  return issues.sort((a, b) => order[a.level] - order[b.level] || a.line - b.line);
}

const tidy = (lines) => lines.map((l) => l.replace(/[\r\n]+/g, ' ').trim()).filter(Boolean);

/**
 * Menyusun robots.txt. rules: baris untuk semua bot. policy: { NamaBot: 'open' | 'block' }.
 * custom: [{ agents, inherit, rules }]. sitemaps: daftar alamat.
 */
export function buildRobots({ rules = [], policy = {}, custom = [], sitemaps = [], comments = true }, groups) {
  const out = [];
  const block = (note, lines) => out.push([...(comments && note ? [`# ${note}`] : []), ...lines].join('\n'));
  const general = tidy(rules);
  block('Aturan untuk semua bot', ['User-agent: *', ...(general.length ? general : ['Disallow:'])]);
  for (const c of custom) {
    const names = tidy(c.agents.split(/[,\n]/));
    if (!names.length) continue;
    const own = tidy(c.rules.split('\n'));
    const lines = [...new Set([...(c.inherit ? general : []), ...own])];
    block(`Aturan khusus ${names.join(', ')}`, [...names.map((n) => `User-agent: ${n}`), ...(lines.length ? lines : ['Disallow:'])]);
  }
  for (const g of groups) for (const [state, rule, note] of [['open', 'Allow: /', 'boleh membuka semua halaman'], ['block', 'Disallow: /', 'tidak boleh masuk']]) {
    const names = g.bots.filter((b) => policy[b.name] === state).map((b) => b.name);
    if (names.length) block(`${g.name}: ${note}`, [...names.map((n) => `User-agent: ${n}`), rule]);
  }
  const maps = tidy(sitemaps);
  if (maps.length) block('', maps.map((s) => `Sitemap: ${s}`));
  return out.join('\n\n') + '\n';
}

/** Kebalikan dari buildRobots: robots.txt yang sudah ada menjadi isian generator. */
export function importRobots(text) {
  const parsed = parseRobots(text);
  const state = { rules: [], policy: {}, custom: [], sitemaps: parsed.sitemaps.map((s) => s.url) };
  for (const g of parsed.groups) {
    const lines = [...g.rules.map((r) => `${r.type === 'allow' ? 'Allow' : 'Disallow'}: ${r.path}`), ...(g.delay ? [`Crawl-delay: ${g.delay.value}`] : [])];
    const names = g.agents.map((a) => a.name);
    const rest = [];
    const whole = lines.length === 1 && { 'Disallow: /': 'block', 'Allow: /': 'open' }[lines[0]];
    for (const name of names) {
      const bot = bots.find((b) => b.name.toLowerCase() === agentName(name));
      if (agentName(name) === '*') state.rules.push(...lines.filter((l) => !state.rules.includes(l)));
      else if (bot && (whole || !lines.length)) state.policy[bot.name] = whole || 'open';
      else rest.push(name);
    }
    if (rest.length) state.custom.push({ agents: rest.join(', '), inherit: false, rules: lines.join('\n') });
  }
  return state;
}
