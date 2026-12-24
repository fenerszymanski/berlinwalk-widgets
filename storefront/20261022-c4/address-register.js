// Exact house numbers from Berlin's official address register (Geoportal Berlin, WFS adressen_berlin, open data, CORS open). 24 Dec 2026.
// Photon knows streets and names but often drops the house number ("Karl-Marx-Straße 12" gave the bare street, 1.4 km off), and a station or a shop came first.
// The register is asked only when a house number is typed; it gets the street name and the number, nothing else. No answer within 3.5 s: the search goes on without it.
const WFS = 'https://gdi.berlin.de/services/wfs/adressen_berlin', LAYER = 'adressen_berlin:adressen_berlin';
export const norm = s => String(s || '').normalize('NFC').toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').replace(/str(?:\.|(?=\s|$))/g, 'strasse').replace(/[^a-z0-9]/g, '');
// Streets that lost their East Berlin name: used only when the register holds no street of the typed name.
export const RENAMED = Object.freeze({
  dimitroffstrasse: ['Dimitroffstraße', 'Danziger Straße'],
  wilhelmpieckstrasse: ['Wilhelm-Pieck-Straße', 'Torstraße'],
  klementgottwaldallee: ['Klement-Gottwald-Allee', 'Berliner Allee'],
});
const STREET_WORD = /^(strasse|platz|allee|weg|damm|ufer|ring|chaussee|steig|promenade|zeile|pfad|gasse)/;
const TOWNS = /(?:^|[\s,])(potsdam|teltow|kleinmachnow|stahnsdorf|falkensee|hennigsdorf|oranienburg|bernau|erkner|strausberg|schönefeld|ludwigsfelde|königs wusterhausen|cottbus|magdeburg|rostock|hamburg|bremen|hannover|leipzig|dresden|münchen|köln|düsseldorf|frankfurt|stuttgart|nürnberg|dortmund)$/i;
// "Gneisenaustraße10a" and "Karl Marx Str12": the missing space before the number is put back, for this parser and for the open street search.
export const spaced = q => String(q || '').normalize('NFC').replace(/(\p{L}{3,}\.?)(\d{1,3}(?:\s?[a-z])?)(?![\p{L}\d])/giu, '$1 $2');
// "Gneisenaustr. 10a, 10961 Berlin" -> {street: 'Gneisenaustr', number: 10, suffix: 'A', plz: '10961', rest: ''}; null without a street and a number.
export function parseAddress(q) {
  let t = spaced(q).replace(/\s+/g, ' ').replace(/[\s.,;]+$/, '').trim();
  const plz = t.match(/(?<!\d)1[0-4]\d{3}(?!\d)/)?.[0] || '';
  t = t.replace(/(?<!\d)\d{5}(?!\d)/g, ' ').replace(/(^|[\s,])berlin(?=$|[\s,])/gi, '$1').replace(/\s+/g, ' ').replace(/^[\s,]+|[\s,]+$/g, '');
  for (const m of t.matchAll(/(?<![\d\p{L}])(\d{1,3})(?:\s?([a-z]))?(?![\p{L}\d.])/giu)) {
    const before = t.slice(0, m.index).replace(/[\s,.-]+$/, ''), parts = before.split(/\s*,\s*/), street = parts.pop();
    if ((street.match(/\p{L}/gu) || []).length < 3) continue;
    const after = t.slice(m.index + m[0].length).replace(/^\s*[-–/]\s*\d+\s*[a-z]?(?!\p{L})/iu, '').replace(/[\s,]+/g, ' ').trim();
    return {street, number: Number(m[1]), suffix: (m[2] || '').toUpperCase(), plz, rest: [...parts, after].filter(Boolean).join(' ')};
  }
  return null;
}
// A postcode outside Berlin or another town at the end ("Brandenburger Straße 10, Potsdam"). "Potsdamer Straße" stays a Berlin street.
export function outsideBerlin(q) {
  const t = String(q || '').normalize('NFC').replace(/[\s.,;]+$/, '');
  if (/berlin(?!er)/i.test(t)) return false;
  const codes = t.match(/(?<!\d)\d{5}(?!\d)/g) || [];
  return codes.some(c => !/^1[0-4]/.test(c) || Number(c) > 14199) || TOWNS.test(t);
}
export const renamed = q => { const p = parseAddress(q), hit = RENAMED[norm(p ? p.street : q)]; return hit ? {from: hit[0], to: hit[1], query: p ? `${hit[1]} ${p.number}${p.suffix.toLowerCase()}` : hit[1]} : null; };
const like = street => street.toLowerCase().replace(/str\.?$/, 'str%').replace(/ä|ö|ü|ae|oe|ue|ß|ss/g, '%').replace(/[^a-z0-9%]+/g, '%').replace(/%+/g, '%').replace(/%$/, '') + '%';
async function ask(filter, signal) {
  const stopper = new AbortController(), stop = () => stopper.abort(), slow = setTimeout(stop, 3500);
  signal?.addEventListener('abort', stop);
  try {
    const params = new URLSearchParams({service: 'WFS', version: '2.0.0', request: 'GetFeature', typeNames: LAYER, outputFormat: 'application/json', srsName: 'EPSG:4326', count: '400', propertyName: 'hnr,hnr_zusatz,str_name,plz,bez_name,ort_name,geom', cql_filter: filter});
    const response = await fetch(`${WFS}?${params}`, {signal: stopper.signal, referrerPolicy: 'no-referrer'});
    return response.ok ? (await response.json()).features || [] : [];
  } catch { return []; } finally { clearTimeout(slow); signal?.removeEventListener('abort', stop); }
}
const quote = s => `'${s.replace(/'/g, "''")}'`;
const toRow = f => { const p = f.properties; return {lat: f.geometry.coordinates[1], lon: f.geometry.coordinates[0], name: '', city: 'Berlin', osm: ['place', 'house'], register: true, bezirk: p.bez_name || '', address: {road: p.str_name, house_number: `${p.hnr}${p.hnr_zusatz || ''}`, postcode: p.plz || '', suburb: p.ort_name || '', square: ''}, hnr: p.hnr, zusatz: p.hnr_zusatz || ''}; };
// One row per street and district: the typed letter first, then the number without a letter, then the first letter.
export function pickRows(features, typed, {near = false} = {}) {
  const want = norm(typed.street), all = features.filter(f => f?.geometry?.coordinates && f.properties?.str_name).map(toRow);
  const exact = all.filter(r => norm(r.address.road) === want), rows = exact.length ? exact : all.filter(r => want.length >= 4 && norm(r.address.road).startsWith(want) && STREET_WORD.test(norm(r.address.road).slice(want.length)));
  const cost = r => (near ? Math.abs(r.hnr - typed.number) * 10 + ((r.hnr - typed.number) % 2 ? 25 : 0) : 0) + (r.zusatz === typed.suffix ? 0 : r.zusatz === '' ? 1 : 2 + r.zusatz.charCodeAt(0) / 200);
  const best = new Map();
  for (const r of rows) { const key = r.address.road + '|' + r.address.suburb, had = best.get(key); if (!had || cost(r) < cost(had)) best.set(key, r); }
  const area = norm(typed.rest), fits = r => (typed.plz && r.address.postcode === typed.plz ? 4 : 0) + (!area ? 0 : norm(r.address.suburb) === area ? 2 : norm(r.address.suburb).includes(area) || norm(r.bezirk).includes(area) || area.includes(norm(r.address.suburb)) ? 1 : 0);
  const list = [...best.values()].sort((a, b) => fits(b) - fits(a) || cost(a) - cost(b) || a.address.suburb.localeCompare(b.address.suburb, 'de'));
  const top = list.length ? fits(list[0]) : 0;   // a typed postcode or district leaves only the rows that match it ("Pankow" is a district and a borough: both stay)
  return top ? list.filter(r => fits(r) >= (top >= 4 ? 4 : 1)) : list;
}
const byStreet = async (typed, signal, near) => pickRows(await ask(`strToLowerCase(str_name) LIKE ${quote(like(typed.street))} AND ${near ? `hnr BETWEEN ${Math.max(1, typed.number - 14)} AND ${typed.number + 14}` : `hnr=${typed.number}`}`, signal), typed, {near});
// Letters that differ between two street names (Levenshtein), 9 when they are not alike. "Bergmanstrasse" / "Bergmannstraße" = 1.
const distance = (a, b) => { a = norm(a); b = norm(b); if (Math.abs(a.length - b.length) > 2 || a.slice(0, 2) !== b.slice(0, 2)) return 9; let row = Array.from({length: b.length + 1}, (_, i) => i); for (let i = 1; i <= a.length; i++) { const next = [i]; for (let j = 1; j <= b.length; j++) next[j] = Math.min(next[j - 1] + 1, row[j] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); row = next; } return row[b.length]; };
const alike = (a, b) => distance(a, b) <= (norm(b).length < 12 ? 1 : 2);
// A typing mistake or a missing umlaut ("Schonhauser"): every street with this number that starts alike, the closest name wins.
const likelyStreet = async (typed, signal) => {
  const start = typed.street.toLowerCase().replace(/[^a-zäöüß]/g, '').slice(0, 3).replace(/[aouäöüß]/g, '_'); if (start.length < 3) return '';
  const names = [...new Set((await ask(`strToLowerCase(str_name) LIKE ${quote(start + '%')} AND hnr=${typed.number}`, signal)).map(f => f.properties?.str_name).filter(n => n && alike(n, typed.street)))];
  return names.sort((a, b) => distance(a, typed.street) - distance(b, typed.street))[0] || '';
};
// `photonRows` is a promise: its street names help with a typing mistake ("Bergmanstrasse 5"). Returns the rows to show and what to say about them.
export async function findHouse(q, photonRows, signal) {
  const typed = parseAddress(q); if (!typed) return {rows: await photonRows, kind: ''};
  const old = renamed(q), number = `${typed.number}${typed.suffix.toLowerCase()}`;
  let rows = await byStreet(typed, signal, false), kind = 'house', from = null, street = typed.street;
  if (!rows.length && old) { street = old.to; rows = await byStreet({...typed, street}, signal, false); from = old; }
  const others = rows.length ? [] : await photonRows;
  if (!rows.length && !from) {
    const road = others.map(r => r.address?.road).find(r => r && norm(r) !== norm(typed.street) && alike(r, typed.street)) || (others.some(r => norm(r.address?.road) === norm(typed.street)) ? '' : await likelyStreet(typed, signal));
    if (road) { street = road; rows = await byStreet({...typed, street}, signal, false); }
  }
  if (rows.length) return {rows, kind: rows.length > 1 ? 'many' : kind, number, old: from};
  const near = (await byStreet({...typed, street}, signal, true)).slice(0, 4).map(r => ({...r, near: true}));
  if (near.length) return {rows: [...near, ...others.filter(r => !r.address?.house_number || !near.some(n => norm(n.address.road) === norm(r.address.road)))].slice(0, 5), kind: 'near', number, old: from};
  const same = r => norm(r.address?.house_number) === norm(number);
  return {rows: [...others.filter(r => same(r) && !r.name), ...others.filter(r => same(r) && r.name), ...others.filter(r => !same(r))], kind: others.some(same) ? 'house' : 'none', number, old: from};
}
// The last fallback (Nominatim) answered after the register and Photon had not: the typed house may be in its rows.
export function withFallback(found, rows) {
  const same = r => found?.number && norm(r.address?.house_number) === norm(found.number);
  return rows.some(same) ? {rows: [...rows.filter(same), ...rows.filter(r => !same(r))], found: {...found, kind: 'house'}} : {rows, found};
}
export function houseNote(found) {
  const {rows = [], kind, number, old} = found || {};
  if (!rows.length) return '';
  if (kind === 'near') return `Number ${number} is not in today's address register. Tap the nearest one, then tap the photo to move the cross:`;
  if (kind === 'many') return 'Berlin has this street more than once. Tap your district:';
  if (old && kind === 'house') return `${old.from} is called ${old.to} today. Tap your place:`;
  if (kind === 'none') return 'I could not find that house number. Add the district or postcode, for example Berliner Straße 10, Pankow.';
  return '';
}
