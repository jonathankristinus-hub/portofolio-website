// Ekspor Search Console SUN Education, dikelompokkan per topik lalu dibulatkan ke 5% terdekat.
// share: persen dari klik (query, halaman) atau impresi (fitur AI). Angka per query sengaja tidak ditulis.
export const topicSets = [
  {
    id: 'query', label: 'Query', measure: 'klik',
    finding: 'Tiga topik menyumbang sekitar 70% klik: bahasa Inggris, kehidupan di luar negeri, dan kampus.',
    topics: [
      { name: 'Belajar bahasa Inggris', share: 30, examples: ['kata kerja bahasa inggris', 'contoh kalimat simple past tense', 'idiom bahasa inggris', 'teks bahasa inggris untuk latihan speaking'] },
      { name: 'Kehidupan di luar negeri', share: 20, examples: ['oleh oleh malaysia', 'makanan khas china', 'biaya hidup di australia', 'perbedaan waktu indonesia dan amerika'] },
      { name: 'Kampus dan jurusan', share: 20, examples: ['universitas terbaik di australia', 'universitas di malaysia', 'jurusan di nus', 'biaya kuliah di malaysia'] },
      { name: 'Beasiswa', share: 10, examples: ['beasiswa s2 luar negeri', 'beasiswa s1 malaysia', 'contoh essay lpdp', 'beasiswa australia s1'] },
      { name: 'Tes dan dokumen pendaftaran', share: 5, examples: ['contoh soal sat', 'contoh personal statement', 'visa j1 amerika', 'transkrip nilai'] },
      { name: 'Nama SUN Education', share: 5, examples: ['sun education', 'sun education group', 'sun education surabaya'] },
      { name: 'Topik lain', share: 10, examples: ['study abroad adalah', 'sophomore adalah', 'sains'] },
    ],
  },
  {
    id: 'halaman', label: 'Halaman', measure: 'klik',
    finding: 'Halaman kampus dan jurusan menarik klik hampir sebanyak materi bahasa Inggris.',
    topics: [
      { name: 'Belajar bahasa Inggris', share: 30, examples: ['/news-id/kosakata-bahasa-inggris', '/news-id/regular-verb-v1-v2-v3', '/news-id/idiom-bahasa-inggris'] },
      { name: 'Kampus dan jurusan', share: 30, examples: ['/china/universitas-terbaik-di-china', '/malaysia/biaya-kuliah-di-malaysia', '/singapura/jurusan-national-university-singapore'] },
      { name: 'Kehidupan di luar negeri', share: 20, examples: ['/amerika-serikat/zona-waktu-usa', '/malaysia/oleh-oleh-malaysia', '/australia/biaya-hidup-di-australia'] },
      { name: 'Beasiswa', share: 10, examples: ['/malaysia/beasiswa-s1-malaysia', '/news-id/contoh-essay-lpdp', '/news-id/beasiswa-s2-luar-negeri'] },
      { name: 'Tes dan dokumen pendaftaran', share: 5, examples: ['/news-id/tabel-konversi-skor-ielts-ke-toefl', '/news-id/contoh-soal-sat', '/amerika-serikat/visa-j1-amerika'] },
      { name: 'Halaman perusahaan', share: 5, examples: ['/', '/contact-us', '/events'] },
      { name: 'Topik lain', share: 5, examples: ['/news-id/double-degree', '/news-id/secondary-school'] },
    ],
  },
  {
    id: 'ai', label: 'Fitur AI', measure: 'impresi',
    finding: 'Di fitur AI generatif Google, materi bahasa Inggris dan kampus paling sering tampil.',
    topics: [
      { name: 'Belajar bahasa Inggris', share: 40, examples: ['/news-id/perbedaan-am-dan-pm', '/news-id/kosakata-bahasa-inggris', '/news-id/jam-dalam-bahasa-inggris'] },
      { name: 'Kampus dan jurusan', share: 25, examples: ['/news-id/batasan-usia-kuliah-s1', '/china/universitas-terbaik-di-china', '/malaysia/universitas-terbaik-di-malaysia'] },
      { name: 'Kehidupan di luar negeri', share: 15, examples: ['/amerika-serikat/zona-waktu-usa', '/malaysia/biaya-hidup-di-malaysia', '/news-id/negara-paling-maju-di-dunia'] },
      { name: 'Tes dan dokumen pendaftaran', share: 5, examples: ['/news-id/transkrip-nilai', '/news-id/tabel-konversi-skor-ielts-ke-toefl', '/amerika-serikat/visa-j1-amerika'] },
      { name: 'Beasiswa', share: 5, examples: ['/malaysia/beasiswa-s1-malaysia', '/news-id/contoh-essay-lpdp', '/news-id/beasiswa-s2-luar-negeri'] },
      { name: 'Topik lain', share: 10, examples: ['/news-id/secondary-school', '/news-id/penggunaan-him-dan-her'] },
    ],
  },
];
