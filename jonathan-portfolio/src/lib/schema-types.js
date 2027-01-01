// Sembilan jenis schema untuk generator, masing-masing sepuluh properti.
// kind: text, url, number, list (dipisah koma), lines (satu per baris), pick (pilihan), object (punya parts), hours, crumbs, points.
const text = (prop, label, ph) => ({ prop, label, kind: 'text', ph });
const url = (prop, label, ph) => ({ prop, label, kind: 'url', ph });
const number = (prop, label, ph) => ({ prop, label, kind: 'number', ph });
const list = (prop, label, ph) => ({ prop, label, kind: 'list', ph });
const lines = (prop, label, ph) => ({ prop, label, kind: 'lines', ph });
const pick = (prop, label, ph, options) => ({ prop, label, kind: 'pick', ph, options });
const object = (prop, label, type, parts) => ({ prop, label, kind: 'object', type, parts });

const name = (ph) => text('name', 'Nama', ph);
const sameAs = lines('sameAs', 'Profil lain', 'URL profil resmi, satu per baris. Contoh:\nhttps://www.linkedin.com/in/budi-santoso');
const telephone = text('telephone', 'Telepon', 'Nomor dengan kode negara. Contoh: +62-21-5550-1234');
const inLanguage = text('inLanguage', 'Bahasa halaman', 'Kode bahasa dan negara. Contoh: id-ID');
const published = text('datePublished', 'Tanggal terbit', 'Urutan tahun-bulan-tanggal. Contoh: 2027-01-15');
const modified = text('dateModified', 'Tanggal diperbarui', 'Kapan isinya terakhir diubah. Contoh: 2027-02-03');
const address = object('address', 'Alamat', 'PostalAddress', [
  text('streetAddress', 'Jalan', 'Nama jalan dan nomor. Contoh: Jl. Merdeka No. 10'),
  text('addressLocality', 'Kota', 'Kota atau kabupaten. Contoh: Tangerang'),
  text('addressRegion', 'Provinsi', 'Nama provinsi. Contoh: Banten'),
  text('postalCode', 'Kode pos', 'Lima angka. Contoh: 15111'),
  text('addressCountry', 'Negara', 'Kode dua huruf. Contoh: ID'),
]);
const author = object('author', 'Penulis', 'Person', [
  pick('@type', 'Jenis penulis', 'Pilih, misalnya orang', [['Person', 'Orang'], ['Organization', 'Organisasi']]),
  text('name', 'Nama penulis', 'Nama saja, tanpa gelar atau jabatan. Contoh: Budi Santoso'),
  url('url', 'Halaman penulis', 'URL profil penulis. Contoh: https://situsanda.com/penulis/budi/'),
]);
const publisher = object('publisher', 'Penerbit', 'Organization', [
  text('name', 'Nama penerbit', 'Nama situs atau perusahaan. Contoh: Kopi Nusantara'),
  { ...url('logo', 'Logo penerbit', 'URL file logo. Contoh: https://situsanda.com/logo.png'), wrap: 'ImageObject' },
]);
const article = (example, ...last) => [
  text('headline', 'Judul artikel', `Judul yang tampil di halaman. Contoh: ${example}`),
  text('description', 'Deskripsi', 'Isi artikel dalam satu atau dua kalimat. Contoh: Panduan menyeduh kopi tubruk di rumah, dari takaran sampai suhu air.'),
  lines('image', 'Gambar', 'URL gambar utama, satu per baris. Contoh:\nhttps://situsanda.com/gambar/kopi.jpg'),
  author, publisher, published, modified,
  { ...url('mainEntityOfPage', 'URL artikel', 'Alamat lengkap halaman ini. Contoh: https://situsanda.com/blog/kopi-tubruk/'), ref: 'WebPage' },
  ...last,
];
const points = (prop, label, ph) => ({ prop, label, kind: 'points', ph });
const section = (example) => text('articleSection', 'Rubrik', `Kategori artikel di situs. Contoh: ${example}`);

