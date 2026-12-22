// Unser Zuhause: pure logic shared by the configurator, the print renderer and the tests (no DOM, no fetch).
// The print-details line is the whole order: map point, style, scale and the buyer's words. buildDetails writes it,
// parseDetails reads it back; the preview and the print are both drawn from what parseDetails returns.

export const LIMITS = Object.freeze({title: 28, subline: 40, names: 40, address: 80, details: 200});
export const FIELDS = Object.freeze({address: 'Address or place in Berlin', details: 'Print details (set by the map)'});
export const STYLES = Object.freeze({
  A: Object.freeze({min: 5000, max: 22000, step: 100, scale: 14400}),
  B: Object.freeze({min: 700, max: 1800, step: 20, scale: 1540}),
});
// The map point of an order must lie in this frame around Berlin.
export const BOUNDS = Object.freeze({latMin: 52.33, latMax: 52.69, lonMin: 13.07, lonMax: 13.77});

export function utm33(lat, lon) {
  const k = 0.9996, a = 6378137.0, f = 1 / 298.257222101, e = f * (2 - f), ep = e / (1 - e);
  const latitude = lat * Math.PI / 180, diff = (lon - 15) * Math.PI / 180;
  const sin = Math.sin(latitude), cos = Math.cos(latitude), tan = Math.tan(latitude);
  const n = a / Math.sqrt(1 - e * sin ** 2), t = tan ** 2, c = ep * cos ** 2, d = cos * diff;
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

export function geographic(x, y) {
  let lat = 52.52, lon = 13.40;
  for (let i = 0; i < 5; i += 1) {
    const [px, py] = utm33(lat, lon);
    lat += (y - py) / 111320;
    lon += (x - px) / (111320 * Math.cos(lat * Math.PI / 180));
  }
  return {lat, lon};
}

// The preview draws from the same 5-decimal point the order carries, so a building picked in the preview is the one printed.
export function orderPoint(xy) {
  const {lat, lon} = geographic(xy[0], xy[1]);
  const la = Number(lat.toFixed(5)), lo = Number(lon.toFixed(5));
  return {lat: la, lon: lo, xy: utm33(la, lo)};
}

// Buyer text: no control characters, no <>, no separators of the details line ("//" and "|"), no slash at either end.
export function clean(value, max = Infinity) {
  let text = String(value ?? '')
    .normalize('NFC')
    .replace(/[\u0000-\u001f\u007f-\u009f\u2028\u2029]+/g, ' ')
    .replace(/[<>]/g, '')
    .replace(/\|/g, '/')
    .replace(/\s+/g, ' ')
    .replace(/\/(?:\s*\/)+/g, '/')
    .replace(/^[\s/]+|[\s/]+$/g, '');
  if (text.length > max) {
    let cut = text.slice(0, max);
    if (/[\ud800-\udbff]$/.test(cut)) cut = cut.slice(0, -1);
    text = cut.replace(/[\s/]+$/g, '');
  }
  return text;
}

// ranges: [[from, to], ...] of code points both poster fonts can draw. Uppercase forms are checked too (names and titles
// are set in capitals).
export function unsupported(value, ranges) {
  const has = code => ranges.some(([a, b]) => code >= a && code <= b);
  const bad = [];
  for (const char of String(value ?? '').normalize('NFC')) {
    const forms = char + char.toLocaleUpperCase('de-DE') + char.toLocaleUpperCase('en-GB');
    if (![...forms].every(c => has(c.codePointAt(0))) && !bad.includes(char)) bad.push(char);
  }
  return bad;
}

export function detailsError(code) {
  const error = Error(code);
  error.code = code;
  return error;
}

export function buildDetails(order) {
  const style = order.style === 'B' ? 'B' : 'A';
  const {lat, lon} = order;
  const parts = [`Map point ${Number(lat).toFixed(5)},${Number(lon).toFixed(5)}`, `S:${style}`, `Z:${Math.round(order.scale)}`, `C:${order.coords ? 1 : 0}`];
  const title = clean(order.title, LIMITS.title), subline = clean(order.subline, LIMITS.subline), names = clean(order.names, LIMITS.names);
  if (title) parts.push(`T:${title}`);
  if (subline) parts.push(`P:${subline}`);
  if (names) parts.push(`N:${names}`);
  if (order.month) parts.push(`D:${order.month}`);
  if (order.lang === 'de') parts.push('Lang:de');
  let details = parts.join('//');
  if (details.length > LIMITS.details) throw detailsError('DETAILS_TOO_LONG');
  // The source label is the only part that may be cut: it gives way to the buyer's words.
  const ref = String(order.ref || '').replace(/[^a-z0-9._~:-]/gi, '');
  const room = LIMITS.details - details.length - '//Ref:'.length;
  if (ref && room >= 6) details += `//Ref:${ref.slice(0, room)}`;
  return details;
}

export function parseDetails(details) {
  if (typeof details !== 'string' || !details || details.length > LIMITS.details) throw detailsError('DETAILS_LENGTH');
  const [head, ...rest] = details.split('//');
  const point = /^Map point (-?\d{1,2}\.\d{5}),(-?\d{1,3}\.\d{5})$/.exec(head);
  if (!point) throw detailsError('DETAILS_MAP_POINT');
  const lat = Number(point[1]), lon = Number(point[2]);
  if (lat < BOUNDS.latMin || lat > BOUNDS.latMax || lon < BOUNDS.lonMin || lon > BOUNDS.lonMax) throw detailsError('DETAILS_OUTSIDE_BERLIN');
  const found = {};
  for (const part of rest) {
    const m = /^(S|Z|C|T|P|N|D|Lang|Ref):(.*)$/.exec(part);
    if (!m || Object.hasOwn(found, m[1])) throw detailsError('DETAILS_FIELD');
    found[m[1]] = m[2];
  }
  const style = found.S;
  if (style !== 'A' && style !== 'B') throw detailsError('DETAILS_STYLE');
  const scale = Number(found.Z);
  if (!/^\d{3,5}$/.test(found.Z || '') || scale < STYLES[style].min || scale > STYLES[style].max) throw detailsError('DETAILS_SCALE');
  if (found.C !== '0' && found.C !== '1') throw detailsError('DETAILS_COORDS');
  for (const [key, field] of [['T', 'title'], ['P', 'subline'], ['N', 'names']]) {
    if (found[key] !== undefined && (!found[key] || found[key] !== clean(found[key], LIMITS[field]))) throw detailsError('DETAILS_TEXT');
  }
  if (!found.T) throw detailsError('DETAILS_TITLE');
  if (found.D !== undefined && !validMonth(found.D)) throw detailsError('DETAILS_MONTH');
  if (found.Lang !== undefined && found.Lang !== 'de') throw detailsError('DETAILS_LANG');
  return {lat, lon, style, scale, coords: found.C === '1', title: found.T, subline: found.P || '', names: found.N || '', month: found.D || '', lang: found.Lang === 'de' ? 'de' : 'en', ref: found.Ref || ''};
}

export const validMonth = value => /^(1[89]\d\d|20\d\d|2100)-(0[1-9]|1[0-2])$/.test(value);

const MONTHS = {
  de: ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'],
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
};
export function sinceLine(month, lang) {
  if (!validMonth(month)) return '';
  const [year, m] = month.split('-');
  return (lang === 'de' ? 'Seit ' : 'Since ') + MONTHS[lang === 'de' ? 'de' : 'en'][Number(m) - 1] + ' ' + year;
}

export const mapHeight = style => (style === 'B' ? 1000 : 1028);

// Ground box of the map in EPSG:25833, computed from the map point alone: the order line is enough to redraw it.
export function viewBox(style, xy, scale) {
  const w = scale, h = w * mapHeight(style) / 900;
  const x = xy[0] + (style === 'B' ? w * 0.157 : -w * 0.084);
  const y = xy[1] + (style === 'B' ? 12 : w * 0.147);
  return [x - w / 2, y - h / 2, x + w / 2, y + h / 2];
}

export function inRing([x, y], ring) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [a, b] = ring[i], [c, d] = ring[j];
    if ((b > y) !== (d > y) && x < (c - a) * (y - b) / (d - b) + a) inside = !inside;
  }
  return inside;
}
export const inPolygon = (point, polygon) => inRing(point, polygon[0]) && !polygon.slice(1).some(ring => inRing(point, ring));

