// Menyusun breadcrumb dari alamat halaman, misalnya /clients/sun-education/ menjadi Beranda, Clients, SUN Education.
// labels: { '/clients/': 'Clients' }. Alamat tanpa label memakai nama foldernya.
// exists(path): folder yang tidak punya halaman dilewati supaya tidak ada tautan rusak.
export const humanize = (slug) => { const s = decodeURIComponent(slug).replaceAll('-', ' '); return s[0].toUpperCase() + s.slice(1); };

export function buildCrumbs(pathname, labels = {}, exists = () => true) {
  const parts = pathname.replace(/index\.html$|\.html$/, '').split('/').filter(Boolean);
  if (!parts.length) return null;
  const crumbs = [['Beranda', '/']];
  parts.forEach((part, i) => {
    const path = `/${parts.slice(0, i + 1).join('/')}/`;
    const last = i === parts.length - 1;
    if (last) crumbs.push([labels[path] ?? humanize(part)]);
    else if (exists(path)) crumbs.push([labels[path] ?? humanize(part), path]);
  });
  return crumbs;
}

// files: kunci import.meta.glob dari src/pages, misalnya '../pages/tools/index.astro' atau '../pages/services/[slug].astro'.
export function pageMatcher(files) {
  const patterns = files.map((f) => {
    const route = f.replace(/^.*\/pages/, '').replace(/\.(astro|md|mdx)$/, '').replace(/\/index$/, '') + '/';
    return new RegExp('^' + route.split(/(\[[^\]]+\])/).map((p) => (p.startsWith('[...') ? '.+' : p.startsWith('[') ? '[^/]+' : p.replace(/[.*+?^${}()|\\]/g, '\\$&'))).join('') + '$');
  });
  return (path) => patterns.some((p) => p.test(path));
}
