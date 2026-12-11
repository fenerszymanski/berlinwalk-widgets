import { streetReference, streetSearch } from './matching.mjs?v=tree-place-20261211-v1';

export async function openRegistry(root, fetcher = globalThis.fetch, savedVersion = null) {
  async function load(url, init, allowMissing = false) {
    const response = await fetcher(url, init);
    if (allowMissing && response.status === 404) return null;
    if (!response.ok) throw Error(`Tree register unavailable (${response.status})`);
    return response.json();
  }

  const { schema, version } = savedVersion === null
    ? await load(new URL('current.json', root), { cache: 'no-cache' })
    : { schema: 1, version: savedVersion };
  if (schema !== 1 || typeof version !== 'string' || !/^\d{8}-[a-f0-9]{16}$/.test(version)) {
    throw Error('Unsupported tree register snapshot');
  }
  const base = new URL(`snapshots/${version}/`, root);
  const read = path => load(new URL(path, base));
  const catalog = await read('catalog.json');
  const availableYears = new Set(catalog.years);
  const search = streetSearch(catalog);

  return {
    version, acquiredDate: version.slice(0, 8).replace(/^(....)(..)(..)$/, '$1-$2-$3'), catalog, search,
    async loadYear(year) {
      if (!Number.isInteger(year)) throw Error('Invalid planting year');
      if (!availableYears.has(year)) return { year, trees: [] };
      const data = await read(`years/${year}.json`);
      if (data.year !== year || !Array.isArray(data.trees)) throw Error('Mismatched year partition');
      return data;
    },
    async loadStreet(id) {
      if (!Number.isInteger(id) || !catalog.streets[id]) throw Error('Unknown street');
      const shard = await read(`streets/${Math.floor(id / catalog.streetShardSize)}.json`);
      return streetReference(catalog, id, shard[id % catalog.streetShardSize] ?? []);
    },
    loadGenera: () => read('genera.json'),
    async loadTile(x, y) {
      if (![x, y].every(Number.isInteger)) throw Error('Invalid map tile coordinates');
      return await load(new URL(`tiles/${x}-${y}.json`, base), undefined, true) ?? [];
    },
  };
}