// Street names and house numbers are matched without accents, case, punctuation or the long form of "Straße".
export const fold = value => String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  .replace(/ß/g, 'ss').replace(/strasse/g, 'str').replace(/[^a-z0-9]/g, '');

export function splitQuery(value) {
  const raw = String(value ?? '').trim().replace(/,?\s+Berlin$/i, '');
  const zip = raw.match(/\b1\d{4}\b/)?.[0] || '';
  return {zip, q: fold(zip ? raw.replace(zip, '') : raw)};
}

// rows: [[street, zip, hood, district, [[number, x, y], ...]], ...] of one first letter.
export function searchStreets(rows, value, limit = 12) {
  const {zip, q} = splitQuery(value);
  if (q.length < 2) return [];
  const found = [];
  for (const row of rows) {
    if (zip && zip !== row[1]) continue;
    const key = fold(row[0]);
    const number = q.startsWith(key) ? q.slice(key.length) : '';
    if (!key.includes(q) && !number) continue;
    let matches = row[4].filter(n => !number || fold(n[0]).startsWith(number));
    if (number) matches = matches.slice().sort((x, y) => Number(fold(y[0]) === number) - Number(fold(x[0]) === number));
    for (const n of matches.slice(0, limit)) found.push([number && fold(n[0]) === number ? 0 : number ? 1 : key === q ? 2 : key.startsWith(q) ? 3 : 4, row, n]);
  }
  found.sort((a, b) => a[0] - b[0] || String(a[2][0]).localeCompare(String(b[2][0]), 'de', {numeric: true}));
  return found.slice(0, limit).map(([, row, n]) => ({
    street: row[0], zip: row[1], area: row[2], district: row[3], number: n[0] && n[0] !== 'None' ? n[0] : '', xy: [n[1], n[2]],
  }));
}

