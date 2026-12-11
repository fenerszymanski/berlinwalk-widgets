import { describeTree, streetDistance } from '../pipeline/matching.mjs?v=tree-place-20261211-v1';

export const MAP_WIDTH_M = 1080;
export const MAP_HEIGHT_M = 1440;
export const MIN_VISIBLE_TREES = 700;
const MAP_SCALES = [1, 1.35, 1.8, 2.4, 3.2, 4.2, 6];
const GIFT_NAME_LIMIT = 64;
const PARK_NAMES = Object.freeze({ 'Alt-Treptow/ Treptower Park AT GA': 'Treptower Park' });

const DE_GENUS_ARTICLE = Object.freeze({
  Tilia: 'dieser Linde', Acer: 'dieses Ahorns', Quercus: 'dieser Eiche', Aesculus: 'dieser Rosskastanie',
  Robinia: 'dieser Robinie', Platanus: 'dieser Platane', Betula: 'dieser Birke', Carpinus: 'dieser Hainbuche',
  Populus: 'dieser Pappel', Fraxinus: 'dieser Esche', Pinus: 'dieser Kiefer', Ulmus: 'dieser Ulme',
  Fagus: 'dieser Buche', Corylus: 'dieser Hasel', Crataegus: 'dieses Weißdorns', Salix: 'dieser Weide',
  Sorbus: 'dieser Mehlbeere', Alnus: 'dieser Erle', Malus: 'dieses Apfelbaums', Pseudotsuga: 'dieser Douglasie',
  Gleditsia: 'dieser Gleditschie', Picea: 'dieser Fichte', Pyrus: 'dieses Birnbaums',
  Sophora: 'dieses Schnurbaums', Liquidambar: 'dieses Amberbaums',
});

export function sanitiseName(value) {
  const clean = String(value ?? '').normalize('NFC').replace(/[\p{Cc}\p{Cf}]/gu, '')
    .replace(/\s+/gu, ' ').trim();
  if ([...clean].length > GIFT_NAME_LIMIT) throw Error(`Name must be at most ${GIFT_NAME_LIMIT} characters`);
  return clean;
}

// Uses the same EPSG:25833 ellipsoid and Newton inverse as the existing 1928 configurator.
// This module stays independent of that page's network and storefront imports.
function utm33(lat, lon) {
  const k = 0.9996;
  const a = 6378137.0;
  const f = 1 / 298.257222101;
  const e = f * (2 - f);
  const ep = e / (1 - e);
  const latitude = lat * Math.PI / 180;
  const diff = (lon - 15) * Math.PI / 180;
  const sin = Math.sin(latitude);
  const cos = Math.cos(latitude);
  const tan = Math.tan(latitude);
  const n = a / Math.sqrt(1 - e * sin ** 2);
  const t = tan ** 2;
  const c = ep * cos ** 2;
  const d = cos * diff;
  const m = a * ((1 - e / 4 - 3 * e ** 2 / 64 - 5 * e ** 3 / 256) * latitude
    - (3 * e / 8 + 3 * e ** 2 / 32 + 45 * e ** 3 / 1024) * Math.sin(2 * latitude)
    + (15 * e ** 2 / 256 + 45 * e ** 3 / 1024) * Math.sin(4 * latitude)
    - 35 * e ** 3 / 3072 * Math.sin(6 * latitude));
  return [
    500000 + k * n * (d + (1 - t + c) * d ** 3 / 6 + (5 - 18 * t + t ** 2 + 72 * c - 58 * ep) * d ** 5 / 120),
    k * (m + n * tan * (d ** 2 / 2 + (5 - t + 9 * c + 4 * c ** 2) * d ** 4 / 24
      + (61 - 58 * t + t ** 2 + 600 * c - 330 * ep) * d ** 6 / 720)),
  ];
}

