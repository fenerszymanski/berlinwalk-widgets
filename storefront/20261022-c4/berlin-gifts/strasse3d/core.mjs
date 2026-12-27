// Deine Straße in 3D / Your street in 3D: pure logic shared by the configurator, the print order and the tests (no DOM, no fetch).
// The print-details line is the whole order: map point, colour, marked house, lettering and the buyer's words. buildDetails writes it,
// parseDetails reads it back; the preview and the print are both made from what parseDetails returns.
import {BOUNDS, clean, detailsError, orderPoint, unsupported, utm33} from '../zuhause/core.mjs?v=berlin-gifts-20261224-v1';
export {addressLine, clean, fold, matchingStreets, orderPoint, searchStreets, splitQuery, streetLine, unsupported, utm33} from '../zuhause/core.mjs?v=berlin-gifts-20261224-v1';

// lines: longest text per line; at these lengths the letters stay at least 7.5 mm (em) high on the print.
export const LIMITS = Object.freeze({lines: Object.freeze([28, 34]), address: 80, details: 200});
export const FIELDS = Object.freeze({address: 'Address or place in Berlin', details: 'Print details (set by the map)'});
// Millimetres of the print (print program: build.py, label.py). 300 m of Berlin are 150 mm of plate.
export const MM = Object.freeze({scale: 0.5, plate: 150, thick: 3, side: 7, low: 25, rise: 3, round: 5, letter: 0.8, width: 164, height: 182, edge: 1.6});
// key in the order, colour name of the print program, screen colour, names
export const COLOURS = Object.freeze([
  ['orange', '#FF9016', 'Orange', 'Orange'], ['red', '#DE4343', 'Rot', 'Red'], ['blue', '#0078BF', 'Blau', 'Blue'],
  ['navy', '#042F56', 'Dunkelblau', 'Navy'], ['plum', '#950051', 'Pflaume', 'Plum'], ['charcoal', '#2A2A2C', 'Anthrazit', 'Charcoal'],
].map(Object.freeze));
export const FONTS = Object.freeze(['hand', 'classic', 'plain']);

// The address point (whole metres, EPSG:25833) as degrees with six decimals: fine enough that the print program gets exactly the same point back.
export function mapPoint([x, y]) {
  let {lat, lon} = orderPoint([x, y]);
  for (let i = 0; i < 4; i++) { const [u, v] = utm33(lat, lon); lat += (y - v) / 111250; lon += (x - u) / (111300 * Math.cos(lat * Math.PI / 180)); }
  return {lat: Number(lat.toFixed(6)), lon: Number(lon.toFixed(6))};
}

export function buildDetails(order) {
  const {lat, lon} = order;
  const parts = [`Map point ${Number(lat).toFixed(6)},${Number(lon).toFixed(6)}`, `K:${order.colour}`, `M:${order.mark ? 1 : 0}`, `F:${order.font}`];
  // Another house than the one at the address was tapped: its address point, in metres from the map point's address.
  if (order.mark && order.home && (order.home[0] || order.home[1])) parts.push(`H:${order.home[0]},${order.home[1]}`);
  const lines = (order.lines || []).map((line, i) => clean(line, LIMITS.lines[i]));
  if (lines[0]) parts.push(`T:${lines[0]}`);
  if (lines[1]) parts.push(`U:${lines[1]}`);
  if (order.lang === 'de') parts.push('Lang:de');
  let details = parts.join('//');
  if (details.length > LIMITS.details) throw detailsError('DETAILS_TOO_LONG');
  const ref = String(order.ref || '').replace(/[^a-z0-9._~:-]/gi, ''), room = LIMITS.details - details.length - '//Ref:'.length;
  if (ref && room >= 6) details += `//Ref:${ref.slice(0, room)}`;
  return details;
}

export function parseDetails(details) {
  if (typeof details !== 'string' || !details || details.length > LIMITS.details) throw detailsError('DETAILS_LENGTH');
  const [head, ...rest] = details.split('//');
  const point = /^Map point (-?\d{1,2}\.\d{6}),(-?\d{1,3}\.\d{6})$/.exec(head);
  if (!point) throw detailsError('DETAILS_MAP_POINT');
  const lat = Number(point[1]), lon = Number(point[2]);
  if (lat < BOUNDS.latMin || lat > BOUNDS.latMax || lon < BOUNDS.lonMin || lon > BOUNDS.lonMax) throw detailsError('DETAILS_OUTSIDE_BERLIN');
  const found = {};
  for (const part of rest) {
    const m = /^(K|M|F|H|T|U|Lang|Ref):(.*)$/.exec(part);
    if (!m || Object.hasOwn(found, m[1])) throw detailsError('DETAILS_FIELD');
    found[m[1]] = m[2];
  }
  if (!COLOURS.some(c => c[0] === found.K)) throw detailsError('DETAILS_COLOUR');
  if (found.M !== '0' && found.M !== '1') throw detailsError('DETAILS_MARK');
  if (!FONTS.includes(found.F)) throw detailsError('DETAILS_FONT');
  for (const [i, key] of ["T", "U"].entries()) if (found[key] !== undefined && (!found[key] || found[key] !== clean(found[key], LIMITS.lines[i]))) throw detailsError('DETAILS_TEXT');
  let home = [0, 0];
  if (found.H !== undefined) {
    const h = /^(-?\d{1,3}),(-?\d{1,3})$/.exec(found.H);
    if (!h || found.M !== '1' || Math.abs(h[1]) > 150 || Math.abs(h[2]) > 150) throw detailsError('DETAILS_HOME');
    home = [Number(h[1]), Number(h[2])];
  }
  if (found.Lang !== undefined && found.Lang !== 'de') throw detailsError('DETAILS_LANG');
  return {lat, lon, xy: utm33(lat, lon).map(Math.round), colour: found.K, mark: found.M === '1', font: found.F, home, lines: [found.T || '', found.U || ''], lang: found.Lang === 'de' ? 'de' : 'en', ref: found.Ref || ''};
}

// A line the print can carry: only characters of the chosen lettering.
export const badLetters = (line, ranges) => unsupported(line, ranges);