export const schemaTypes = [
  { id: 'Person', label: 'Person', about: 'Profil seseorang, misalnya penulis, pendiri, atau halaman portofolio.', fields: [
    name('Nama lengkap orangnya. Contoh: Budi Santoso'),
    text('jobTitle', 'Jabatan', 'Pekerjaan atau posisi saat ini. Contoh: Barista'),
    text('description', 'Deskripsi', 'Siapa orang ini dalam satu atau dua kalimat. Contoh: Barista di Bandung yang menulis soal kopi sejak 2018.'),
    url('url', 'URL profil', 'Halaman utama tentang orang ini. Contoh: https://situsanda.com/tentang/'),
    url('image', 'Foto', 'URL file foto. Contoh: https://situsanda.com/foto/budi.jpg'),
    object('worksFor', 'Tempat kerja', 'Organization', [
      text('name', 'Nama perusahaan', 'Tempat kerja sekarang. Contoh: Kopi Nusantara'),
      url('url', 'Situs perusahaan', 'URL situs perusahaan. Contoh: https://kopinusantara.co.id/'),
    ]),
    object('alumniOf', 'Almamater', 'EducationalOrganization', [
      text('name', 'Nama kampus', 'Sekolah atau kampus. Contoh: Universitas Padjadjaran'),
    ]),
    list('knowsAbout', 'Keahlian', 'Topik yang dikuasai, dipisah koma. Contoh: kopi, latte art, roasting'),
    address, sameAs,
  ] },
  { id: 'Organization', label: 'Organization', about: 'Perusahaan, sekolah, yayasan, atau merek. Taruh di beranda atau halaman tentang.', fields: [
    name('Nama yang dikenal orang. Contoh: Kopi Nusantara'),
    text('legalName', 'Nama badan hukum', 'Nama resmi terdaftar. Contoh: PT Kopi Nusantara Jaya'),
    text('description', 'Deskripsi', 'Bidang usaha dalam satu atau dua kalimat. Contoh: Produsen biji kopi sangrai dari petani Jawa Barat.'),
    url('url', 'Situs', 'Alamat beranda. Contoh: https://kopinusantara.co.id/'),
    url('logo', 'Logo', 'URL logo, minimal 112 x 112 piksel. Contoh: https://kopinusantara.co.id/logo.png'),
    text('foundingDate', 'Tanggal berdiri', 'Tahun atau tanggal lengkap. Contoh: 2012-05-20'),
    address, telephone,
    text('email', 'Email', 'Alamat email resmi. Contoh: halo@kopinusantara.co.id'),
    lines('sameAs', 'Profil lain', 'URL profil resmi, satu per baris. Contoh:\nhttps://www.instagram.com/kopinusantara'),
  ] },
  { id: 'LocalBusiness', label: 'LocalBusiness', about: 'Usaha yang didatangi pelanggan. Buat satu schema untuk tiap cabang.', fields: [
    name('Nama usaha seperti di papan nama. Contoh: Kedai Kopi Nusantara Dago'),
    text('description', 'Deskripsi', 'Apa yang dijual dan untuk siapa. Contoh: Kedai kopi dengan ruang kerja di Dago, Bandung.'),
    lines('image', 'Foto tempat', 'URL foto, satu per baris. Contoh:\nhttps://situsanda.com/foto/kedai.jpg'),
    url('url', 'Halaman cabang', 'URL halaman lokasi ini. Contoh: https://situsanda.com/cabang/dago/'),
    telephone, address,
    object('geo', 'Titik peta', 'GeoCoordinates', [
      number('latitude', 'Latitude', 'Angka pertama di Google Maps. Contoh: -6.8852'),
      number('longitude', 'Longitude', 'Angka kedua di Google Maps. Contoh: 107.6137'),
    ]),
    { prop: 'openingHoursSpecification', label: 'Jam buka', kind: 'hours', ph: 'Hari lalu jam, satu jadwal per baris. Contoh:\nSenin-Jumat 09:00-17:00\nSabtu 10:00-14:00' },
    text('priceRange', 'Kisaran harga', 'Rentang atau tingkat harga. Contoh: Rp25.000-Rp60.000'),
    { ...sameAs, ph: 'URL profil usaha, satu per baris. Contoh:\nhttps://www.instagram.com/kopinusantara' },
  ] },
  { id: 'Product', label: 'Product', about: 'Halaman satu produk yang dijual. Jangan dipakai untuk halaman kategori.', fields: [
    name('Nama produk dengan variannya. Contoh: Kopi Gayo Sangrai Medium 250 g'),
    text('description', 'Deskripsi', 'Ciri utama produk. Contoh: Biji arabika Gayo, disangrai medium, rasa cokelat dan jeruk.'),
    lines('image', 'Foto produk', 'URL foto, satu per baris. Contoh:\nhttps://situsanda.com/foto/gayo-250g.jpg'),
    object('brand', 'Merek', 'Brand', [text('name', 'Nama merek', 'Merek yang tertera di kemasan. Contoh: Kopi Nusantara')]),
    text('sku', 'SKU', 'Kode barang di toko Anda. Contoh: GAYO-MED-250'),
    text('gtin', 'GTIN', 'Angka di bawah barcode. Contoh: 8991234567891'),
    text('category', 'Kategori', 'Kelompok produk. Contoh: Kopi biji'),
    url('url', 'Halaman produk', 'URL produk ini. Contoh: https://situsanda.com/produk/gayo-250g/'),
    object('offers', 'Penawaran', 'Offer', [
      number('price', 'Harga', 'Angka saja, tanpa Rp dan titik. Contoh: 85000'),
      text('priceCurrency', 'Mata uang', 'Kode tiga huruf. Contoh: IDR'),
      pick('availability', 'Stok', 'Pilih stok, misalnya tersedia', [
        ['https://schema.org/InStock', 'Tersedia'], ['https://schema.org/OutOfStock', 'Habis'],
        ['https://schema.org/PreOrder', 'Pre-order'], ['https://schema.org/BackOrder', 'Bisa dipesan, dikirim nanti'],
      ]),
    ]),
    object('aggregateRating', 'Rating gabungan', 'AggregateRating', [
      number('ratingValue', 'Rata-rata', 'Nilai rata-rata, desimal memakai titik. Contoh: 4.7'),
      number('reviewCount', 'Jumlah ulasan', 'Banyaknya ulasan asli. Contoh: 132'),
    ]),
  ] },
  { id: 'Review', label: 'Review', about: 'Satu ulasan dari satu penulis, misalnya artikel ulasan produk.', fields: [
    object('itemReviewed', 'Yang diulas', 'Product', [
      pick('@type', 'Jenisnya', 'Pilih jenisnya, misalnya produk', [
        ['Product', 'Produk'], ['LocalBusiness', 'Usaha lokal'], ['Book', 'Buku'], ['Course', 'Kursus'], ['Event', 'Acara'],
        ['Movie', 'Film'], ['Recipe', 'Resep'], ['SoftwareApplication', 'Aplikasi'],
      ]),
      text('name', 'Nama', 'Nama barang atau tempatnya. Contoh: Kopi Gayo Sangrai Medium 250 g'),
    ]),
    object('reviewRating', 'Nilai', 'Rating', [
      number('ratingValue', 'Nilai yang diberikan', 'Desimal memakai titik. Contoh: 4.5'),
      number('bestRating', 'Nilai tertinggi', 'Batas atas skala. Contoh: 5'),
    ]),
    author,
    text('name', 'Judul ulasan', 'Kesimpulan singkat. Contoh: Wangi, tetapi cepat habis'),
    text('reviewBody', 'Isi ulasan', 'Teks ulasan seperti di halaman. Contoh: Aromanya kuat dan asamnya lembut. Cocok untuk V60.'),
    published, publisher,
    points('positiveNotes', 'Kelebihan', 'Satu kelebihan per baris. Contoh:\nAroma kuat\nTanggal sangrai tertera'),
    points('negativeNotes', 'Kekurangan', 'Satu kekurangan per baris. Contoh:\nKemasan tanpa zip lock'),
    url('url', 'URL ulasan', 'Halaman tempat ulasan ini tampil. Contoh: https://situsanda.com/ulasan/kopi-gayo/'),
  ] },
  { id: 'BlogPosting', label: 'BlogPosting', about: 'Tulisan di blog, termasuk blog perusahaan.', family: 'article', fields: article(
    'Cara Menyeduh Kopi Tubruk yang Tidak Pahit',
    list('keywords', 'Kata kunci', 'Topik tulisan, dipisah koma. Contoh: kopi tubruk, seduh manual'), inLanguage) },
  { id: 'NewsArticle', label: 'NewsArticle', about: 'Berita atau liputan dari situs yang menerbitkan berita.', family: 'article', fields: article(
    'Ekspor Kopi Jawa Barat Naik Tahun Ini',
    section('Ekonomi'), text('dateline', 'Tempat penulisan', 'Kota asal laporan. Contoh: Bandung, Jawa Barat')) },
  { id: 'Article', label: 'Article', about: 'Artikel umum, misalnya panduan atau laporan yang bukan berita dan bukan blog.', family: 'article', fields: article(
    'Panduan Memilih Biji Kopi untuk Pemula',
    section('Panduan'), inLanguage) },
  { id: 'WebPage', label: 'WebPage', about: 'Halaman biasa yang tidak cocok dengan jenis lain, misalnya halaman layanan.', fields: [
    name('Judul halaman. Contoh: Jasa Roasting Kopi di Bandung'),
    text('description', 'Deskripsi', 'Isi halaman dalam satu atau dua kalimat. Contoh: Layanan sangrai kopi mulai 5 kg dengan profil sesuai permintaan.'),
    url('url', 'URL halaman', 'Alamat lengkap halaman. Contoh: https://situsanda.com/jasa-roasting/'),
    inLanguage,
    object('isPartOf', 'Bagian dari situs', 'WebSite', [
      text('name', 'Nama situs', 'Nama situsnya. Contoh: Kopi Nusantara'),
      url('url', 'Beranda situs', 'URL beranda. Contoh: https://situsanda.com/'),
    ]),
    { ...url('primaryImageOfPage', 'Gambar utama', 'URL gambar utama. Contoh: https://situsanda.com/gambar/roasting.jpg'), wrap: 'ImageObject' },
    object('about', 'Topik halaman', 'Thing', [
      text('name', 'Nama topik', 'Hal yang dibahas. Contoh: Sangrai kopi'),
      url('sameAs', 'Rujukan topik', 'URL Wikipedia atau Wikidata. Contoh: https://id.wikipedia.org/wiki/Kopi'),
    ]),
    published, modified,
    { prop: 'breadcrumb', label: 'Breadcrumb', kind: 'crumbs', ph: 'Nama | URL, satu tingkat per baris. Contoh:\nBeranda | https://situsanda.com/\nJasa Roasting | https://situsanda.com/jasa-roasting/' },
  ] },
];

