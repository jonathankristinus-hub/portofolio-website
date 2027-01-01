# CMS WordPress

WordPress menjadi tempat login dan menulis. Website Astro di Vercel menarik isinya setiap kali dibangun, jadi pengunjung tidak pernah mengakses WordPress.

```
WordPress (login, menulis) -> Deploy Hook -> Vercel membangun ulang -> website
```

Semua kode tambahan ada di plugin `jonathan-cms`. Inti WordPress tidak diubah, jadi bisa diperbarui seperti biasa.

## Memasang

WordPress butuh hosting PHP 7.4+ dan MySQL. Vercel tidak bisa menjalankannya.

1. Pasang WordPress versi stabil di hosting, misalnya di `cms.domainanda.com`, lengkap dengan SSL. Jangan memakai paket `WordPress-master.zip` untuk website sungguhan, karena itu versi pengembangan.
2. Di layar instalasi, isi nama pengguna, password, dan email. Password tidak ditulis di kode mana pun.
3. Buka **Plugins > Add New > Upload Plugin**, unggah `jonathan-cms.zip`, lalu aktifkan.
4. Buka menu **Website**, klik **Impor isi website**.
5. Di Vercel, isi environment variable `CMS_URL` dengan alamat WordPress, misalnya `https://cms.domainanda.com`.
6. Masih di Vercel, buat Deploy Hook di **Settings > Git > Deploy Hooks**. Tempel alamatnya di menu **Website**, bersama alamat websitenya.

Setelah itu `/login/` di website mengantar ke halaman login WordPress.

### Mencoba di komputer

Jalankan WordPress di komputer, pasang pluginnya, lalu:

```bash
CMS_URL=http://localhost:8080 npm run cms:pull
```

Isinya tersimpan di `src/data/cms.json` dan `public/cms/`. Kembalikan `cms.json` menjadi `{}` untuk memakai isi bawaan lagi.

## Yang bisa diedit

| Menu | Tampil di |
|---|---|
| Posts | `/articles/` |
| Pages | `/nama-halaman/`, ditautkan dari kaki situs |
| Klien | beranda dan `/clients/` |
| FAQ | beranda |
| Pengalaman | beranda |
| Website | nama, kontak, pendidikan, alat |

Halaman layanan, alat gratis, jawaban kotak pencarian, dan angka di grafik SUN Education masih diubah lewat kode.

## Bagian yang perlu ditinjau

Cari kata `SENSITIF` di kode.

| File | Yang dijaga |
|---|---|
| `includes/security.php` | batas 5 kali salah login per 15 menit, XML-RPC dan application password mati, daftar pengguna tertutup, unggahan hanya gambar dan PDF |
| `includes/content.php` | nonce, hak akses, dan pembersihan isian; satu query dengan `$wpdb->prepare` |
| `includes/settings.php` | hanya Administrator; Deploy Hook tidak pernah ditampilkan lagi |
| `includes/api.php` | satu-satunya data terbuka, hanya konten yang sudah terbit |
| `includes/publish.php` | permintaan keluar hanya ke `api.vercel.com` |
| `includes/import.php` | sekali jalan, dengan nonce |
| `src/lib/cms-clean.js` | menyaring ulang isi CMS sebelum masuk website |

## Risiko yang tersisa

- Batas login dihitung per alamat IP. Serangan dari banyak IP sekaligus tetap mungkin, jadi pakai password yang panjang dan hanya untuk CMS ini, lalu aktifkan verifikasi dua langkah kalau hosting menyediakannya.
- Kalau hosting memakai proxy yang menyamakan semua IP, salah login orang lain bisa ikut mengunci Anda selama 15 menit.
- Plugin dan tema lain yang dipasang belakangan tidak diperiksa oleh kode ini. Pasang seperlunya dan perbarui WordPress secara rutin.
