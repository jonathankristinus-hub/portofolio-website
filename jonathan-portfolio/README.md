# Portofolio Jonathan Kristinus

Situs statis dengan Astro. Isinya bisa dikelola lewat WordPress; cara memasangnya ada di [`cms/README.md`](cms/README.md). Selama CMS belum terhubung, situs memakai isi di folder `src/`. Bagian servernya hanya tiga fungsi Vercel: `api/consult.js` mengirim isi form konsultasi ke email, `api/meta.js` mengambil meta tag dari sebuah URL untuk Meta Tag Generator, dan `api/robots.js` memeriksa robots.txt serta jawaban server untuk tiap bot di Robots.txt Tester. Di hosting lain atau di `npm run dev`, kedua alat itu tetap jalan lewat tempel kode.

## Menayangkan di Vercel

1. Taruh folder ini di repository GitHub.
2. Di Vercel, pilih **Add New > Project**, lalu impor repository itu.
3. Framework terdeteksi otomatis sebagai Astro. Tekan **Deploy**.

Alamat canonical, sitemap, dan schema mengikuti domain produksi dari Vercel. Saat domain sendiri sudah dipasang, jalankan **Redeploy** sekali supaya semuanya berganti. Kalau memakai hosting lain, isi environment variable `SITE_URL`, misalnya `https://domainanda.com`.

## Mengaktifkan email dari form konsultasi

1. Daftar gratis di [resend.com](https://resend.com) memakai alamat email yang akan menerima pertanyaan, yaitu `jonathankristinus@gmail.com`.
2. Buat API key dengan izin **Sending access**.
3. Di Vercel, buka **Settings > Environment Variables**, tambahkan `RESEND_API_KEY`, lalu **Redeploy**. Jangan menaruh key ini di kode.

Selama belum punya domain di Resend, email hanya bisa dikirim ke alamat pendaftarnya. Setelah domain terverifikasi, isi `CONTACT_FROM` (misalnya `Form Konsultasi <form@domainanda.com>`) dan, kalau penerimanya lain, `CONTACT_EMAIL`. Tanpa key, form meminta pengunjung memakai WhatsApp.

## Mengubah isi

Kalau CMS sudah terhubung, artikel, halaman, klien, FAQ, pengalaman, dan profil diedit di WordPress. File di bawah hanya dipakai untuk bagian lain, yaitu layanan, alat, jawaban pencarian, dan angka di grafik.

| Yang diubah | File |
|---|---|
| Nama, WhatsApp, email, pengalaman | `src/data/site.js` |
| Halaman Clients: daftar klien dan angka trafik | `src/data/clients.js` |
| Halaman Clients: kategori query, halaman, dan fitur AI | `src/data/topics.js` |
| Angka perbandingan, kontak, dan Ringkasan AI di halaman klien | `src/data/results.js` |
| Halaman layanan | `src/data/services.js` |
| Jawaban kotak pencarian di beranda | `src/data/answers.js` |
| Tanya jawab | `src/data/faq.js` |
| Pola topik dan daftar industri di Pencari Topik SEO | `src/data/topic-finder.js` |
| Daftar bot, titik awal, dan aturan cepat di Robots.txt Generator | `src/data/bots.js` |
| Foto | `public/jonathan-kristinus.webp` |
| Form konsultasi | `src/components/ConsultForm.astro`, pemeriksaan dan susunan pesannya di `src/lib/consult.js` |
| Ikon | `src/components/Icon.astro` |

## Menambah artikel

Buat file `src/content/articles/slug-artikel.md`:

```markdown
---
title: Judul di Halaman
seoTitle: Judul untuk Google, 50-60 Karakter
description: Meta description, 120-155 karakter.
published: 2027-01-15
---

Isi artikel.
```

Nama file menjadi alamatnya. Setelah di-push ke GitHub, Vercel menayangkannya sendiri.

## Menjalankan di komputer

Butuh Node.js 22.23.4 atau lebih baru.

```bash
npm install
```

```bash
npm run dev
```

`npm test` memeriksa logika pencarian dan delapan alat gratis, termasuk generator schema, pencari topik, dan robots.txt. Daftar jenis dan properti schema.org ada di `src/data/schema-vocab.json`; perbarui dengan `node scripts/schema-vocab.mjs`.

## Menambah halaman klien atau subfolder baru

1. Tambahkan klien lewat menu **Klien** di WordPress, atau di `src/data/clients.js`. Halamannya dan daftar di `/clients/` dibuat otomatis. Klien yang butuh grafik khusus memakai komponen sendiri di `src/components/clients/`, lalu didaftarkan di `src/pages/clients/[slug].astro`.
2. Breadcrumb, schema BreadcrumbList, dan canonical dibuat otomatis dari alamat halaman, di folder mana pun, asalkan halamannya memakai `Base.astro` dan `PageHead.astro`.
3. Nama di breadcrumb diambil dari data (layanan, tools, klien, artikel, menu). Halaman lain memakai nama foldernya; label khusus bisa ditambah di `src/lib/site-crumbs.js`.
