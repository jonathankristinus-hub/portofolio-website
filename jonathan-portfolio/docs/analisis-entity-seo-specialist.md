# Analisis Entity dan Knowledge Graph: SEO Specialist

Disusun 31 Desember 2026. Dipakai sebagai dasar struktur menu, schema, FAQ, dan artikel di situs ini.

## 1. Primary entity dan schema mapping

- **Nama entity**: SEO Specialist
- **Kategori utama**: Concept (jenis pekerjaan), yang di situs ini dilekatkan ke entity Person: Jonathan Kristinus
- **Tipe Schema.org**: `Occupation` untuk profesinya, `Person` dengan `jobTitle` dan `hasOccupation` untuk orangnya, `ProfilePage` untuk beranda, `Service` untuk halaman layanan
- **Deskripsi**: Praktisi pemasaran digital yang meningkatkan keterlihatan situs di hasil pencarian organik lewat perbaikan teknis, konten, dan off-page.
- **Alias**: spesialis SEO, search engine optimization specialist, SEO officer, SEO executive, pakar SEO, ahli SEO

## 2. Disambiguasi dan bobot konteks

- **Status ambigu**: Ya, di tingkat maksud pencarian. Arti profesinya sendiri tunggal.
- **Interpretasi dominan**: profesi atau karier. Seluruh hasil teratas untuk "SEO specialist adalah tugas skill gaji" berupa artikel karier dari portal kerja (KitaLulus, Dealls, Glints, Loker.id, Gramedia).
- **Interpretasi lain**:
  - Orang atau jasa yang disewa: "jasa SEO specialist", "SEO specialist Tangerang"
  - Lowongan: "loker SEO specialist", "SEO specialist job description"
- **Pemicu pergeseran maksud**: *adalah, tugas, gaji* ke profesi; *jasa, harga, freelance,* nama kota ke penyewaan; *loker, lowongan, jobdesc* ke rekrutmen; nama orang ke navigasi.

**Akibatnya untuk situs ini:** beranda tidak realistis mengejar "SEO specialist" secara umum, karena halaman satunya dikuasai portal karier. Beranda menargetkan nama orang dan "SEO specialist Tangerang", artikel menargetkan arti profesinya, dan halaman layanan menargetkan kata kunci "jasa".

## 3. Search intent dan micro-intent

| Varian | Macro intent | Micro-intent | Tahap | Format | Halaman |
|---|---|---|---|---|---|
| apa itu SEO specialist | Informational | Know Simple | TOFU | glosarium | `/articles/apa-itu-seo-specialist/` |
| perbedaan data Ahrefs dan Semrush | Informational | Know | TOFU ke MOFU | analisis data | `/articles/perbedaan-data-ahrefs-dan-semrush/` |
| cek panjang title tag | Informational | Do | MOFU | tools dan how-to | `/tools/serp-preview/` |
| jasa technical SEO | Commercial investigation | Do | MOFU ke BOFU | halaman layanan | `/services/technical-on-page/` |
| SEO specialist Tangerang | Commercial investigation | Website | BOFU | profil dengan bukti | `/` |
| Jonathan Kristinus | Navigational | Website | BOFU | profil | `/` |

## 4. Entity relationship graph (RDF triples)

Relasi containment (induk-anak, tidak berputar) ditandai **C**. Relasi bebas ditandai **A**.

1. `SEO Specialist` --isA--> `Occupation` (C, kelas pekerjaan)
2. `SEO Specialist` --partOf--> `Digital Marketing` (C, bidang induk)
3. `SEO Specialist` --performs--> `Technical On-Page SEO` (A, layanan 1)
4. `SEO Specialist` --performs--> `SEO Content Writing` (A, layanan 2)
5. `SEO Specialist` --performs--> `Off-Page SEO` (A, layanan 3)
6. `SEO Specialist` --uses--> `Google Search Console` (A, sumber data klik)
7. `SEO Specialist` --uses--> `Ahrefs`, `Semrush` (A, keduanya --competesWith--> satu sama lain)
8. `SEO Specialist` --targetsTo--> `AI Overview` (A, permukaan hasil pencarian baru)
9. `SEO Specialist` --differentFrom--> `SEM Specialist` (A, pembeda organik dan berbayar)
10. `Jonathan Kristinus` --hasOccupation--> `SEO Specialist` (A, pengikat orang ke profesi)

Atribut dinamis yang ditempelkan ke `Jonathan Kristinus` lewat pola relasi:

| Pemicu | Atribut | Nilai |
|---|---|---|
| "bekerja di ... sejak" | worksFor, startDate | SUN Education Group, Oktober 2022 sampai September 2026 |
| "menulis untuk" | affiliation | PT Platinum Adi Sentosa, Januari 2024 |
| "mengelola" | manages | 20+ Google Business Profile |
| "lulusan" | alumniOf | STMIK Dharma Putra |

## 5. Atribut inti entity

- **Bidang keahlian**: pembeda antara generalis dan spesialis. Tampil sebagai tiga layanan.
- **Pengalaman**: tanggal mulai dan nama perusahaan yang bisa diperiksa. Tampil sebagai linimasa berskala.
- **Hasil terukur**: trafik, konversi, dan sitasi AI, masing-masing dengan sumber dan tanggal.
- **Alat**: penanda cara kerja, sekaligus jembatan ke entity merek yang sudah dikenal.
- **Lokasi**: Tangerang. Menghubungkan ke pencarian lokal.
- **Batas**: kapan layanan tidak cocok. Jarang ditulis pesaing.
- **Identitas lintas situs**: `sameAs` ke LinkedIn. Tambahkan profil lain begitu ada.
- **Kisaran gaji atau tarif**: wajib di artikel profesi. Tarif jasa masih kosong di situs ini.