const flat = (s) => s.replace(/\s+/g, ' ').trim();
const rows = (s) => s.split('\n').map(flat).filter(Boolean);
const one = (a) => (a.length > 1 ? a : a[0]);
// Angka yang ditulis tidak lazim dibiarkan sebagai teks supaya pemeriksa bisa menunjukkannya.
const toNumber = (s) => (String(Number(s)) === s ? Number(s) : s);

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const DAY_NAMES = { senin: 0, selasa: 1, rabu: 2, kamis: 3, jumat: 4, sabtu: 5, minggu: 6, ahad: 6, monday: 0, tuesday: 1, wednesday: 2, thursday: 3, friday: 4, saturday: 5, sunday: 6 };
const RANGE = /\s*(?:-|–|sampai|s\/d)\s*/;

export function parseHours(line) {
  const s = flat(line).toLowerCase().replace(/jum['’]at/g, 'jumat');
  const allDay = s.match(/^(.+?):?\s+24 jam$/);
  const m = allDay ?? s.match(/^(.+?):?\s+(\d{1,2})[.:](\d{2})\s*(?:-|–|sampai|s\/d)\s*(\d{1,2})[.:](\d{2})$/);
  if (!m) return null;
  const days = new Set();
  if (/^(setiap|tiap) hari$/.test(m[1])) DAYS.forEach((_, i) => days.add(i));
  else for (const part of m[1].split(/\s*(?:,|&|\bdan\b)\s*/).filter(Boolean)) {
    const ends = part.split(RANGE).map((d) => DAY_NAMES[d]);
    if (ends.length > 2 || ends.some((d) => d === undefined)) return null;
    for (let d = ends[0]; ; d = (d + 1) % 7) { days.add(d); if (d === ends.at(-1)) break; }
  }
  if (!allDay && (m[2] > 23 || m[4] > 23 || m[3] > 59 || m[5] > 59)) return null;
  return {
    '@type': 'OpeningHoursSpecification', dayOfWeek: one([...days].sort((a, b) => a - b).map((d) => DAYS[d])),
    opens: allDay ? '00:00' : `${m[2].padStart(2, '0')}:${m[3]}`, closes: allDay ? '23:59' : `${m[4].padStart(2, '0')}:${m[5]}`,
  };
}

const items = (names) => ({ '@type': 'ItemList', itemListElement: names.map((n, i) => ({ '@type': 'ListItem', position: i + 1, name: n })) });

function convert(field, raw, note) {
  const s = flat(raw);
  if (!s) return undefined;
  switch (field.kind) {
    case 'number': return toNumber(s);
    case 'list': return one(raw.split(/[,\n]/).map(flat).filter(Boolean));
    case 'lines': return one(rows(raw));
    case 'points': return items(rows(raw));
    case 'url': return field.wrap ? { '@type': field.wrap, url: s } : field.ref ? { '@type': field.ref, '@id': s } : s;
    case 'hours': {
      const found = [];
      for (const row of rows(raw)) {
        const spec = parseHours(row);
        if (spec) found.push(spec); else note(`Jadwal "${row}" belum terbaca. Tulis seperti "Senin-Jumat 09:00-17:00".`);
      }
      return found.length ? one(found) : undefined;
    }
    case 'crumbs': return {
      '@type': 'BreadcrumbList',
      itemListElement: rows(raw).map((row, i) => {
        const [label, link] = row.split('|').map((x) => x.trim());
        return { '@type': 'ListItem', position: i + 1, name: label, ...(link && { item: link }) };
      }),
    };
    default: return s;
  }
}

// values: { name: '...', 'address.streetAddress': '...' }
export function buildSchema(id, values) {
  const type = schemaTypes.find((t) => t.id === id);
  const schema = { '@context': 'https://schema.org', '@type': id };
  const issues = [];
  for (const field of type.fields) {
    const note = (text) => issues.push({ level: 'error', prop: field.prop, text });
    let value;
    if (field.kind === 'object') {
      const parts = {};
      for (const part of field.parts) {
        const v = convert(part, values[`${field.prop}.${part.prop}`] ?? '', note);
        if (v !== undefined) parts[part.prop] = v;
      }
      const { '@type': chosen, ...rest } = parts;
      if (Object.keys(rest).length) value = { '@type': chosen ?? field.type, ...rest };
    } else value = convert(field, values[field.prop] ?? '', note);
    if (value !== undefined) schema[field.prop] = value;
  }
  return { schema, issues };
}

// Kode dipecah per properti supaya tiap kolom bisa menyorot bagiannya sendiri.
export function toCode(schema) {
  const entries = Object.entries(schema);
  return [
    { prop: '', text: '<script type="application/ld+json">\n{\n' },
    ...entries.map(([prop, value], i) => ({
      prop,
      text: JSON.stringify({ [prop]: value }, null, 2).split('\n').slice(1, -1).join('\n').replace(/</g, '\\u003c') + (i < entries.length - 1 ? ',' : '') + '\n',
    })),
    { prop: '', text: '}\n</script>\n' },
  ];
}
