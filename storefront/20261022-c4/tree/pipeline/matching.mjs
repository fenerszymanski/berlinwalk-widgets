const TIE_METERS = 25;
const COL = Object.freeze({
  id: 0, x: 1, y: 2, district: 3, street: 4, place: 5, number: 6, genus: 7,
  speciesDe: 8, speciesLatin: 9, height: 10, girth: 11, crown: 12, park: 13, shore: 14,
});

function normalise(value) {
  return value.toLowerCase().replace(/ß/g, 'ss').normalize('NFKD').replace(/\p{M}/gu, '')
    .replace(/[^a-z0-9]+/g, ' ').trim();
}

export function streetSearch(catalog) {
  const entries = catalog.streets.map(([name, districtId, total], id) => {
    const district = catalog.districts[districtId];
    return { id, name, district, total, key: normalise(name), districtKey: normalise(district) };
  });
  return (input, limit = 8) => {
    const key = normalise(input);
    if (key.length < 2) return [];
    const words = key.split(' ');
    const ranked = [[], [], []];
    for (const entry of entries) {
      if (entry.key.startsWith(key)) ranked[0].push(entry);
      else if (entry.key.includes(key)) ranked[1].push(entry);
      else if (words.every(word => entry.key.includes(word) || entry.districtKey.includes(word))
        && words.some(word => entry.key.includes(word))) ranked[2].push(entry);
    }
    return ranked.flat().slice(0, limit).map(({ id, name, district, total }) => ({ id, name, district, total }));
  };
}

function buildTree(points, axis = 0) {
  if (!points.length) return null;
  const next = 1 - axis;
  points.sort((a, b) => a[axis] - b[axis] || a[next] - b[next]);
  const mid = Math.floor(points.length / 2);
  return {
    point: points[mid], axis,
    left: buildTree(points.slice(0, mid), next),
    right: buildTree(points.slice(mid + 1), next),
  };
}

export function streetReference(catalog, id, points) {
  const entry = catalog.streets[id];
  if (!entry || !points.length || points.length !== entry[2]) throw Error('Incomplete street reference');
  return { id, total: entry[2], tree: buildTree([...points]) };
}

export function closestDistance(point, node, best = Infinity) {
  if (!node) return best;
  const dx = point[0] - node.point[0];
  const dy = point[1] - node.point[1];
  const split = node.axis === 0 ? dx : dy;
  const near = split < 0 ? node.left : node.right;
  const far = split < 0 ? node.right : node.left;
  const improved = closestDistance(point, near, Math.min(best, dx * dx + dy * dy));
  return split * split < improved ? closestDistance(point, far, improved) : improved;
}

export function streetDistance(row, street) {
  const onStreet = row[COL.street] === street.id;
  const distanceM = onStreet ? 0 : Math.sqrt(closestDistance([row[COL.x], row[COL.y]], street.tree));
  return { onStreet, distanceM };
}

function byPriority(a, b) {
  const left = a.row;
  const right = b.row;
  const scenic = row => Number(Boolean(row[COL.park] || row[COL.shore]));
  const addressed = row => Number(!row[COL.park] && /[0-9]/.test(row[COL.number] ?? ''));
  return scenic(right) - scenic(left)
    || addressed(right) - addressed(left)
    || (right[COL.height] ?? 0) - (left[COL.height] ?? 0)
    || (left[COL.id] < right[COL.id] ? -1 : Number(left[COL.id] > right[COL.id]));
}

function byDistanceWithTies(matches) {
  matches.sort((a, b) => a.distanceM - b.distanceM);
  const ordered = [];
  for (let start = 0; start < matches.length;) {
    let end = start + 1;
    const threshold = matches[start].distanceM + TIE_METERS;
    while (end < matches.length && matches[end].distanceM <= threshold) end += 1;
    ordered.push(...matches.slice(start, end).sort(byPriority));
    start = end;
  }
  return ordered;
}

export function rankTrees(snapshot, { street = null, district = null, exactDistance = false } = {}) {
  const { year, trees } = snapshot;
  if (!Number.isInteger(year) || !Array.isArray(trees)) throw Error('Invalid planting year data');
  if (street != null && district != null) throw Error('Select one search area');
  if (district != null && (!Number.isInteger(district) || district < 0)) throw Error('Invalid district');
  const onStreet = [];
  const other = [];
  for (const row of trees) {
    if (district != null && row[COL.district] !== district) continue;
    const distance = street ? streetDistance(row, street) : { onStreet: false, distanceM: null };
    (distance.onStreet ? onStreet : other).push({ row, ...distance });
  }
  const byExactDistance = (a, b) => a.distanceM - b.distanceM || byPriority(a, b);
  const matches = street
    ? onStreet.sort(byPriority).concat(exactDistance ? other.sort(byExactDistance) : byDistanceWithTies(other))
    : other.sort(byPriority);
  return {
    year, berlinCount: trees.length, streetCount: street?.total ?? null,
    streetYearCount: street ? onStreet.length : null,
    nearestDistanceM: street ? (onStreet.length ? 0 : other[0]?.distanceM ?? null) : null,
    approximateYear: year < 2000 && year % 5 === 0,
    suggestBerlin: district != null && !matches.length && trees.length > 0,
    matches,
  };
}

export function describeTree(row, catalog, genera) {
  const street = catalog.streets[row[COL.street]]?.[0] ?? null;
  return {
    gisid: row[COL.id], x: row[COL.x], y: row[COL.y],
    district: catalog.districts[row[COL.district]] ?? null,
    street, place: street ?? row[COL.place], number: row[COL.number],
    genus: genera[row[COL.genus]] ?? null,
    speciesDe: row[COL.speciesDe], speciesLatin: row[COL.speciesLatin],
    heightM: row[COL.height], girthCm: row[COL.girth], crownM: row[COL.crown],
    park: Boolean(row[COL.park]), shore: Boolean(row[COL.shore]),
  };
}