## 6. Topical authority dan celah cakupan

**Sub-entity yang harus muncul:** keyword research, search intent, Core Web Vitals, title tag, internal linking, backlink dan anchor text, Google Business Profile, AI Overview.

Status: semua sudah disebut. Yang belum punya halaman sendiri: search intent, internal linking, Core Web Vitals, Google Business Profile.

**Potensi information gain:**

- Data dua alat untuk satu situs. Porsi posisi 1-3 berbeda 44,2% lawan 8,5%, padahal jumlah keyword halaman 1 mirip (sekitar 12,3 ribu lawan 14,9 ribu). Sudah jadi artikel.
- Pengalaman mengelola 20+ Google Business Profile multi-cabang. Belum ditulis, dan ini bahan terkuat berikutnya.
- Keyword niche ikan hias yang dikutip Ringkasan AI. Cocok jadi studi kasus.

**Klaster People Also Ask**

| # | Pertanyaan | Topic set | Sinyal | Sumber jawaban dan letaknya |
|---|---|---|---|---|
| 1 | Apa itu SEO specialist? | seo specialist adalah | berulang di judul hasil teratas | definisi artikel, FAQ beranda |
| 2 | Apa saja tugas SEO specialist? | tugas seo specialist | berulang di portal karier | H2 "Tugas harian" |
| 3 | Berapa gaji SEO specialist? | gaji seo specialist | berulang di portal karier | H2 "Kisaran gaji" |
| 4 | Skill apa yang harus dimiliki SEO specialist? | skill seo specialist | berulang di portal karier | H2 "Skill yang dibutuhkan" |
| 5 | Apakah SEO specialist akan digantikan AI? | seo digantikan ai | banyak artikel khusus berbahasa Inggris | H2 "digantikan AI", FAQ |
| 6 | Berapa harga jasa SEO per bulan? | harga jasa seo | artikel penyedia jasa 2026 | belum ada, menunggu tarif |
| 7 | Berapa lama SEO kelihatan hasilnya? | lama hasil seo | perkiraan | FAQ beranda |
| 8 | Apa beda SEO specialist dan SEO content writer? | seo specialist, content writer | perkiraan | tabel artikel, FAQ |
| 9 | Lebih baik freelancer atau agensi SEO? | freelance seo, agensi seo | perkiraan | FAQ beranda |
| 10 | Bagaimana cara menjadi SEO specialist? | menjadi seo specialist | portal karier | belum ada, calon artikel |

Halaman peringkatnya diambil dari hasil pencarian langsung, tetapi kotak PAA tidak terlihat dari alat yang dipakai. Urutan dan sinyal bertanda "perkiraan" adalah pemodelan, jadi cocokkan dulu dengan PAA asli di Google Indonesia.

## 7. Sudut konten

1. **Panduan lengkap**: jalur karier dari pemula, dengan contoh pekerjaan nyata per tahap. *"Cara Menjadi SEO Specialist: Yang Dipelajari di Tahun Pertama"*
2. **Pemecahan masalah atau analisis**: membaca data yang bertentangan. *"Perbedaan Data Ahrefs dan Semrush: Contoh dari Satu Situs"* (sudah tayang di situs)
3. **Komersial atau perbandingan**: membantu calon klien memutuskan. *"Freelancer atau Agensi SEO: Mana yang Cocok untuk Bisnis Anda?"*

## 8. Klaster keyword semantik

- **Sinonim dan varian**: spesialis SEO, ahli SEO, pakar SEO, SEO officer, SEO executive, konsultan SEO
- **Topik induk**: digital marketing, search engine optimization, search engine marketing
- **Topik turunan**: technical SEO specialist, local SEO specialist, SEO content writer, link builder, jasa SEO Tangerang, freelance SEO Indonesia
- **Pertanyaan lanjutan**:
  - Apakah SEO specialist harus bisa coding?
  - Jurusan apa yang cocok untuk SEO specialist?
  - Apa beda SEO dan GEO?
  - Bagaimana cara mengecek pekerjaan SEO specialist yang disewa?

## Penerapan di situs

| Temuan | Diterapkan sebagai |
|---|---|
| Person harus terikat ke Occupation | JSON-LD `Person` dengan `@id` tetap, dirujuk semua halaman |
| Tiga relasi *performs* | tiga halaman Services, masing-masing dipasangkan dengan satu alat |
| Maksud profesi dan maksud jasa terpisah | artikel, layanan, dan beranda tidak berebut kata kunci |
| Rich result FAQ sudah dihentikan Google pada 7 Mei 2026 | FAQ tetap ada untuk pembaca, tanpa markup `FAQPage` |

## Sumber hasil pencarian

- [Dealls](https://dealls.com/pengembangan-karir/apa-itu-seo-specialist), [KitaLulus](https://www.kitalulus.com/blog/seputar-kerja/seo-specialist-adalah/), [Loker.id](https://www.loker.id/artikel/seo-specialist-gaji-skill-yang-diperlukan-dan-tugas-tanggung-jawabnya), [Glints](https://glints.com/id/lowongan/apa-itu-seo-specialist-dan-kariernya/), [Gramedia](https://www.gramedia.com/pendidikan/profesi-seo-specialist)
- [Olakses, harga jasa SEO 2026](https://olakses.com/harga-jasa-seo-di-indonesia-2026-rincian-komponen-dan-kenapa-rangenya-beda-jauh/), [Hashmeta](https://hashmeta.com/id/posts/berapa-biaya-jasa-seo-indonesia-2026)
- [Search Engine Land, AI dan profesi SEO](https://searchengineland.com/will-ai-replace-seo-professionals-437140)
