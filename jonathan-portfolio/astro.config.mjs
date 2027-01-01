import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Urutan sumber alamat situs:
// 1. SITE_URL kalau diisi manual
// 2. domain produksi dari Vercel (otomatis ikut domain sendiri setelah dipasang)
// 3. localhost untuk pengembangan
const vercelDomain = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const site =
  process.env.SITE_URL || (vercelDomain ? `https://${vercelDomain}` : 'http://localhost:4321');

// /login/ mengantar ke halaman login WordPress kalau CMS sudah terhubung.
const cmsUrl = process.env.CMS_URL?.replace(/\/$/, '');

export default defineConfig({
  site,
  trailingSlash: 'always',
  integrations: [sitemap()],
  redirects: cmsUrl ? { '/login': `${cmsUrl}/wp-login.php` } : {},
});
