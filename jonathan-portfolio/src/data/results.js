// Angka disalin dari portofolio Juli 2026 dan sengaja dibulatkan. Perbarui di sini kalau ada data baru.
export const competitors = [
  { site: 'suneducationgroup.com', traffic: 210000, keywords: 50000, ai: 1000, own: true },
  { site: 'ican-education.com', traffic: 190000, keywords: 30000, ai: 1300 },
  { site: 'schoters.com', traffic: 180000, keywords: 27000, ai: 800 },
  { site: 'vistaeducation.com', traffic: 40000, keywords: 15000, ai: 250 },
  { site: 'edupac-id.com', traffic: 35000, keywords: 10000, ai: 200 },
  { site: 'kobieducation.com', traffic: 25000, keywords: 8000, ai: 400 },
  { site: 'educationone-indo.com', traffic: 5000, keywords: 1500, ai: 100 },
  { site: 'aeccglobal.co.id', traffic: 4500, keywords: 5000, ai: 300 },
];
export const approx = (n) => '±' + (n >= 1000 ? (n / 1000).toLocaleString('id-ID') + ' ribu' : n);

export const metrics = {
  traffic: {
    label: 'Trafik organik',
    finding: 'SUN Education memimpin trafik organik di antara delapan situs konsultan pendidikan.',
  },
  keywords: {
    label: 'Keyword organik',
    finding: 'SUN Education punya sekitar 50 ribu keyword, hampir dua kali pesaing terdekatnya.',
  },
  ai: {
    label: 'Sitasi AI',
    finding: 'SUN Education ada di posisi kedua untuk sitasi AI, di bawah ican-education.com.',
  },
};

export const rankBuckets = ['Posisi 1-3', 'Sisa halaman 1', 'Halaman 2', 'Halaman 3 ke atas'];
export const rankShare = [
  { source: 'Ahrefs', values: [45, 35, 10, 10] },
  { source: 'Semrush', values: [10, 20, 25, 45] },
];

export const conversions = [
  { label: 'Kontak telepon', y2024: 3300, y2025: 5700 },
  { label: 'Pengisian formulir', y2024: 1000, y2025: 1600 },
];

export const aiOverviews = [
  { client: 'SUN Education', queries: [
    { q: 'biaya hidup singapura' }, { q: 'universitas terbaik australia' },
    { q: 'syarat kuliah luar negeri' }, { q: 'agen kuliah ke inggris' },
  ] },
  { client: 'PT Platinum Adi Sentosa', queries: [
    { q: 'menjaga arwana tetap agresif', url: 'https://platinumadisentosa.com/7-langkah-menjaga-arwana-tetap-agresif-dan-berwibawa/' },
    { q: 'masalah pencernaan koi', url: 'https://platinumadisentosa.com/8-masalah-pencernaan-koi-dan-solusinya/' },
    { q: 'perawatan ikan manfish', url: 'https://platinumadisentosa.com/perawatan-ikan-manfish-yang-tepat/' },
  ] },
];