export function geographicCoordinates(x, y) {
  let lat = 52.52;
  let lon = 13.40;
  for (let i = 0; i < 5; i += 1) {
    const [projectedX, projectedY] = utm33(lat, lon);
    lat += (y - projectedY) / 111320;
    lon += (x - projectedX) / (111320 * Math.cos(lat * Math.PI / 180));
  }
  return { lat, lon };
}

function locationName(tree, german) {
  if (!tree.street) return PARK_NAMES[tree.place] || tree.place || tree.district || 'Berlin';
  const number = tree.number?.trim();
  if (!number) return tree.street;
  const opposite = /^(?:gü|geg(?:enüber)?)\.?\s*(?=\d)/iu;
  if (opposite.test(number)) {
    const reference = number.replace(opposite, '');
    return `${tree.street} · ${german ? 'gegenüber' : 'opposite'} ${reference}`;
  }
  return /^\d/u.test(number) ? `${tree.street} ${number}` : tree.street;
}

export const NEAR_LIMIT_M = 500;

const OCCASIONS = Object.freeze({
  birth: ['geboren', 'born'],
  wedding: ['verheiratet', 'married'],
  together: ['zusammen seit', 'together since'],
  berlin: ['in Berlin seit', 'in Berlin since'],
});

export function formatDistance(distanceM, language) {
  if (distanceM < 1000) return `${Math.max(10, Math.round(distanceM / 10) * 10)} m`;
  const locale = language === 'de' ? 'de-DE' : 'en-GB';
  const km = new Intl.NumberFormat(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  return `${km.format(distanceM / 1000)} km`;
}

export function nearText({ street, distanceM }, language) {
  const distance = formatDistance(distanceM, language);
  return language === 'de' ? `Nähe ${street} · etwa ${distance}` : `Near ${street} · about ${distance}`;
}

export function posterText({ tree, year, name, language, occasion = 'birth', near = null }) {
  const german = language === 'de';
  const locale = german ? 'de-DE' : 'en-GB';
  if (!Object.hasOwn(OCCASIONS, occasion)) throw Error('Invalid tree occasion');
  const occasionText = OCCASIONS[occasion][german ? 0 : 1];
  const location = locationName(tree, german);
  const value = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 });
  const units = german
    ? [[tree.heightM, 'm Höhe'], [tree.girthCm, 'cm Stammumfang'], [tree.crownM, 'm Kronenbreite']]
    : [[tree.heightM, 'm tall'], [tree.girthCm, 'cm trunk girth'], [tree.crownM, 'm crown width']];
  const commonName = german ? tree.genus?.de : tree.genus?.en;
  const latin = tree.genus?.latin;
  const genus = commonName === latin ? latin : `${commonName} · ${latin}`;
  const englishGenus = tree.genus?.en.toLocaleLowerCase('en-GB');
  const singular = englishGenus && !englishGenus.includes(' and ') ? englishGenus : 'tree';
  const article = DE_GENUS_ARTICLE[tree.genus?.latin] ?? 'dieses Baums';
  const coord = geographicCoordinates(tree.x, tree.y);

  return {
    subtitle: german
      ? [`Das Pflanzjahr ${article}`, 'laut Berliner Baumkataster.']
      : [`The year on record for`, `this ${singular}.`],
    marker: name ? (german ? `Baum für ${name}` : `Tree for ${name}`) : (german ? 'Dieser Baum' : 'This tree'),
    dedication: name ? `${german ? 'Für' : 'For'} ${name}, ${occasionText} ${year}`
      : (german ? `Ein Berliner Baum von ${year}` : `A Berlin tree from ${year}`),
    near: near ? nearText(near, language) : null,
    location,
    district: tree.district !== location ? tree.district : null,
    coords: german
      ? `${coord.lat.toFixed(5).replace('.', ',')}° N, ${coord.lon.toFixed(5).replace('.', ',')}° O`
      : `${coord.lat.toFixed(5)}° N, ${coord.lon.toFixed(5)}° E`,
    measures: units.filter(([number]) => number !== null).map(([number, suffix]) => `${value.format(number)} ${suffix}`),
    genus: tree.genus ? genus : null,
  };
}

