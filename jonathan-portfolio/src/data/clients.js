import { cms } from './cms.js';

// Klien bawaan. Halamannya dibuat otomatis oleh src/pages/clients/[slug].astro, lalu muncul di /clients/ dan breadcrumb.
export const localClients = [
  {
    slug: 'sun-education', name: 'SUN Education Group', short: 'SUN Education', url: 'https://suneducationgroup.com/', logo: '/sun-education.webp',
    about: 'Konsultan pendidikan luar negeri terbesar di ASEAN.',
    role: 'SEO Specialist Officer', period: 'Oktober 2022 sampai September 2026',
    teaser: 'Hampir empat tahun saya mengurus SEO situs ini. Pengunjungnya datang dari keyword bahasa Inggris, kampus, beasiswa, sampai kehidupan di luar negeri.',
    highlights: [
      ['4 juta+', 'sesi organik sejak 2023'],
      ['±85%', 'sesi datang dari pencarian organik'],
      ['1 juta+', 'klik dari Google dalam 13 bulan'],
    ],
    work: 'Technical SEO (struktur situs, metadata, Core Web Vitals), riset keyword, strategi konten, link building, dan 20+ Google Business Profile',
  },
  {
    slug: 'platinum-adi-sentosa', name: 'PT Platinum Adi Sentosa', short: 'Platinum Adi Sentosa', url: 'https://platinumadisentosa.com/', logo: '/platinum-adi-sentosa.webp', logoSize: [264, 90],
    about: 'Importir dan distributor pakan, suplemen, obat, dan perlengkapan ikan hias.',
    role: 'SEO Content Writer, freelance', period: 'Januari 2024 sampai sekarang',
    teaser: 'Saya menulis artikel perawatan ikan hias, dari koi dan arwana sampai manfish, untuk orang yang mencari jawaban di Google.',
    highlights: [
      ['7 artikel', 'SEO ditulis setiap bulan'],
      ['3 artikel', 'pernah jadi sumber di Ringkasan AI Google'],
    ],
    work: 'Riset keyword dan penulisan artikel SEO',
  },
];
// Logo yang belum diunggah ke CMS memakai file bawaan.
export const clients = cms.clients?.map((c) => {
  const known = localClients.find((l) => l.slug === c.slug);
  return c.logo || !known ? c : { ...c, logo: known.logo, logoSize: known.logoSize };
}) ?? localClients;

// Semua angka di bawah sengaja dibulatkan.
// GA4 SUN Education, Januari 2023 sampai September 2026. share dalam persen.
export const channels = [
  { label: 'Pencarian organik', share: 85 },
  { label: 'Akses langsung', share: 10 },
  { label: 'Channel lain', share: 5 },
];

// Sesi organik: total setahun (juta) dan rata-rata per bulan (ribu). Dibaca dari grafik harian GA4, jadi ini perkiraan.
export const trend = [
  { year: '2023', total: 1.1, monthly: 90 },
  { year: '2024', total: 1.6, monthly: 130 },
  { year: '2025', total: 1.1, monthly: 90 },
  { year: '2026', note: 'Jan sampai Sep', total: 0.6, monthly: 70 },
];

// Klik Google ke folder tiap negara tujuan, dalam ribuan. Search Console, Agustus 2025 sampai September 2026.
export const countries = [
  ['Malaysia', 75], ['China', 70], ['Australia', 70], ['Amerika Serikat', 60], ['Inggris Raya', 40],
  ['Singapura', 40], ['Eropa', 30], ['Korea Selatan', 25], ['Selandia Baru', 15], ['Kanada', 10],
];
