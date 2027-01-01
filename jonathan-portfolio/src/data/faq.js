import { cms } from './cms.js';

// Diambil dari klaster People Also Ask di docs/analisis-entity-seo-specialist.md
export const localFaq = [
  ['Apa itu SEO specialist?', 'SEO specialist adalah praktisi pemasaran digital yang membuat situs lebih mudah ditemukan lewat hasil pencarian tanpa iklan. Pekerjaannya mencakup tiga bidang: teknis dan on-page, konten, serta off-page.'],
  ['Apa saja tugas SEO specialist setiap hari?', 'Biasanya riset keyword, memeriksa data Search Console dan Analytics, memperbaiki halaman, memberi arahan ke penulis atau developer, membangun tautan, dan membuat laporan.'],
  ['Berapa lama SEO mulai kelihatan hasilnya?', 'Tergantung usia situs, persaingan, dan seberapa cepat perbaikan dikerjakan. Perbaikan teknis bisa terbaca dalam hitungan minggu, sedangkan keyword yang ramai pesaing umumnya butuh beberapa bulan. Tidak ada yang bisa menjamin posisi 1.'],
  ['Apakah SEO specialist akan digantikan AI?', 'AI mengambil alih sebagian pekerjaan rutin, tetapi keputusan tentang prioritas, bukti, dan risiko tetap butuh orang. Yang berubah adalah targetnya: sekarang halaman juga perlu dikutip di jawaban AI, bukan sekadar muncul di daftar tautan.'],
  ['Apa beda SEO specialist dan SEO content writer?', 'SEO content writer berfokus pada naskah. SEO specialist memegang gambaran penuhnya, termasuk kondisi teknis situs, tautan, dan pengukuran. Saya mengerjakan keduanya.'],
  ['Lebih baik pakai freelancer atau agensi SEO?', 'Freelancer cocok untuk ruang lingkup yang jelas dan komunikasi langsung dengan orang yang mengerjakan. Agensi lebih pas kalau Anda butuh banyak orang sekaligus, misalnya untuk ratusan halaman atau beberapa negara.'],
];
export const faq = cms.faq ?? localFaq;
