import { cms } from './cms.js';

// Identitas dan kontak bawaan. Kalau CMS sudah terhubung, isian di menu Website yang dipakai.
export const local = {
  name: 'Jonathan Kristinus',
  role: 'SEO Specialist',
  city: 'Tangerang',
  country: 'Indonesia',
  since: 'November 2021',
  email: 'jonathankristinus@gmail.com',
  whatsapp: '6288213268981',
  whatsappLabel: '0882-1326-8981',
  linkedin: 'https://id.linkedin.com/in/jonathan-kristinus',
  languages: 'Indonesia dan Inggris',
  education: 'S1 Sistem Informasi, STMIK Dharma Putra',
  tools: [
    'Ahrefs', 'Semrush', 'Screaming Frog', 'Google Search Console', 'Google Analytics 4',
    'Google Tag Manager', 'Google Business Profile', 'Microsoft Clarity', 'WordPress', 'Claude',
  ],
};

export const person = { ...local, ...cms.person };

export const nav = [
  { href: '/clients/', label: 'Clients' },
  { href: '/services/', label: 'Services' },
  { href: '/tools/', label: 'Free Tools' },
  { href: '/articles/', label: 'Articles' },
];

export const localJobs = [
  {
    company: 'Xerum Group', role: 'SEO Specialist Staff', start: '2021-11', end: '2022-08',
    period: 'Nov 2021 sampai Agu 2022',
    points: ['Link building untuk 5 website', 'Penulisan konten SEO', 'Laporan bulanan'],
  },
  {
    company: 'SUN Education Group', role: 'SEO Specialist Officer', start: '2022-10', end: '2026-09',
    period: 'Okt 2022 sampai Sep 2026',
    points: [], more: '/clients/sun-education/',
  },
  {
    company: 'PT Platinum Adi Sentosa', role: 'SEO Content Writer, freelance', start: '2024-01', end: null,
    period: 'Jan 2024 sampai sekarang',
    points: [], more: '/clients/platinum-adi-sentosa/',
  },
];
export const jobs = cms.jobs ?? localJobs;
