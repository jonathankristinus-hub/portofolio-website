import { person } from '../data/site.js';

export const ids = (site) => ({
  person: new URL('/#person', site).href,
  website: new URL('/#website', site).href,
  sun: new URL('/clients/sun-education/#organization', site).href,
});

const topic = (name, wiki) => ({ '@type': 'Thing', name, sameAs: `https://en.wikipedia.org/wiki/${wiki}` });

// Dipasang Base.astro di setiap halaman. Halaman lain cukup merujuk ids(site).person.
export function personNode(site) {
  return {
    '@type': 'Person',
    '@id': ids(site).person,
    name: person.name,
    givenName: 'Jonathan',
    familyName: 'Kristinus',
    description: `${person.role} di ${person.city}, ${person.country}, bekerja di bidang SEO sejak ${person.since}.`,
    jobTitle: person.role,
    url: new URL('/', site).href,
    image: { '@type': 'ImageObject', url: new URL('/jonathan-kristinus.webp', site).href, width: 394, height: 394 },
    mainEntityOfPage: new URL('/', site).href,
    email: `mailto:${person.email}`,
    contactPoint: {
      '@type': 'ContactPoint', contactType: 'Konsultasi SEO', telephone: `+${person.whatsapp}`,
      email: person.email, url: new URL('/contact/', site).href, availableLanguage: ['id', 'en'],
    },
    address: { '@type': 'PostalAddress', addressLocality: person.city, addressCountry: 'ID' },
    // alumniOf juga dipakai untuk bekas tempat kerja. Kalau ada kantor baru, tambahkan worksFor.
    alumniOf: [
      { '@type': 'CollegeOrUniversity', name: 'STMIK Dharma Putra' },
      { '@type': 'Organization', '@id': ids(site).sun, name: 'SUN Education Group', url: 'https://suneducationgroup.com/' },
    ],
    hasOccupation: { '@type': 'Occupation', name: person.role },
    knowsAbout: [
      topic('Search engine optimization', 'Search_engine_optimization'), 'Technical SEO', 'On-page SEO', 'SEO content writing',
      topic('Link building', 'Link_building'), 'Local SEO', topic('Keyword research', 'Keyword_research'),
    ],
    knowsLanguage: ['id', 'en'],
    sameAs: [person.linkedin],
  };
}

export function websiteNode(site) {
  return {
    '@type': 'WebSite', '@id': ids(site).website, name: person.name,
    url: new URL('/', site).href, inLanguage: 'id-ID', publisher: { '@id': ids(site).person },
  };
}

const clientUrl = (site, c) => new URL(`/clients/${c.slug}/`, site).href;
const page = (site, type, url, { name, description }) => ({
  '@type': type, '@id': url, url, name, description, inLanguage: 'id-ID',
  isPartOf: { '@id': ids(site).website }, author: { '@id': ids(site).person },
});

// Halaman satu klien: WebPage yang membahas organisasinya.
export function clientNodes(site, client, meta) {
  const url = clientUrl(site, client);
  return [{ ...page(site, 'WebPage', url, meta), about: { '@id': `${url}#organization` }, mentions: { '@id': ids(site).person } }, {
    '@type': 'Organization', '@id': `${url}#organization`, name: client.name, alternateName: client.short, url: client.url,
    ...(client.logo ? { logo: new URL(client.logo, site).href } : {}), description: client.about,
  }];
}

// Halaman /clients/: daftar yang bertambah sendiri mengikuti src/data/clients.js.
export function clientListNodes(site, clients, meta) {
  const url = new URL('/clients/', site).href;
  return [{ ...page(site, 'CollectionPage', url, meta), about: { '@id': ids(site).person }, mainEntity: { '@id': `${url}#daftar` } }, {
    '@type': 'ItemList', '@id': `${url}#daftar`, numberOfItems: clients.length,
    itemListElement: clients.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, url: clientUrl(site, c) })),
  }];
}

export function breadcrumbNode(site, crumbs) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map(([name, path], i) => ({
      '@type': 'ListItem', position: i + 1, name, ...(path ? { item: new URL(path, site).href } : {}),
    })),
  };
}
