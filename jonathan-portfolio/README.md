# Portofolio Jonathan Kristinus

Situs statis dengan Astro, tanpa database. Bagian servernya hanya dua fungsi Vercel: `api/meta.js` mengambil meta tag dari sebuah URL untuk Meta Tag Generator, dan `api/robots.js` memeriksa robots.txt serta jawaban server untuk tiap bot di Robots.txt Tester. Di hosting lain atau di `npm run dev`, kedua alat itu tetap jalan lewat tempel kode.

## Menayangkan di Vercel

1. Taruh folder ini di repository GitHub.
2. Di Vercel, pilih **Add New > Project**, lalu impor repository itu.
3. Framework terdeteksi otomatis sebagai Astro. Tekan **Deploy**.

Alamat canonical, sitemap, dan schema mengikuti domain produksi dari Vercel. Saat domain sendiri sudah dipasang, jalankan **Redeploy** sekali supaya semuanya berganti. Kalau memakai hosting lain, isi environment variable `SITE_URL`, misalnya `https://domainanda.com`.

## Mengubah isi

| Yang diubah | File |
|---|---|
| Nama, WhatsApp, email, pengalaman | `src/data/site.js` |
| Halaman Clients: daftar klien dan angka trafik | `src/data/clients.js` |
| Halaman Clients: kategori query, halaman, dan fitur AI | `src/data/topics.js` |
| Angka hasil kerja di beranda | `src/data/results.js` |
| Halaman layanan | `src/data/services.js` |
| Jawaban kotak pencarian di beranda | `src/data/answers.js` |
| Tanya jawab | `src/data/faq.js` |
| Pola topik dan daftar industri di Pencari Topik SEO | `src/data/topic-finder.js` |
| Daftar bot, titik awal, dan aturan cepat di Robots.txt Generator | `src/data/bots.js` |
| Foto | `public/jonathan-kristinus.webp` |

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

1. Tambahkan klien di `src/data/clients.js` dengan `slug`, lalu buat `src/pages/clients/<slug>.astro` (contoh: `sun-education.astro`). Daftar di `/clients/` ikut bertambah.
2. Breadcrumb, schema BreadcrumbList, dan canonical dibuat otomatis dari alamat halaman, di folder mana pun, asalkan halamannya memakai `Base.astro` dan `PageHead.astro`.
3. Nama di breadcrumb diambil dari data (layanan, tools, klien, artikel, menu). Halaman lain memakai nama foldernya; label khusus bisa ditambah di `src/lib/site-crumbs.js`.
