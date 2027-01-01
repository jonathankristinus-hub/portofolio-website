---
title: Cara Mengecek Panjang Title Tag dalam Piksel
seoTitle: Cara Cek Panjang Title Tag dalam Piksel, Bukan Karakter
description: Cek lebar title tag dalam piksel, lihat bagian yang terpotong di hasil pencarian, lalu pindahkan keyword ke depan. Selesai dalam lima menit, gratis.
published: 2026-12-31
order: 2
related:
  href: /services/technical-on-page/
  label: layanan Technical On-Page
  text: Punya ratusan title yang perlu dibereskan sekaligus? Lihat
---

Setelah mengikuti empat langkah ini, Anda tahu apakah title sebuah halaman tampil utuh di hasil pencarian dan kata mana yang hilang kalau terpotong. Satu halaman butuh sekitar lima menit, tanpa biaya.

Kenapa piksel? Huruf "W" jauh lebih lebar daripada "i", sehingga dua title dengan jumlah karakter yang sama bisa berbeda nasib. Google sendiri [tidak menetapkan batas panjang title](https://developers.google.com/search/docs/appearance/title-link); tampilannya dipotong sesuai lebar layar. Angka 580 piksel yang dipakai di sini adalah patokan praktisi untuk desktop.

## Yang perlu disiapkan

- Alamat halaman yang mau dicek dan keyword targetnya.
- Akses untuk mengubah title, misalnya lewat plugin SEO di WordPress.
- Akses Search Console, hanya untuk langkah terakhir.

## Langkah 1: Ambil title yang sedang tayang

Buka halamannya, klik kanan, lalu pilih "Lihat sumber halaman". Cari `<title>` dan salin isinya. Jangan menyalin dari hasil pencarian, karena Google kadang menampilkan judul yang sudah ditulis ulang.

**Berhasil kalau** teks yang Anda salin sama dengan yang tertulis di tab browser.

## Langkah 2: Ukur lebarnya

Tempel title itu ke [Pratinjau SERP](/tools/serp-preview/), lalu isi URL dan keyword target. Alat ini mengukur title dengan huruf Arial 20 piksel, mirip tampilan desktop Google.

**Berhasil kalau** lebar title muncul dalam piksel, beserta potongan yang tidak tampil.

## Langkah 3: Pindahkan keyword ke depan

Lihat bagian yang terpotong. Kalau keyword atau pembeda utama ada di sana, susun ulang supaya keduanya muncul lebih dulu.

> **Sebelum:** Panduan Lengkap dan Terbaru untuk Mahasiswa Indonesia tentang Biaya Hidup di Singapura
>
> **Sesudah:** Biaya Hidup di Singapura untuk Mahasiswa, per Bulan

Versi pertama menghabiskan ruang sebelum menyebut topiknya. Versi kedua langsung menjawab apa yang dicari.

**Berhasil kalau** Pratinjau SERP menampilkan title versi baru secara utuh.

## Langkah 4: Tayangkan, lalu cek lagi

Ganti title di CMS Anda, kemudian minta pengindeksan ulang lewat Inspeksi URL di Search Console. Perubahan di hasil pencarian baru terlihat setelah Google merayapi halaman itu lagi, bisa beberapa hari sampai beberapa minggu.

**Berhasil kalau** title baru muncul saat Anda mencari alamat halamannya di Google.

## Kalau hasilnya tidak sesuai

| Gejala | Kemungkinan sebab | Yang dilakukan |
|---|---|---|
| Google menampilkan judul lain | title tidak cocok dengan H1 atau isi halaman | samakan maksud title dan H1 |
| Nama merek muncul dua kali | plugin SEO menambahkan merek otomatis | hapus merek dari title atau dari pengaturan plugin |
| Title lama masih tampil | halaman belum dirayapi ulang | tunggu, lalu cek tanggal perayapan di Inspeksi URL |

## Kapan title yang terpotong boleh dibiarkan

Title yang kepanjangan bukan kesalahan teknis. Kalau yang terpotong hanya nama merek di ujung, biarkan saja. Dahulukan halaman yang impresinya tinggi tetapi kliknya rendah, sebab di sanalah perubahan title paling terasa.
