// Menyusun 15 topik dari satu kata kunci dan industri situs. Semuanya berjalan di browser, tanpa data volume pencarian.
import { stages, intents, pages, natures, industries, placeNames } from '../data/topic-finder.js';

const QUOTA = { a: 5, c: 4, r: 3, d: 3 };
const words = (s) => s.split(' ');
const set = (s) => new Set(words(s));

const UPPER = set('ac ai bpjs bpom bbm cctv crm cv dp erp fb gps hp hr hrd ielts ig it kpr kta lcd led mc mpv mua ojk pc pos pt pvc s1 s2 s3 saas sd seo sem sma smk smp sni suv toefl tv ui umkm upvc usb ux vpn wa wifi wc npwp pph ppn slo imb pbg shm');
const SMALL = set('dan di ke dari untuk yang atau vs dengan pada dalam saat agar sampai oleh per bagi sebagai tanpa');

const LIVING = set('ikan koi kucing anjing burung hamster kelinci ayam sapi kambing domba bebek lele cupang arwana guppy tanaman bibit bunga anggrek aglonema kura-kura');
const PROBLEM = /\b(sakit|nyeri|jerawat|flu|batuk|pilek|demam|diabetes|maag|asam lambung|asam urat|alergi|rusak|bocor|mampet|tersumbat|susah|sulit|gagal|error|keruh|bau|gatal|rontok|ketombe|hipertensi|kolesterol|stres|insomnia|kusam|lemot|lambat|macet|mogok|retak|rembes|turun|hilang|obesitas|migrain|vertigo|karies|bolong|kutu|hama|jamur|tidak|nggak)\b/;
// Yang dicari tempat atau orangnya.
const PROVIDER = set('klinik bengkel salon restoran cafe kafe catering katering konsultan agensi agency notaris pengacara kontraktor arsitek organizer fotografer videografer laundry percetakan ekspedisi spa barbershop tukang dokter psikolog akuntan mua');
// Yang dicari pekerjaannya.
const WORK = set('terapi perawatan cuci instalasi pasang pemasangan pembuatan renovasi perbaikan servis service dekorasi fisioterapi khitan sunat scaling veneer behel facial implan audit');
const GOODS = set('skincare serum krim cream sampo shampoo sabun salep masker vitamin suplemen toner sunscreen moisturizer pembersih filter alat mesin');
const SOFTWARE = set('aplikasi software sistem platform plugin crm erp hosting app saas vps');
const STUDY = set('kuliah kursus les pelatihan bimbel beasiswa bootcamp sekolah kelas sertifikasi jurusan umroh umrah haji magang workshop webinar diklat');
const HOME = set('rumah apartemen tanah kavling ruko kost kos kontrakan gudang perumahan townhouse');
const TOUR = set('wisata tour tur liburan trip itinerary destinasi pantai gunung hotel villa penginapan resort paket open private keluarga');
const TRIP_NEED = set('tiket asuransi koper');
const PERMIT = /^(visa|paspor|izin|perizinan|sertifikat|npwp|imb|pbg|nib|slo|sim|stnk|siup)(?= |$)/;
const DO = /^(me[mnl]\w{3,}|mer[aeiou]\w{3,}|ber\w{4,}|belajar|budidaya|ternak|daftar|pakai|ganti|cek|hitung|buat|rawat|pilih|optimasi)$/;
const NOT_DO = set('mentega merpati meranti berlian beras berita merdeka memory mentor menteri mention melati melon member merica melamin meriam bersama berkas bersih berkah');

const has = (list, s) => words(s).some((w) => list.has(w));
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

/** Mengubah frasa jadi huruf judul, dengan mempertahankan singkatan dan huruf besar dari pengunjung. */
export function titleCase(phrase, original = '') {
  const typed = new Map(original.split(/\s+/).filter((w) => /[A-Z]/.test(w.slice(1))).map((w) => [w.toLowerCase(), w]));
  const shouting = original && original === original.toUpperCase();
  return words(phrase).map((w, i) => (UPPER.has(w) ? w.toUpperCase() : !shouting && typed.has(w) ? typed.get(w) : i && SMALL.has(w) ? w : w.split('-').map(cap).join('-'))).join(' ');
}

const LEAD_KNOW = /^(bagaimana cara|cara|tips|panduan|tutorial|apa itu|apa|pengertian|arti|definisi|manfaat|fungsi|contoh|jenis|macam|kenapa|mengapa|bagaimana|kapan|berapa|kelebihan|kekurangan)\s+/;
const LEAD_FIX = /^(penyebab|gejala|ciri-ciri|ciri|tanda|obat|mengatasi|menghilangkan|mengobati|menyembuhkan|memperbaiki|mencegah|solusi)\s+/;
const LEAD_PICK = /^(rekomendasi|review|ulasan|perbandingan|merek|merk|daftar)\s+/;
const LEAD_PRICE = /^(harga|tarif|ongkos|promo|diskon|biaya)\s+/;
const LEAD_BUY = /^(jual|beli|toko|grosir|distributor|supplier|agen|pesan|booking|order)\s+/;
const LEAD_RENT = /^(sewa|rental|penyewaan|menyewa)\s+/;
const LEAD_JASA = /^(jasa|layanan|penyedia jasa)\s+/;
const TAIL = /\s+(adalah|terbaik|termurah|murah|terdekat|terpercaya|bagus|berkualitas|profesional|resmi|20\d\d)$/;

