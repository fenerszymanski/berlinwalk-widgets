// Unser Zuhause: map data loading. Static layers are cut into square tiles (build-data.mjs); only the tiles under the
// visible map are read. Addresses come from the Berlin Tree address files (one per first letter). Building outlines of the
// Kiez view are read live from the Berlin ALKIS service.
import {fold, viewBox} from './core.mjs?v=berlin-gifts-20261222-v3';

export const VERSION = 'berlin-gifts-20261222-v3';
export const ADDRESS_DIR = '../../tree-v6/data-ff4c35e7ffa7-2/';
export const ALKIS_URL = 'https://gdi.berlin.de/services/wfs/alkis_gebaeude';
const ROAD_GROUP = {I: 4, II: 3, III: 2, IV: 1, '0': 5};

// [dx, dy, dx, dy, ...] in units of 1/unit metres -> [[x, y], ...]
export function ring(deltas, unit = 1) {
  const out = [];
  let x = 0, y = 0;
  for (let i = 0; i < deltas.length; i += 2) {
    x += deltas[i]; y += deltas[i + 1];
    out.push([x / unit, y / unit]);
  }
  return out;
}
function boxed(rings) {
  let x = 1e9, y = 1e9, X = 0, Y = 0;
  for (const [a, b] of rings[0]) { x = Math.min(x, a); y = Math.min(y, b); X = Math.max(X, a); Y = Math.max(Y, b); }
  return {x, y, X, Y, p: rings};
}

export function tileKeys([l, d, r, u], manifest) {
  const size = manifest.tile, have = new Set(manifest.tiles), keys = [];
  for (let i = Math.floor(l / size); i <= Math.floor(r / size); i++)
    for (let j = Math.floor(d / size); j <= Math.floor(u / size); j++)
      if (have.has(i + '_' + j)) keys.push(i + '_' + j);
  return keys;
}

export function createData({base = import.meta.url, fetcher = (...args) => fetch(...args)} = {}) {
  const url = file => new URL(file + '?v=' + VERSION, base).href;
  const json = async (href, options = {}) => {
    const response = await fetcher(href, {referrerPolicy: 'no-referrer', ...options});
    if (!response.ok) throw Error('DATA_' + response.status);
    return response.json();
  };
  const once = new Map();
  const memo = (key, make) => {
    if (!once.has(key)) once.set(key, make().catch(error => { once.delete(key); throw error; }));
    return once.get(key);
  };
  const db = {roads: Array.from({length: 6}, () => []), parks: [], water: []};
  const seen = new Set();
  const add = file => {
    for (const [id, cls, line] of file.r || []) if (!seen.has('r' + id)) { seen.add('r' + id); db.roads[ROAD_GROUP[cls] || 0].push(boxed([ring(line)])); }
    for (const [id, rings] of file.p || []) if (!seen.has('p' + id)) { seen.add('p' + id); db.parks.push(boxed(rings.map(r => ring(r)))); }
    for (const [id, rings] of file.w || []) if (!seen.has('w' + id)) { seen.add('w' + id); db.water.push(boxed(rings.map(r => ring(r)))); }
  };
  const manifest = () => memo('manifest', () => json(url('data/manifest.json')));
  const buildingsCache = [];

  async function mapFor(spec) {
    const m = await manifest();
    const keys = tileKeys(viewBox(spec.style, spec.xy, spec.scale), m);
    await Promise.all([
      memo('big', async () => add(await json(url('data/big.json')))),
      ...keys.map(key => memo(key, async () => add(await json(url('data/tiles/' + key + '.json'))))),
    ]);
    return db;
  }

  const contains = (a, b) => a[0] <= b[0] && a[1] <= b[1] && a[2] >= b[2] && a[3] >= b[3];

  async function alkis(area, signal) {
    const shapes = [];
    let start = 0;
    while (start < 20000) {
      const params = new URLSearchParams({service: 'WFS', request: 'GetFeature', version: '2.0.0', typeNames: 'alkis_gebaeude:gebaeude', PROPERTYNAME: 'geom',
        SRSNAME: 'EPSG:25833', OUTPUTFORMAT: 'application/json', bbox: area.join(',') + ',EPSG:25833', count: '4000', startIndex: String(start)});
      const data = await json(ALKIS_URL + '?' + params, {signal});
      if (!Array.isArray(data?.features)) throw Error('DATA_ALKIS');
      for (const {geometry: g} of data.features) if (g?.coordinates) shapes.push(...(g.type === 'MultiPolygon' ? g.coordinates : [g.coordinates]));
      start += data.features.length;
      if (!data.features.length || start >= Number(data.numberMatched) || (data.numberMatched === 'unknown' && data.features.length < 4000)) return shapes;
    }
    throw Error('DATA_ALKIS_CAPACITY');
  }

  // exampleBox: the only area served from the stored file (the example address). Every real address is read live.
  async function buildingsFor(spec, {signal} = {}) {
    if (spec.style !== 'B') return [];
    const box = viewBox(spec.style, spec.xy, spec.scale);
    const m = await manifest();
    if (contains(m.example.box, box)) {
      const file = await memo('example', () => json(url('data/example.json')));
      return (file.shapes || []).map(rings => rings.map(r => ring(r, 10)));
    }
    const cached = buildingsCache.find(entry => contains(entry.area, box));
    if (cached) return cached.shapes;
    const area = box.map((n, i) => Math.round(n / 50) * 50 + (i < 2 ? -50 : 50));
    const shapes = await alkis(area, signal);
    if (buildingsCache.length >= 4) buildingsCache.shift();
    buildingsCache.push({area, shapes});
    return shapes;
  }

  // One first letter of the Berlin address list.
  const addresses = query => {
    const letter = fold(query).replace(/^\d+/, '').charCodeAt(0);
    if (!(letter >= 97 && letter <= 122)) return Promise.resolve([]);
    return memo('address' + letter, async () => {
      let file;
      try { file = await json(new URL(ADDRESS_DIR + 'address-' + letter + '.json', base).href); }
      catch (error) { if (error.message === 'DATA_404') return []; throw error; }
      if (Array.isArray(file)) return file;
      const bytes = Uint8Array.from(atob(file.chunks.join('')), c => c.charCodeAt(0));
      return new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).json();
    });
  };

  const land = () => memo('land', async () => (await json(url('data/land.json'))).map(rings => rings.map(r => ring(r))));

  return {manifest, mapFor, buildingsFor, addresses, land};
}
