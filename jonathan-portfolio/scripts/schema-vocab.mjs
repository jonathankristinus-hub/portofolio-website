// Memperbarui daftar jenis dan properti schema.org untuk validator.
// Jalankan: node scripts/schema-vocab.mjs
import { writeFileSync } from 'node:fs';
const base = 'https://raw.githubusercontent.com/schemaorg/schemaorg/main/';
const json = async (path) => (await fetch(base + path)).json();
const { schemaversion: version } = await json('versions.json');
const graph = (await json(`data/releases/${version}/schemaorg-current-https.jsonld`))['@graph'];

const list = (x) => (x ? [x].flat() : []);
const short = (x) => list(x).map((n) => n['@id'] ?? n).filter((id) => id.startsWith('schema:')).map((id) => id.slice(7));
const types = {}, props = {}, enums = {}, old = {};
for (const node of graph) {
  const [name] = short(node);
  if (!name) continue;
  const [replacement] = short(node['schema:supersededBy']);
  if (replacement) old[name] = replacement;
  const kinds = list(node['@type']);
  if (kinds.includes('rdfs:Class')) types[name] = short(node['rdfs:subClassOf']).join();
  else if (kinds.includes('rdf:Property')) props[name] = [short(node['schema:domainIncludes']).join(), short(node['schema:rangeIncludes']).join()];
  else for (const kind of short(kinds)) enums[kind] = enums[kind] ? enums[kind] + ',' + name : name;
}
const out = new URL('../src/data/schema-vocab.json', import.meta.url);
writeFileSync(out, JSON.stringify({ version, types, props, enums, old }));
console.log(`schema.org ${version}: ${Object.keys(types).length} jenis, ${Object.keys(props).length} properti`);