export async function loadTreeMap(registry, tree, bleedRatio = 4 / 300) {
  const tileSize = registry.catalog.mapTileSize;
  const pending = new Map();
  for (const scale of MAP_SCALES) {
    const widthM = MAP_WIDTH_M * scale;
    const heightM = MAP_HEIGHT_M * scale;
    const mapBleed = widthM * bleedRatio;
    const minX = Math.floor((tree.x - widthM / 2 - mapBleed) / tileSize);
    const maxX = Math.floor((tree.x + widthM / 2 + mapBleed) / tileSize);
    const minY = Math.floor((tree.y - heightM / 2 - mapBleed) / tileSize);
    const maxY = Math.floor((tree.y + heightM / 2 + mapBleed) / tileSize);
    const requests = [];
    for (let x = minX; x <= maxX; x += 1) {
      for (let y = minY; y <= maxY; y += 1) {
        const key = `${x}-${y}`;
        if (!pending.has(key)) {
          pending.set(key, registry.loadTile(x, y).then(rows => ({ x, y, rows })));
        }
        requests.push(pending.get(key));
      }
    }
    const points = [];
    let visible = 0;
    for (const { x, y, rows } of await Promise.all(requests)) {
      for (const [localX, localY, year, crown] of rows) {
        const dx = x * tileSize + localX - tree.x;
        const dy = y * tileSize + localY - tree.y;
        if (Math.abs(dx) > widthM / 2 + mapBleed || Math.abs(dy) > heightM / 2 + mapBleed) continue;
        points.push([dx, dy, year, crown]);
        // Fade bands are excluded so the threshold reflects the visible map.
        if (Math.abs(dx) <= widthM / 2 && dy <= heightM * 0.20 && dy >= -heightM * 0.24) visible += 1;
      }
    }
    if (visible >= MIN_VISIBLE_TREES || scale === MAP_SCALES.at(-1)) {
      if (visible < MIN_VISIBLE_TREES) throw Error(`Sparse tree map for ${tree.gisid}: ${visible} visible records`);
      return { widthM, heightM, scale, points, visible };
    }
  }
  throw Error('Tree map could not be loaded');
}

export async function loadPosterState(registry, request, genera = null) {
  const { gisid, year, theme, language, leafAngle = 0, showWordmark = false, occasion = 'birth', street = null } = request;
  if (!/^[\da-z_:-]{4,80}$/iu.test(gisid ?? '')) throw Error('Invalid tree identifier');
  if (!['dark', 'light'].includes(theme) || !['en', 'de'].includes(language)) throw Error('Invalid poster theme or language');
  if (!Number.isFinite(leafAngle)) throw Error('Invalid leaf angle');
  if (typeof showWordmark !== 'boolean') throw Error('Invalid wordmark setting');
  const name = sanitiseName(request.name);
  let snapshot;
  let row;
  for (const candidateYear of year === undefined ? [...registry.catalog.years].reverse() : [year]) {
    snapshot = await registry.loadYear(candidateYear);
    row = snapshot.trees.find(item => item[0] === gisid);
    if (row) break;
  }
  if (!row) throw Error(`Tree ${gisid} was not found in registry version ${registry.version}`);
  const tree = describeTree(row, registry.catalog, genera ?? await registry.loadGenera());
  let near = null;
  if (street !== null) {
    if (!Number.isInteger(street) || street < 0 || street >= registry.catalog.streets.length) {
      throw Error('Invalid tree street');
    }
    const { onStreet, distanceM } = streetDistance(row, await registry.loadStreet(street));
    if (!onStreet && distanceM <= NEAR_LIMIT_M) near = { street: registry.catalog.streets[street][0], distanceM };
  }
  const state = { occasion, street, near, tree, year: snapshot.year, name, theme, language, leafAngle, showWordmark, date: registry.acquiredDate, version: registry.version };
  return { ...state, text: posterText(state), map: await loadTreeMap(registry, tree) };
}