// Streets for a query that has no house number yet, one row per street and neighbourhood.
export function matchingStreets(rows, value, limit = 8) {
  const {zip, q} = splitQuery(value);
  if (q.length < 2) return [];
  const found = new Map();
  for (const [street, code, area, district] of rows) {
    const key = fold(street), id = street + '|' + area;
    if ((zip && zip !== code) || !key.includes(q) || found.has(id)) continue;
    found.set(id, {rank: key === q ? 0 : key.startsWith(q) ? 1 : 2, street, zip: code, area, district});
  }
  return [...found.values()].sort((a, b) => a.rank - b.rank || a.street.localeCompare(b.street, 'de', {numeric: true}) || a.area.localeCompare(b.area, 'de'))
    .slice(0, limit).map(({rank, ...row}) => row);
}

export const streetLine = a => a.street + (a.number ? ' ' + a.number : '');
export const addressLine = a => clean(`${streetLine(a)}, ${a.zip} Berlin`, LIMITS.address);

// Default words per style and print language. They apply until the buyer types their own, so they must hold for every buyer
// (22 Dec 2026: the Kiez line said "Our first home in Berlin", which is wrong for most).
export function defaultText(style, lang, address) {
  const de = lang === 'de';
  if (style === 'B') {
    const kiez = address.street === 'Herrfurthplatz' ? 'Schillerkiez' : address.area;
    return {title: clean(kiez, LIMITS.title), subline: de ? 'Unser Zuhause in Berlin' : 'Our Home in Berlin'};
  }
  const full = `${address.street} · Berlin-${address.area}`;
  return {title: de ? 'Unser Zuhause' : 'Our Home', subline: clean(full.length <= LIMITS.subline ? full : `Berlin-${address.area}`, LIMITS.subline)};
}