export function cleanKeyword(raw) {
  return String(raw ?? '').normalize('NFKC').replace(/[^\p{L}\p{N}\s&+.-]/gu, ' ').replace(/\s[-.]+|[-.]+(?=\s|$)/g, ' ').replace(/\s+/g, ' ').trim();
}

/** Mencocokkan industri yang ditulis bebas, misalnya "klinik gigi". */
export function findIndustry(text) {
  const given = words(cleanKeyword(text).toLowerCase());
  let best = null, score = 0;
  for (const industry of industries) {
    const known = set(industry.words + ' ' + industry.name.toLowerCase());
    const n = given.filter((w) => w.length > 1 && !SMALL.has(w) && known.has(w)).length;
    if (n > score) { best = industry; score = n; }
  }
  return best ?? industries.at(-1);
}

/** Membaca kata kunci: jenisnya, intinya, kotanya, dan halaman yang cocok untuknya. */
export function readKeyword(raw, industryId, forced = '') {
  const original = cleanKeyword(raw);
  const industry = industries.find((i) => i.id === industryId) ?? industries.at(-1);
  let text = original.toLowerCase();
  let lead = '', nature = '', service = '', jasa = false;
  const take = (re, name) => { const m = re.exec(text); if (!m || m[0].length >= text.length) return false; lead ||= name; text = text.slice(m[0].length); return true; };

  while (TAIL.test(text)) { if (/(terbaik|bagus|berkualitas|terpercaya)$/.test(text)) lead = 'pick'; text = text.replace(TAIL, ''); }
  // "biaya hidup" dan sejenisnya adalah topik utuh, bukan "harga dari hidup".
  const costTopic = /^biaya (hidup|produksi|operasional|overhead|admin)\b/.test(text);
  if (!costTopic) take(LEAD_PRICE, 'price');
  take(LEAD_PICK, 'pick');
  const asked = take(LEAD_KNOW, 'know');
  if (take(LEAD_FIX, 'know')) nature = 'problem';
  if (!nature && LEAD_JASA.test(text)) { const whole = text; take(LEAD_JASA, 'buy'); jasa = true; nature = 'service'; service = whole; }
  else if (!nature && LEAD_RENT.test(text)) { const whole = text; take(LEAD_RENT, 'buy'); nature = 'rental'; service = whole; }
  else if (!nature && take(LEAD_BUY, 'buy')) nature = has(TOUR, text) || industry.own === 'place' ? '' : has(HOME, words(text)[0]) ? 'property' : 'product';

  let place = placeNames.filter((p) => new RegExp(`(^|\\s)${p}$`).test(text)).sort((a, b) => b.length - a.length)[0] ?? '';
  const noPlace = (s) => (place ? s.replace(new RegExp(`\\s*(\\b(di|ke|daerah|area)\\s+)?${place}$`), '').trim() : s);
  const first = words(text)[0];
  const destination = place || words(text).filter((w) => !TOUR.has(w) && !set('tempat ke di murah').has(w)).join(' ');

  if (forced && forced in natures) nature = forced;
  else if (!nature) {
    const at = noPlace(text), last = words(at).at(-1);
    const rest = words(at).filter((w) => w && !TOUR.has(w) && !SMALL.has(w));
    if (costTopic || PERMIT.test(text)) nature = 'topic';
    else if (/^rumah (sakit|makan)\b/.test(text) || PROVIDER.has(first) || (PROVIDER.has(last) && words(at).length > 1)) nature = 'service';
    else if (DO.test(first) && !NOT_DO.has(first) && words(text).length > 1) nature = 'activity';
    else if (WORK.has(first)) { nature = 'service'; jasa = true; }
    else if (GOODS.has(first)) nature = 'product';
    else if (PROBLEM.test(text) && !/\b(anti|untuk)\b|jamur (tiram|kuping|kancing)/.test(text)) nature = 'problem';
    else if (STUDY.has(first)) nature = 'education';
    else if (SOFTWARE.has(first)) nature = 'software';
    else if (HOME.has(first) && !['construction', 'health'].includes(industry.id)) nature = 'property';
    else if (rest.some((w) => TRIP_NEED.has(w))) nature = 'topic';
    else if (place && (!at || !rest.length)) nature = 'place';
    else if (industry.own === 'place') nature = place ? 'topic' : 'place';
    else if (industry.own === 'service' && !asked) { nature = 'service'; jasa = true; }
    else nature = asked && industry.own !== 'service' && industry.own !== 'product' ? 'topic' : industry.own;
  }
  if (nature === 'place' && !destination) nature = forced ? 'topic' : 'service';
  // Tanpa kata "sewa", nama kendaraannya saja dianggap ingin disewa.
  if (nature === 'rental' && !service) service = 'sewa ' + text;

  // Untuk barang dan jasa, kota dipisah supaya tidak ikut di semua judul.
  const local = ['service', 'rental', 'product', 'property', 'software'].includes(nature) && noPlace(text) !== '';
  const core = local ? noPlace(text) : text;
  if (!local && nature !== 'place') place = '';
  service = service && ['service', 'rental'].includes(nature) ? (local ? noPlace(service) : service) : core;
  if (nature !== 'service') jasa = false;
  // Pekerjaan butuh pelaku supaya judulnya wajar: "klinik scaling gigi", "jasa kanopi".
  else if (jasa && !/^(jasa|layanan|penyedia) /.test(service)) service = `${['health', 'beauty'].includes(industry.id) ? 'klinik' : 'jasa'} ${core}`;

  const own = natures[nature];
  const fit = nature === 'problem' || nature === 'activity' ? { intent: 'i', page: nature === 'activity' ? 'howto' : 'guide' }
    : lead === 'price' ? { intent: 'c', page: 'price' } : lead === 'pick' ? { intent: 'c', page: 'list' } : lead === 'know' ? { intent: 'i', page: 'guide' }
    : { intent: own.intent, page: own.page };
  return { keyword: original, industry, nature, core, service, place, destination, jasa, ...fit };
}

