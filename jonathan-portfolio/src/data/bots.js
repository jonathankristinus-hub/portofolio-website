// Daftar bot untuk Robots.txt Generator dan Tester. Dicek Januari 2027.
// also: nama lain yang dibaca bot itu kalau namanya sendiri tidak disebut. policy: bukan bot, dan tidak ikut aturan "*".
export const botGroups = [
  { id: 'search', name: 'Mesin pencari', short: 'mesin pencari', about: 'Kalau diblokir, halaman Anda bisa hilang dari hasil pencarian. Sebaiknya dibiarkan masuk.', bots: [
    { name: 'Googlebot', owner: 'Google Search', ua: 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)' },
    { name: 'Googlebot-Image', owner: 'Google Gambar', also: ['Googlebot'] },
    { name: 'Bingbot', owner: 'Bing dan Copilot', ua: 'Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)' },
    { name: 'Applebot', owner: 'Siri dan Spotlight', also: ['Googlebot'] },
    { name: 'DuckDuckBot', owner: 'DuckDuckGo' },
  ] },
  { id: 'social', name: 'Pratinjau media sosial', short: 'media sosial', about: 'Mengambil judul dan gambar saat tautan Anda dibagikan. Kalau diblokir, pratinjaunya kosong.', bots: [
    { name: 'facebookexternalhit', owner: 'Facebook dan Instagram', ua: 'facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)' },
    { name: 'Twitterbot', owner: 'X' },
    { name: 'LinkedInBot', owner: 'LinkedIn' },
  ] },
  { id: 'aisearch', name: 'Pencarian AI', short: 'pencarian AI', about: 'Menentukan apakah halaman Anda bisa dikutip di jawaban AI. Biarkan masuk kalau Anda ingin dikutip.', bots: [
    { name: 'OAI-SearchBot', owner: 'Pencarian ChatGPT', ua: 'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; OAI-SearchBot/1.4; robots.txt; +https://openai.com/searchbot' },
    { name: 'Claude-SearchBot', owner: 'Pencarian Claude', ua: 'Mozilla/5.0 (compatible; Claude-SearchBot/1.0)' },
    { name: 'PerplexityBot', owner: 'Perplexity', ua: 'Mozilla/5.0 (compatible; PerplexityBot/1.0; +https://perplexity.ai/perplexitybot)' },
    { name: 'meta-webindexer', owner: 'Pencarian Meta AI' },
  ] },
  { id: 'training', name: 'Pelatihan AI', short: 'pelatihan AI', about: 'Mengumpulkan konten untuk melatih model AI. Boleh diblokir kalau konten Anda tidak ingin dipakai; peringkat di Google tidak terpengaruh.', bots: [
    { name: '__usage_ai-training', owner: 'Token bersama', policy: true, note: 'Satu baris untuk menolak pelatihan di beberapa perusahaan. Bing memulai dukungannya Februari 2027 dan Google awal 2027, jadi nama bot di bawahnya tetap perlu ditulis.' },
    { name: 'GPTBot', owner: 'OpenAI', ua: 'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; GPTBot/1.3; +https://openai.com/gptbot' },
    { name: 'ClaudeBot', owner: 'Anthropic' },
    { name: 'Google-Extended', owner: 'Gemini', note: 'Tidak memengaruhi Google Search atau AI Overviews. Namun kalau diblokir, halaman Anda juga tidak dipakai sebagai sumber jawaban di aplikasi Gemini.' },
    { name: 'Applebot-Extended', owner: 'Apple Intelligence' },
    { name: 'meta-externalagent', owner: 'Meta' },
    { name: 'CCBot', owner: 'Common Crawl' },
  ] },
  { id: 'user', name: 'Dibuka atas permintaan pengguna', short: 'permintaan pengguna', about: 'Membuka halaman saat seseorang memintanya di chat AI. Sebagian besar bisa mengabaikan robots.txt, jadi blokirnya tidak dijamin.', bots: [
    { name: 'ChatGPT-User', owner: 'ChatGPT', loose: true },
    { name: 'Claude-User', owner: 'Claude' },
    { name: 'Perplexity-User', owner: 'Perplexity', loose: true },
    { name: 'Google-Agent', owner: 'Agen Google', loose: true },
  ] },
  { id: 'seo', name: 'Alat SEO', short: 'alat SEO', about: 'Mengisi data Ahrefs, Semrush, dan sejenisnya. Blokir kalau membebani server; peringkat di Google tidak terpengaruh.', bots: [
    { name: 'AhrefsBot', owner: 'Ahrefs' },
    { name: 'SemrushBot', owner: 'Semrush' },
    { name: 'MJ12bot', owner: 'Majestic' },
    { name: 'DotBot', owner: 'Moz' },
    { name: 'DataForSeoBot', owner: 'DataForSEO' },
  ] },
];
export const bots = botGroups.flatMap((g) => g.bots.map((b) => ({ ...b, group: g.id })));

// Titik awal. Semua barisnya masih bisa diubah.
export const platforms = [
  { id: 'umum', name: 'Website umum', about: 'Semua halaman terbuka. Tambahkan hanya yang memang tidak perlu di-crawl.', rules: [], sitemap: 'sitemap.xml' },
  { id: 'wordpress', name: 'WordPress', about: 'Menutup dasbor dan hasil pencarian internal. File tema, plugin, dan gambar tetap terbuka.', rules: ['Disallow: /wp-admin/', 'Allow: /wp-admin/admin-ajax.php', 'Disallow: /?s=', 'Disallow: /search/'], sitemap: 'sitemap_index.xml' },
  { id: 'woo', name: 'WordPress dan WooCommerce', about: 'Aturan WordPress, ditambah URL keranjang dan pengurutan produk yang bisa beranak ribuan.', rules: ['Disallow: /wp-admin/', 'Allow: /wp-admin/admin-ajax.php', 'Disallow: /?s=', 'Disallow: /search/', 'Disallow: /*?add-to-cart=', 'Disallow: /*&add-to-cart=', 'Disallow: /*?orderby=', 'Disallow: /*&orderby='], sitemap: 'sitemap_index.xml' },
  { id: 'tutup', name: 'Situs uji coba', about: 'Menutup seluruh situs. URL-nya masih bisa muncul di Google kalau ada yang menautkannya, jadi pasang juga kata sandi di server.', rules: ['Disallow: /'], sitemap: '' },
];

export const snippets = [
  { name: 'Area admin', rules: ['Disallow: /admin/'] },
  { name: 'Pencarian internal', rules: ['Disallow: /search/', 'Disallow: /*?q=', 'Disallow: /*&q='] },
  { name: 'Parameter urutan', rules: ['Disallow: /*?sort=', 'Disallow: /*&sort='] },
  { name: 'Parameter filter', rules: ['Disallow: /*?filter=', 'Disallow: /*&filter='] },
  { name: 'Tombol keranjang', rules: ['Disallow: /*?add-to-cart=', 'Disallow: /*&add-to-cart='] },
  { name: 'File PDF', rules: ['Disallow: /*.pdf$'] },
  { name: 'RSS feed', rules: ['Disallow: /feed/', 'Disallow: /*/feed/'] },
];