export function findTopics(raw, industryId, forced = '') {
  const r = readKeyword(raw, industryId, forced);
  if (!/\p{L}{2}/u.test(r.keyword)) return null;
  const { nature, industry } = r;
  const idea = ['topic', 'problem', 'activity'].includes(nature);
  const flags = {
    jasa: r.jasa, provider: nature === 'service' && !r.jasa, food: industry.id === 'food', cons: ['food', 'health', 'beauty'].includes(industry.id),
    cost: /^biaya /.test(r.core), permit: PERMIT.test(r.core), careful: !!industry.careful,
    live: LIVING.has(words(r.core)[0]), short: words(r.core).length <= 2, idea: true, [nature]: true,
  };
  const tokens = { X: r.core, S: r.service, D: r.destination, O: industry.offer.toLowerCase(), E: industry.expert.toLowerCase() };
  const near = r.place ? `di ${r.place}` : 'terdekat';
  const fill = (text, title) => text.replace(/\{(.)\}/g, (_, t) => {
    if (t === '@') return !r.place ? '' : title ? ` di ${titleCase(r.place, r.keyword)}` : ` ${r.place}`;
    if (t === '~') return title ? (r.place ? `di ${titleCase(r.place, r.keyword)}` : 'Terdekat') : near.replace(/^di /, '');
    return title ? titleCase(tokens[t.toUpperCase()], r.keyword) : tokens[t.toUpperCase()];
  // Mencegah "Biaya Biaya Hidup" saat kata kuncinya sudah memuat kata yang sama.
  }).replace(/(^|\s)([\p{L}]+)((?:\s+\2)+)(?=\s|$|[?:,])/giu, '$1$2').replace(/\s+/g, ' ').trim();

  const read = (line) => {
    const m = /^(?:\[([^\]]+)\])?(.)\|(.)\|(\w+)\|([^|]+)\|(.+)$/.exec(line);
    const ok = !m[1] || m[1].split(' ').every((f) => (f[0] === '!' ? !flags[f.slice(1)] : flags[f]));
    return ok && { stage: m[2], intent: m[3], page: m[4], title: cap(fill(m[5], true)), query: fill(m[6], false).toLowerCase() };
  };
  const special = industry.topics.filter((t) => !idea || (nature === 'topic' && t.startsWith('[idea]')));
  const pool = [...special.filter(() => nature !== 'place'), ...natures[nature].topics].map(read).filter(Boolean);

  // Kalimat yang kurang enak dibaca hanya dipakai kalau tidak ada pilihan lain.
  const awkward = (t) => (/ untuk .* untuk /i.test(` ${t.title} `) ? 1 : 0) + (/^Konsultasi .+ untuk /.test(t.title) ? 2 : 0);
  pool.sort((a, b) => awkward(a) - awkward(b));

  const topics = [], used = new Set();
  for (const stage of Object.keys(QUOTA)) {
    let left = QUOTA[stage];
    for (const t of pool) {
      if (!left) break;
      // Satu kebutuhan cukup satu halaman.
      if (t.stage !== stage || used.has(t.query) || used.has(t.title)) continue;
      used.add(t.query).add(t.title);
      topics.push(t);
      left--;
    }
  }
  return { ...r, topics };
}

export const stageLabel = (id) => `${stages[id].name} (${stages[id].short})`;

/** Baris untuk file unduhan dan salinan. */
export const tableRows = (topics) => [
  ['No', 'Topik', 'Kata kunci', 'Search intent', 'Tipe halaman', 'Funnel stage'],
  ...topics.map((t, i) => [i + 1, t.title, t.query, intents[t.intent].name, pages[t.page].name, stageLabel(t.stage)]),
];
