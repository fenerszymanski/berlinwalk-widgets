import {HOMES_CONFIG,encodeHomes,decodeHomes} from './homes-encoding.js';
import {mountHomes,countChoice,isHomes,homesReady} from './homes-configurator.js?v=ys-ad-20261224-v6';
import {loadAerialPhoto,loadAerialImage,boxFromWmsUrl} from './aerial-source.js';
import {findHouse, houseNote, outsideBerlin, renamed, spaced, withFallback, parseAddress, norm as streetNorm} from './address-register.js?v=ys-ad-20261224-v6';   // 24 Dec 2026: exact house numbers from Berlin's address register
import {mountCopyRow, copyAmounts, toCents, money, COPY_OFF} from './one-more-copy.js?v=cart-discount-20261220-v1';   // "one more copy" row under the saving line (19 Dec 2026, local candidate)
export {HOMES_CONFIG,decodeHomes};
// Design "Atlas (like 1979)" on this page (7 Dec 2026): the 1979 sheet (V4 Atlas) with the 1928 photo, the four Atlas colours (Mist default). The Atlas palette file is the 1979 one; it is started first so both load at once.
// A missing or unreadable file turns the second design off (ATLAS_OPTIONS = null); the 1928 sheet never depends on it.
const ATLAS_LOAD = fetch(new URL('./print-options-1979.json', import.meta.url)).then(r => (r.ok ? r.json() : null)).catch(() => null);
// Palette file is byte-identical to generator/print-options.json; no independent CSS colour approximation.
export const PRINT_OPTIONS = await fetch(new URL('./print-options.json', import.meta.url)).then(r => {if(!r.ok)throw Error('PRINT_OPTIONS_UNAVAILABLE');return r.json();});
export const ysLayout = state => Object.hasOwn(PRINT_OPTIONS.layouts,state.layout) ? state.layout : 'then-now';
export const ATLAS_OPTIONS = await ATLAS_LOAD.then(o => (o && o.layouts && o.themes && o.themes.mist ? o : null));
// state.design is 'atlas' or absent (= the 1928 design). Colours are per design; a colour of the other design maps to its twin (sepia/mist, bw/white, cream/linen, blue and dark/navy, and back).
export const ATLAS_COLOURS_28 = Object.freeze(['mist', 'white', 'linen', 'navy']);
const ATLAS_TWIN_28 = Object.freeze({sepia: 'mist', bw: 'white', cream: 'linen', blue: 'navy', dark: 'navy'});
const CLASSIC_TWIN_28 = Object.freeze({mist: 'sepia', white: 'bw', linen: 'cream', navy: 'dark'});
export const resolveAtlasColour28 = value => { const key = String(value || '').trim().toLowerCase(); return ATLAS_COLOURS_28.includes(key) ? key : ATLAS_TWIN_28[key] || 'mist'; };
export const resolveClassicColour28 = value => { const key = String(value || '').trim().toLowerCase(); return Object.hasOwn(PRINT_OPTIONS.themes, key) ? key : CLASSIC_TWIN_28[key] || 'sepia'; };
export const ysDesign = state => (state?.design === 'atlas' && ATLAS_OPTIONS && !isHomes(state) ? 'atlas' : 'classic');
export const ysThemes = state => (ysDesign(state) === 'atlas' ? ATLAS_OPTIONS : PRINT_OPTIONS).themes;
export const ysColour = state => (ysDesign(state) === 'atlas' ? resolveAtlasColour28(state.colour) : Object.hasOwn(PRINT_OPTIONS.themes,state.colour) ? state.colour : 'sepia');
export const optionNames = (state, german = false) => ({layout:PRINT_OPTIONS.layouts[ysLayout(state)], colour:ysThemes(state)[ysColour(state)].name, ...(ysDesign(state) === 'atlas' ? {design: german ? 'Atlas (wie 1979)' : 'Atlas (like 1979)'} : {})});
export function parsePrintDetails(value) {
  const point=/Map point\s*(-?[0-9.]+)\s*,\s*(-?[0-9.]+)/.exec(value || '');
  const fields=Object.fromEntries([...String(value||'').matchAll(/(?:^|\/\/|\|)\s*(Title|Area|Line|Ref|Layout|Colour|Design):\s*(.*?)(?=\s*(?:\/\/|\|)|$)/gi)].map(m=>[m[1].toLowerCase(),m[2].trim()]));
  return point && fields.title && fields.area ? {...fields,lat:Number(point[1]),lon:Number(point[2])} : null;
}
// Same Pillow L conversion, 1% autocontrast LUT and three-stop palette as the print.
export function gradePixels(source, theme, archive) {
  const out=new Uint8ClampedArray(source.length), grey=new Uint8Array(source.length/4), hist=new Uint32Array(256);
  if(archive) {
    for(let i=0;i<grey.length;i++){const p=i*4;grey[i]=(19595*source[p]+38470*source[p+1]+7471*source[p+2]+32768)>>16;hist[grey[i]]++;}
    let lo=0,hi=255,cut=Math.floor(grey.length/100),n=cut;
    while(lo<255 && n>=hist[lo])n-=hist[lo++];n=cut;
    while(hi>0 && n>=hist[hi])n-=hist[hi--];
    const lut=Array.from({length:256},(_,g)=>hi<=lo?g:Math.max(0,Math.min(255,Math.floor((g-lo)*255/(hi-lo)))));
    for(let i=0;i<grey.length;i++){const v=lut[grey[i]],p=i*4;for(let c=0;c<3;c++)out[p+c]=v<127?theme.black[c]+Math.floor(v*(theme.mid[c]-theme.black[c])/127):theme.mid[c]+Math.floor((v-127)*(theme.white[c]-theme.mid[c])/128);out[p+3]=255;}
  } else {
    for(let p=0;p<source.length;p+=4){const lum=.299*source[p]+.587*source[p+1]+.114*source[p+2];for(let c=0;c<3;c++){const v=lum+(source[p+c]-lum)*theme.sat;out[p+c]=Math.floor(theme.lo[c]+(theme.hi[c]-theme.lo[c])*v/255+.5);}out[p+3]=255;}
  }
  return out;
}
// "Your Berlin Street in 1928" configurator (store product only). Geometry is identical to
// content/products/your-street-1928/SPEC.md and generator/make_print.py, layout "A6 white" (utm33).
// Pure browser code: Photon geocoding with Nominatim as fallback (Berlin only), two WMS GetMap <img> previews (1928 above, today below,
// the same ground at the same scale), tap-to-move ring.
export const YS_PRODUCT_ID = '8aaf5412-7f21-42c7-acfb-85dd8417d68c';
export const YS_FIELDS = Object.freeze({
  address: 'Address or place in Berlin',
  details: 'Print details (set by the map)',
});
// Wix allows two custom text fields per product here, so map point, title, area and the personal line share the second one.
export const YS_LIMITS = Object.freeze({address: 80, details: 200, title: 24, area: 30, line: 40});
// Layout "A6 white" (24 Oct 2026) on make_print.py's 1800 x 2400 design grid: two photos of 1400 x 746 units at x = 200 (y = 200 and 1046, placed in storefront.css),
// both showing the identical ground box, 368 m wide and 196.09 m tall (3.8043 units per metre), centred on the buyer's point. Ring: 26 m outer radius, stroke inside it.
const GRID = {w: 1800, h: 2400}, PHOTO = {w: 1400, h: 746};
const GROUND_W = 368, GROUND_H = GROUND_W * PHOTO.h / PHOTO.w, RING = 26, RING_STROKE = 8;
// The Atlas sheet (V4) cuts a different ground box: photos 1272 : 760 units, single photo 1564 tall, same 368 m width (the same numbers as the 1979 page).
const PHOTO_V4 = {w: 1272, h: 760, onlyH: 1564}, GROUND_H_V4 = GROUND_W * PHOTO_V4.h / PHOTO_V4.w, GROUND_ONLY_H_V4 = GROUND_W * PHOTO_V4.onlyH / PHOTO_V4.w;
const SCREEN_V4 = [720, Math.round(720 * PHOTO_V4.h / PHOTO_V4.w)], SCREEN_ONLY_H_V4 = Math.round(720 * PHOTO_V4.onlyH / PHOTO_V4.w);
const GRID_V4 = {tx: {coordN: 1901, coordE: 1941, title: 1949, area: 2040, line: 2116}};
const SCREEN_PX = [720, 384];   // WMS pixels per photo on screen, the 1400 : 746 shape (the print asks for 2756 x 1468). 720 since 24 Oct 2026
                                 // (Yusuf: protect the preview): sharp on a phone, about 80 dpi if a screenshot is printed at 30 x 40 cm
// Text block, baselines on the design grid, everything centred on x = 900. The two captions are letter-spaced (8 and 10 units); the generator centres the
// letters without the trailing space, SVG text-anchor includes it, so x moves right by half the spacing.
const TX = {cx: 900, cap1928: 990, capToday: 1836, title: 2011, area: 2083, coords: 2137, line: 2199, track1928: 8, trackToday: 10};
const WMS_1928 = 'https://gdi.berlin.de/services/wms/luftbild_1928_04', LAYER_1928 = 'c_luftbilder_1928_04_raster';
const WMS_TODAY = 'https://gdi.berlin.de/services/wms/truedop_2026', LAYER_TODAY = 'truedop_2026';
const BERLIN = {west: 13.0884, east: 13.7612, north: 52.6755, south: 52.3383};
const NOMINATIM = 'https://nominatim.openstreetmap.org/search';
// Photon (komoot, OpenStreetMap data) forgives typos ("fisherinsel") and is built for search-as-you-type; Nominatim is not.
const PHOTON = 'https://photon.komoot.io/api/';

// Photo loading lives in aerial-source.js since 10 Nov 2026: Geoportal first, then my own copy of the two layers, then
// slow retries with a plain message (bilingual through ys-de.js). Same arguments and the same first steps as before.
export {loadAerialPhoto};

export function utm33(lat, lon) {
  const a = 6378137.0, f = 1 / 298.257222101, e2 = f * (2 - f), k0 = 0.9996, lon0 = 15 * Math.PI / 180;
  const la = lat * Math.PI / 180, lo = lon * Math.PI / 180;
  const N = a / Math.sqrt(1 - e2 * Math.sin(la) ** 2), T = Math.tan(la) ** 2, ep2 = e2 / (1 - e2), C = ep2 * Math.cos(la) ** 2, A = Math.cos(la) * (lo - lon0);
  const M = a * ((1 - e2 / 4 - 3 * e2 ** 2 / 64 - 5 * e2 ** 3 / 256) * la - (3 * e2 / 8 + 3 * e2 ** 2 / 32 + 45 * e2 ** 3 / 1024) * Math.sin(2 * la)
    + (15 * e2 ** 2 / 256 + 45 * e2 ** 3 / 1024) * Math.sin(4 * la) - (35 * e2 ** 3 / 3072) * Math.sin(6 * la));
  const x = 500000 + k0 * N * (A + (1 - T + C) * A ** 3 / 6 + (5 - 18 * T + T * T + 72 * C - 58 * ep2) * A ** 5 / 120);
  const y = k0 * (M + N * Math.tan(la) * (A * A / 2 + (5 - T + 9 * C + 4 * C * C) * A ** 4 / 24 + (61 - 58 * T + T * T + 600 * C - 330 * ep2) * A ** 6 / 720));
  return [x, y];
}
// Inverse by Newton steps on the forward projection (metre offsets are tiny, three steps are exact to well under a millimetre).
export function fromUtm33(x, y, seed) {
  let [lat, lon] = seed;
  for (let i = 0; i < 4; i++) {
    const [cx, cy] = utm33(lat, lon);
    lat += (y - cy) / 111320;
    lon += (x - cx) / (111320 * Math.cos(lat * Math.PI / 180));
  }
  return [lat, lon];
}
export function wmsUrl(base, layer, cx, cy, w, h, pw, ph) {
  const bbox = [cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2].map(v => v.toFixed(2)).join(',');
  return `${base}?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&LAYERS=${layer}&STYLES=&CRS=EPSG%3A25833&BBOX=${bbox}&WIDTH=${pw}&HEIGHT=${ph}&FORMAT=image%2Fpng`;
}
// Both photos ask for the same BBOX and the same pixel size: only the layer differs.
export const url1928 = (lat, lon, only = false) => { const [x, y] = utm33(lat, lon); return wmsUrl(WMS_1928, LAYER_1928, x, y, GROUND_W, only ? GROUND_W * 1592 / 1400 : GROUND_H, SCREEN_PX[0], only ? Math.round(SCREEN_PX[0]*1592/1400) : SCREEN_PX[1]); };
export const urlToday = (lat, lon) => { const [x, y] = utm33(lat, lon); return wmsUrl(WMS_TODAY, LAYER_TODAY, x, y, GROUND_W, GROUND_H, SCREEN_PX[0], SCREEN_PX[1]); };
export const url1928Atlas = (lat, lon, only = false) => { const [x, y] = utm33(lat, lon); return wmsUrl(WMS_1928, LAYER_1928, x, y, GROUND_W, only ? GROUND_ONLY_H_V4 : GROUND_H_V4, SCREEN_V4[0], only ? SCREEN_ONLY_H_V4 : SCREEN_V4[1]); };
export const urlTodayAtlas = (lat, lon) => { const [x, y] = utm33(lat, lon); return wmsUrl(WMS_TODAY, LAYER_TODAY, x, y, GROUND_W, GROUND_H_V4, SCREEN_V4[0], SCREEN_V4[1]); };
export function movePointAtlas(lat, lon, fx, fy, only = false) {
  const [cx, cy] = utm33(lat, lon);
  return fromUtm33(cx + (fx - 0.5) * GROUND_W, cy + (0.5 - fy) * (only ? GROUND_ONLY_H_V4 : GROUND_H_V4), [lat, lon]).map(v => Math.round(v * 1e5) / 1e5);
}
// Pixel offset inside either displayed photo (fractions 0..1, origin top-left) to a new lat/lon. Both photos show the same ground box, so the maths is the same.
export function movePoint(lat, lon, fx, fy, only = false) {
  const [cx, cy] = utm33(lat, lon);
  return fromUtm33(cx + (fx - 0.5) * GROUND_W, cy + (0.5 - fy) * (only ? GROUND_W * 1592 / 1400 : GROUND_H), [lat, lon]).map(v => Math.round(v * 1e5) / 1e5);
}
// The line under the area on the print: the point to four decimals, like make_print.py. The cart carries the point to five decimals and the
// generator rounds that value, so round to five first (52.509849996 -> 52.50985 -> 52.5099 on the print, not 52.5098).
const r5 = v => Number(Number(v).toFixed(5));
export const coordsText = (lat, lon) => (Number.isFinite(lat) && Number.isFinite(lon) ? `${r5(lat).toFixed(4)}° N, ${r5(lon).toFixed(4)}° E` : '');
export const inBerlin = (lat, lon) => lat >= BERLIN.south && lat <= BERLIN.north && lon >= BERLIN.west && lon <= BERLIN.east;
// No control characters, no field separators; collapsed spaces.
export const clean = (value, max) => String(value ?? '').normalize('NFC').replace(/[\u0000-\u001f\u007f<>]/g, ' ').replace(/\/\/|\|/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
// Which name goes on the poster. A street or an address gives the street. A named landmark the buyer picked (station, square,
// park, church, memorial, attraction) keeps its own name when it fits the title, else the street it is on: the "Bernauer Straße"
// U-Bahn station sits on Brunnenstraße, "Alexanderplatz" station on Dircksenstraße. A shop, cafe or office gives its street
// (picking "Humana" at Oranienstraße 25 must not print HUMANA). Too long with no street: cut at a word boundary.
const LANDMARK_KEYS = new Set(['railway', 'public_transport', 'tourism', 'historic', 'leisure', 'place', 'natural', 'waterway', 'bridge', 'landuse']);
const LANDMARK_AMENITIES = new Set(['place_of_worship', 'townhall', 'theatre', 'arts_centre', 'library', 'university', 'college', 'school', 'hospital', 'fountain', 'bus_station', 'ferry_terminal', 'planetarium']);
const fitTitle = text => {
  const u = String(text || '').toUpperCase().trim();
  if (u.length <= YS_LIMITS.title) return u;
  const cut = u.slice(0, YS_LIMITS.title + 1).lastIndexOf(' ');
  return (cut >= 12 ? u.slice(0, cut) : u.slice(0, YS_LIMITS.title)).trim();
};
export function titleFrom(result) {
  const a = result?.address || {};
  const street = clean(a.road || a.pedestrian || a.footway || '', 80), name = clean(result?.name || '', 80);
  const [key, value] = result?.osm || [result?.category, result?.type];          // Photon rows carry osm, Nominatim rows category/type
  const landmark = Boolean(name) && name !== street && key !== 'highway' && (LANDMARK_KEYS.has(key) || (key === 'amenity' && LANDMARK_AMENITIES.has(value)));
  if (landmark && name.toUpperCase().length <= YS_LIMITS.title) return name.toUpperCase();
  return fitTitle(street || clean(a.square || '', 80) || name);
}
export function areaFrom(result) {
  const a = result?.address || {};
  const area = clean(a.suburb || a.city_district || a.borough || a.neighbourhood || '', 40);
  const line = area ? `${area}, Berlin` : 'Berlin';
  return line.length <= YS_LIMITS.area ? line : (area.slice(0, YS_LIMITS.area - 8).trim() + ', Berlin').slice(0, YS_LIMITS.area);
}
// Photon feature -> the Nominatim-like row the helpers above read. A street result names the road; a square, park or district keeps its name.
export function fromPhoton(feature) {
  const p = feature?.properties || {}, [lon, lat] = feature?.geometry?.coordinates || [];
  const isStreet = p.osm_key === 'highway' || p.type === 'street';
  const road = isStreet ? (p.name || p.street || '') : (p.street || '');
  return {lat: Number(lat), lon: Number(lon), name: p.name || '', city: p.city || '', osm: [p.osm_key || '', p.osm_value || ''],
    address: {road, house_number: p.housenumber || '', postcode: p.postcode || '', suburb: p.district || (p.type === 'district' ? p.name : ''), square: road ? '' : (p.name || '')}};
}
// Two lines for a suggestion: the place itself, then where it is.
export function placeLines(result) {
  const a = result?.address || {}, street = [a.road, a.house_number].filter(Boolean).join(' ');
  const main = clean(result?.name && result.name !== a.road ? result.name : (street || result?.name || result?.display_name), 70);
  const sub = clean([main === clean(street, 70) ? '' : street, a.postcode, a.suburb || a.city_district, 'Berlin'].filter(Boolean).join(', '), 90);
  return [main, sub];
}
export function addressLabel(result) {
  const a = result?.address || {};
  const street = [a.road || result?.name, a.house_number].filter(Boolean).join(' ');
  return clean([street, a.postcode, 'Berlin'].filter(Boolean).join(', '), YS_LIMITS.address) || clean(result?.display_name, YS_LIMITS.address);
}
const ADDRESS_LIST_URLS = {
  '1928': 'https://app.berlinwalk.com/api?route=ys1928-address-list',
  '1979': 'https://app.berlinwalk.com/api?route=ys1979-address-list',
};

function addressListFields(result) {
  const { road: street, house_number: houseNumber, postcode } = result?.address || {};
  if (!street || !/^\d{1,3}\s*[a-z]?$/i.test(houseNumber || '') || !/^1[0-4]\d{3}$/.test(postcode || '')) return null;
  return { street, houseNumber: String(houseNumber), postcode: String(postcode) };
}

export function exactAddressMatch(query, result) {
  const address = addressListFields(result);
  if (!address) return false;
  const normalise = value => value.normalize('NFC').toLowerCase().replace(/[,\s]+/g, '').replace(/ß/g, 'ss');
  const typed = normalise(query).replace(/berlin$/, '');
  const full = normalise(address.street + address.houseNumber);
  return typed === full || typed === full + address.postcode;
}

// The geocoder can return a building and several businesses at the same address.
export function singleSubmittedAddress(query, results) {
  let match = null;
  for (const result of results) {
    if (result.fixed || !exactAddressMatch(query, result)) continue;
    const { street, houseNumber, postcode } = addressListFields(result);
    const key = JSON.stringify([
      street.normalize('NFC').trim().replace(/\s+/g, ' ').toLowerCase(),
      houseNumber.replace(/\s+/g, '').toUpperCase(),
      postcode,
    ]);
    if (match && match.key !== key) return null;
    match ??= { key, result };
  }
  return match?.result ?? null;
}

export function submitAddressList(result, year = '1928') {
  const endpoint = ADDRESS_LIST_URLS[year];
  if (!endpoint) return;
  const address = addressListFields(result);
  if (!address) return;
  fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'omit',
    referrerPolicy: 'no-referrer',
    keepalive: true,
    body: JSON.stringify(address),
  }).catch(() => {});
}

export function addressListNoticeHtml(german) {
  const text = german
    ? 'Adressen nur für die Statistik, nie mit dir verknüpft.'
    : 'Addresses are kept for statistics only, never linked to you.';
  const policy = german ? '/de/privacy-policy' : '/privacy-policy';
  return `<p class="ys-address-list">${text} <a href="${policy}#ys1928-address-statistics">${german ? 'Datenschutz' : 'Privacy policy'}</a></p>`;
}

// ---- The search count badge, first element of the search form: how many addresses this page has had searched, and (once above 50) how many sheets were ordered (30 Nov 2026; first a quiet grey line, a pale green pill with a pin since the evening of 30 Nov) ----
// Yusuf, 30 Nov 2026: "ikisine de her yere koyalim", then a sold count in the same line. Both numbers come from ONE server answer, read once per document by
// storefront-element.js (ysSearchCountStart) behind the switch data/search-count.json:
//   GET https://app.berlinwalk.com/api/traffic-count?action=searchCount  ->  {ok, flooredCounts: {1928, 1979}, flooredSold: {1928, 1979}}
// The gates live on the server (searches null below 100 and (n - 1) rounded down, sold null at 50 and below), so a small number never reaches a browser; the checks here only repeat them (90 = the lowest number the server can send for 100 searches).
// `share` = {on: null | true | false, answer: null | the answer, done: true once the attempt is over}. on === null: the switch file has not answered yet. answer === null with done: the call failed or timed out; without done it is still running.
// The 1928 page keeps the line's height from the first render (loading box and finished page alike) unless the switch says off, so the page never jumps when the
// number arrives; a failed call leaves that one line empty and transparent instead of collapsing it (a collapse would move the page under a thumb). The 1979 page reserves nothing.
// Same markup, same text on the phone and the desktop layout and in both arms of A/B test 1: nothing here reads the arm.
export const SEARCH_COUNT_KEYS = Object.freeze(['1928', '1979']);
export const SEARCHED_SHOW_MIN = 90;   // the server shows (n - 1) floored, so the lowest number it can send is 90 (100 searches); null below 100 is its gate
export const SOLD_SHOW_MIN = 50;
export const SEARCH_COUNT_ENDPOINT = 'https://app.berlinwalk.com/api/traffic-count?action=searchCount';
export function searchCountParts(share, key) {
  const answer = share?.on === true && share.answer?.ok === true ? share.answer : null;
  const searched = answer?.flooredCounts?.[key], sold = answer?.flooredSold?.[key];
  return {searched: Number.isFinite(searched) && searched >= SEARCHED_SHOW_MIN ? searched : null, sold: Number.isFinite(sold) && sold >= SOLD_SHOW_MIN ? sold : null};
}
// The sentence as [text, isNumber] pieces, so the pill can set the numbers in bold while the words stay exactly as approved (30 Nov 2026).
export function searchCountSegments(share, key, german) {
  const {searched, sold} = searchCountParts(share, key);
  if (searched === null && sold === null) return [];
  const fmt = new Intl.NumberFormat(german ? 'de-DE' : 'en-GB'), s = searched === null ? '' : fmt.format(searched), o = sold === null ? '' : fmt.format(sold);
  if (german) return searched !== null && sold !== null ? [['Bisher über '], [s, 1], [' Adressen gesucht, über '], [o, 1], [' Blätter bestellt.']] : searched !== null ? [['Bisher über '], [s, 1], [' Adressen gesucht.']] : [['Bisher über '], [o, 1], [' Blätter bestellt.']];
  return searched !== null && sold !== null ? [['Over '], [s, 1], [' addresses searched, over '], [o, 1], [' sheets ordered.']] : searched !== null ? [['Over '], [s, 1], [' addresses searched so far.']] : [['Over '], [o, 1], [' sheets ordered so far.']];
}
export const searchCountText = (share, key, german) => searchCountSegments(share, key, german).map(piece => piece[0]).join('');
export const searchCountReserved = (share, key) => key === '1928' && share?.on !== false;
// The four states of the badge (Yusuf, 30 Nov 2026: "o çok sıradan kalmış ... biraz daha öne çıkan yapalım"):
//   ready   = the sentence in a pale green pill with a map pin, numbers in bold (the first element of the search form, above "Find your home")
//   loading = a grey pill placeholder of exactly the pill's height with the store shimmer (1928 only: the line is reserved from the first render); share.done is not set yet
//   failed  = the call failed, timed out or answered null: the reserved height stays, nothing is drawn
//   none    = switch off, or a page that reserves nothing (1979 until it has 100 searches) and has no number yet: no markup at all
export function searchCountState(share, key, german) {
  if (searchCountSegments(share, key, german).length) return 'ready';
  if (!searchCountReserved(share, key)) return 'none';
  return share?.done === true ? 'failed' : 'loading';
}
const COUNT_PIN = '<svg class="ys-count-pin" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/></svg>';
export function searchCountInner(share, key, german, state = searchCountState(share, key, german)) {
  if (state === 'loading') return '<span class="ys-count-pill ys-count-sk" aria-hidden="true"></span>';
  if (state !== 'ready') return '';
  return `<span class="ys-count-pill">${COUNT_PIN}<span class="ys-count-t">${searchCountSegments(share, key, german).map(([text, number]) => number ? `<strong>${escapeHtml(text)}</strong>` : escapeHtml(text)).join('')}</span></span>`;
}
export function searchCountHtml(share, key, german = false) {
  const state = searchCountState(share, key, german);
  return `<p class="ys-searchcount" data-ys="searchcount" data-state="${state}"${searchCountReserved(share, key) ? ' data-reserve' : ''}>${searchCountInner(share, key, german, state)}</p>`;
}
// Repaint every badge under `root` (a host element or the shadow root): used when the switch or the answer arrives after the page was drawn. loading -> ready fades in (200 ms, not under reduced motion; see storefront.css).
export function paintSearchCount(root, share, key, german = false) {
  for (const el of root?.querySelectorAll?.('[data-ys="searchcount"]') || []) {
    const state = searchCountState(share, key, german), before = el.dataset.state, inner = searchCountInner(share, key, german, state);
    if (before !== state || el.innerHTML !== inner) { el.innerHTML = inner; el.toggleAttribute('data-fade', before === 'loading' && state === 'ready'); }
    el.dataset.state = state;
    el.toggleAttribute('data-reserve', searchCountReserved(share, key));
  }
}
const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));

// The two values the cart line carries. Exact keys = the product's custom text field titles.
// Ad reference for the order (24 Oct 2026, Meta test bw_ys_oct2026 and the walkofberlin.com/1928 short link): read from this page's
// own address at add time, nothing is stored on the device. "Ref:" sits before "Line:", so make_print.py's parser is unchanged (the
// title/area stop at the first "//", the line runs to the end), and it is trimmed or left out so the line is never cut.
export function adRef(search = (typeof location !== 'undefined' ? location.search : '')) {
  const q = new URLSearchParams(search || '');
  const tidy = v => String(v || '').toLowerCase().replace(/[^a-z0-9_.-]+/g, '').slice(0, 32);
  const src = tidy(q.get('utm_source')), content = tidy(q.get('utm_content'));
  return src ? (content ? `${src}/${content}` : src) : '';
}
// Where the buyer came from (Yusuf, 5 Nov 2026, after order #10162 could not be traced: "Evet, ekle"). One coarse label, read once when this
// module first loads, from the landing address's query and the browser referrer (Wix's in-site navigation keeps the first referrer). Only a
// platform name or a referring site's host goes into the order, never a full URL, path or click id; nothing is stored on the device.
const SOURCE_HOSTS = [[/(^|\.)instagram\.com$/, 'instagram'], [/(^|\.)(facebook\.com|fb\.com|fb\.me)$/, 'facebook'], [/(^|\.)threads\.(net|com)$/, 'threads'],
  [/(^|\.)google\.[a-z.]+$/, 'google'], [/(^|\.)bing\.com$/, 'bing'], [/(^|\.)duckduckgo\.com$/, 'duckduckgo'], [/(^|\.)ecosia\.org$/, 'ecosia'],
  [/(^|\.)(t\.co|x\.com|twitter\.com)$/, 'x'], [/(^|\.)(youtube\.com|youtu\.be)$/, 'youtube'], [/(^|\.)tiktok\.com$/, 'tiktok'],
  [/(^|\.)(linkedin\.com|lnkd\.in)$/, 'linkedin'], [/(^|\.)reddit\.com$/, 'reddit'], [/(^|\.)pinterest\.[a-z.]+$/, 'pinterest'],
  [/(^|\.)(chatgpt\.com|openai\.com)$/, 'chatgpt'], [/(^|\.)perplexity\.ai$/, 'perplexity'],
  [/(^|\.)(walkofberlin\.com|walksofberlin\.com|berlinwalk\.com)$/, 'site']];
export function sourceLabel(search = '', referrer = '', via = '') {
  const q = new URLSearchParams(search || ''), tidy = v => String(v || '').toLowerCase().replace(/[^a-z0-9_.-]+/g, '').slice(0, 24);
  // A link made by "Send this to someone who lived here" carries `via=share` in its FRAGMENT (storefront-element.js reads it once and hands it over as `via`); it wins over the referrer, which a chat app does not send anyway.
  if (via === 'share' || /^ysmail-[a-z0-9]{1,8}$/.test(via)) return via;
  let host = ''; try { host = new URL(referrer).hostname.toLowerCase().replace(/^www\./, ''); } catch (e) { host = ''; }
  const known = SOURCE_HOSTS.find(([re]) => re.test(host))?.[1] || '';
  if (q.get('utm_source')) return tidy(q.get('utm_source'));
  if (q.has('gclid') || q.has('gbraid') || q.has('wbraid')) return 'google-ads';
  if (q.has('fbclid')) return known === 'instagram' || known === 'facebook' ? known : 'meta';
  if (known) return known;
  return host ? tidy(host) : 'direct';
}
const LANDING_SOURCE = typeof location !== 'undefined' ? sourceLabel(location.search, typeof document !== 'undefined' ? document.referrer : '', typeof window !== 'undefined' ? window.__bwYsVia : '') : '';
// First-touch source (8 Dec 2026, Yusuf: "bunu kur"). The order Ref above is the LAST touch: every buyer who comes back through the preview e-mail shows
// `src.ysmail`. So the first visit's channel label rides through the mail: the preview request sends it as `firstSrc` (the same label the Ref carries without
// consent: the landing label, plus ":" and the ad part when there is one, e.g. "meta:meta/house-de-1-film", "instagram", "direct"), the content app keeps it in the
// token row, `previewContext` hands it back, and the page that was opened from the mail adds it to the order as the LAST Ref part, "~f.<firstSrc>". Never a journey id, click id, referrer URL or anything personal; nothing is
// stored on the device (one in-memory window value for this page load, like the journey id).
export const FIRST_SRC_RE = /^[a-z0-9_.:\/-]{1,60}$/;
export function cleanFirstSrc(value) {
  const text = String(value ?? '').toLowerCase().replace(/[^a-z0-9_.:\/-]+/g, '').slice(0, 60);
  return FIRST_SRC_RE.test(text) ? text : '';
}
// Pure. `restored` = the first source the mail token already carried; else this load's own label (+ ":" + ad). A load that itself came through our preview mail (label
// ysmail) and carries no earlier source has nothing to say about the first visit, so it sends nothing rather than "ysmail".
export function firstSrcFor({restored = '', landing = '', ad = ''} = {}) {
  const kept = cleanFirstSrc(restored);
  if (kept) return kept;
  if (!landing || landing === 'ysmail') return '';
  return cleanFirstSrc(ad ? `${landing}:${ad}` : landing);
}
export const currentFirstSrc = (search) => firstSrcFor({restored: typeof window !== 'undefined' ? window.__bwYsFirstSrc : '', landing: LANDING_SOURCE, ad: adRef(search)});
// The restored context gives its first source to this page load (in memory only; an empty answer never clears one).
export function rememberFirstSrc(value) {
  const kept = cleanFirstSrc(value);
  if (kept && typeof window !== 'undefined') window.__bwYsFirstSrc = kept;
  return kept;
}
// Spot restored from the "send this preview to my inbox" email (27 Oct 2026). The mail links to the product page with #p=<token>: an opaque
// 32-character random token in the URL FRAGMENT, which is never sent in an HTTP request or a Referer header. The spot itself never appears in
// a URL (this page runs the Meta pixel and analytics, which record page URLs). The token is read from location.hash, removed from the address
// at once (path and query stay), then exchanged for the saved context by one GET to the content app. A ?p= in the query is accepted as a
// fallback and removed the same way. An unknown or expired token just opens the page as usual.
export const PREVIEW_TOKEN = /^[A-Za-z0-9_-]{32}$/;
// Pure: {token, search, hash} where search/hash are the query and fragment WITHOUT the token. `changed` says whether the address needs rewriting.
export function splitPreviewToken(hash = (typeof location !== 'undefined' ? location.hash : ''), search = (typeof location !== 'undefined' ? location.search : '')) {
  const h = new URLSearchParams(String(hash || '').replace(/^#/, '')), q = new URLSearchParams(search || '');
  const fromHash = h.get('p') || '', fromQuery = q.get('p') || '';
  const token = PREVIEW_TOKEN.test(fromHash) ? fromHash : (PREVIEW_TOKEN.test(fromQuery) ? fromQuery : '');
  const changed = h.has('p') || q.has('p');
  h.delete('p'); q.delete('p');
  const hs = h.toString(), qs = q.toString();
  return {token, changed, search: qs ? `?${qs}` : '', hash: hs ? `#${hs}` : ''};
}
// Reads the token and rewrites the address (replaceState: no new history entry, no reload) before anything else happens.
export function takePreviewToken() {
  const found = splitPreviewToken();
  if (found.changed) { try { history.replaceState(history.state, '', location.pathname + found.search + found.hash); } catch (e) { /* address stays; the token is still used once */ } }
  return found.token;
}
export const CONTEXT_ENDPOINT = 'https://app.berlinwalk.com/api/download-lead?action=previewContext&p=';
// The server answers {lat, lon, title, area, format, size, paper}; it is checked again here before it touches the page. The personal line is never
// stored or emailed (semantic review 28 Oct 2026), so the email no longer promises the print "exactly as you left it".
export function spotFromPreview(preview) {
  const lat = Math.round(Number(preview?.lat) * 1e5) / 1e5, lon = Math.round(Number(preview?.lon) * 1e5) / 1e5;
  if (!inBerlin(lat, lon)) return null;
  const title = clean(preview?.title, YS_LIMITS.title).toUpperCase();
  if (!title) return null;
  const area = clean(preview?.area, YS_LIMITS.area);
  return {lat, lon, title, area, address: clean([title, area].filter(Boolean).join(', '), YS_LIMITS.address),
    format: preview?.format === 'digital' ? 'digital' : 'poster', size: ({'30x40': YS_SIZES[0], '45x60': YS_SIZES[1]})[preview?.size] || '',
    paper: preview?.format !== 'digital' && Object.hasOwn(YS_PAPER_ALIASES, preview?.paper) ? normalizePaper(preview.paper) : '', layout:ysLayout(preview||{}),design:preview?.design==='atlas'&&ATLAS_OPTIONS?'atlas':undefined,colour:ysColour({colour:preview?.colour,design:preview?.design==='atlas'?'atlas':undefined})};
}
// What the preview-mail endpoint takes as `preview` (the server rounds and re-validates it; a house number is stripped there too).
export const mailPreview = state => ({lat: Number(state.lat), lon: Number(state.lon), title: clean(state.title, YS_LIMITS.title).toUpperCase(), area: clean(state.area, YS_LIMITS.area),layout:ysLayout(state),colour:ysColour(state),...(ysDesign(state)==='atlas'?{design:'atlas'}:{}),
  format: ysDigital(state) ? 'digital' : 'poster', size: ysDigital(state) ? '' : ysSize(state), paper: ysDigital(state) ? '' : ysPaper(state).name});
export const MAIL_ENDPOINT = 'https://app.berlinwalk.com/api/download-lead?action=previewSubmit';
// "Keep this picture" (24 Nov 2026). Button A, "Send me the picture", is the free service email and the main action (the solid button): nothing is stored for
// marketing and nothing else follows. Button B, "Send it and remind me once before Christmas" (the outline button, same size, equally easy to press), is the consent
// to ONE reminder email before the last order day for Christmas; its confirm button sits in the first email. The sentence under the buttons is what the server stores
// for B, word for word, so it must stay equal to the registry's text (street-1928-reminder.js, lead-asset-registry.js) and to its German twin in ys-de.js. Nothing
// is ticked or pre-selected: there is no checkbox any more.
export const MAIL_ASSET_A = Object.freeze({assetId: 'street-1928-preview'});
export const MAIL_REMIND = Object.freeze({assetId: 'street-1928-reminder', consentMethod: 'second_button_one_reminder_with_doi_in_first_email',
  versions: Object.freeze({en: 'street-1928-reminder-en-v1-2026-11-24', de: 'street-1928-reminder-de-v1-2026-11-24'})});
// "You confirm it in the first email" (not "with one click"): the button in that email opens a page with a second button, and only that button confirms (round 3).
export const MAIL_REMIND_CONSENT = 'With the second button I also send you one reminder email before the last order day for Christmas. You confirm it in the first email, and you can unsubscribe at any time.';
// What the visitor reads under the buttons in English: the sentence, then "Read the" and the Privacy Policy link ("Privacy Policy."). Equal to the registry's English consent text.
export const MAIL_REMIND_TEXT_EN = `${MAIL_REMIND_CONSENT} Read the Privacy Policy.`;
// Button B leaves the page after 20 Dec 2026 23:59 Berlin (CET); the server closes it at the same moment for pages that stay open in a tab.
export const MAIL_REMIND_UNTIL = Date.parse('2026-12-20T23:59:59.999+01:00');
export const mailRemindOpen = (now = Date.now()) => now <= MAIL_REMIND_UNTIL;
// "Picture + letter" door (21 Dec 2026, data/mail-letter.json {"on": true}; OFF = the single picture button of today). The box on the 1928 and the 1979 page has two buttons of the same
// size: the first, solid, is the picture and the letter (English: Walk of Berlin Weekly, German: "Berlin damals und heute"), the second, outlined, is the picture only. Nothing is ticked or
// pre-selected, there is no countdown and no guilt wording. Enter in the email field sends the picture only: the first button is type="button", the second is the form's own submit.
// The sentence under the buttons is what the server stores for the first button, word for word, so it must stay equal to the registry text of the content app (street-letter.js) and the
// versions below. The German page draws German words directly (no ys-de.js dictionary): the sentence on screen IS the German consent.
export const MAIL_LETTER = Object.freeze({consentMethod: 'letter_button_with_doi_in_first_email', versions: Object.freeze({en: 'street-letter-en-v1-2026-12-21', de: 'street-letter-de-v1-2026-12-21'})});
export const MAIL_LETTER_TEXT = Object.freeze({
  en: Object.freeze({
    heading: year => `Send me my street in ${year}`, sub: 'I email you this preview, free. You decide if anything follows.',
    letter: 'Send the picture + my weekly Berlin letter', picture: 'Send only the picture',
    consent: 'With the first button you also get Walk of Berlin Weekly, my Monday letter about Berlin, and occasional offers from my store and my tours by email. You confirm this in the first email and can unsubscribe at any time. More in the',
    short: 'Letter every Monday, occasional store and tour offers. Unsubscribe any time.',
    privacy: 'Privacy Policy', sending: 'Sending…', again: 'Send again',
    ok: 'Sent. Check your inbox in a minute (and the spam folder).',
    pending: 'Sent. Open the email and confirm the letter with one click. Only then will you get it.',
    failed: 'Your picture is on its way. I could not start the letter just now. Press the first button again later if you still want it.',
    badEmail: 'Please enter a valid email address.', notReady: 'Please check your address and the text on your preview.',
    400: 'That did not work. Check the email address and that a spot is picked, then try again.', 429: 'Too many tries from here. Please wait a few minutes and try again.',
    other: 'I could not send it just now. Please try again in a minute, or write to info@walkofberlin.com.'}),
  de: Object.freeze({
    heading: year => `Schick mir meine Straße von ${year}`, sub: 'Ich schicke dir diese Vorschau kostenlos per E-Mail. Du entscheidest, ob danach noch etwas kommt.',
    letter: 'Bild schicken + Brief „Berlin damals und heute“', picture: 'Nur das Bild schicken',
    consent: 'Mit dem ersten Knopf bekommst du außerdem per E-Mail meinen Brief „Berlin damals und heute“ (etwa alle zwei Wochen) und gelegentlich Angebote aus meinem Laden und zu meinen Touren. Du bestätigst das in der ersten E-Mail und kannst dich jederzeit abmelden. Mehr in der',
    short: 'Brief etwa alle zwei Wochen, gelegentlich Shop- und Tourangebote. Jederzeit abbestellbar.',
    privacy: 'Datenschutzerklärung', sending: 'Wird gesendet…', again: 'Noch einmal senden',
    ok: 'Gesendet. Schau gleich in dein Postfach (und in den Spam-Ordner).',
    pending: 'Gesendet. Öffne die E-Mail und bestätige den Brief mit einem Klick. Erst dann bekommst du ihn.',
    failed: 'Dein Bild ist unterwegs. Den Brief konnte ich gerade nicht starten. Drücke später noch einmal den ersten Knopf, wenn du ihn noch willst.',
    badEmail: 'Bitte gib eine gültige E-Mail-Adresse ein.', notReady: 'Bitte prüfe die Adresse und die Textfelder deiner Vorschau.',
    400: 'Das hat nicht geklappt. Prüfe die E-Mail-Adresse und dass ein Ort gewählt ist, und versuche es noch einmal.', 429: 'Zu viele Versuche. Warte bitte ein paar Minuten.',
    other: 'Das hat gerade nicht geklappt. Versuche es gleich noch einmal oder schreibe an info@walkofberlin.com.'}),
});
// The two presses of the box. The form's own submit is the picture only (so Enter in the email field sends the picture only: the letter button is type="button" and never the form's default
// button); the letter button is found at the click, because a box drawn before the switch answered gets it later.
export function wireMailPress(form, {picture, letter}) {
  form.addEventListener('submit', event => { event.preventDefault(); picture(); });
  form.addEventListener('click', event => { if (event.target.closest?.('[data-ys="mailletter"]')) { event.preventDefault(); letter(); } });
}
// The consent sentence as the visitor reads it (sentence + the link text + the full stop): what the box sends as consentText.
export const mailLetterConsentText = german => { const t = MAIL_LETTER_TEXT[german ? 'de' : 'en']; return `${t.consent} ${t.privacy}.`; };
export const mailLetterVersion = shown => shown === mailLetterConsentText(false) ? MAIL_LETTER.versions.en : shown === mailLetterConsentText(true) ? MAIL_LETTER.versions.de : '';
const mailLetterWords = german => MAIL_LETTER_TEXT[german ? 'de' : 'en'];
// The three parts of the box that change when the door is open: the heading with its line, the two buttons, the consent sentence. The same functions draw a box that is born with the
// door open (mailBoxHtml({letter: true})) and repaint a box that was drawn before data/mail-letter.json answered (mailLetterApply).
export const mailLetterHeadHtml = ({primary = false, year = '1928', german = false} = {}) => { const t = mailLetterWords(german);
  return primary ? `<span class="ys-mail-head">${MAIL_ICON_SVG}<strong>${esc(t.heading(year))}</strong></span><span class="ys-mail-sub">${esc(t.sub)}</span>` : `<strong>${esc(t.heading(year))}</strong> ${esc(t.sub)}`; };
export const mailLetterActionsHtml = ({german = false} = {}) => { const t = mailLetterWords(german);
  return `<button type="button" class="ys-mail-send" data-ys="mailletter" aria-describedby="ys-mail-short">${esc(t.letter)}</button>
          <button type="submit" class="ys-mail-remind" data-ys="mailgo">${esc(t.picture)}</button>`; };
// 24 Dec 2026 (Yusuf, phone screenshot: the text takes too much room): one short line stays in view (letter, how often, offers, unsubscribe), a tap opens the full sentence.
// The full sentence is still the one that is stored, word for word: sendMail reads the textContent of mailconsenttext, open or closed.
export const mailLetterConsentHtml = ({german = false} = {}) => { const t = mailLetterWords(german);
  return `<details class="ys-mail-more" data-ys="mailmore"><summary><span id="ys-mail-short">${esc(t.short)}</span></summary><p class="ys-mail-consent" id="ys-mail-consent" data-ys="mailconsenttext">${esc(t.consent)} <a href="https://walkofberlin.com${german ? '/de' : ''}/privacy-policy" target="_blank" rel="noopener">${esc(t.privacy)}</a>.</p></details>`; };
// Repaint an existing box (the typed address stays): used once the switch file has answered. A box that already has the door open is left alone.
export function mailLetterApply(form, {primary = false, year = '1928', german = false} = {}) {
  if (!form || form.dataset.letter === '1') return false;
  const head = form.querySelector('.ys-mail-t'), actions = form.querySelector('.ys-mail-actions'), status = form.querySelector('[data-ys="mailstatus"]');
  if (!head || !actions || !status) return false;
  head.innerHTML = mailLetterHeadHtml({primary, year, german}); actions.innerHTML = mailLetterActionsHtml({german});
  form.querySelector('[data-ys="mailconsenttext"]')?.remove(); status.insertAdjacentHTML('afterend', mailLetterConsentHtml({german}));
  form.dataset.letter = '1'; return true;
}
// The button under the preview (1 Dec 2026): the three print texts sit inside Customise, which stays closed after an address pick (orders with a personal line fell from 12 of 23 to 1 of 9 after the page moved them there on 22 Nov).
// The icon is its own span so a screen reader skips it; the text is one text node, which ys-de.js translates.
export const EDIT_TEXT_HTML = '<span class="ys-edit-icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="1em" height="1em" aria-hidden="true" focusable="false" style="vertical-align:-.125em"><path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></span> <span>Change the text on the print</span>';
// The language the page is showing, from the very test ys-de.js uses to translate it: ?lang=de, or a /de/ path (the press short link /deine-strasse-1928 lands on the
// product page with ?lang=de and no /de/ in the path). The server sends the German picture email for button A when this says "de" or the path starts with /de/.
export const mailLocale = (search = location.search, pathname = location.pathname) => (new URLSearchParams(search).get('lang') === 'de' || /^\/de(?:\/|$)/.test(pathname) ? 'de' : 'en');
// The body of one send. `shown` is the consent sentence exactly as it is on screen (English, or German after ys-de.js translated it); the version follows it.
export const mailRequest = ({remind, letter = false, secondView = false, shown = '', email, preview, pagePath, locale = 'en', utm, website, startedAt, submittedAt, idempotencyKey, assetId, firstSrc = ''}) => ({
  ...(letter ? {assetId: assetId || MAIL_ASSET_A.assetId, consentVersion: mailLetterVersion(shown), consentMethod: MAIL_LETTER.consentMethod, consentText: shown} : remind ? {assetId: MAIL_REMIND.assetId, consentVersion: shown === MAIL_REMIND_TEXT_EN ? MAIL_REMIND.versions.en : MAIL_REMIND.versions.de, consentMethod: MAIL_REMIND.consentMethod, consentText: shown} : assetId ? {assetId} : MAIL_ASSET_A),
  ...(secondView ? {secondView:true} : {}), email, consent: !!remind || !!letter, preview, pagePath, locale: locale === 'de' ? 'de' : 'en', utm, website, startedAt, submittedAt, idempotencyKey, ...(cleanFirstSrc(firstSrc) ? {firstSrc: cleanFirstSrc(firstSrc)} : {})});
export const mailMessage = (status, marketing, remind = false, letter = false, german = false) => {
  if (letter) {   // the first button of the picture + letter box: its own words, in the language of the consent that was on screen
    const t = mailLetterWords(german);
    if (status === 200) return marketing === 'failed' ? t.failed : marketing === 'pending' || marketing === 'already_confirmed' ? t.pending : t.ok;
    return t[status] || t.other;
  }
  if (status === 200) {
    if (!remind) return 'Sent. Check your inbox in a minute (and the spam folder).';
    return marketing === 'pending' ? 'Sent. Open the email and press “Yes, remind me” to switch the reminder on.'
      : marketing === 'already_confirmed' ? 'Sent. Your reminder is already switched on, so there is nothing more to press.'
      : marketing === 'closed' ? 'Sent. The Christmas reminder is closed for this year, so you get the picture only.'
      : marketing === 'failed' ? 'Your picture is on its way. I could not switch the reminder on just now. Press the second button again later if you still want it.'
      : 'Sent. Check your inbox in a minute (and the spam folder).';
  }
  if (status === 400) return 'That did not work. Check the email address and that a spot is picked, then try again.';
  if (status === 429) return 'Too many tries from here. Please wait a few minutes and try again.';
  return 'I could not send it just now. Please try again in a minute, or write to info@walkofberlin.com.';
};
// The "Keep this picture" box under the poster. Order: heading and text, label and email field (its own full-width row), button A, button B, status line, consent
// sentence. A is the solid button and the form's own submit (first in the DOM, so Enter in the email field sends A); B is a plain outline button of the same size, a
// second choice of equal weight. Never ticked, never pre-selected. `remind` false leaves B and its sentence out (after 20 Dec 23:59 Berlin).
export const MAIL_OPENER_HTML = '<button type="button" class="ys-mail-open" data-ys="mailopen">Email me this picture</button>';   // the phone flow's one-line opener of the box (the 1979 page adds it after its own markup is written)
const MAIL_ICON_SVG = '<svg class="ys-mail-ic" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><rect x="3" y="5" width="18" height="14" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M4 7l8 6 8-6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
export const mailBoxHtml = ({hidden = false, remind = true, year = '1928', german = false, opener = false, primary = false, letter = false} = {}) => `<form class="ys-mail${primary ? ' ys-mail-primary' : ''}" data-ys="mail"${letter ? ' data-letter="1"' : ''} novalidate ${hidden ? 'hidden' : ''}>
        ${opener && !primary ? MAIL_OPENER_HTML + '\n        ' : ''}<p class="ys-mail-t">${letter ? mailLetterHeadHtml({primary, year, german}) : primary ? `<span class="ys-mail-head">${MAIL_ICON_SVG}<strong>Send me my street in 1928</strong></span><span class="ys-mail-sub">I email you this 1928 preview and a link back to your spot, free. Nothing else follows.</span>` : (german && year === '1979' ? `<strong>${MAIL_1979_DE.title}</strong> ${MAIL_1979_DE.text}` : `<strong>Keep this picture</strong> I email you this picture of your street in ${year}, free, with a link back to your preview and the print options.`)}</p>
        <div class="ys-mail-field">
          <label class="ys-mail-l" for="ys-mail-email">Your email</label>
          <input id="ys-mail-email" data-ys="mailemail" type="email" inputmode="email" autocomplete="email" autocapitalize="none" maxlength="120" placeholder="you@example.com" required>
        </div>
        <div class="ys-mail-actions">
          ${letter ? mailLetterActionsHtml({german}) : `<button type="submit" class="ys-mail-send" data-ys="mailgo">${primary ? 'Send me my street in 1928' : 'Send me the picture'}</button>
          ${remind ? '<button type="button" class="ys-mail-remind" data-ys="mailremind" aria-describedby="ys-mail-consent">Send it and remind me once before Christmas</button>' : ''}`}
        </div>
        <input class="ys-hp" data-ys="mailhp" type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
        <p class="ys-mail-status" data-ys="mailstatus" role="status" aria-live="polite"></p>
        ${letter ? mailLetterConsentHtml({german}) : remind ? `<p class="ys-mail-consent" id="ys-mail-consent" data-ys="mailconsenttext">${esc(MAIL_REMIND_CONSENT)} Read the <a href="https://walkofberlin.com${german ? '/de' : ''}/privacy-policy" target="_blank" rel="noopener">Privacy Policy</a>.</p>` : ''}
      </form>`;
// ---- Three store changes of 29 Nov 2026 (Yusuf: "hadi hepsini yapalım") ----
// Each one sits behind its own data file, read once per document by storefront-element.js with cache "no-cache": data/mail-1979.json, data/era3.json, data/addfile.json,
// each {"on": true}. A missing, unreadable or non-true file means OFF, so the code can ship before the switch is turned on, and a switch off stops the feature without a git revert.
// The state is handed to the designers as api.sw = {mail1979, era3, addfile}; api.swPaint() repaints once the answer is in.
// 1. "Keep this picture" on the 1979 page: button A only (no Christmas reminder, no consent sentence, no checkbox). Same request as the 1928 button A, asset street-1979-preview.
export const MAIL_ASSET_1979 = 'street-1979-preview';
export const MAIL_1979_DE = Object.freeze({title: 'Behalte dieses Bild', text: 'Ich schicke dir dieses Bild deiner Straße von 1979 per E-Mail, kostenlos, mit einem Link zurück zu deiner Vorschau und zu den Druckoptionen.'});
// The wiring of one button-A mail box (the 1979 page; the 1928 page keeps its own two-button code above untouched). `ready()` says a spot is there to send. Nothing is stored on the device.
export function wireMailA(host, state, api, {assetId = MAIL_ASSET_A.assetId, ready = () => true} = {}) {
  const $ = name => host.querySelector(`[data-ys="${name}"]`), form = $('mail');
  if (!form) return null;
  const paint = (kind, text = '') => {
    const status = $('mailstatus'); status.textContent = text; status.dataset.kind = kind || '';
    const busy = kind === 'busy', sent = kind === 'ok';
    $('mailgo').disabled = busy; $('mailgo').textContent = busy ? 'Sending…' : (sent ? 'Send again' : 'Send me the picture');
  };
  form.addEventListener('focusin', () => { if (!state.mailStartedAt || Date.now() - Date.parse(state.mailStartedAt) > 12 * 3600e3) state.mailStartedAt = new Date().toISOString(); });
  async function send() {
    if (!ready() || $('mailgo').disabled) return;
    const email = $('mailemail').value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { paint('error', 'Please enter a valid email address.'); $('mailemail').focus(); return; }
    const q = new URLSearchParams(location.search);
    paint('busy', 'Sending…');
    const startedAt = state.mailStartedAt || new Date(Date.now() - 5000).toISOString();
    try {
      const response = await fetch(MAIL_ENDPOINT, {method: 'POST', mode: 'cors', credentials: 'omit', headers: {'content-type': 'application/json'}, body: JSON.stringify(mailRequest({
        remind: false, assetId, email, preview: mailPreview(state), pagePath: location.pathname, locale: mailLocale(), firstSrc: currentFirstSrc(),
        utm: {source: q.get('utm_source') || '', medium: q.get('utm_medium') || '', campaign: q.get('utm_campaign') || '', content: q.get('utm_content') || '', term: q.get('utm_term') || ''},
        website: host.querySelector('[data-ys="mailhp"]').value, startedAt, submittedAt: new Date().toISOString(),
        idempotencyKey: `ys-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`}))});
      await response.json().catch(() => ({}));
      if (response.ok) { paint('ok', mailMessage(200, '', false)); api.track?.('mailsend'); }
      else paint('error', mailMessage(response.status, '', false));
    } catch (e) { paint('error', mailMessage(0, '', false)); }
  }
  form.addEventListener('submit', event => { event.preventDefault(); send(); });
  return {paint, send};
}
// 2. Desktop demand test, 1928 page only: a small panel under the preview shows the same spot in 1979 and asks "I would buy this" for a three-era sheet that does not exist yet.
// 54.90 is the stated test price of that sheet (Yusuf, 29 Nov 2026), not a catalogue price: nothing can be bought at it.
export const ERA3_PRICE = 54.90;
export const PAGE_1979 = Object.freeze({en: 'https://walkofberlin.com/product-page/your-west-berlin-street-in-1979-personalised-aerial-print', de: 'https://walkofberlin.com/de/product-page/your-west-berlin-street-in-1979-personalised-aerial-print'});
export const SOURCES_1979 = 'https://walkofberlin.com/sources?post=your-street-1979';
const deMoney = value => `${Number(value).toFixed(2).replace('.', ',')} €`;
export const ERA3_TEXT = Object.freeze({
  en: Object.freeze({title: 'Coming next: 1928, 1979 and today on one sheet', line: `Your spot three times, 30 × 40 cm, €${ERA3_PRICE.toFixed(2)}. Not ready yet.`, buy: 'I would buy this',
    thanks: 'Thank you, that tells me to build it. The 1979 print of this exact spot is ready now:', link: 'See this spot in 1979', alt: 'Aerial photograph of your spot in May 1979, with a cross on your building',
    credit: link => `Aerial photograph: Geoportal Berlin, dl-de/zero-2.0. ${link('Image credits &amp; licences')}`}),
  de: Object.freeze({title: 'Bald: 1928, 1979 und heute auf einem Blatt', line: `Dein Ort dreimal, 30 × 40 cm, ${deMoney(ERA3_PRICE)}. Noch nicht fertig.`, buy: 'Das würde ich kaufen',
    thanks: 'Danke, das sagt mir, dass ich es bauen soll. Den Druck von 1979 genau dieses Ortes gibt es schon:', link: 'Diesen Ort 1979 ansehen', alt: 'Luftbild deines Ortes vom Mai 1979, mit einem Kreuz auf deinem Gebäude',
    credit: link => `Luftbild: Geoportal Berlin, dl-de/zero-2.0. ${link('Bildnachweise &amp; Lizenzen')}`}),
});
// The spot as it travels to the 1979 page: in the address FRAGMENT (no server, pixel or analytics request carries it), like the 1979 page's own link to this page. Point to five decimals, title, area, address.
export function eraSpotFragment(state) {
  const q = new URLSearchParams();
  q.set('ys', `${Number(state.lat).toFixed(5)},${Number(state.lon).toFixed(5)}`);
  for (const [key, value] of [['t', state.title], ['a', state.area], ['q', state.address]]) if (value) q.set(key, String(value));
  return q.toString();
}
export const eraLink = (state, german = false) => `${german ? PAGE_1979.de : PAGE_1979.en}#${eraSpotFragment(state)}`;
// The panel's markup. `tapped` swaps the button for the thank-you line and the link. Everything except the link and the credit's link is plain text.
export const eraPanelHtml = ({german = false, tapped = false, link = '#'} = {}) => { const t = ERA3_TEXT[german ? 'de' : 'en']; return `<section class="ys-era" data-ys="era" aria-label="${esc(t.title)}">
        <div class="ys-era-photo" data-ys="eraphoto"><img alt="${esc(t.alt)}" decoding="async"></div>
        <div class="ys-era-body">
          <p class="ys-era-t">${esc(t.title)}</p>
          <p class="ys-era-line">${esc(t.line)}</p>
          ${tapped ? `<p class="ys-era-thanks" role="status">${esc(t.thanks)} <a class="ys-era-link" data-ys-to1979 href="${esc(link)}">${esc(t.link)}</a></p>` : `<button type="button" class="outline ys-era-buy" data-ys="eratap">${esc(t.buy)}</button>`}
          <p class="ys-era-credit">${t.credit(label => `<a href="${SOURCES_1979}" target="_blank" rel="noopener">${label}</a>`)}</p>
        </div>
      </section>`; };
// 3. "Also add the digital file of this sheet": an UNCHECKED box next to the add step of the poster, framed and canvas prints (EU rule: never pre-ticked). Ticked, the cart gets the print as before and
// a second line, the digital file of the same page, with the same map fields and custom text, so fulfilment builds the same sheet (ys1928-fulfil.mjs reads both lines alike). The price is the catalogue's own
// (api.digitalPrice, live copy), never a literal. Homes are out of scope. The tick belongs to one spot and one set of print choices (addFileKey): change them and the box is empty again.
export const ADDFILE_TEXT = Object.freeze({en: price => `Also add the digital file of this sheet (JPG + PDF) · ${price}`, de: price => `Auch die digitale Datei dieses Blatts dazu (JPG + PDF) · ${price}`});
export const addFileOffered = (state, api) => api?.sw?.addfile === true && !isHomes(state) && !ysDigital(state) && api.digital === true && Number.isFinite(api.digitalPrice) && api.digitalPrice > 0;
export const addFileKey = (state, colour = ysColour) => [state.lat, state.lon, ysLayout(state), colour(state), state.format || 'poster'].join('|');
export const addFileWanted = (state, api, colour) => addFileOffered(state, api) && state.addFile === true && state.addFileKey === addFileKey(state, colour);
export const addFileLabel = (price, german = false) => ADDFILE_TEXT[german ? 'de' : 'en'](german ? deMoney(price) : euro(price));
// Puts the row into each place once (`before` = the element it goes in front of, or null for the end), keeps every row in step with `state`, takes them out when the file cannot be offered, and
// counts addfile-shown once per page load when a row is really on screen (`visible()`). Returns whether the file is offered.
export function syncAddFile(host, state, api, places, visible = () => true, colour) {
  const offered = addFileOffered(state, api);
  if (!offered) { host.querySelectorAll('.ys-addfile').forEach(row => row.remove()); return false; }
  const german = mailLocale() === 'de', text = addFileLabel(api.digitalPrice, german), wanted = addFileWanted(state, api, colour);
  for (const {el, before = null} of places) {
    if (!el || el.querySelector(':scope > .ys-addfile')) continue;
    const holder = document.createElement('template');
    holder.innerHTML = `<label class="ys-addfile"><input type="checkbox" data-ys-addfile><span data-ys-addfile-t></span></label>`;
    const row = holder.content.firstElementChild;
    row.querySelector('input').addEventListener('change', event => {
      state.addFile = event.target.checked; state.addFileKey = addFileKey(state, colour);
      if (state.addFile) api.track?.('addfile-on');
      host.querySelectorAll('.ys-addfile input').forEach(box => { box.checked = state.addFile === true; });
      api.copyRow?.paint();   // one-more-copy: with the file ticked the row hides (3 items would be the 15 % tier), unticked it returns
    });
    el.insertBefore(row, before && before.parentNode === el ? before : null);
  }
  host.querySelectorAll('.ys-addfile').forEach(row => { const label = row.querySelector('[data-ys-addfile-t]'), box = row.querySelector('input'); if (label.textContent !== text) label.textContent = text; if (box.checked !== wanted) box.checked = wanted; });
  if (!api.addFileSeen && visible()) { api.addFileSeen = true; api.track?.('addfile-shown'); }
  return true;
}
// Merchandise subtotals for exactly two eligible items. The cart still applies the existing tier.
export function posterChoices(price, digital) {
  const pair = copyAmounts(price), file = toCents(digital);
  if (!pair || !file) return null;
  const combined = pair.unit + file;
  return {single: pair.unit, file: combined - Math.round(combined * COPY_OFF), same: pair.after};
}
export function syncPosterChoices(panel, state, api, prices, german, repaint) {
  let group = panel.querySelector('[data-ys-offers]');
  if (!group) {
    group = document.createElement('div');
    group.className = 'ys-offers bw-raw';
    group.dataset.ysOffers = '';
    group.setAttribute('role', 'radiogroup');
    group.setAttribute('aria-label', german ? 'Deine Auswahl' : 'Choose your print');
    const names = german ? {single:'1 Poster', file:'Poster + JPG und PDF', same:'2 gleiche Poster'}
      : {single:'1 poster', file:'Poster + JPG and PDF', same:'2 identical posters'};
    group.innerHTML = '<small data-ys-reset role="status" hidden></small>' + Object.entries(names).map(([id, title]) =>
      `<label><input type="radio" name="ys-offer" value="${id}"><span>${title}</span><strong></strong></label>`).join('') +
      `<small>${german ? 'Beide Kombinationen enthalten 10 % Rabatt.' : 'Both bundles include 10% off.'}</small>` +
      `<b>${german ? 'Ist das Luftbild von 1928 oben zu sehen?' : 'Can you see the 1928 aerial photo at the top?'}</b>`;
    panel.insertBefore(group, panel.querySelector('.ys-confirm-row'));
    group.addEventListener('change', event => {
      const radio = event.target;
      if (!radio.checked || !Object.hasOwn(prices, radio.value)) return;
      state.offerReset = false;
      state.copyIntent = radio.value === 'same' ? {kind:'same'} : null;
      state.addFile = radio.value === 'file';
      state.addFileKey = addFileKey(state);
      if (state.addFile) api.track?.('addfile-on');
      if (state.copyIntent) api.track?.('copy-same');
      repaint();
    });
  }
  const notice = group.querySelector('[data-ys-reset]');
  notice.hidden = !state.offerReset;
  if (state.offerReset) notice.textContent = german ? 'Dein Motiv hat sich geändert. Bitte wähle die Kombination erneut.' : 'Your design changed. Please select your bundle again.';
  const choice = addFileWanted(state, api) ? 'file' : state.copyIntent?.kind === 'same' ? 'same' : 'single';
  group.querySelectorAll('input').forEach(input => {
    input.checked = input.value === choice;
    const label = input.parentElement.querySelector('strong'), text = money(prices[input.value], german);
    if (label.textContent !== text) label.textContent = text;
  });
  const button = panel.querySelector('[data-ys-yes]');
  const total = money(prices[choice], german);
  const yes = choice === 'same' ? (german ? 'Ja, 2 in den Warenkorb' : 'Yes, add 2 to cart') : (german ? 'Ja, in den Warenkorb' : 'Yes, add to cart');
  const text = yes + ' · ' + total;
  if (button.textContent !== text) button.textContent = text;
  if (!api.addFileSeen && (!panel.closest?.('[data-review-one]') || panel.hasAttribute('data-expanded-offer'))) { api.addFileSeen = true; api.track?.('addfile-shown'); }
}

// ---- "Send this to someone who lived here" (25 Nov 2026) ----
// One secondary action under the Add to cart button once a preview is showing: the visitor sends the SAME spot to a parent, a neighbour, an old flatmate. The link
// is the clean short path plus the spot in the address FRAGMENT (the 1979 page's spot link, read once by storefront-element.js): a fragment goes to no server, pixel
// or analytics request, and it carries the spot to four decimals (about 11 m). `via=share` in that fragment makes the landing source label "share", so an order carries Ref src.share. The house number never travels
// (no `q`), the personal line and the print options do not either. Texts: the message is the sender's own voice; the button labels are English here and translated
// by ys-de.js like the rest of the box. No price, no discount, no exclamation mark, no emoji.
export const SHARE_BASE = Object.freeze({en: 'https://walkofberlin.com/1928', de: 'https://walkofberlin.com/de/1928'});
export const SHARE_TEXT = Object.freeze({
  en: Object.freeze({title: place => `${place} around 1928, seen from above`, text: place => `This is what ${place} looked like from above around 1928, next to today. I thought of you.`}),
  de: Object.freeze({title: place => `${place} um 1928, von oben`, text: place => `${place}, um 1928 von oben, daneben heute. Ich musste an dich denken.`}),   // no article: the name decides der, die or das, so the sentence starts with the name
});
const SMALL_WORDS = new Set(['der', 'die', 'das', 'des', 'dem', 'den', 'und', 'am', 'an', 'im', 'in', 'zum', 'zur', 'vom', 'von', 'bei']);
// The print title is upper case ("KARL-MARX-STRASSE": toUpperCase turned the ß into SS). For a sentence it becomes "Karl-Marx-Straße" again.
export function niceCase(upper) {
  const words = String(upper || '').toLowerCase().split(' ').map((word, i) => (i > 0 && SMALL_WORDS.has(word)) ? word : word.replace(/(^|[-.'’\/(\[])(\p{L})/gu, (m, a, b) => a + b.toUpperCase())).join(' ');
  return words.replace(/(\p{L})strasse\b/gu, '$1straße').replace(/\bStrasse\b/g, 'Straße');
}
// The name that goes into the sentence: the street or place as the search gave it (without house number, postcode, city) when it matches the print title, else the title in sentence case.
export function shareStreetName(state) {
  const title = clean(state?.title, YS_LIMITS.title * 2), first = clean(String(state?.address || '').split(',')[0], 80).replace(/\s+\d+\s?[a-zA-Z]?(?:[-\u2013/]\d+\s?[a-zA-Z]?)?$/, '').trim();
  if (first && title && first.toUpperCase().slice(0, title.length) === title) return first;
  return niceCase(title);
}
// The address everyone gets. `german` picks the short path (/1928 or /de/1928; both 301 to the product page and the fragment survives that hop, checked in Chromium and WebKit).
export function shareUrl(state, german = false) {
  const lat = Number(state?.lat), lon = Number(state?.lon);
  const parts = [`ys=${lat.toFixed(4)},${lon.toFixed(4)}`];   // four decimals, about 11 m: the same street spot and picture, not the exact door
  for (const [key, value] of [['t', clean(state?.title, YS_LIMITS.title)], ['a', clean(state?.area, YS_LIMITS.area)]]) if (value) parts.push(`${key}=${encodeURIComponent(value)}`);
  parts.push('via=share');
  return `${german ? SHARE_BASE.de : SHARE_BASE.en}#${parts.join('&')}`;
}
// Everything the three ways need, from one state: the native sheet payload, the WhatsApp and mailto addresses, the plain link.
export function shareLinks(state, german = false) {
  const lang = german ? 'de' : 'en', place = shareStreetName(state) || (german ? 'diese Straße' : 'this street'), url = shareUrl(state, german);
  const title = SHARE_TEXT[lang].title(place), text = SHARE_TEXT[lang].text(place);
  return {url, title, text, native: {title, text, url},
    whatsapp: `https://wa.me/?text=${encodeURIComponent(`${text}\n${url}`)}`,
    mailto: `mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(`${text}\n\n${url}`)}`};
}
export const SHARE_LABEL = 'Send this to someone who lived here';
// `native` true (a phone that has the share sheet): one outline button. Otherwise (desktop, or no sheet): the line, then WhatsApp, Email and Copy link, equal outline buttons.
// The status line is read aloud (role=status) and stays invisible until something went wrong; "Link copied" shows on the Copy button itself so nothing moves.
export const shareBoxHtml = ({hidden = false, native = false} = {}) => native
  ? `<div class="ys-share ys-share-native" data-ys="share" ${hidden ? 'hidden' : ''}>
        <button type="button" class="ys-share-main" data-ys="sharego">${SHARE_LABEL}</button>
        <p class="ys-share-status" data-ys="sharestatus" role="status" aria-live="polite"></p>
      </div>`
  : `<div class="ys-share" data-ys="share" ${hidden ? 'hidden' : ''}>
        <p class="ys-share-t">${SHARE_LABEL}</p>
        <div class="ys-share-actions">
          <a class="ys-share-btn" data-ys="sharewa" href="https://wa.me/" target="_blank" rel="noopener">WhatsApp</a>
          <a class="ys-share-btn" data-ys="sharemail" href="mailto:">Email</a>
          <button type="button" class="ys-share-btn" data-ys="sharecopy">Copy link</button>
        </div>
        <p class="ys-share-status" data-ys="sharestatus" role="status" aria-live="polite"></p>
      </div>`;
// Phones with the system share sheet use it; a desktop browser that has navigator.share (Safari, Edge) still gets the three buttons, because there the sheet is a poor menu.
export const shareNativeAvailable = () => typeof navigator !== 'undefined' && typeof navigator.share === 'function' && !!globalThis.matchMedia?.('(pointer: coarse)')?.matches;
export function buildCustomText(state, search, reserve = 0) {
  if(isHomes(state))return encodeHomes({homes:state.homes.slice(0,Number(state.homesCount)),heading:state.heading,colour:ysColour(state),lang:new URLSearchParams(search??location.search).get('lang')==='de'?'de':'en',ref:adRef(search).slice(0,24)});
  const title = clean(state.title, YS_LIMITS.title).toUpperCase(), area = clean(state.area, YS_LIMITS.area), line = clean(state.line, YS_LIMITS.line);
  const [lat, lon] = [Number(state.lat), Number(state.lon)];
  // Compact delimiters preserve all printable text within Wix's actual 200-character limit.
  const parts = [`Map point ${lat.toFixed(5)},${lon.toFixed(5)}`, `Title:${title}|Area:${area}`, ...(line ? [`Line:${line}`] : []), `Layout:${ysLayout(state)}`, `Colour:${ysColour(state)}`, ...(ysDesign(state) === 'atlas' ? ['Design:atlas'] : [])];   // the Ref gives way when the 200 characters are full (the longest line without it is 199)
  if(new URLSearchParams(search??(typeof location!=='undefined'?location.search:'')).get('lang')==='de')parts.push('Lang:de');
  const journeyRef = typeof window !== 'undefined' && /^[a-z0-9]{6,16}$/.test(window.__bwStoreJourneyRef || '') ? `j${window.__bwStoreJourneyRef}` : '';
  const ref = [LANDING_SOURCE && `src.${LANDING_SOURCE}`, journeyRef, adRef(search)].filter(Boolean).join('~');   // source first, so a short room keeps it
  const room = YS_LIMITS.details - parts.join('//').length - '//Ref:'.length - reserve;   // `reserve`: characters the caller still adds to the line (the 1979 page's Design part)
  const firstSrc = typeof window !== 'undefined' && /^[a-z0-9_.:\/-]{1,60}$/.test(window.__bwYsFirstSrc || '') ? window.__bwYsFirstSrc : '';   // the page was opened from a preview mail whose token carried the first visit's source
  const refText = firstSrc ? refWithFirst(ref, `f.${firstSrc}`, room) : ref;   // without a first source the Ref is byte for byte what it was
  if (refText && room >= 6) parts.push(`Ref:${refText.slice(0,room)}`);
  const details=parts.join('//');
  if(details.length>YS_LIMITS.details)throw Error('PRINT_DETAILS_TOO_LONG');
  return {[YS_FIELDS.address]:clean(state.address,YS_LIMITS.address),[YS_FIELDS.details]:details};
}
// The Ref with the first-touch part last. When the 200 characters are tight, the ad part, then the journey id give way before the first source does;
// the source label of this visit (src.<label>) always stays. If even that plus the first source does not fit, the Ref stays as it was (cut at the room by the caller).
// A plain function declaration on purpose: it sits inside the text buildCustomText is evaluated from by tests/paid-attribution.test.mjs, and is exported after YS_SIZES.
function refWithFirst(ref, first, room) {
  const kind = part => /^src\./.test(part) ? 'src' : /^j[a-z0-9]{6,16}$/.test(part) ? 'j' : 'ad';
  const pieces = String(ref || '').split('~').filter(Boolean);
  for (const drop of [[], ['ad'], ['ad', 'j']]) {
    const text = [...pieces.filter(part => !drop.includes(kind(part))), first].join('~');
    if (text.length <= room) return text;
  }
  return ref;
}
// Size x paper variants (Yusuf, 24 Oct 2026). Prices mirror the Wix variants (output/store-variants-20261024/variants.json);
// Wix charges its own variant price at checkout, these only label the choice.
export const YS_SIZES = Object.freeze(['30 x 40 cm', '45 x 60 cm']);
export {refWithFirst};   // declared as a plain function inside buildCustomText's text above
export const YS_PAPERS = Object.freeze([
  {name: 'Classic Matte', label: 'Matte', labelDe: 'Matt', note: 'Uncoated matte paper, crisp white finish.', price: [29.90, 44.90]},
  {name: 'Classic Semi-Gloss', label: 'Semi-Gloss', labelDe: 'Seidenmatt', note: 'Satin paper with a soft sheen.', price: [29.90, 44.90]},
  {name: 'Museum-Quality Matte', label: 'Museum-Quality Matte', labelDe: 'Museumspapier matt', note: '250 g archival matte paper, warm off-white.', price: [49.90, 69.90]},
]);
// Retired Premium poster twins and short UI labels resolve to the active Classic Wix variant names and prices.
export const YS_PAPER_ALIASES = Object.freeze({
  'Classic Matte': 'Classic Matte',
  'Classic Semi-Gloss': 'Classic Semi-Gloss',
  'Museum-Quality Matte': 'Museum-Quality Matte',
  'Premium Matte': 'Classic Matte',
  'Premium Semi-Gloss': 'Classic Semi-Gloss',
  'Matte': 'Classic Matte',
  'Semi-Gloss': 'Classic Semi-Gloss',
});
export const normalizePaper = name => Object.hasOwn(YS_PAPER_ALIASES, name) ? YS_PAPER_ALIASES[name] : YS_DEFAULT_PAPER;
export const ysPaperLabel = (paper, german = false) => {
  const entry = typeof paper === 'string' ? YS_PAPERS.find(p => p.name === normalizePaper(paper)) : paper;
  if (!entry) return String(paper || '');
  return german ? (entry.labelDe || entry.label || entry.name) : (entry.label || entry.name);
};
export const YS_FRAMED_ID = '33c1b670-fadc-4bcf-a1a5-82cc14b668ea';
export const YS_CANVAS_ID = '6cf293bb-ae66-4cc0-a028-e6c08a15b325';
export const YS_ALUMINIUM_PRICES = Object.freeze([89.90, 119.90]);
export const YS_ACRYLIC_PRICES = Object.freeze([109.90, 149.90]);
export const YS_FRAMES = Object.freeze(['Black', 'White', 'Natural wood']);
export const ysMounted = state => !isHomes(state) && ['framed','canvas','aluminium','acrylic'].includes(state.format);
export const ysFrame = state => YS_FRAMES.includes(state.frame) ? state.frame : 'Black';
export const YS_FRAMED_PAPERS = Object.freeze([
  {name:'Premium Matte',note:'Smooth matte paper, bright white finish.'},
  {name:'Fine Art',note:'Fine Art paper, printed with 12 inks for deeper tones.'}
]);
const sizeKey = state => ysMounted(state) ? state.format+'Size' : 'size';
export const ysSize = state => (YS_SIZES.includes(state[sizeKey(state)]) ? state[sizeKey(state)] : YS_SIZES[0]);
// The page opens on the cheapest poster, 30 x 40 Classic Matte (Yusuf, 26 Oct 2026: "default printed seçili ürün bence en ucuz olanı olmalı").
const YS_DEFAULT_PAPER = 'Classic Matte';
export const ysPaper = state => ysMounted(state) && state.format==='framed' ? YS_FRAMED_PAPERS.find(p=>p.name===state.framedPaper)||YS_FRAMED_PAPERS[0] : YS_PAPERS.find(p => p.name === normalizePaper(state.paper)) || YS_PAPERS.find(p => p.name === YS_DEFAULT_PAPER);
// Homes prices did not change on 12 Nov 2026 (single-poster prices fell for the Posterflow route), so they keep their own table.
const HOMES_PRICES = Object.freeze({'Classic Matte': [54.90, 69.90], 'Classic Semi-Gloss': [54.90, 69.90], 'Museum-Quality Matte': [69.90, 89.90]});
export const ysPrice = state => state.format === 'aluminium' ? YS_ALUMINIUM_PRICES[YS_SIZES.indexOf(ysSize(state))] : state.format === 'acrylic' ? YS_ACRYLIC_PRICES[YS_SIZES.indexOf(ysSize(state))] : isHomes(state) ? HOMES_PRICES[ysPaper(state).name][YS_SIZES.indexOf(ysSize(state))] : ysPaper(state).price[YS_SIZES.indexOf(ysSize(state))];
export const ysChoices = state => ysMounted(state) ? ['canvas','aluminium','acrylic'].includes(state.format) ? {Size:ysSize(state)} : {Size:ysSize(state),Frame:ysFrame(state),Paper:ysPaper(state).name} : ({Size: ysSize(state), Paper: ysPaper(state).name});
export const euro = n => `€${n.toFixed(2)}`;
// Digital file (Yusuf, 26 Oct 2026: a cheap print-it-yourself version next to the poster). A separate Wix digital product with the same two
// map fields; the file is made with make_print.py --digital and sent by email. Offered only when the shop catalogue carries that product.
export const YS_DIGITAL_ID = '9b6fbecf-32e4-27dc-f3e6-9c887fe7f495';
export const YS_DIGITAL_PRICE = 14.90;
export const ysDigital = state => state.format === 'digital';
export const ysProductId = (state, wallIds = null) => isHomes(state) ? HOMES_CONFIG.products[ysDigital(state)?"digital":"poster"] : (ysDigital(state) ? YS_DIGITAL_ID : state.format === 'aluminium' ? (wallIds?.aluminium || null) : state.format === 'acrylic' ? (wallIds?.acrylic || null) : ysMounted(state) ? (state.format==='framed'?YS_FRAMED_ID:YS_CANVAS_ID) : YS_PRODUCT_ID);
const DIGITAL_SPEC = 'Digital file · JPG + PDF · 45 x 60 cm at 300 ppi';
const DIGITAL_DELIVERY = 'Prints cleanly at 30 x 40 cm too. Nothing is shipped, so it works anywhere.';
export const MOUNTED_DELIVERY = 'Free delivery. Germany 5 to 8 working days, most of the EU 6 to 12, US 8 to 14. Exact days at checkout.';
export const WALL_BOARD_DELIVERY = 'Free delivery to Germany, the EU and the US. Exact days at checkout. Each print is made to order after I check your spot.';
export const MOUNTED_CHRISTMAS = 'For Christmas: order framed or canvas by 8 December (Germany), 4 December (most of the EU, UK) or 1 December (US).';
export const mountedChristmasOpen = (now=Date.now()) => now < Date.parse('2026-12-09T00:00:00+01:00');
export const FRAMED_SPEC = 'Wooden frame with acrylic glass. Hanging kit included.';
export const CANVAS_SPEC = 'On canvas, stretched over a 2 cm wooden frame. Ready to hang.';
export const ALUMINIUM_SPEC = 'Printed directly on 3 mm white-coated aluminium composite (Alu-Dibond), matte finish. Hanging hardware included; exact type varies by local printing partner.';
export const ACRYLIC_SPEC = 'Printed behind 4 mm clear acrylic glass for extra depth. Pre-drilled corners with a complimentary 4-screw standoff kit included.';
const POSTER_DELIVERY = 'Arrives in 3 to 5 working days in Germany, 4 to 9 elsewhere. Frame not included.';
export const POSTER_DELIVERY_MUSEUM = 'Arrives in 5 to 8 working days in Germany, 5 to 10 elsewhere. Frame not included.';
const captionFor = (state, live) => live && ysLayout(state)==='1928-only' ? 'Your home in 1928. One large aerial photograph, with your building marked.' : (ysDigital(state) ? (live ? CAPTION_LIVE.replace('Your poster, SIZE', 'Your digital file') : 'Example file. Search an address to see your home, then add your own words.') : (live ? CAPTION_LIVE : CAPTION_EXAMPLE).replace('SIZE', ysSize(state)));
// Everything the print needs except the buyer's "yes, I see the 1928 photo": the add buttons are live from here on (25 Oct 2026).
export function readyToCheck(state) {
  if(isHomes(state))return homesReady(state);
  return Number.isFinite(state.lat) && Number.isFinite(state.lon) && inBerlin(state.lat, state.lon) && state.noPhoto !== true && clean(state.address, 80).length > 0 &&
    clean(state.title, 24).length > 0 && clean(state.area, 30).length > 0;
}
// The cart request itself still needs that yes, given once per spot in the confirm panel the add buttons open.
// An image review is local to this state object. Nothing about the position goes to the counter.
// The store remounts the controls BEFORE its final readyToAdd check. Keep proof of a real
// click across that paint, and invalidate it on a different point/layout or a negative answer.
const reviewed = new WeakMap(), pendingPhotos = new WeakMap();
const reviewKey = s => [s.lat, s.lon, ysLayout(s), ysDesign(s)].join('|');
// The location changes synchronously, hashchange follows on a later task. An old answer
// cannot authorise an add in that gap, even if the answer button is still on the page.
const linkedForms = new WeakSet();
const nextLink = state => linkedForms.has(state) && !!location.hash && splitPreviewToken(location.hash, '').changed;
const canReview = s => !s.previewSuperseded && !nextLink(s) && readyToCheck(s) && !s.blank && s.reviewPhase === 'ready';
export const readyToAdd = state => isHomes(state) ? homesReady(state) :
  !state.previewSuperseded && !nextLink(state) && readyToCheck(state) && !state.blank && state.seen === true && reviewed.get(state)?.key === reviewKey(state);

const ysGerman = () => { try { return new URLSearchParams(location.search).get('lang') === 'de'; } catch (e) { return false; } };
const optionImage28 = (kind, layout) => new URL(`./assets/options/${kind}-${layout}${ysGerman() ? '-de' : ''}.jpg`, import.meta.url).href;
const DESIGN_28 = () => (ysGerman()
  ? {label: 'Design', classic: 'Klassisch', atlas: 'Atlas (wie 1979)', hint: 'Atlas: dasselbe Design wie der 1979-Druck, passend daneben.'}
  : {label: 'Design', classic: 'Classic', atlas: 'Atlas (like 1979)', hint: 'Atlas: the same design as the 1979 print, to hang next to it.'});
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
// One marker per photo, centred, in the photo's own 1400 x 746 units: the survey cross of make_print.ring() (26 Oct 2026, Yusuf picked it
// over the yellow ring). Arms from 0.35 to 0.75 of the 26 m radius (98.91 units), cream 2.4 units on a dark 4.4-unit hairline, open centre.
const crossSvg = (pw, ph, cls) => {
  const r = RING * pw / GROUND_W, g = r * 0.35, L = r * 0.75, x = pw / 2, y = ph / 2;
  const arms = [[x - L, y, x - g, y], [x + g, y, x + L, y], [x, y - L, x, y - g], [x, y + g, x, y + L]].map(a => a.map(v => v.toFixed(2)));
  const draw = (stroke, w) => arms.map(([x1, y1, x2, y2]) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${w}"/>`).join('');
  return `<svg class="${cls}" viewBox="0 0 ${pw} ${ph}" aria-hidden="true">${draw('#141414', 4.4)}${draw('#FAF7EE', 2.4)}</svg>`;
};
const CROSS_SVG = crossSvg(PHOTO.w, PHOTO.h, 'ys-ring ys-ring-c'), CROSS_SVG_V4 = crossSvg(PHOTO_V4.w, PHOTO_V4.h, 'ys-ring ys-ring-v4');   // the Atlas cross is cut for its own 1272 : 760 photo
const RING_SVG = CROSS_SVG + CROSS_SVG_V4;
// The preview is the print itself: a 30 x 40 cm sheet laid out on make_print.py's 1800 x 2400 design grid (CSS unit --u = 1/1800 of the sheet width; the words are SVG text on the same grid).
// Title size follows the generator: 118 (96 above 16 letters), shrunk by 4 until it fits the 1400-unit width of the photos (never below 48).
export const titleSize = title => (String(title || '').length <= 16 ? 118 : 96);
const CAPTION_LIVE = `Your poster, SIZE: 1928 above, today below, same ground and scale. ${globalThis.matchMedia?.('(pointer: fine)')?.matches?'Click':'Tap'} either photo to move the cross.`;
const CAPTION_EXAMPLE = 'Example poster, SIZE. Search an address to see your home, then add your own words.';
// Trust strip next to the add buttons (Yusuf, 27 Oct 2026). True statements only: the poster ships free to DE, EU, UK and US; Gelato prints it in
// Czechia or Poland, so "Printed in Europe" and never "Germany"; a misprinted or damaged poster is reprinted free (YS_FAQ says the same); checkout
// takes cards only today, so no other payment brand is named or shown. The card marks themselves sit in the buy box (storefront-element.js).
const TRUST_ICON = {
  truck: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 6h11v9H2zM13 9h4l3 3v3h-7zM6 18.5a1.5 1.5 0 1 0 0-.01M17 18.5a1.5 1.5 0 1 0 0-.01"/></svg>',
  pin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s6-5.6 6-11a6 6 0 0 0-12 0c0 5.4 6 11 6 11zM12 12.2a2.2 2.2 0 1 0 0-.01"/></svg>',
  redo: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 1 0 3-6.2M4 4v4.5h4.5"/></svg>',
  lock: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3"/></svg>',
  mail: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18v12H3zM3 7l9 6 9-6"/></svg>',
  file: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h8l4 4v14H6zM14 3v4h4"/></svg>',
};
const TRUST = {
  poster: [['truck', 'Free delivery to Germany, the EU and the US'], ['pin', 'Printed in Europe'], ['redo', 'Misprinted or damaged? Reprinted free']],
  digital: [['mail', 'Sent by email within 24 hours'], ['file', 'JPG and PDF, 45 x 60 cm at 300 ppi'], ['redo', 'Something wrong with the file? I fix it']],
};
const trustItems = kind => TRUST[kind].map(([icon, text]) => `<li>${TRUST_ICON[icon]}<span>${text}</span></li>`).join('');
// `secure` adds the "Secure checkout" item (the compact copy under the poster has no card marks next to it).
export const trustHtml = (secure = false, cls = '') => ['poster', 'digital'].map(kind => `<ul class="ys-trust ${cls}" data-ys-legal="${kind}" ${kind === 'digital' ? 'hidden' : ''} aria-label="Why you can buy with confidence">${trustItems(kind)}${secure ? `<li>${TRUST_ICON.lock}<span>Secure checkout</span></li>` : ''}</ul>`).join('');
// The line under the search box reads as a hint until a search runs (it keeps one line of height, so nothing below it moves).
const SEARCH_HINT = 'Any home, yours now or from years ago. The preview is free.';
const NO_PHOTO_SHORT = 'There is no 1928 photograph of this spot. Try a place nearby.', NO_PHOTO_LONG = 'The 1928 survey did not reach that spot, so I cannot print it. Try a place nearby, or tap the photo to move the cross.';
const SEARCH_HINT_HTML = 'Any home, yours now or from years ago. <span class="ys-note-free">The preview is free.</span>';
// 24 Dec 2026, the GMX / WEB.DE inbox ad (utm_source=uim, readers 55+): the first screen of the plain 1928 page asks for the address first. Only those visitors get any of the markup below. The host
// attribute data-ys-ad (set here and by the loading box, removed at the first spot) is what storefront.css reads; data-ys-adv (same setters) stays for the whole visit: the order and text sizes after the
// pick (storefront.css, design2.js) and the words in the phone buy bar (storefront-element.js). Own strings in both languages, so ys-de.js stays untouched (bw-raw).
export const ysAdVisit = search => { try { return new URLSearchParams(search ?? location.search).get('utm_source') === 'uim'; } catch (e) { return false; } };
// Three places inside the 1928 aerial survey, shaped like a result of the address search (so title, area and address come out the same way). Coordinates: OpenStreetMap, read 24 Dec 2026.
export const YS_AD_EXAMPLES = Object.freeze([
  {name: 'Alexanderplatz', lat: 52.52198, lon: 13.41364, osm: ['place', 'square'], address: {square: 'Alexanderplatz', suburb: 'Mitte', postcode: '10178'}},
  {name: 'Brandenburger Tor', lat: 52.51627, lon: 13.3777, osm: ['historic', 'city_gate'], address: {suburb: 'Mitte', postcode: '10117'}},
  {name: 'Hermannplatz', lat: 52.48709, lon: 13.4248, osm: ['place', 'square'], address: {square: 'Hermannplatz', suburb: 'Neukölln', postcode: '10967'}},
].map(Object.freeze));
export const YS_AD_TEXT = Object.freeze({
  de: Object.freeze({head: 'Welche Berliner Straße soll ich zeigen?', hint: 'Die Vorschau ist kostenlos.',
    price: 'Als Poster {p}, Versand in Deutschland inklusive.', priceFile: 'Als Druckdatei {d}.', barShip: 'inkl. Versand', digitalNote: 'JPG + PDF per E-Mail',
    posterLine: 'Poster {s}, ohne Rahmen. Versand in Deutschland inklusive.', digitalLine: 'JPG und PDF per E-Mail, kein Versand.', framedLine: 'Gerahmter Druck {s}. Versand in Deutschland inklusive.',
    canvasLine: 'Leinwanddruck {s}. Versand in Deutschland inklusive.', aluminiumLine: 'Alu-Dibond-Druck {s}. Versand in Deutschland inklusive.', acrylicLine: 'Acrylglasdruck {s}. Versand in Deutschland inklusive.', examples: 'Oder ein Beispiel:', button: '1928 ansehen',
    placeholder: 'z. B. Bergmannstraße 12', own: 'Jetzt die eigene Adresse eingeben', isExample: 'Beispiel: {place}', confirm: 'Achtung: Das ist das Beispiel {place}. Für die eigene Straße bitte zuerst die Adresse eingeben.',
    loading: 'Einen Moment, das Beispiel wird geladen.',
    email: 'Vorschau per E-Mail erhalten', back: 'Zurück zu den Fotos',
    look: 'Fotos groß ansehen', around: 'Um 1928', today: 'Heute', toPoster: 'Weiter zum Poster', move: 'Ausschnitt verschieben', moveHint: 'Jetzt auf die gewünschte Stelle im Foto tippen.',
    close: 'Schließen', photoWait: 'Das Foto wird geladen.', noOld: 'Für diese Stelle gibt es kein Luftbild von 1928.', same: 'Oben um 1928, unten heute, gleicher Ausschnitt und Maßstab.'}),
  en: Object.freeze({head: 'Which Berlin street shall I show you?', hint: 'The preview is free.',
    price: 'As a poster {p}, shipping within Germany included.', priceFile: 'As a digital file {d}.', barShip: 'shipping included', digitalNote: 'JPG + PDF by email',
    posterLine: 'Poster {s}, unframed. Shipping within Germany included.', digitalLine: 'JPG and PDF by email, nothing is shipped.', framedLine: 'Framed print {s}. Shipping within Germany included.',
    canvasLine: 'Canvas print {s}. Shipping within Germany included.', aluminiumLine: 'Alu-Dibond print {s}. Shipping within Germany included.', acrylicLine: 'Acrylic glass print {s}. Shipping within Germany included.', examples: 'Or an example:', button: 'See 1928',
    placeholder: 'e.g. Bergmannstraße 12', own: 'Now enter your own address', isExample: 'Example: {place}', confirm: 'Please note: this is the {place} example, not your street. Enter your address first.',
    loading: 'One moment, the example is loading.',
    email: 'Email me this preview', back: 'Back to photos',
    look: 'See the photos large', around: 'Around 1928', today: 'Today', toPoster: 'On to the poster', move: 'Move the spot', moveHint: 'Now tap the place you want in the photo.',
    close: 'Close', photoWait: 'The photo is loading.', noOld: 'There is no 1928 photo of this spot.', same: '1928 above, today below, same ground and scale.'}),
});
const ysAdText = german => YS_AD_TEXT[german ? 'de' : 'en'];
// The short price line of the first screen, from the prices the page holds (never typed here). Empty while the poster price is not known; the file sentence only when the file is on offer.
export const ysAdPriceText = (german, poster, digital) => {
  const money = value => new Intl.NumberFormat(german ? 'de-DE' : 'en-IE', {style: 'currency', currency: 'EUR'}).format(value), known = value => Number.isFinite(value) && value > 0;
  return known(poster) ? ysAdText(german).price.replace('{p}', money(poster)) + (known(digital) ? ' ' + ysAdText(german).priceFile.replace('{d}', money(digital)) : '') : '';
};
// The line under the Poster / print file buttons on a phone: what the chosen format and size is, and how it gets to the buyer.
export const ysAdFormatLine = (german, format, size) => (ysAdText(german)[(format || 'poster') + 'Line'] || '').replace('{s}', String(size || '').replace(' x ', '\u00a0×\u00a0'));
// The headline, the three examples and the price line, written before the search label. `early` = the loading box (other attribute names, so the page never queries the box). `prices` = {poster, digital}, when already known.
export const ysAdTopHtml = (german, early = false, prices = {}) => `<p class="ys-ad-head bw-raw">${ysAdText(german).head}</p><div class="ys-ad-ex bw-raw" role="group" aria-label="${ysAdText(german).examples}"><p>${ysAdText(german).examples}</p>${YS_AD_EXAMPLES.map((e, i) => `<button type="button" class="ys-ad-chip" data-${early ? 'yb' : 'ys'}-example="${i}">${e.name}</button>`).join('')}</div><p class="ys-ad-price bw-raw" data-${early ? 'yb' : 'ys'}="adprice">${ysAdPriceText(german, prices.poster, prices.digital)}</p>`;
export const ysAdHintHtml = german => `<span class="ys-note-free bw-raw">${ysAdText(german).hint}</span>`;
// The longer button label and the street-and-number placeholder, on every width (25 Dec 2026; before that phones and upright tablets only).
export const ysAdField = german => ({button: ysAdText(german).button, placeholder: ysAdText(german).placeholder});
// The photos large (ad visitors, 24 Dec 2026). The ad promises the view from above, but in the preview each photo is only about 160 x 85 px on a phone, and a tap on it moved the cross without a word. For these
// visitors a tap now opens both photos in full width, one under the other, drawn from the painted canvases of the sheet (same colours, same cross, same PREVIEW mark). "Move the spot" lets the next tap on a
// photo move the cross as before. The cross, undo and the cart data are not touched by any of this.
const LOOK_ICON = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M10.5 4a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13zm4.8 11.3L20.5 20.5M10.5 8v5M8 10.5h5"/></svg>';
const CLOSE_ICON = '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" d="M6 6l12 12M18 6L6 18"/></svg>';
export const ysAdLookHtml = german => { const t = ysAdText(german); return `<div class="ys-look bw-raw" data-ys="look" hidden><button type="button" class="ys-look-btn" data-ys="lookbtn">${LOOK_ICON}<span>${t.look}</span></button><p class="ys-look-hint" data-ys="lookhint" role="status" hidden></p></div>`; };
export const ysAdBigHtml = german => { const t = ysAdText(german), shot = (layer, caption) => `<figure data-ys-shot="${layer}"><div class="ys-zoom-shot"><canvas role="img" aria-label="${caption}" hidden></canvas><span class="ys-zoom-cross"></span><span class="ys-wm" aria-hidden="true"></span><span class="ys-zoom-wait" role="status"></span></div><figcaption>${caption}</figcaption></figure>`;
  return `<dialog class="ys-zoom bw-raw" data-ys="big" aria-labelledby="ys-zoom-title" tabindex="-1"><div class="ys-zoom-head">
    <button type="button" class="ys-zoom-link" data-ys="bigback" hidden><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M20 12H4m7-7-7 7 7 7"/></svg>${t.back}</button>
    <h2 id="ys-zoom-title" data-ys="bigtitle"></h2><button type="button" class="ys-zoom-x" data-ys="bigclose" aria-label="${t.close}">${CLOSE_ICON}</button></div><div class="ys-zoom-body">
    ${shot('archive', t.around)}${shot('today', t.today)}
    <button type="button" class="ys-zoom-link" data-ys="bigmail" hidden>${MAIL_ICON_SVG}<span>${t.email}</span></button>
    <p class="ys-zoom-none" data-ys="bignone" hidden>${t.noOld}</p></div><div class="ys-zoom-foot"><button type="button" class="primary ys-zoom-go" data-ys="biggo">${t.toPoster}</button><button type="button" class="ys-zoom-move" data-ys="bigmove">${t.move}</button></div></dialog>`; };
// Returns {open, paint, disarm, armed, shut}. `shut` closes without moving the page or the focus and says whether it was open (a remount of the configurator).
function wireAdLook(host, state, {$, german, track, showSheet, posterTrial}) {
  const dialog = $('big'), opener = $('lookbtn'), hint = $('lookhint'), t = ysAdText(german);
  if (!dialog || !opener) return null;
  const body = dialog.querySelector('.ys-zoom-body'), mailLink = $('bigmail'), mailBack = $('bigback'), form = $('mail');
  let armed = false, lock = null, watch = 0;
  // Borrow the single working form, including its listeners, consent details and send status.
  // Leave its space on the page so opening the form cannot move the poster behind the dialog.
  let place = null, photoScroll = 0;
  let awaitingExposure = false, trialLabel = false;
  // Decide before the first visible frame. A hidden or covered button is not an exposure.
  // Never switch an already visible control when the visitor's photos finish loading.
  function offer(quiet = false) {
    if (!german || !posterTrial || !dialog.open || place || document.hidden) return;
    try {
      const button = $('biggo'), root = host.getRootNode();
      if (button.hidden || button.checkVisibility?.({opacityProperty:true, visibilityProperty:true}) === false) return;
      const r = button.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
      if (!r.width || !r.height || (root.host && document.elementFromPoint(x,y) !== root.host) ||
          !button.contains(root.elementFromPoint(x,y))) return;
      awaitingExposure = false;
      const arm = !state.example && posterTrial(!quiet);
      trialLabel = arm === 'b';
      const text = trialLabel ? 'Poster und Preise ansehen' : t.toPoster;
      if (button.textContent !== text) button.textContent = text;
    } catch (e) { /* The poster action remains usable even if measurement is unavailable. */ }
  }
  // The keyboard can cover the lower send option without changing 100dvh.
  // Keep the form inside the visible part of the screen and let its body scroll on short phones.
  const viewport = globalThis.visualViewport;
  function fitMail() {
    const keyboard = place && viewport && viewport.scale === 1 && viewport.height < document.documentElement.clientHeight - 80;
    dialog.style.top = keyboard ? viewport.offsetTop + 8 + 'px' : '';
    dialog.style.bottom = keyboard ? 'auto' : '';
    dialog.style.maxHeight = keyboard ? viewport.height - 16 + 'px' : '';
    if (keyboard && host.getRootNode().activeElement === $('mailemail')) {
      const area = body.getBoundingClientRect(), field = $('mailemail').getBoundingClientRect();
      const clipped = $('mailgo').getBoundingClientRect().bottom - area.bottom + 4;
      if (clipped > 0) body.scrollTop += Math.max(0, Math.min(clipped, field.top - area.top - 6));
    }
  }
  function showPhotos() {
    if (!place) return;
    viewport?.removeEventListener('resize', fitMail);
    viewport?.removeEventListener('scroll', fitMail);
    place.replaceWith(form); place = null; fitMail();
    dialog.removeAttribute('data-mail');
    mailBack.hidden = true; $('bigtitle').hidden = false;
    body.scrollTop = photoScroll;
  }
  mailLink.addEventListener('click', () => {
    if (place || form.hidden || mailLink.hidden || !dialog.open) return;
    photoScroll = body.scrollTop;
    place = document.createElement('div');
    place.style.height = form.offsetHeight + 'px';
    form.before(place);
    dialog.setAttribute('data-mail', '');
    $('bigtitle').hidden = true; mailBack.hidden = false;
    body.append(form); body.scrollTop = 0;
    viewport?.addEventListener('resize', fitMail);
    viewport?.addEventListener('scroll', fitMail);
    fitMail();
    track('zoommail');
    $('mailemail').focus({preventScroll: true});
  });
  mailBack.addEventListener('click', () => { showPhotos(); mailLink.focus({preventScroll: true}); });
  // The page behind stays where it is while the dialog is up. The shop's stylesheet cannot reach the page from the shadow root, so it is set here. On <body> only: the site gives <body> its own overflow, which
  // the window uses; locking <html> would turn <body> into a scroller of its own and the page would jump to its top. A redraw that takes the dialog away releases it too.
  const hold = () => { if (lock) return; lock = {style: document.body.style.overflow, y: scrollY}; document.body.style.overflow = 'hidden'; watch = setInterval(() => {
    if (!dialog.isConnected) release();
    else if (awaitingExposure) offer();
    else if (trialLabel && !posterTrial(false)) { trialLabel = false; $('biggo').textContent = t.toPoster; }
  }, 400); };
  const release = () => { if (!lock) return false; showPhotos(); clearInterval(watch); document.body.style.overflow = lock.style; if (Math.abs(scrollY - lock.y) > 2) scrollTo({top: lock.y, behavior: 'instant'}); lock = null; return true; };
  const shut = () => { if (dialog.open) dialog.close(); return release(); };
  const back = () => opener.focus({preventScroll: true});
  const disarm = () => { armed = false; host.removeAttribute('data-ys-move'); hint.hidden = true; hint.textContent = ''; };
  function paint() {
    if (!dialog.open) return;
    const none = !!state.noPhoto, only = ysLayout(state) === '1928-only';
    $('bigtitle').textContent = host.querySelector('.ys-ptitle')?.textContent || '';
    for (const shot of dialog.querySelectorAll('[data-ys-shot]')) {
      const archive = shot.dataset.ysShot === 'archive', slot = $(archive ? 'photo-1928' : 'photo-today');
      shot.hidden = archive ? none : only;   // a spot without a 1928 photo shows no blank picture
      // The action shares the last caption line, including on the single-photo print.
      if (archive === only) {
        const caption = shot.querySelector('figcaption');
        if (mailLink.parentElement !== caption) caption.append(mailLink);
      }
      const source = slot.querySelector(':scope > canvas'), canvas = shot.querySelector('canvas'), wait = shot.querySelector('.ys-zoom-wait'), cross = shot.querySelector('.ys-zoom-cross');
      const ready = !!(source && source.width && source.height);
      canvas.hidden = !ready; wait.hidden = ready; cross.hidden = !ready;
      if (!ready) { wait.textContent = slot.querySelector('.ys-status')?.textContent || t.photoWait; continue; }
      canvas.width = source.width; canvas.height = source.height; canvas.getContext('2d').drawImage(source, 0, 0);
      shot.querySelector('.ys-zoom-shot').style.aspectRatio = `${source.width} / ${source.height}`;
      const ring = slot.querySelector(ysDesign(state) === 'atlas' ? '.ys-ring-v4' : '.ys-ring-c')?.cloneNode(true);
      if (ring) { ring.setAttribute('class', 'ys-ring'); cross.replaceChildren(ring); }
    }
    $('bignone').hidden = !none; $('biggo').hidden = none;
    $('bigmove').classList.toggle('primary', none);
    mailLink.hidden = none || form.hidden || !!state.blank || !readyToCheck(state);
    if (mailLink.hidden) showPhotos();
  }
  function open(quiet) {
    if (dialog.open) return true;
    if (host.querySelector?.('dialog[open]')) return false;
    if (!state.lat || !dialog.isConnected || typeof dialog.showModal !== 'function') return false;
    disarm(); if (host.dataset?.ysKb && $('pricepair')?.hasAttribute?.('data-ys-pair-buy')) host.dataset.ysKb = ''; hold();
    try { dialog.showModal(); } catch (e) { release(); return false; }
    paint(); dialog.querySelector('.ys-zoom-body').scrollTop = 0; dialog.focus({preventScroll: true});
    if (!quiet) track('zoom');
    awaitingExposure = !quiet && !!posterTrial && german;
    offer(quiet);
    return true;
  }
  // "On to the poster": the format buttons with their line, then the buy block, right under the pinned poster (phone flow) or under the shop bar, with the add button on screen.
  function toBuy() {
    const decision = host.querySelector?.('[data-ys-review-card]');
    if (decision && !decision.hidden) {
      const yes = decision.querySelector('[data-ys-yes]:enabled:not([hidden])');
      const target = yes?.getClientRects().length ? yes : decision.querySelector('[data-ys-pick-format]');
      target?.focus({preventScroll:true});
      showSheet();
      return;
    }
    const root = host.getRootNode(), add = root.querySelector?.('.surface [data-ys-add]'), box = add?.closest('.buy-box');
    if (!box) return;
    const stage = host.querySelector('.bw-flow .ys-stage'), bar = root.querySelector?.('.shopbar');
    const top = stage && getComputedStyle(stage).position === 'sticky' ? stage.offsetHeight : bar && /sticky|fixed/.test(getComputedStyle(bar).position) ? Math.max(0, bar.getBoundingClientRect().bottom) : 0;
    const pair = stage ? $('pricepair') : null, from = pair?.getClientRects().length ? pair : box;
    add.focus({preventScroll: true});
    let to = from.getBoundingClientRect().top - top - (from === pair ? 2 : 8);
    if (!stage) {   // one column without a pinned poster (upright tablet): the add button at the foot of the window and as much of the poster as fits above it; the buy box alone only when no poster would show
      const sheet = $('sheet').getBoundingClientRect(), low = add.getBoundingClientRect().bottom + 16 - innerHeight;
      if (sheet.bottom <= box.getBoundingClientRect().top && sheet.bottom - low - top > 160) to = Math.max(sheet.top - top - 12, low);
    }
    scrollTo({top: Math.max(0, Math.round(to + scrollY)), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'});
  }
  opener.addEventListener('click', () => open());
  $('bigclose').addEventListener('click', () => { shut(); back(); });
  $('biggo').addEventListener('click', () => { track('postergo'); shut(); toBuy(); });
  $('bigmove').addEventListener('click', () => { shut(); armed = true; host.setAttribute('data-ys-move', ''); hint.textContent = t.moveHint; hint.hidden = false; back(); showSheet(); });
  dialog.addEventListener('click', event => { if (event.target === dialog) { shut(); back(); } });   // the dialog has no padding, so only a tap on the backdrop reaches it
  // A finger or wheel on the dialog or its backdrop must not move the page; only the photo list may scroll, when it is longer than its box.
  const still = event => { if (!body.contains(event.target) || body.scrollHeight <= body.clientHeight) event.preventDefault(); };
  dialog.addEventListener('touchmove', still, {passive: false}); dialog.addEventListener('wheel', still, {passive: false});
  dialog.addEventListener('close', () => { if (release()) back(); });   // Escape or the phone's back gesture; the buttons above have already released
  return {open, paint, disarm, shut, armed: () => armed};
}

// GMX / WEB.DE, plain 1928 only. A view is independent of the way down the page.
// Use the main priced cart button as the same landmark on phones and desktops.
// The introductory prices and the separate quick-add under the print do not qualify.
function watchAdBuy(host, state, api) {
  const button = host.hasAttribute?.('data-review-one')
    ? host.querySelector('[data-ys-confirm="form"] [data-ys-yes]')
    : host.querySelector('.buy-box [data-ys-add]');
  if (!button || api.buyVisibleSeen || typeof IntersectionObserver !== 'function') return;
  const root = host.getRootNode(), dialog = host.querySelector('[data-ys="big"]'), sampleDialog = host.querySelector('[data-ys="sampledialog"]');
  let timer, since = null, inView = false, disposed = false;
  function visible() {
    if (!state.lat || button.disabled || dialog?.open || sampleDialog?.open || document.hidden) return false;
    if (button.checkVisibility?.({opacityProperty: true, visibilityProperty: true}) === false) return false;
    const r = button.getBoundingClientRect(), viewport = globalThis.visualViewport;
    const left = viewport?.offsetLeft || 0, top = viewport?.offsetTop || 0;
    const w = Math.min(r.right, left + (viewport?.width || innerWidth)) - Math.max(r.left, left);
    const h = Math.min(r.bottom, top + (viewport?.height || innerHeight)) - Math.max(r.top, top);
    if (!(w > 0 && h > 0 && w * h >= 0.75 * r.width * r.height)) return false;
    // IntersectionObserver alone misses the pinned print, a dialog and Wix's consent bar.
    const x = r.left + r.width / 2;
    return [0.25, 0.5, 0.75].every(f => {
      const y = r.top + r.height * f;
      return (!root.host || document.elementFromPoint(x, y) === root.host) &&
        button.contains(root.elementFromPoint(x, y));
    });
  }
  function stop() {
    disposed = true;
    clearTimeout(timer);
    observer.disconnect();
    document.removeEventListener('visibilitychange', check);
  }
  function check() {
    clearTimeout(timer);
    if (disposed) return;
    if (!button.isConnected || api.buyVisibleSeen) return stop();
    if (!inView || document.hidden) { since = null; return; }
    const now = performance.now();
    if (!visible()) since = null;
    else if (since === null) since = now;
    else if (now - since >= 1000) {
      stop();
      api.buyVisibleSeen = true;
      api.track?.('buyvisible');
      return;
    }
    // A covering layer can move without changing the intersection. Sample only
    // while the actual button intersects, and stop entirely after the first view.
    timer = setTimeout(check, since === null ? 400 : 125);
  }
  const observer = new IntersectionObserver(entries => {
    if (disposed) return;
    for (const entry of entries) {
      inView = entry.isIntersecting && entry.intersectionRatio >= 0.75;
      if (!inView) since = null;
    }
    document.removeEventListener('visibilitychange', check);
    if (inView) document.addEventListener('visibilitychange', check);
    check();
  }, {threshold: [0, 0.75, 1]});
  api.buyCleanup = stop;
  observer.observe(button);
}

// Yusuf, 25 Oct 2026: only 4 of the first 174 previews got past the old "I can see the 1928 photo" checkbox, which kept the add button grey two
// screens below the poster. Now an add button sits right under the poster and both add buttons are live; tapping one asks the same question
// once, in place, and "Yes" adds to the cart. `where` is "quick" (under the poster) or "form" (the buy box).
const confirmHtml = where => `<div class="ys-confirm" data-ys-confirm="${where}" role="group" aria-label="Check the 1928 photo" hidden>
      <p><strong>Quick check before it goes in your cart:</strong> can you see the 1928 aerial photo in the top picture? Nothing is ordered yet. If it is blank white, the 1928 survey did not reach that spot (far eastern edge of Berlin).</p>
      <div class="ys-confirm-row"><button type="button" class="primary" data-ys-yes>Yes, add to cart</button><button type="button" class="ys-link" data-ys-no>It is blank</button></div>
      <p class="ys-confirm-no" data-ys-noinfo hidden>The 1928 survey did not reach that spot, so I cannot print it. Try a place nearby, or tap the photo to move the cross.</p>
    </div>`;

export const FLOW_TABS = Object.freeze([['colour', 'Colour'], ['design', 'Design'], ['text', 'Text'], ['size', 'Size']]);
// The house poster has no colour and no design to choose (10 Dec 2026 candidate): two tabs, Size first.
export const FLOW_TABS_HOUSE = Object.freeze([['size', 'Size'], ['text', 'Text']]);
// The tab bar and the "Change address" row of the phone flow (shared by the 1928, 1979 and house pages): written next to the poster after the page markup. Nothing of it shows before an address is picked.
export const flowTabsHtml = (tabs, active) => `<div class="ys-tabs" data-ys="tabs" role="tablist" aria-label="Print options" data-n="${tabs.length}" hidden>${tabs.map(([key, label]) => `<button type="button" role="tab" id="ys-tab-${key}" data-ys-tab="${key}" aria-controls="ys-panel-${key}" aria-selected="${key === active}" tabindex="${key === active ? 0 : -1}">${label}</button>`).join('')}</div>`;
export const FLOW_ADDR_HTML = '<div class="ys-addr" data-ys="addrrow" hidden><button type="button" class="ys-addr-btn" data-ys="addrbtn" aria-expanded="false">Change address</button></div>';
// ---- The behaviour of the phone flow, shared by the 1928, 1979 and house configurators ----
// 10 Dec 2026: the block that ran inline in the 1928 mountConfigurator (9 Dec 2026), moved here word for word so the other two pages run the same code. `$` finds a [data-ys] element of the page, `input` is the search field,
// `tabs` the tab list and `first` the tab that shows first. Called only when the flow is on for this page (phone, gate). Returns {setTab, revealMail, paint}; `paint` is what showPoint calls once a spot is on the poster.
export function phonePricePair(de, {digitalNote = '', aboveBuy = false, framedFirst = false} = {}) {
  const box = (format, text, note = '') => `<button type="button" data-ys-pick-format="${format}" aria-pressed="false">${note ? `<span class="ys-pair-head"><span>${text}</span> <strong></strong></span> <small class="ys-pair-note">${note}</small>` : `<span>${text}</span> <strong></strong>`}</button>`;
  return `<div class="ys-price-pair bw-raw" data-ys="pricepair"${aboveBuy ? ' data-ys-pair-buy' : ''} role="group" aria-label="${de?'Druck oder Datei':'Print or file'}" hidden>${framedFirst ? `<button type="button" class="ys-pair-framed" data-ys-pick-format="framed" aria-pressed="false"><span class="ys-pair-what"><b>${de?'Gerahmt':'Framed'}</b> <small>${de?'Holzrahmen mit Acrylglas':'Wooden frame, acrylic glass'}</small></span> <strong></strong></button>` : ''}${box('poster',framedFirst?(de?'Nur Poster':'Poster only'):'Poster')}${box('digital',de?'Druckdatei':'Digital file',digitalNote)}</div>`;
}
const SAMPLE_ZOOM_ICON = '<svg viewBox="0 0 24 24" width="10" height="10" aria-hidden="true" focusable="false"><path fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" d="M10.5 4a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13zm4.8 11.3L20.5 20.5M10.5 8v5M8 10.5h5"/></svg>';
export const YS_SAMPLE_PROOF_DE = Object.freeze({
  triggerLabel: 'Druckfoto',
  triggerAria: 'Druckfoto: Echten Probedruck ansehen',
  dialogTitle: 'Echter Probedruck (Beispiel)',
  intro: 'Detailaufnahmen meines eigenen Probedrucks der Marzahner Promenade. Dein Druck zeigt deine gewählte Adresse. Rahmen nicht enthalten.',
  close: 'Schließen',
  altEdge: 'Schrift und unterer Rand meines Probedrucks der Marzahner Promenade',
  capEdge: 'Schrift und unterer Rand meines Probedrucks (eigener Rahmen).',
  alt1928: 'Ausschnitt aus dem gedruckten Luftbild um 1928 meines Probedrucks der Marzahner Promenade',
  cap1928: 'Ausschnitt aus dem gedruckten Luftbild um 1928.',
  altToday: 'Ausschnitt aus dem gedruckten Luftbild heute meines Probedrucks der Marzahner Promenade',
  capToday: 'Ausschnitt aus dem gedruckten Luftbild heute.',
});
export function ysSampleProofHtml(edgeSrc, flatSrc) {
  const t = YS_SAMPLE_PROOF_DE, e = esc(edgeSrc), f = esc(flatSrc);
  return {
    trigger: `<div class="ys-sample-proof bw-raw" data-ys="sampleproof" hidden><button type="button" class="ys-sample-trigger" data-ys="samplebtn" aria-haspopup="dialog" aria-controls="ys-sample-dialog" aria-label="${t.triggerAria}"><span class="ys-sample-thumb" aria-hidden="true"><img src="${e}" alt="" width="1200" height="1600" loading="lazy" decoding="async"><span class="ys-sample-badge">${SAMPLE_ZOOM_ICON}</span></span><span class="ys-sample-label">${t.triggerLabel}</span></button></div>`,
    dialog: `<dialog class="ys-zoom ys-sample-dialog bw-raw" id="ys-sample-dialog" data-ys="sampledialog" aria-labelledby="ys-sample-title" tabindex="-1"><div class="ys-zoom-head"><h2 id="ys-sample-title">${t.dialogTitle}</h2><button type="button" class="ys-zoom-x" data-ys="sampleclose" aria-label="${t.close}">${CLOSE_ICON}</button></div><div class="ys-zoom-body"><p class="ys-sample-intro">${t.intro}</p><figure class="ys-sample-fig"><div class="ys-sample-crop ys-sample-crop-edge"><img src="${e}" alt="${t.altEdge}" width="1200" height="1600" loading="lazy" decoding="async"></div><figcaption>${t.capEdge}</figcaption></figure><figure class="ys-sample-fig"><div class="ys-sample-crop ys-sample-crop-1928"><img src="${f}" alt="${t.alt1928}" width="1200" height="1600" loading="lazy" decoding="async"></div><figcaption>${t.cap1928}</figcaption></figure><figure class="ys-sample-fig"><div class="ys-sample-crop ys-sample-crop-today"><img src="${f}" alt="${t.altToday}" width="1200" height="1600" loading="lazy" decoding="async"></div><figcaption>${t.capToday}</figcaption></figure></div><div class="ys-zoom-foot"><button type="button" class="ys-zoom-move" data-ys="sampledone">${t.close}</button></div></dialog>`,
  };
}
function wireSampleProof(host, {$}) {
  const dialog = $('sampledialog'), opener = $('samplebtn'), closeBtn = $('sampleclose'), doneBtn = $('sampledone');
  if (!dialog || !opener) return null;
  const body = dialog.querySelector('.ys-zoom-body');
  let lock = null, watch = 0;
  const hold = () => {
    if (lock) return;
    lock = {style: document.body.style.overflow, y: scrollY};
    document.body.style.overflow = 'hidden';
    watch = setInterval(() => { if (!dialog.isConnected) release(); }, 400);
  };
  const release = () => {
    if (!lock) return false;
    clearInterval(watch);
    document.body.style.overflow = lock.style;
    if (Math.abs(scrollY - lock.y) > 2) scrollTo({top: lock.y, behavior: 'instant'});
    lock = null;
    return true;
  };
  const shut = () => { if (dialog.open) dialog.close(); return release(); };
  const back = () => { if (opener.isConnected && !opener.closest('[hidden]')) opener.focus({preventScroll: true}); };
  function open() {
    if (dialog.open || host.querySelector?.('dialog[open]')) return false;
    if (!dialog.isConnected || typeof dialog.showModal !== 'function') return false;
    hold();
    try { dialog.showModal(); } catch (e) { release(); return false; }
    if (body) body.scrollTop = 0;
    dialog.focus({preventScroll: true});
    return true;
  }
  opener.addEventListener('click', () => open());
  closeBtn?.addEventListener('click', () => { shut(); back(); });
  doneBtn?.addEventListener('click', () => { shut(); back(); });
  dialog.addEventListener('click', event => { if (event.target === dialog) { shut(); back(); } });
  const still = event => { if (!body || !body.contains(event.target) || body.scrollHeight <= body.clientHeight) event.preventDefault(); };
  dialog.addEventListener('touchmove', still, {passive: false});
  dialog.addEventListener('wheel', still, {passive: false});
  dialog.addEventListener('close', () => { if (release()) back(); });
  return {open, shut};
}
export function wireFlow(host, state, api, {$, input, tabs, first}) {
  const flow = true;
  // (the original comment of 9 Dec 2026)
  // The tab bar, the panels and the wrapper are built by design2.js (bwFlowSync) once a spot is picked; the state lives here. Counter steps (page counter only, once per page load each): tab-colour, tab-design, tab-text,
  // tab-size (the first tap on each tab) and mailopen (the first tap on "Email me this picture").
  api.tabSeen = api.tabSeen || new Set();
  // A visit that came with ?flow=2 is a look (Yusuf, QA): its tab and mail-opener steps are never counted, like a forced ?t1 look before; they are listed as skipped for QA. Everybody else (the switch file) is counted.
  const flowForced = (() => { try { return new URLSearchParams(location.search).get('flow') === '2'; } catch (e) { return false; } })();
  const flowCount = step => { if (!flowForced) { api.track?.(step); return; } const log = (window.__bwStoreFunnel = window.__bwStoreFunnel || {counted: [], pixel: [], skipped: []}); log.skipped.push({path: `/step-${step}`, why: 'flow-forced'}); };
  // 16 Dec 2026 (Yusuf: "Evet, aç"): on the plain 1928 page the picture mail form is open from the start (same field, same two buttons, same consent sentence, same request code); nothing scrolls by itself.
  // Counter data 10 to 15 Dec: email sends per preview fell from 10.2 % (open form) to 2.4 %, and the closed line was tapped 3 times in 54 sightings. The 1979 page keeps its collapsed line (api.plain1928 is false there).
  const mailAlwaysOpen = api.plain1928 === true;
  function setTab(name, track = true) {
    if (!tabs.some(([key]) => key === name)) return;
    state.tab = name; host.dataset.ysTab = name;
    host.querySelectorAll('[data-ys-tab]').forEach(button => { const on = button.dataset.ysTab === name; button.setAttribute('aria-selected', String(on)); button.tabIndex = on ? 0 : -1; });
    if (track && !api.tabSeen.has(name)) { api.tabSeen.add(name); flowCount('tab-' + name); }
    api.flowChanged?.();   // the German help button steps aside (or comes back) for the new panel
  }
  api.setTab = setTab;
  // After "Email me this picture" the form is taller than the room under the poster (469 px at 360 x 560): the page moves by the least that puts the email field and the first send button fully between the poster and the phone bar
  // (the tap is an explicit request, so this one small scroll is fine). Nothing else in the flow scrolls the page.
  function revealMail() {
    const field = host.querySelector('.ys-mail-field'), send = $('mailgo'); if (!field || !send || $('mail').hidden) return;
    // When opening from the first screen the fixed bar appears DURING the scroll.
    // Reserve room for it and the phone safe area even if the bar is still hidden.
    const bar = host.getRootNode().querySelector?.('.buy-bar:not([hidden])');
    const limit = (bar ? bar.getBoundingClientRect().top : innerHeight - 96) - 12;
    const stage = host.querySelector('.ys-stage'), sr = stage?.getBoundingClientRect(), floor = sr && sr.height && getComputedStyle(stage).position === 'sticky' ? sr.height + 8 : 8;
    // Aim for the consent line, limited by the field and the sticky poster.
    const last = $('mailmore') || $('mailconsenttext') || $('mailremind') || send;
    const f = field.getBoundingClientRect(), b = last.getBoundingClientRect();
    // The poster leaves with its sticky container. A field below that container cannot slide underneath it.
    const wrap = stage?.closest('.bw-flow');
    const fieldFloor = wrap && f.top >= wrap.getBoundingClientRect().bottom + 8 ? 8 : floor;
    let dy = b.bottom - limit;
    if (dy > 0) dy = Math.min(dy, Math.max(0, f.top - fieldFloor)); else if (f.top < fieldFloor) dy = f.top - fieldFloor; else dy = 0;
    if (Math.abs(dy) > 1) window.scrollBy({top: dy, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'});
  }
  let checkAfterLayout, scheduled = false;
  function paintFlow() {
    if (!flow) return;
    const picked = !!state.lat;
    host.dataset.ysPicked = picked ? '1' : '';
    const tabs = $('tabs'), addr = $('addrrow'); if (tabs) tabs.hidden = !picked; if (addr) addr.hidden = !picked;
    setTab(state.tab || first, false);
    host.dataset.ysMail = mailAlwaysOpen || state.mailOpen === true ? 'open' : '';
    if (picked) { api.flowSync?.(); checkAfterLayout?.(); }
  }
  if (flow) {
    host.querySelectorAll('[data-ys-tab]').forEach(button => button.addEventListener('click', () => setTab(button.dataset.ysTab)));
    $('tabs')?.addEventListener('keydown', event => {
      const keys = tabs.map(([key]) => key), at = keys.indexOf(state.tab || first);
      const next = event.key === 'ArrowRight' ? keys[(at + 1) % keys.length] : event.key === 'ArrowLeft' ? keys[(at + keys.length - 1) % keys.length] : '';
      if (!next) return;
      event.preventDefault(); setTab(next); host.querySelector(`[data-ys-tab="${next}"]`)?.focus({preventScroll: true});
    });
    $('addrbtn')?.addEventListener('click', () => {
      const open = host.dataset.ysAddr !== 'open';
      host.dataset.ysAddr = open ? 'open' : ''; $('addrbtn').setAttribute('aria-expanded', String(open));
      if (open) input.focus();
    });
    const opener = $('mailopen');
    // mailvisible (plain 1928 page) reads the email field of the open form: the field, not the one-line opener, is what the shopper has to see now that the form is open from the start (16 Dec 2026).
    const mailField = host.querySelector('.ys-mail-field');
    if (mailField && api.plain1928 && !api.mailVisibleSeen) {
      api.mailObserver?.disconnect();
      // A pinned poster or bottom bar can cover the field while the browser scrolls.
      // WebKit may leave the intersection ratio at 1 throughout that movement.
      const check = () => {
        if (api.mailVisibleSeen || !mailField.isConnected || $('mail')?.hidden) return;
        const r = mailField.getBoundingClientRect();
        const visibleHeight = Math.min(innerHeight,r.bottom)-Math.max(0,r.top);
        if (!r.height || visibleHeight < r.height*0.75) return;
        if (!mailField.contains(host.getRootNode().elementFromPoint(r.left+r.width/2,r.top+r.height/2))) return;
        api.mailVisibleSeen = true;
        flowCount('mailvisible'); api.mailObserver?.disconnect();
      };
      if (typeof IntersectionObserver === 'function') {
        const observer = api.mailObserver = new IntersectionObserver(entries => {
          if (entries.some(entry => entry.intersectionRatio >= 0.75)) check();
        }, {threshold:[0.75,1]});
        observer.observe(mailField);
      }
      // Bounded checks after the address pick. No polling while the shopper is reading.
      checkAfterLayout = () => {
        if (api.mailVisibleSeen || scheduled) return;
        scheduled = true;
        for (const delay of [100, 450, 1100]) setTimeout(() => {
          if (delay === 1100) scheduled = false;
          check();
        }, delay);
      };
    }
    opener?.addEventListener('click', () => {
      if ($('mail').hidden) return;
      if (!state.mailStartedAt || Date.now()-Date.parse(state.mailStartedAt)>12*3600e3) state.mailStartedAt = new Date().toISOString();
      state.mailOpen = true; host.dataset.ysMail = 'open'; flowCount('mailopen');
      if (opener.matches(':focus-visible')) $('mailemail')?.focus({preventScroll:true});
      requestAnimationFrame(() => { revealMail(); api.flowChanged?.(); });
    });
    host.addEventListener('focusin', () => api.flowChanged?.());
    // Text tab: the poster has its full size, as on the other tabs (Yusuf, 9 Dec 2026). Only while one of the three print fields has the cursor on a touch screen is it smaller (storefront.css, data-ys-kb),
    // so poster, tab bar and field fit above the keyboard. It comes back 300 ms after the cursor left the fields: a tap on a tab or a button has landed by then, on a page that had not moved.
    let kbTimer = 0;
    const kbField = el => !!el && /^(INPUT|TEXTAREA)$/.test(el.tagName || '') && !!el.closest?.('[data-ys="fields"]');
    const kbPaint = on => { if ((host.dataset.ysKb === '1') === on) return; host.dataset.ysKb = on ? '1' : ''; api.flowChanged?.(); };
    host.addEventListener('focusin', event => { if (!kbField(event.target) || !matchMedia('(pointer: coarse)').matches) return; clearTimeout(kbTimer); kbPaint(true); });
    host.addEventListener('focusout', event => { if (!kbField(event.target)) return; clearTimeout(kbTimer); kbTimer = setTimeout(() => { if (!kbField(host.getRootNode().activeElement)) kbPaint(false); }, 300); });
    // The yellow "Your words" tag and the "Change the text on the print" button open the Text tab where it is (no jump); registered before showPrintText's own listener, which they then never reach.
    for (const name of ['wordstag', 'edittext']) $(name)?.addEventListener('click', event => { if (!host.querySelector('.bw-flow')) return; event.stopImmediatePropagation(); setTab('text', false); });
  }
  return {setTab, revealMail, paint: paintFlow};
}
// On a touch pick, WebKit can finish closing the keyboard after the first
// scroll. The result can sit behind the print or below the viewport.
function settlePhonePick(host, input) {
  const view = globalThis.visualViewport;
  if (!view || view.scale !== 1 || view.height + 100 >= innerHeight || !matchMedia('(pointer: coarse)').matches) return;
  input.blur();  // still visible, before the address row is hidden
  const stop = new AbortController();
  const opts = {capture: true, passive: true, signal: stop.signal};
  let timer, quiet, frame;
  function cancel() {
    stop.abort();
    clearTimeout(timer);
    clearTimeout(quiet);
    cancelAnimationFrame(frame);
  }
  function align() {
    frame = 0;
    if (!host.isConnected || view.scale !== 1 || !host.hasAttribute('data-review-one')) return cancel();
    if (view.height + 100 < innerHeight) return;
    const card = host.querySelector('[data-ys-review-card]');
    const stage = host.querySelector('.ys-stage');
    if (!card || !stage || !card.offsetHeight) return;
    const bounds = stage.getBoundingClientRect();
    const delta = card.getBoundingClientRect().top - bounds.height;
    if (delta < -2 || (delta > 2 && bounds.top > 2)) window.scrollBy({top: delta, behavior: 'instant'});
    cancel();
  }
  function schedule() {
    // Wait out native scroll restoration, which can follow the last resize.
    clearTimeout(quiet);
    cancelAnimationFrame(frame);
    quiet = setTimeout(() => { frame = requestAnimationFrame(align); }, 140);
  }
  for (const type of ['pointerdown', 'touchstart', 'wheel', 'keydown', 'pagehide', 'orientationchange']) window.addEventListener(type, cancel, opts);
  window.addEventListener('scroll', schedule, opts);
  view.addEventListener('resize', schedule, opts);
  view.addEventListener('scroll', schedule, opts);
  schedule();
  // The keyboard can take over five seconds to retract. This timer only expires the listeners.
  timer = setTimeout(cancel, 10000);
}

// After a pick the pinned poster, the tab bar and the open panel must be in view together: the page goes back to the place where the poster has just reached the top. Returns false when the wrapper is not built yet.
export function flowScrollToPoster(host, $) {
    const wrapper = host.querySelector('.bw-flow');
    if (!wrapper) return false;
    const addr = $('addrrow'), tabs = $('tabs'), barH = host.getRootNode().querySelector?.('.buy-bar:not([hidden])')?.getBoundingClientRect().height || 60;
    const top = Math.round(wrapper.getBoundingClientRect().top + scrollY + (addr && !addr.hidden ? addr.offsetHeight : 0));
    const tabsBottom = tabs ? tabs.getBoundingClientRect().bottom + scrollY : top;
    if (scrollY > top + 4 || tabsBottom + 80 > scrollY + innerHeight - barH) window.scrollTo({top: Math.max(0, top), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'});
    return true;
}

// 31 Dec 2026: the primary mail and checkout paths do not wait on this optional request.
// Count once per document through the normal anonymous funnel. No persistent assignment.
export const mailPilotOpen = (now = Date.now()) => now < Date.parse('2027-01-14T23:00:00Z');
let mailPilotArm;
export const mailPilotStep = (arm, step) => arm === 'a' || arm === 'b' ? 'mailab-' + arm + '-' + step : '';
export const secondViewCopy = (kind, locale) => {
  const west = kind === 'west';
  return locale === 'de' ? {
    offer: west ? 'Deine Straße im Jahr 1979' : 'Deine Straße in 3D',
    text: `7 Tage nach deiner ersten Anfrage schickt dir Walk of Berlin einmalig und kostenlos ${west ? 'ein Luftbild von 1979' : 'eine 3D-Ansicht'} zu deiner Adresse und eine kleine Postervorschau von 1928 per E-Mail. Deine Newsletter-Einstellung bleibt gleich. Bis zum Versand kannst du über den Link in der ersten E-Mail absagen.`,
    request: 'Zweites Bild anfordern', decline: 'Nein, danke', confirm: 'Versand bestätigen', cancel: 'Versand absagen',
    pending: 'Bitte bestätige den Versand', next: 'Öffne den Vorschau-Link in deiner ersten E-Mail und bestätige dort das zweite Bild. Erst dann schicken wir es dir.',
    confirmed: 'Dein zweites Bild ist vorgemerkt', via: 'Bis zum Versand kannst du hier über den Link in deiner ersten E-Mail absagen.',
    cancelled: 'Der Versand wurde abgesagt.', sent: 'Dein zweites Bild wurde verschickt.', closed: 'Diese Anfrage ist nicht mehr verfügbar.',
    error: 'Das hat nicht geklappt. Bitte versuche es noch einmal.'
  } : {
    offer: west ? 'Your street in 1979' : 'Your street in 3D',
    text: `7 days after your first request, Walk of Berlin will send you one free email with ${west ? 'a 1979 aerial photo' : 'a 3D view'} of your address and a small preview of your 1928 poster. Your newsletter preference stays the same. You can cancel via the link in your first email until we send it.`,
    request: 'Request second image', decline: 'No thanks', confirm: 'Confirm delivery', cancel: 'Cancel delivery',
    pending: 'Please confirm delivery', next: 'Open the preview link in your first email and confirm the second image there. We will only send it after you confirm.',
    confirmed: 'Your second image is scheduled', via: 'You can cancel here via the link in your first email until we send it.',
    cancelled: 'Delivery cancelled.', sent: 'Your second image has been sent.', closed: 'This request is no longer available.',
    error: 'That did not work. Please try again.'
  };
};

// The only way to confirm is an explicit button on a return visit. Status is read-only.
// Credentials live in the current closure, never in the form, URL, analytics or browser storage.
export function secondViewController(track) {
  let host, form, outgoing, returning;
  const post = async (card, payload) => {
    const controller = card.controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);
    try {
      const response = await fetch(MAIL_ENDPOINT.replace('previewSubmit','secondView'), {
        method: 'POST', mode: 'cors', credentials: 'omit', cache: 'no-store', referrerPolicy: 'no-referrer',
        headers: {'content-type':'application/json'}, body: JSON.stringify(payload), signal: controller.signal
      });
      const body = await response.json();
      return response.ok && body?.ok ? body : body?.state === 'closed' ? {state:'closed'} : null;
    } catch { return null; }
    finally { clearTimeout(timeout); }
  };
  const valid = card => card === outgoing || card === returning;
  const reset = card => {
    if (!card) return;
    card.controller?.abort();
    card.node?.remove();
    card.email = card.ticket = card.token = '';
    if (card === outgoing) outgoing = null;
    if (card === returning) returning = null;
  };
  const record = (card, step) => {
    track('second-' + step);
    if (card.arm && step !== 'cancel') track(mailPilotStep(card.arm, step));
  };
  const terminal = ['closed','cancelled','sent'];
  const action = async (card, op, locale) => {
    if (!valid(card) || card.busy) return;
    if (op === 'decline') { reset(card); return; }
    card.busy = true;
    card.node.setAttribute('aria-busy','true');
    for (const button of card.node.querySelectorAll('button')) button.disabled = true;
    const data = await post(card, {op, ...(card.token ? {token:card.token} : {ticket:card.ticket}),
      ...(op === 'request' ? {email:card.email} : {}), ...(op === 'cancel' ? {} : {kind:card.kind, locale})});
    if (!valid(card)) return;
    card.busy = false;
    const success = data?.state === ({request:'pending',confirm:'confirmed',cancel:'cancelled'})[op];
    if (success || terminal.includes(data?.state)) {
      card.state = data.state;
      card.dueAt = data.dueAt || card.dueAt;
      if (success) record(card, op);
      card.email = '';
      if (terminal.includes(card.state)) card.ticket = card.token = '';
    }
    paint(card, !(success || terminal.includes(data?.state)));
  };
  function paint(card, error = false) {
    if (!card?.state || !valid(card)) return;
    const locale = mailLocale(), copy = secondViewCopy(card.kind, locale);
    const node = card.node ||= document.createElement('section');
    node.className = 'ys-second-view bw-raw';
    node.setAttribute('aria-live','polite');
    node.setAttribute('aria-busy',String(!!card.busy));
    node.replaceChildren();
    const line = (tag, text) => {
      const el = document.createElement(tag); el.textContent = text; node.append(el); return el;
    };
    const button = op => {
      const el = line('button', copy[op]);
      el.type = 'button'; el.dataset.secondAction = op; el.disabled = !!card.busy;
      el.addEventListener('click', event => { event.stopPropagation(); action(card, op, locale); });
    };
    line('strong',copy[card.state]);
    if (card.state === 'offer') {
      line('p',copy.text);
      button('request'); button('decline');
    } else if (card.state === 'pending') {
      line('p',card === returning ? copy.text : copy.next);
      if (card === returning) button('confirm');
      button('cancel');
    } else if (card.state === 'confirmed') {
      const date = Date.parse(card.dueAt);
      if (Number.isFinite(date)) line('p', new Intl.DateTimeFormat(locale === 'de' ? 'de-DE' : 'en-GB',
        {dateStyle:'long', timeZone:'Europe/Berlin'}).format(date));
      line('p',copy.via); button('cancel');
    }
    if (error) line('p',copy.error).setAttribute('role','alert');
    if (card === returning) { node.classList.add('ys-second-return'); host.before(node); }
    else form.append(node);
  }
  return {
    mount(nextHost, nextForm) {
      host = nextHost; form = nextForm;
      paint(returning); paint(outgoing);
    },
    clear() { reset(outgoing); reset(returning); },
    resetOffer(key) { if (!key || outgoing?.key !== key) reset(outgoing); },
    prepare(key, arm) {
      reset(outgoing);
      const card = outgoing = {key, arm};
      return async (ticket, email) => {
        if (!valid(card) || typeof ticket !== 'string' || !ticket || !mailPilotOpen()) return;
        const data = await post(card, {op:'offer', ticket});
        if (!valid(card) || !mailPilotOpen() || !data?.ok || !['west','east'].includes(data.kind)) return;
        Object.assign(card, {state:'offer', kind:data.kind, ticket, email});
        paint(card); record(card,'offer');
        // Keep the first success visible while revealing the optional choice. Never
        // pull someone back after moving on to the cart, another spot or the ad dialog.
        const button = form.querySelector('[data-ys="mailgo"]');
        if (!arm || !button || !form.isConnected) return;
        const b = button.getBoundingClientRect();
        const status = form.querySelector('.ys-mail-status')?.getBoundingClientRect();
        if (!status || !b.height || b.bottom <= 0 || b.top >= innerHeight) return;
        const stage = host.querySelector('.ys-stage');
        const floor = stage && getComputedStyle(stage).position === 'sticky' ? stage.offsetHeight + 10 : 10;
        const dy = Math.min(status.top - floor, card.node.getBoundingClientRect().bottom + 16 - innerHeight);
        if (dy > 0) window.scrollBy({top:Math.round(dy), behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
      };
    },
    async restore(token) {
      reset(returning);
      const card = returning = {token};
      const data = await post(card, {op:'status',token});
      if (!valid(card)) return;
      if (!data?.ok || !['pending','confirmed',...terminal].includes(data.state) ||
        (!terminal.includes(data.state) && !['west','east'].includes(data.kind))) { reset(card); return; }
      Object.assign(card, {state:data.state, kind:data.kind, dueAt:data.dueAt});
      if (terminal.includes(card.state)) card.token = '';
      paint(card);
    }
  };
}


// `host` holds two slots ([data-ys-slot="visual"], [data-ys-slot="form"]) and the add button ([data-ys-add]). Rebuilt from `state` whenever the storefront re-renders. `api.add(customText)` returns a promise; `api.busy()` says whether the cart is locked.
export function mountConfigurator(host, state, api) {
  api.cartFeedbackOff?.(); api.cartFeedbackOff = null;
  api.previewOff?.(); api.previewOff = null;
  if (isHomes(state)) api.cancelPreview?.();
  api.copyRow?.dispose(); api.copyRow = null;   // a remount on the same host must not leave the old row's click handler behind
  api.buyCleanup?.(); api.buyCleanup = null;
  api.reviewOff?.(); api.reviewOff = null;
  api.sampleShut?.(); api.sampleShut = null;
  const bigWasOpen = api.lookShut?.() === true; api.lookShut = null;   // ad visitors: a redraw while the large view is up takes its dialog away; it is opened again at the end
  api.flowTeardown?.();   // the phone flow (design2.js) put the stage and the option rows into its own wrapper: take them apart before the slots are written again
  api.homesCleanup?.();
  if(isHomes(state)&&['framed','canvas','aluminium','acrylic'].includes(state.format))state.format='poster';
  // The Homes print exists in the 1928 design only (7 Dec 2026): an Atlas choice is dropped here and its colour goes to the 1928 twin. Without this the Homes sheet looked up an Atlas colour in the 1928 palette and the page fell over.
  if(isHomes(state)){state.design=undefined;state.colour=resolveClassicColour28(state.colour);}
  if(isHomes(state))return mountHomes(host,state,api,{PRINT_OPTIONS,gradePixels,utm33,fromUtm33,wmsUrl,loadAerialImage,inBerlin,fromPhoton,addressLabel,titleFrom,areaFrom,YS_SIZES,YS_PAPERS,ysSize,ysPaper,ysPaperLabel,ysPrice});
  const L = YS_LIMITS;
  // Second design (7 Dec 2026): the row shows only when data/atlas-1928.json is on and the palette file loaded. A design in the state (link, preview mail) while the answer says off falls back to the 1928 design;
  // before the answer is in (api.sw.known) the wish is kept so a link with ?design=atlas still lands on it.
  const designOn = () => api.sw?.atlas1928 === true && !!ATLAS_OPTIONS;
  const dropDesign = () => { if (state.design === 'atlas' && api.sw?.known === true && !designOn()) { state.design = undefined; state.colour = resolveClassicColour28(state.colour); return true; } return false; };
  dropDesign();
  const currentPrice=state=>api.variantPrice?api.variantPrice(state):ysPrice(state);
  const showPrice=(el,amount)=>{if(el)el.innerHTML=api.priceHtml?api.priceHtml(amount,state):euro(amount);};
  const hasQuickFormats = api.variants && api.digital && Number.isFinite(api.digitalPrice);
  const printFormat = () => ysDigital(state)
    ? (api[state.lastPrintFormat] ? state.lastPrintFormat : 'poster')
    : (state.format || 'poster');
  const visual = host.querySelector('[data-ys-slot="visual"]'), formSlot = host.querySelector('[data-ys-slot="form"]');
  // The phone flow (9 Dec 2026, Yusuf: the poster must stay on screen while colour, design, text and size change): on the plain single-home 1928 page at 740 px and below the poster stays pinned, four tabs sit under it and one
  // panel shows at a time (design2.js builds the wrapper, storefront.css pins the poster). Before an address is picked nothing of it shows. Every other page and every wider screen keeps its layout.
  const flow = (() => { try { return matchMedia('(max-width:740px)').matches && api.plain1928 === true && api.flowOn === true; } catch (e) { return false; } })();
  host.toggleAttribute('data-ys-flow', flow);
  host.toggleAttribute('data-ys-lean', api.plain1928 === true); host.toggleAttribute('data-ys-start', api.plain1928 === true && !state.lat);
  const ad = api.plain1928 === true && ysAdVisit(), adDe = mailLocale() === 'de', adField = ad ? ysAdField(adDe) : null;
  const adDePhone = flow && ad && adDe;
  // The main, single-address phone page uses one explicit photo decision. Do not mix the
  // existing time-limited inbox trial with a different screen. The trial owns its cutoff.
  const reviewPhone = flow && hasQuickFormats && !api.multiPaused;
  const oneStep = reviewPhone && !api.keepPosterTrial;
  // Framed first (2 Jan 2027, Yusuf, K312): the visitor's own street is shown in its frame as soon as it is found, and the framed print stands first among the three choices. Never for ad layouts, a return from the preview mail or an example.
  const framedFirst = oneStep && !ad && api.framedFirst === true && api.framed === true;
  host.toggleAttribute('data-framed-first', framedFirst);
  const trial = () => oneStep && !ad && !state.example && !api.mailReturning && mailPilotOpen();
  const armForPage = () => trial() ? (mailPilotArm ||= Math.random() < 0.5 ? 'a' : 'b') : '';
  api.mailArm = trial() && api.cartStage?.() ? api.mailArm : '';
  const countMail = (step, arm = api.mailArm) => { if (arm) api.track?.(mailPilotStep(arm,step)); };
  api.reviewLayout = reviewPhone ? (oneStep ? 'one' : 'two') : '';
  host.toggleAttribute('data-review-one', !!oneStep);
  if (adDePhone) { state.addFile = false; state.copyIntent = null; state.offerReset = false; }
  host.toggleAttribute('data-ys-ad', ad && !state.lat);   // 24 Dec 2026 (Yusuf: "çok kalabalık, çok metin"): until an address is picked the page shows only the print, the title, the price and the address box (storefront.css)
  host.toggleAttribute('data-ys-adv', ad); host.toggleAttribute('data-ys-uim-de-phone', adDePhone); host.removeAttribute('data-ys-move');
  // Ad visitors: the shop's caption says a tap moves the cross, which for them opens the photos large.
  const captionText = live => ad && live && ysLayout(state) !== '1928-only' ? ysAdText(adDe).same : captionFor(state, live);
  const tabsHtml = flow ? flowTabsHtml(FLOW_TABS.map(([k,t]) => [k, k === 'size' ? 'Format' : t]), state.tab || 'colour') : '';
  // Only the single-address phone layout. Price changes never replace the real format
  // controls, and both routes use chooseFormat, the same variant and the same cart line.
  const pricePair = flow && hasQuickFormats && !api.multiPaused ? phonePricePair(mailLocale()==='de', adDePhone ? {digitalNote: ysAdText(true).digitalNote, aboveBuy: true} : {framedFirst}) : '';
  const sampleProofMarkup = adDePhone && pricePair ? ysSampleProofHtml(new URL('./assets/gallery-e0778d865a4bd846c6367f4f.jpg', import.meta.url).href, new URL('./assets/gallery-3b4d1c15733d5667df3235f3.jpg', import.meta.url).href) : null;
  const addrHtml = flow ? FLOW_ADDR_HTML : '';
  visual.innerHTML = `<div class="ys-visual">
      <div class="ys-stage">
        <div class="ys-sheet" data-ys="sheet" ${state.lat ? '' : 'hidden'}>
          <div class="ys-photo ys-photo-1928" data-ys="photo-1928">
            <img class="ys-1928" alt="Aerial photograph of your home in 1928, with a cross on your building" decoding="async">
            ${RING_SVG}
            <span class="ys-wm" aria-hidden="true"></span>
            <span class="ys-status" data-ys="status" role="status"></span>
          </div>
          <div class="ys-photo ys-photo-today" data-ys="photo-today">
            <img class="ys-todayimg" alt="Aerial photograph of the same spot today, same ground and scale, with a cross on the same spot" decoding="async">
            ${RING_SVG}
            <span class="ys-wm" aria-hidden="true"></span>
            <span class="ys-status" data-ys="status-today" role="status" hidden></span>
          </div>
          <button type="button" class="ys-undo" data-ys="undo" hidden>Cross moved. Undo</button>
          <svg class="ys-type ys-type-classic" viewBox="0 0 ${GRID.w} ${GRID.h}" role="group" aria-label="Text on the print">
            <text class="ys-cap ys-cap-1928" x="${TX.cx + TX.track1928 / 2}" y="${TX.cap1928}">1928</text>
            <text class="ys-cap ys-cap-today" x="${TX.cx + TX.trackToday / 2}" y="${TX.capToday}">${new URLSearchParams(location.search).get('lang')==='de'?'HEUTE':'TODAY'}</text>
            <text class="ys-ptitle" data-ys="ptitle" x="${TX.cx}" y="${TX.title}"></text>
            <text class="ys-parea" data-ys="parea" x="${TX.cx}" y="${TX.area}"></text>
            <text class="ys-pcoords" data-ys="pcoords" x="${TX.cx}" y="${TX.coords}"></text>
            <text class="ys-pline" data-ys="pline" x="${TX.cx}" y="${TX.line}"></text>
            <text class="ys-psite" data-ys="psite" x="${TX.cx}" y="2315">walkofberlin.com/1928</text>
          </svg>
          <svg class="ys-type ys-type-v4" viewBox="0 0 ${GRID.w} ${GRID.h}" role="group" aria-label="Text on the print" aria-hidden="true">
            <g class="ys-v4-spine">
              <text class="ys-v4-yr" x="118" y="294">19</text>
              <text class="ys-v4-yr" x="118" y="452">28</text>
              <rect class="ys-v4-bar" x="124" y="492" width="76" height="5"/>
              <line class="ys-v4-axis ys-v4-axis-top" x1="132" y1="518" x2="132" y2="594"/>
              <line class="ys-v4-axis ys-v4-axis-mid" x1="132" y1="622" x2="132" y2="970"/>
              <line class="ys-v4-axis ys-v4-axis-low" x1="132" y1="998" x2="132" y2="1732"/>
              <line class="ys-v4-axis ys-v4-axis-only" x1="132" y1="622" x2="132" y2="1732"/>
              <rect class="ys-v4-dot-79" x="126" y="602" width="12" height="12"/>
              <text class="ys-cap ys-cap-1928" x="154" y="616">1928</text>
              <text class="ys-v4-sub" x="154" y="648">${ysGerman() ? 'LUFTBILD' : 'AERIAL'}</text>
              <g class="ys-v4-today-mark">
                <rect class="ys-v4-dot-td" x="126" y="978" width="12" height="12"/>
                <text class="ys-cap ys-cap-today" x="154" y="992">${ysGerman() ? 'HEUTE' : 'TODAY'}</text>
                <text class="ys-v4-sub" x="154" y="1024">${ysGerman() ? 'GLEICHER MASSSTAB' : 'SAME SCALE'}</text>
              </g>
            </g>
            <text class="ys-pcoords ys-pcoords-n" data-ys="vpcoords-n" x="124" y="${GRID_V4.tx.coordN}"></text>
            <text class="ys-pcoords ys-pcoords-e" data-ys="vpcoords-e" x="124" y="${GRID_V4.tx.coordE}"></text>
            <line class="ys-v4-trule" x1="408" y1="1806" x2="1680" y2="1806"/>
            <text class="ys-ptitle" data-ys="vptitle" x="408" y="${GRID_V4.tx.title}"></text>
            <text class="ys-parea" data-ys="vparea" x="408" y="${GRID_V4.tx.area}"></text>
            <text class="ys-pline" data-ys="vpline" x="408" y="${GRID_V4.tx.line}"></text>
            <text class="ys-psite ys-psite-v4" data-ys="vpsite" x="1680" y="2315">walkofberlin.com/1928</text>
          </svg>
          <button type="button" class="ys-words-tag" data-ys="wordstag" hidden><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M11.3 1.9a1.5 1.5 0 0 1 2.1 0l.7.7a1.5 1.5 0 0 1 0 2.1L5.6 13.2 2 14l.8-3.6z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg><span>Your words</span></button>
        </div>
        <div class="ys-sheet ys-sample" data-ys="example" ${state.lat ? 'hidden' : ''}><img src="${esc(api.sample)}" alt="Example print: Chamissoplatz in 1928 and today"><span class="ys-words-tag" aria-hidden="true"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M11.3 1.9a1.5 1.5 0 0 1 2.1 0l.7.7a1.5 1.5 0 0 1 0 2.1L5.6 13.2 2 14l.8-3.6z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg><span>Home since 2014</span></span></div>
      </div>
      <button type="button" class="ys-edit-text" data-ys="edittext" ${state.lat && state.blank !== true ? '' : 'hidden'}>${EDIT_TEXT_HTML}</button>
      <div class="ys-mockups" data-ys-mockups hidden><p>Example rooms. Your print shows the address you choose.</p><div data-ys-picture="framed"><img data-ys-frame-image alt="Framed print in an example room" width="1200" height="1200" loading="lazy"><img data-ys-frame-sizes src="${new URL('./assets/framed-20261111/room-two-sizes.webp',import.meta.url).href}" alt="Framed prints at 30 x 40 cm and 45 x 60 cm side by side" width="1200" height="1200" loading="lazy"></div><div data-ys-picture="canvas"><img src="${new URL('./assets/framed-20261111/canvas-front.webp',import.meta.url).href}" alt="Illustrated canvas front" width="1200" height="1200" loading="lazy"><img src="${new URL('./assets/framed-20261111/canvas-angle.webp',import.meta.url).href}" alt="Illustrated canvas with a 2 cm edge" width="1200" height="1200" loading="lazy"></div>${api.aluminium?`<div data-ys-picture="aluminium"><img src="${new URL('./assets/wall-boards-20261221/aluminium-front.webp?v=wall-boards-live-20261221-v1',import.meta.url).href}" alt="Alu-Dibond print front" width="1200" height="1200" loading="lazy"><img src="${new URL('./assets/wall-boards-20261221/aluminium-edge.webp?v=wall-boards-live-20261221-v1',import.meta.url).href}" alt="Alu-Dibond print with a 3 mm edge" width="1200" height="1200" loading="lazy"></div>`:''}${api.acrylic?`<div data-ys-picture="acrylic"><img src="${new URL('./assets/wall-boards-20261221/acrylic-front.webp?v=wall-boards-live-20261221-v1',import.meta.url).href}" alt="Acrylic glass print front" width="1200" height="1200" loading="lazy"><img src="${new URL('./assets/wall-boards-20261221/acrylic-edge.webp?v=wall-boards-live-20261221-v1',import.meta.url).href}" alt="Acrylic glass print with a 4 mm edge" width="1200" height="1200" loading="lazy"></div>`:''}</div>
      <p class="ys-caption" data-ys="caption">${captionText(!!state.lat)}</p>
      <div class="ys-quick${hasQuickFormats ? ' ys-quick-with-formats' : ''}" data-ys="quick" ${state.lat ? '' : 'hidden'}>
        ${hasQuickFormats ? `<div class="ys-quick-formats" role="group" aria-label="Choose your format">
          <button type="button" data-ys-quick-format="digital" aria-pressed="${ysDigital(state)}"><strong>Digital file</strong><small>JPG + PDF</small></button>
          <button type="button" data-ys-quick-format="print" aria-pressed="${!ysDigital(state)}"><strong>Physical print</strong><small><span data-ys="quickprintkind"></span><span data-ys="quickprintsize"></span></small></button>
        </div>
        <p class="ys-quick-delivery" data-ys="quickdelivery"></p>` : ''}
        <button type="button" class="primary" data-ys-quickadd>Add to cart</button>
        <p class="ys-quick-spec"><span data-ys="quickspec">Personalised print</span><span class="ys-quick-sep"> · </span><button type="button" class="ys-link" data-ys-jump>Change size, paper or text</button></p>
        ${confirmHtml('quick')}
        ${trustHtml(true, 'ys-trust-compact')}
      </div>
      ${api.plain1928 ? mailBoxHtml({hidden: !state.lat, remind: mailRemindOpen(), german: mailLocale() === "de", opener: false, primary: true, letter: api.sw?.letter === true}) : ''}
      ${shareBoxHtml({hidden: !state.lat || state.blank === true, native: shareNativeAvailable()})}
      ${api.plain1928 ? '' : mailBoxHtml({hidden: !state.lat, remind: mailRemindOpen(), german: mailLocale() === "de", opener: flow})}
    </div>`;
  // The phone flow's tab bar and address row are added next to the stage after the markup above is written (the markup itself is the same on every page).
  if (flow) { visual.querySelector('.ys-stage').insertAdjacentHTML('afterend', tabsHtml); visual.querySelector('.ys-visual').insertAdjacentHTML('afterbegin', addrHtml); }
  // Ad visitors after an example: one clear line right under the print leads to their own address (the small "Change address" link is above the pinned print on a phone).
  host.querySelector(':scope > .ys-zoom')?.remove();
  host.querySelectorAll('[data-ys="sampleproof"], [data-ys="sampledialog"]').forEach(el => el.remove());
  if (ad || oneStep) host.insertAdjacentHTML('beforeend', ysAdBigHtml(adDe));   // on the layout itself: the gallery can hide the preview block for another slide, and a dialog inside a hidden box never shows
  if (sampleProofMarkup) host.insertAdjacentHTML('beforeend', sampleProofMarkup.dialog);
  if (ad) visual.querySelector('.ys-stage').insertAdjacentHTML('afterend', `<div class="ys-own bw-raw" data-ys="own" hidden><p data-ys="ownlabel"></p><button type="button" class="ys-own-btn" data-ys="ownbtn">${ysAdText(adDe).own}</button></div>`);
  if (ad || oneStep) visual.querySelector('.ys-stage').insertAdjacentHTML('afterend', ysAdLookHtml(adDe));   // right under the print, above the own-address line
  // Address search first (own slot, top of the page on a phone and top of the right column on desktop). The suggestions list floats over the
  // content below the box, so it never pushes the poster down while it fills in.
  const searchHtml = `<div class="ys-form ys-searchform">
      ${searchCountHtml(api.searchCount, '1928', mailLocale() === 'de')}
      <label class="ys-label ys-find" for="ys-q">Find your home in 1928</label>
      ${ad ? ysAdTopHtml(adDe) : ''}<div class="ys-search"><input id="ys-q" data-ys="q" type="search" autocomplete="off" autocorrect="off" autocapitalize="words" spellcheck="false" enterkeyhint="search" maxlength="${L.address}" placeholder="${adField ? esc(adField.placeholder) : 'e.g. Chamissoplatz'}" value="${esc(state.query || '')}"><button type="button" class="outline${adField ? ' bw-raw' : ''}" data-ys="go">${adField ? esc(adField.button) : 'Search'}</button></div>
      <p class="ys-note ys-note-hint" data-ys="searchnote" role="status">${ad && !state.lat ? ysAdHintHtml(adDe) : SEARCH_HINT_HTML}</p>
      ${api.addressListEnabled ? addressListNoticeHtml(api.addressListGerman) : ''}
      <div class="ys-resultswrap"><ul class="ys-results" data-ys="results" role="listbox" aria-label="Matching places" hidden></ul></div>
    </div>`;
  const optionsHtml = `<div class="ys-form ys-optform">
      <div class="ys-fields" data-ys="fields" ${state.lat ? '' : 'hidden'}>
        <div class="ys-row"><label>Title on the print<input data-ys="title" maxlength="${L.title}" autocapitalize="characters" value="${esc(state.title || '')}"></label><label>Area line<input data-ys="area" maxlength="${L.area}" value="${esc(state.area || '')}"></label></div>
        <label>Your words on the print (optional)<input data-ys="line" maxlength="${L.line}" value="${esc(state.line || '')}"></label>
        <p class="ys-hint" data-ys="linehint">Up to ${L.line} characters. Leave it empty for no text on the print.</p>
        <p class="ys-hint">The house number is never printed.</p>
      </div>
      <div class="ys-format ys-format-top" data-ys="format" ${api.digital||api.framed||api.canvas||api.aluminium||api.acrylic ? '' : 'hidden'}>
        <span class="ys-label" id="ys-format-l">What you get</span>
        <div class="ys-sizes ys-formats"${(api.aluminium||api.acrylic)?` data-ys-formats="${[['poster',true],['framed',api.framed],['canvas',api.canvas],['aluminium',api.aluminium],['acrylic',api.acrylic],['digital',api.digital]].filter(([,ok])=>ok).length}"`:''} role="radiogroup" aria-labelledby="ys-format-l">${[['poster','Poster',true],['framed','Framed',api.framed],['canvas','Canvas',api.canvas],['aluminium','Alu-Dibond',api.aluminium],['acrylic','Acrylic',api.acrylic],['digital','Digital file',api.digital]].filter(([, ,available])=>available).map(([key,label])=>`<button type="button" role="radio" class="ys-size" data-ys-format="${key}" aria-checked="${(state.format||'poster')===key}"><span>${label}</span></button>`).join('')}</div>
      </div>
      <div class="ys-choice-row" data-ys="layoutrow" role="group" aria-label="Layout"><span class="ys-label">Layout</span><div class="ys-layouts" role="radiogroup" aria-label="Layout">${Object.entries(PRINT_OPTIONS.layouts).map(([key,name])=>`<button type="button" role="radio" data-ys-layout="${key}" aria-checked="${key===ysLayout(state)}"><img class="ys-layout-thumb" data-ys-thumb="${key}" src="${optionImage28(ysDesign(state)==='atlas'?'atlas-mist':'sepia',key)}" alt="">${name}</button>`).join('')}</div></div>
      ${ATLAS_OPTIONS?`<div class="ys-choice-row ys-design-row" data-ys="designrow" role="group" aria-label="${esc(DESIGN_28().label)}" ${designOn()?'':'hidden'}><span class="ys-label">${esc(DESIGN_28().label)}</span><div class="ys-layouts ys-designs" role="radiogroup" aria-label="${esc(DESIGN_28().label)}">${['classic','atlas'].map(key=>`<button type="button" role="radio" data-ys-design="${key}" aria-checked="${key===ysDesign(state)}">${esc(DESIGN_28()[key])}</button>`).join('')}</div></div>
      <p class="ys-hint ys-design-hint" data-ys="designhint" ${designOn()?'':'hidden'}>${esc(DESIGN_28().hint)}</p>`:''}
      ${pricePair}
      <div class="ys-choice-row" data-ys="colourrow" role="group" aria-label="Colour"><span class="ys-label">Colour <small data-ys="colourname">${optionNames(state).colour}</small></span>${[['classic',PRINT_OPTIONS.themes],...(ATLAS_OPTIONS?[['atlas',ATLAS_OPTIONS.themes]]:[])].map(([design,themes])=>`<div class="ys-swatches${design==='atlas'?' ys-swatches-1979':''}" data-ys-swatches="${design}" role="radiogroup" aria-label="Colour" ${design===ysDesign(state)?'':'hidden'}>${Object.entries(themes).map(([key,t])=>`<button type="button" role="radio" data-ys-colour="${key}" title="${esc(t.name)}" aria-label="${esc(t.name)}" aria-checked="${design===ysDesign(state)&&key===ysColour(state)}" style="--swatch:rgb(${(design==='atlas'?t.main:t.mid).join(',')});--paper:rgb(${t.bg.join(',')})${design==='atlas'?`;--accent:rgb(${t.accent.join(',')})`:''}"><span aria-hidden="true"></span></button>`).join('')}</div>`).join('')}</div>
      <details class="ys-options" data-ys="options" ${state.optionsOpen ? 'open' : ''} ${api.variants && !ysDigital(state) ? '' : 'hidden'}>
        <summary><span class="ys-options-t">Size and paper</span><span class="ys-options-v" data-ys="optsummary"></span></summary>
        <div class="ys-options-body">
          <div class="ys-variant" data-ys="variant" ${api.variants && !ysDigital(state) ? '' : 'hidden'}>
            <span class="ys-label" id="ys-size-l">Size</span>
            <div class="ys-sizes" role="radiogroup" aria-labelledby="ys-size-l">${YS_SIZES.map(z => `<button type="button" role="radio" class="ys-size" data-ys-size="${esc(z)}" aria-checked="${z === ysSize(state)}">${esc(z)}<small data-ys-sizeprice="${esc(z)}"></small></button>`).join('')}</div>
            <div data-ys="framechoices" hidden><span class="ys-label" id="ys-frame-l">Frame</span><div class="ys-frames" role="radiogroup" aria-labelledby="ys-frame-l">${YS_FRAMES.map((name,i)=>`<button type="button" role="radio" class="ys-frame" data-ys-frame="${name}" aria-checked="${ysFrame(state)===name}"><span class="ys-frame-dot" style="--frame-colour:${['#242522','#efeee9','#be9869'][i]}" aria-hidden="true"></span><span>${name}</span></button>`).join('')}</div></div>
            <label class="ys-label" for="ys-paper" data-ys="paperlabel">Paper</label>
            <select id="ys-paper" data-ys="paper">${YS_PAPERS.map(p => `<option value="${esc(p.name)}" ${p.name === ysPaper(state).name ? 'selected' : ''}>${esc(ysPaperLabel(p, mailLocale()==='de'))}</option>`).join('')}</select>
            <p class="ys-hint" data-ys="papernote"></p>
          </div>
        </div>
      </details>
      ${confirmHtml('form')}
    </div>`;
  const searchSlot = host.querySelector('[data-ys-slot="search"]');
  if (searchSlot) { searchSlot.innerHTML = searchHtml; formSlot.innerHTML = optionsHtml; } else formSlot.innerHTML = searchHtml + optionsHtml;
  const $ = name => host.querySelector(`[data-ys="${name}"]`);
  // Ad visitors: one line directly under the Poster / print file buttons (it travels with them into the panel).
  if (ad || api.plain1928) for (const el of [host.querySelector('[data-ys-add]')?.closest('.buy-row'), ...host.querySelectorAll('[data-ys-confirm]')]) el?.setAttribute('data-bw-da-keep-clear', '');   // the "question about the print" button steps aside for the add button and for the question before the cart
  if (ad && pricePair) $('pricepair')?.insertAdjacentHTML('beforeend', sampleProofMarkup ? `<div class="ys-pair-summary" data-ys="pairsummary"><p class="ys-pair-line bw-raw" data-ys="pairline"></p>${sampleProofMarkup.trigger}</div>` : '<p class="ys-pair-line bw-raw" data-ys="pairline"></p>');
  const sampleProof = sampleProofMarkup ? wireSampleProof(host, {$}) : null;
  api.sampleShut = sampleProof?.shut;
  const paintSampleProof = () => {
    const box = $('sampleproof'), summary = $('pairsummary');
    if (!box) return;
    const show = adDePhone && !!state.lat && state.blank !== true && !ysDigital(state) && !ysMounted(state);
    box.hidden = !show;
    summary?.toggleAttribute('data-has-sample', show);
    if (!show) sampleProof?.shut();
  };
  // Ad visitors on an upright tablet (no phone flow there): the mail box, the share buttons and the 1979 offer come after the buy box, as design2.js does it with the mail box in the phone flow.
  const behindBuyBox = () => { if (!ad || flow || !matchMedia('(min-width:741px) and (max-width:899px)').matches) return; const box = host.querySelector('[data-ys-add]')?.closest('.buy-box'), parts = [$('mail'), $('share')].filter(Boolean); if (box && parts.length && box.nextElementSibling !== parts[0]) box.after(...parts); };
  const quickFormats = [...host.querySelectorAll('[data-ys-quick-format]')];
  // Size and paper: the price, caption and button follow the choice; Wix still charges its own variant price.
  const optSummary = text => { $('optsummary').textContent = text; };
  $('options').addEventListener('toggle', () => { state.optionsOpen = $('options').open; });
  function paintVariant() { paintVariantCore(); api.copyRow?.labels(); api.copyRow?.paint(); if (state.confirming) paintAddFile(); if (oneStep && state.lat) syncInlineDecision(); }   // "Same address again" chosen: the add buttons say 2 and carry the price of both
  function paintVariantCore() {
    if ((!api.digital && ysDigital(state)) || (ysMounted(state) && !api[state.format])) state.format = 'poster';
    const mounted=ysMounted(state),alu=mounted&&state.format==='aluminium',acr=mounted&&state.format==='acrylic',board=alu||acr,canvas=mounted&&state.format==='canvas',framed=mounted&&!canvas&&!board;
    const kind=mounted?'poster':ysDigital(state)?'digital':'poster';
    host.dataset.ysFmt=acr?'acrylic':alu?'aluminium':canvas?'canvas':framed?'framed':ysDigital(state)?'digital':'poster';   // the phone flow's Size panel hides what the chosen format has no use for (storefront.css)
    if (ad) {   // the two ad lines follow the live prices and the chosen format and size
      const priceLine = $('adprice'), formatLine = $('pairline');
      if (priceLine) priceLine.textContent = ysAdPriceText(adDe, api.variants ? currentPrice({...state, format: 'poster'}) : NaN, api.digital ? api.digitalPrice : NaN);
      if (formatLine) formatLine.textContent = ysAdFormatLine(adDe, host.dataset.ysFmt, ysSize(state));
    }
    if (pricePair) {
      const pair = $('pricepair'), print = currentPrice({...state,format:'poster'}), file = api.digitalPrice, wall = framedFirst ? currentPrice({...state,format:'framed'}) : NaN;
      if (pair) {
        pair.hidden = !api.digital || ![print,file].every(n=>Number.isFinite(n) && n>0);
        if (!pair.hidden) {
          const money = new Intl.NumberFormat(mailLocale()==='de'?'de-DE':'en-IE',{style:'currency',currency:'EUR'});
          pair.querySelectorAll('button[data-ys-pick-format]').forEach(button=>{
            const digital = button.dataset.ysPickFormat==='digital', inFrame = button.dataset.ysPickFormat==='framed';
            if (inFrame) button.hidden = !(Number.isFinite(wall) && wall>0);
            button.setAttribute('aria-pressed',String(inFrame ? framed : digital ? ysDigital(state) : !mounted && !ysDigital(state)));
            const price = button.querySelector('strong'), text = inFrame && button.hidden ? '' : money.format(inFrame?wall:digital?file:print);
            if (price.textContent!==text) price.textContent=text;
          });
        }
      }
    }
    const stage=host.querySelector('.ys-stage');stage.dataset.format=mounted?state.format:'poster';stage.dataset.frame=ysFrame(state);
    stage.style.setProperty('--frame-ratio',String(12/(ysSize(state)===YS_SIZES[1]?450:300)));
    const vpSite=$('vpsite');if(vpSite){if(acr){vpSite.setAttribute('x','408');vpSite.style.textAnchor='start';}else{vpSite.setAttribute('x','1680');vpSite.style.textAnchor='';}}
    const papers=framed?YS_FRAMED_PAPERS:YS_PAPERS;
    const isDe=mailLocale()==='de';
    if($('paper').dataset.kind!==(framed?'framed':'poster')){$('paper').innerHTML=papers.map(p=>`<option value="${esc(p.name)}">${esc(framed?p.name:ysPaperLabel(p,isDe))}</option>`).join('');$('paper').dataset.kind=framed?'framed':'poster';}
    $('paper').value=ysPaper(state).name;$('paper').hidden=canvas||board;$('paperlabel').hidden=canvas||board;$('papernote').hidden=canvas||board;$('framechoices').hidden=!framed;
    host.querySelector('.ys-options-t').textContent=(canvas||board)?'Size':framed?'Size, frame and paper':'Size and paper';
    if(mounted){$('options').open=true;state.optionsOpen=true;}
    host.querySelectorAll('[data-ys-frame]').forEach(b=>b.setAttribute('aria-checked',String(b.dataset.ysFrame===ysFrame(state))));
    host.querySelectorAll('[data-ys-poster-only]').forEach(el=>el.hidden=mounted||ysDigital(state));
    const multi=host.querySelector('[data-ys-multi]');if(multi)multi.hidden=mounted;
    const multiLine=host.querySelector('[data-ys-multi-line]');if(multiLine)multiLine.hidden=mounted;   // the line under the add button follows the box (1 Dec 2026)
    if(adDePhone){if(multi)multi.hidden=true;if(multiLine)multiLine.hidden=true;}
    paintSampleProof();
    $('mail').hidden=(mounted&&!(framedFirst&&framed))||!state.lat||state.noPhoto===true;   // framed first: the free preview by mail stays on offer
    const gift=host.querySelector('[data-ys-gift]');if(gift)gift.hidden=mounted;
    const root=host.getRootNode();
    root.querySelectorAll('[data-ys-mounted-spec]').forEach(el=>{el.hidden=!mounted;el.textContent=framed?FRAMED_SPEC:alu?ALUMINIUM_SPEC:acr?ACRYLIC_SPEC:CANVAS_SPEC;});
    root.querySelectorAll('[data-ys-mounted-christmas]').forEach(el=>{el.hidden=!mounted||board||!mountedChristmasOpen();});
    root.querySelectorAll('[data-ys-mounted-delivery]').forEach(el=>el.hidden=!mounted);
    root.querySelectorAll('[data-ys-mounted-saving]').forEach(el=>el.hidden=!mounted||api.multiPaused===true||adDePhone);
    root.querySelectorAll('[data-ys-shipping]').forEach(el=>{el.hidden=mounted||ysDigital(state);});
    const shots=host.querySelector('[data-ys-mockups]');if(shots){shots.hidden=!mounted;const shotsCap=shots.querySelector('p');if(shotsCap)shotsCap.textContent=board?'Example view. Your print shows the address you choose.':'Example rooms. Your print shows the address you choose.';shots.querySelectorAll('[data-ys-picture]').forEach(el=>el.hidden=el.dataset.ysPicture!==(framed?'framed':alu?'aluminium':acr?'acrylic':'canvas'));}
    const frameImage=host.querySelector('[data-ys-frame-image]');if(frameImage){const room={'Black':'room-study-black','White':'room-living-white','Natural wood':'room-two-sizes'}[ysFrame(state)]||'room-study-black';frameImage.src=new URL('./assets/framed-20261111/'+room+'.webp',import.meta.url).href;const sizes=host.querySelector('[data-ys-frame-sizes]');if(sizes)sizes.hidden=room==='room-two-sizes';}
       // the digital product is not in the catalogue: poster only
    $('options').hidden = (!api.variants&&!mounted) || ysDigital(state);   // only the poster has sizes and papers; the format choice sits above the box
    host.querySelectorAll('[data-ys-format]').forEach(b => b.setAttribute('aria-checked', String(b.dataset.ysFormat === (state.format||'poster'))));
    const isMuseumPoster = !mounted && !ysDigital(state) && ysPaper(state).name === 'Museum-Quality Matte';
    if (hasQuickFormats) {
      const format = printFormat();
      const printKind = {poster: 'Poster', framed: 'Framed print', canvas: 'Canvas print', aluminium: 'Alu-Dibond print', acrylic: 'Acrylic glass print'};
      quickFormats.forEach(button => button.setAttribute('aria-pressed', String((button.dataset.ysQuickFormat === 'digital') === ysDigital(state))));
      $('quickprintkind').textContent = printKind[format];
      $('quickprintsize').textContent = ysSize({...state, format});
      $('quickdelivery').textContent = ysDigital(state) ? 'Sent by email within 24 hours'
        : board ? 'Delivery estimate shown above'
        : (mounted || isMuseumPoster) ? 'Delivery in Germany in 5 to 8 working days'
        : 'Delivery in Germany in 3 to 5 working days';
    }
    $('variant').hidden = (!api.variants&&!mounted) || ysDigital(state);
    const delivery = host.querySelector('.ys-buy .delivery'); if (delivery) delivery.textContent = board ? WALL_BOARD_DELIVERY : mounted ? MOUNTED_DELIVERY : ysDigital(state) ? DIGITAL_DELIVERY : isMuseumPoster ? POSTER_DELIVERY_MUSEUM : POSTER_DELIVERY;
    (host.getRootNode().querySelectorAll ? host.getRootNode() : host).querySelectorAll('[data-ys-legal]').forEach(el => { el.hidden = el.dataset.ysLegal !== kind || (mounted&&el.hasAttribute('data-ys-poster-only'));  });
    host.querySelector('[data-ys-jump]').textContent = ysDigital(state) ? 'Change format or text' : mounted ? 'Change options or text' : 'Change size, paper or text';
    if (ysDigital(state)) {
      if(!Number.isFinite(api.digitalPrice))return;
      const label = euro(api.digitalPrice);
      optSummary(`Digital file · ${label}`);
      const price = host.querySelector('.product-title .price'); showPrice(price,api.digitalPrice);
      const spec = host.querySelector('.ys-buy .spec'); if (spec) spec.textContent = DIGITAL_SPEC;
      const add = host.querySelector('[data-ys-add]'); if (add) add.textContent = `Add to cart · ${label}`;
      host.querySelector('[data-ys-quickadd]').textContent = `Add to cart · ${label}`;
      $('quickspec').textContent = 'Digital file · JPG + PDF';
      host.querySelectorAll('[data-ys-yes]').forEach(b => { b.textContent = `Yes, add to cart · ${label}`; });
      $('caption').textContent = captionText(!!state.lat);
      return;
    }
    if(mounted){
      const amount=currentPrice(state),label=Number.isFinite(amount)?euro(amount):'Currently unavailable';
      const parts=[state.format==='framed'?'Framed print':alu?'Alu-Dibond print':acr?'Acrylic glass print':'Canvas print',ysSize(state),...(framed?[ysFrame(state)+' frame',ysPaper(state).name+' paper']:[])];
      host.querySelectorAll('[data-ys-size]').forEach(b=>b.setAttribute('aria-checked',String(b.dataset.ysSize===ysSize(state))));
      host.querySelectorAll('[data-ys-sizeprice]').forEach(el=>{const price=currentPrice({...state,[sizeKey(state)]:el.dataset.ysSizeprice});el.textContent=Number.isFinite(price)?euro(price):'Currently unavailable';});
      $('papernote').textContent=ysPaper(state).note;
      optSummary(parts.slice(1).join(' · ')+' · '+label);
      const price=host.querySelector('.product-title .price');if(Number.isFinite(amount))showPrice(price,amount);else if(price)price.textContent=label;
      host.querySelector('.ys-buy .spec').textContent=parts.join(' · ');
      host.querySelectorAll('[data-ys-add],[data-ys-quickadd]').forEach(b=>b.textContent='Add to cart · '+label);
      host.querySelectorAll('[data-ys-yes]').forEach(b=>b.textContent='Yes, add to cart · '+label);
      $('quickspec').textContent=parts.join(' · ');$('caption').textContent=captionText(!!state.lat);refreshButton();
      return;
    }
    if (!api.variants) { optSummary('Printed poster'); $('caption').textContent = captionText(!!state.lat); return; }   // the picker shows only once the Wix product has its size x paper variants
    const i = YS_SIZES.indexOf(ysSize(state)), paper = ysPaper(state), paperLabel = ysPaperLabel(paper, isDe);
    host.querySelectorAll('[data-ys-size]').forEach(b => b.setAttribute('aria-checked', String(b.dataset.ysSize === ysSize(state))));
    host.querySelectorAll('[data-ys-sizeprice]').forEach(el => { el.textContent = euro(currentPrice({...state,size:el.dataset.ysSizeprice})); });
    $('papernote').textContent = paper.note;
    optSummary(`${ysSize(state)} · ${paperLabel} · ${euro(currentPrice(state))}`);
    const price = host.querySelector('.product-title .price'); showPrice(price,currentPrice(state));
    const spec = host.querySelector('.ys-buy .spec'); if (spec) spec.textContent = `Personalised print · ${ysSize(state)} · ${paperLabel}`;
    const add = host.querySelector('[data-ys-add]'); if (add) add.textContent = `Add to cart · ${euro(currentPrice(state))}`;
    host.querySelector('[data-ys-quickadd]').textContent = `Add to cart · ${euro(currentPrice(state))}`;
    $('quickspec').textContent = `${ysSize(state)} · ${paperLabel}`;
    host.querySelectorAll('[data-ys-yes]').forEach(b => { b.textContent = `Yes, add to cart · ${euro(currentPrice(state))}`; });
    $('caption').textContent = captionText(!!state.lat);
  }
  host.querySelectorAll('[data-ys-size]').forEach(b => b.addEventListener('click', () => { state[sizeKey(state)] = b.dataset.ysSize; paintVariant(); }));
  function chooseFormat(format) {
    const previous = state.format || 'poster';
    if (format === previous || api.busy()) return;
    if (!ysDigital(state)) state.lastPrintFormat = previous;
    resetPosterOffer();
    state.format = format; state.formatChosen = true;
    if (!state.manualBlank) state.confirming = null;
    if (['digital','framed','canvas','aluminium','acrylic'].includes(format)) api.track?.(format);
    paintVariant();
    refreshButton();
    if ($('pricepair')?.hasAttribute?.('data-ys-pair-buy')) api.flowChanged?.();
  }
  host.querySelectorAll('[data-ys-pick-format]').forEach(button => button.addEventListener('click', () => {
    const next = button.dataset.ysPickFormat;
    if (api.busy() || next === (state.format || 'poster')) return;
    chooseFormat(next);
    api.track?.('pair-' + next);
  }));
  host.querySelectorAll('[data-ys-format]').forEach(button => button.addEventListener('click', () => chooseFormat(button.dataset.ysFormat)));
  quickFormats.forEach(button => button.addEventListener('click', () => chooseFormat(button.dataset.ysQuickFormat === 'digital' ? 'digital' : printFormat())));
  $('paper').addEventListener('change', e => { state[ysMounted(state)?'framedPaper':'paper'] = e.target.value; paintVariant(); });
  host.querySelectorAll('[data-ys-frame]').forEach(b=>b.addEventListener('click',()=>{state.frame=b.dataset.ysFrame;paintVariant();}));
  queueMicrotask(paintVariant);
  api.cancelPhotos?.();
  const ptitle = $('ptitle'), parea = $('parea'), pcoords = $('pcoords'), pline = $('pline');
  // Poster words follow the inputs (title, area, coordinates of the current point, optional personal line); the title shrinks in 4-unit steps until it fits 1400 units.
  function paintWords() {
    ptitle.textContent = clean(state.title, L.title).toUpperCase().replaceAll("ẞ","SS"); parea.textContent = clean(state.area, L.area);
    pcoords.textContent = coordsText(Number(state.lat), Number(state.lon));
    const line = clean(state.line, L.line);
    pline.textContent = line;
    $('wordstag').hidden = !!line;   // the yellow "Your words" tag points at the empty line until the buyer writes one (5 Nov 2026, Yusuf)
    let size = titleSize(ptitle.textContent);
    ptitle.style.setProperty('--fs', size);
    const width = () => { try { return ptitle.getComputedTextLength(); } catch { return 0; } };   // 0 while the sheet is not rendered
    while (size > 48 && width() > PHOTO.w) { size -= 4; ptitle.style.setProperty('--fs', size); }
    // The Atlas sheet's own words (same texts, its own places): the title starts at 98 and shrinks in steps of 2 until it fits 1272 units; the point is split over two lines.
    const vt = $('vptitle'), n5 = v => Number(Number(v).toFixed(5));
    vt.textContent = ptitle.textContent; $('vparea').textContent = parea.textContent; $('vpline').textContent = line;
    const finite = Number.isFinite(Number(state.lat)) && Number.isFinite(Number(state.lon));
    $('vpcoords-n').textContent = finite ? `${n5(state.lat).toFixed(4)}° N` : ''; $('vpcoords-e').textContent = finite ? `${n5(state.lon).toFixed(4)}° E` : '';
    if (ysDesign(state) === 'atlas') {
      let vsize = 98; vt.style.setProperty('--fs', vsize);
      const vwidth = () => { try { return vt.getComputedTextLength(); } catch { return 0; } };
      while (vsize > 44 && vwidth() > PHOTO_V4.w) { vsize -= 2; vt.style.setProperty('--fs', vsize); }
    }
  }
  const rawPhotos=new Map();
  function paintPhoto(layer) {
    const data=rawPhotos.get(layer);if(!data)return;
    const slot=$(layer==='archive'?'photo-1928':'photo-today');
    let canvas=slot.querySelector('canvas');if(!canvas){canvas=document.createElement('canvas');canvas.setAttribute('aria-hidden','true');slot.querySelector('img').after(canvas);}
    canvas.width=data.width;canvas.height=data.height;
    canvas.getContext('2d').putImageData(new ImageData(gradePixels(data.data,ysThemes(state)[ysColour(state)],layer==='archive'),data.width,data.height),0,0);
  }
  function capturePhoto(layer) {
    const img=$(layer==='archive'?'photo-1928':'photo-today').querySelector('img'),c=document.createElement('canvas');
    c.width=img.naturalWidth;c.height=img.naturalHeight;const ctx=c.getContext('2d');ctx.drawImage(img,0,0);rawPhotos.set(layer,ctx.getImageData(0,0,c.width,c.height));paintPhoto(layer);
  }
  function paintOptions() {
    const only=ysLayout(state)==='1928-only',design=ysDesign(state),atlas=design==='atlas',t=ysThemes(state)[ysColour(state)],sheet=$('sheet');
    sheet.dataset.layout=ysLayout(state);sheet.dataset.colour=ysColour(state);sheet.dataset.design=design;
    sheet.classList.toggle('ys-sheet-v4',atlas);
    for(const key of ['bg','main','ink','grey','key','accent'])if(t[key])sheet.style.setProperty('--print-'+key,`rgb(${t[key].join(',')})`);
    if(t.titleRule){sheet.style.setProperty('--print-trule',`rgb(${t.titleRule.join(',')})`);sheet.style.setProperty('--print-trule-w',String(t.titleRuleW));}
    host.querySelectorAll('.ys-words-tag').forEach(tag=>tag.classList.toggle('ys-words-tag-v4',atlas));
    $('example')?.classList.toggle('ys-sample-v4',atlas);
    host.querySelectorAll('[data-ys-design]').forEach(b=>b.setAttribute('aria-checked',String(b.dataset.ysDesign===design)));
    host.querySelectorAll('[data-ys-swatches]').forEach(group=>{group.hidden=group.dataset.ysSwatches!==design;});
    host.querySelectorAll('[data-ys-thumb]').forEach(img=>{img.src=optionImage28(atlas?'atlas-mist':'sepia',img.dataset.ysThumb);});
    host.querySelectorAll('[data-ys-layout]').forEach(b=>b.setAttribute('aria-checked',String(b.dataset.ysLayout===ysLayout(state))));
    host.querySelectorAll('[data-ys-colour]').forEach(b=>b.setAttribute('aria-checked',String(b.dataset.ysColour===ysColour(state))));
    $('colourname').textContent=optionNames(state).colour;
    const cap=host.querySelector('.ys-cap-1928');cap.setAttribute('y',only?TX.capToday:TX.cap1928);
    $('photo-today').hidden=only;host.querySelector('.ys-cap-today').style.display=only?'none':'';
    const cross=$('photo-1928').querySelector('.ys-ring-c');cross.setAttribute('viewBox',only?'0 -423 1400 1592':'0 0 1400 746');
    $('photo-1928').querySelector('.ys-ring-v4').setAttribute('viewBox',only?`0 -402 ${PHOTO_V4.w} ${PHOTO_V4.onlyH}`:`0 0 ${PHOTO_V4.w} ${PHOTO_V4.h}`);
    for(const layer of rawPhotos.keys())paintPhoto(layer);
    $('caption').textContent=captionText(!!state.lat);
    if(!state.lat)$('example').querySelector('img').src=atlas?optionImage28('atlas-'+ysColour(state),ysLayout(state)):ysColour(state)==='sepia'&&ysLayout(state)==='then-now'?api.sample:new URL(`./assets/options/${ysColour(state)}-${ysLayout(state)}${new URLSearchParams(location.search).get('lang')==='de'?'-de':''}.jpg`,import.meta.url).href;
    if(state.lat)paintWords();
    eraGrade();
    if (state.confirming && state.addFile && !addFileWanted(state, api)) { resetPosterOffer(); paintVariant(); }
  }
  host.querySelectorAll('[data-ys-layout]').forEach(b=>b.addEventListener('click',()=>{if(state.layout===b.dataset.ysLayout)return;state.layout=b.dataset.ysLayout;state.seen=false;state.confirming=null;api.track?.('layout-'+state.layout);paintOptions();if(state.lat)showPoint(true);}));
  host.querySelectorAll('[data-ys-colour]').forEach(b=>b.addEventListener('click',()=>{if(state.colour===b.dataset.ysColour)return;state.colour=b.dataset.ysColour;api.track?.('colour-'+state.colour);paintOptions();}));
  // Design row (7 Dec 2026): Classic (the 1928 sheet, default) or Atlas (like 1979). The photos are loaded again, because the two sheets cut different ground boxes (1400 : 746 against 1272 : 760).
  host.querySelectorAll('[data-ys-design]').forEach(button=>button.addEventListener('click',()=>{
    const next=button.dataset.ysDesign==='atlas'?'atlas':'classic';
    if(ysDesign(state)===next||!designOn())return;
    state.design=next==='atlas'?'atlas':undefined;
    state.colour=next==='atlas'?resolveAtlasColour28(state.colour):resolveClassicColour28(state.colour);
    api.track?.('design-'+next);
    paintOptions();paintAddFile();
    if(state.lat)showPoint(true);
  }));
  queueMicrotask(paintOptions);
  // The sheet's fonts (DM Serif Display, Space Grotesk, IBM Plex Mono) are only fetched when first needed; once they are in, the title is fitted again (a fallback font measures differently).
  let fontsReady = null;
  const ensureFonts = () => {
    if (!fontsReady) fontsReady = (document.fonts?.load ? Promise.all([["400 118px 'DM Serif Display'", 'POTSDAMER PLATZ'], ["600 28px 'Space Grotesk'", '1928 TODAY'], ["300 40px 'Space Grotesk'", 'Berlin'], ["500 42px 'Space Grotesk'", 'Berlin'], ["400 30px 'IBM Plex Mono'", '52.5098° N, 13.3756° E'], ...(ATLAS_OPTIONS ? [["400 98px 'Wobby'", 'CHAMISSOPLATZ'], ["700 164px 'Wobby'", '1928'], ["400 38px 'Space Grotesk'", 'Berlin'], ["500 40px 'Space Grotesk'", 'Berlin'], ["600 23px 'IBM Plex Mono'", '1928 TODAY'], ["400 22px 'IBM Plex Mono'", '52.4890° N 13.3921° E']] : [])]
      .map(([face, text]) => document.fonts.load(face, text))).catch(() => []) : Promise.resolve([])).then(() => { if (host.isConnected && state.lat) paintWords(); });
    return fontsReady;
  };
  const status = $('status'), statusToday = $('status-today'), results = $('results'), note = $('searchnote'), input = $('q');
  // The note line always holds a line of text (hint, "Searching…", "Tap your place…", an error), so its height never changes.
  const setNote = (text, choose = false) => { if (text) note.textContent = text; else note.innerHTML = ad && !state.lat ? ysAdHintHtml(adDe) : SEARCH_HINT_HTML; note.classList.toggle('ys-choose', !!text && choose); note.classList.toggle('ys-note-hint', !text); };
  let look = null;   // ad visitors: the large view (wireAdLook), wired below
  const setStatus = text => { status.textContent = text; status.hidden = !text; look?.paint(); };
  const setStatusToday = text => { statusToday.textContent = text; statusToday.hidden = !text; look?.paint(); };
  // The example can go into the cart like any spot, so the question before the cart also says whose street it is not. `state.example` is the name of the tapped example.
  function paintOwn() {
    const own = host.querySelector('[data-ys="own"]'), show = !!(state.lat && state.example);
    if (own) { own.hidden = !show; own.querySelector('[data-ys="ownlabel"]').textContent = show ? ysAdText(adDe).isExample.replace('{place}', state.example) : ''; }
    host.querySelectorAll('[data-ys-confirm]').forEach(panel => {
      let line = panel.querySelector('[data-ys-examplenote]');
      if (!show) { line?.remove(); return; }
      if (!line) { panel.querySelector('p').insertAdjacentHTML('afterend', '<p class="ys-confirm-example bw-raw" data-ys-examplenote></p>'); line = panel.querySelector('[data-ys-examplenote]'); }
      line.textContent = ysAdText(adDe).confirm.replace('{place}', state.example);
    });
  }
  // The confirm panel shows under the button that opened it (state.confirming = "quick" | "form"); it survives storefront re-renders.
  // The one-step mobile layout uses the original price pair, photo dialog,
  // confirm buttons, extra offers, editable fields, mail form and the existing cart.
  function syncInlineDecision() {
    if (!oneStep || !state.lat) return;
    const flowBox = host.querySelector('.bw-flow');
    const panel = host.querySelector('[data-ys-confirm="form"]');
    const stage = host.querySelector('.ys-stage');
    const pair = $('pricepair');
    if (!flowBox || !panel || !stage || !pair) return;
    let section = flowBox.querySelector('[data-ys-review-card]');
    const words = (de,en) => adDe ? de : en;
    const set = (node,text) => { if (node && node.textContent !== text) node.textContent = text; };
    if (!section) {
      section = document.createElement('section');
      section.className = 'ys-decision';
      section.setAttribute('data-ys-review-card','');
      section.setAttribute('data-bw-da-keep-clear','');
      section.setAttribute('aria-label', words('Mein Druck','My print'));
      section.innerHTML = '<div class="ys-decision-head bw-raw"><div><strong data-review-title></strong><span data-review-area></span></div></div>' +
        '<p class="ys-decision-spec bw-raw" data-review-spec></p>' +
        '<p class="ys-decision-state bw-raw" data-review-state role="status" hidden></p>' +
        '<div class="ys-decision-more bw-raw"><button type="button" class="ys-link" data-review-edit></button>' +
        '<button type="button" class="ys-link" data-review-extra aria-expanded="false" hidden></button></div>';
      stage.after(section);
      const heading = section.querySelector('.ys-decision-head');
      const lookRow = $('look');
      if (lookRow) (framedFirst ? stage : heading).append(lookRow);   // framed first: the large photos open from the picture, and the name row (it stands on the print) makes room for the third choice
      heading.after(pair);
      section.querySelector('[data-review-state]').after(panel);
      const question = panel.querySelector('p');
      question.classList.add('bw-raw','ys-inline-question');
      const negative = panel.querySelector('[data-ys-no]');
      negative.classList.add('bw-raw');
      set(negative,words('Bild ist leer','Photo is blank'));
      const mail = document.createElement('button');
      mail.type = 'button'; mail.dataset.reviewMail = ''; mail.className = 'ys-link bw-raw';
      mail.textContent = words('Vorschau per E-Mail','Email preview');
      negative.after(mail);
      mail.addEventListener('click', () => {
        if ($('mail').hidden) return;
        host.setAttribute('data-review-mail-open','');
        api.track?.('mailopen');
        $('mailemail').focus({preventScroll:true});
        flowApi?.revealMail?.();
      });
      const change = document.createElement('button');
      change.type = 'button'; change.className = 'ys-link bw-raw'; change.dataset.reviewChange = '';
      change.textContent = words('Adresse ändern','Change address');
      change.addEventListener('click', () => {
        if (host.dataset.ysAddr !== 'open') $('addrbtn').click();
        input.focus({preventScroll:true});
        input.select();
        input.scrollIntoView({block:'center',behavior:'instant'});
      });
      section.querySelector('[data-review-state]').after(change);
      panel.addEventListener('change', event => {
        if (event.target.matches?.('[data-ys-addfile]')) syncInlineDecision();
      });
      const edit = section.querySelector('[data-review-edit]');
      set(edit,words('Druck anpassen','Customise print'));
      edit.addEventListener('click', () => {
        const tab = $('tabs').querySelector('[aria-selected="true"]') || $('tabs').querySelector('button');
        tab?.focus({preventScroll:true});
        window.scrollBy({top: $('tabs').getBoundingClientRect().top - stage.getBoundingClientRect().height - 8, behavior:'instant'});
      });
      const extra = section.querySelector('[data-review-extra]');
      set(extra,words('Sparpakete','Bundles'));
      extra.addEventListener('click', () => {
        const opened = !panel.hasAttribute('data-expanded-offer');
        panel.toggleAttribute('data-expanded-offer',opened);
        extra.setAttribute('aria-expanded',String(opened));
        if (opened) {
          paintAddFile();
          if (panel.querySelector('[data-ys-offers]')) api.track?.('copy-shown');
          const radio = panel.querySelector('[data-ys-offers] input:checked,.ys-addfile input');
          radio?.focus({preventScroll:true});
          const target = panel.querySelector('[data-ys-offers],.ys-addfile');
          if (target) window.scrollBy({top:target.getBoundingClientRect().top - stage.getBoundingClientRect().height - 6,behavior:'instant'});
        } else showSheet();
      });
      const back = document.createElement('button');
      back.type = 'button'; back.className = 'ys-link bw-raw ys-review-return';
      back.textContent = words('Zurück zur Fotoauswahl','Back to photo check');
      back.addEventListener('click', () => {
        showSheet();
        if (!panel.hidden) panel.querySelector('[data-ys-yes]')?.focus({preventScroll:true});
      });
      flowBox.querySelector('.bw-panels')?.after(back);
    }
    const label=(state.address || state.query || state.title || '').split(',')[0];
    set(section.querySelector('[data-review-title]'),label);
    set(section.querySelector('[data-review-area]'),state.area || '');
    const spec = section.querySelector('[data-review-spec]');
    const mounted = ysMounted(state), unit = toCents(currentPrice(state));
    section.toggleAttribute('data-mounted',mounted && !(framedFirst && state.format === 'framed'));   // with the framed choice in the row above, the three choices stay on screen
    const specText = ysAdFormatLine(adDe,state.format,ysSize(state));
    const file = addFileWanted(state,api) ? toCents(api.digitalPrice) : 0;
    const supplement = file ? words(' Dazu JPG und PDF ',' Plus JPG and PDF ') + money(file,adDe) : '';
    set(spec,mounted && unit && !(framedFirst && state.format === 'framed' && !file) ? specText + ' ' + money(unit,adDe) + supplement : specText);
    spec.hidden = !mounted && !!$('pairline') && !pair.hidden;
    if (mounted && unit) {
      const button = panel.querySelector('[data-ys-yes]');
      button.classList.add('bw-raw');
      set(button,words('Ja, in den Warenkorb','Yes, add to cart') + ' · ' + money(unit+file,adDe));
    } else panel.querySelector('[data-ys-yes]').classList.remove('bw-raw');
    host.toggleAttribute('data-photo-warning',state.noPhoto || state.reviewPhase === 'failed');
    const status = section.querySelector('[data-review-state]');
    const issue = api.reviewError?.();
    const message = issue === 'verify' ? words('Bitte prüfe Artikel, Menge und Preis im Warenkorb.','Check the items, quantities and prices in your cart.') :
      issue === 'retry' ? words('Nicht hinzugefügt. Bitte prüfe deine Auswahl und versuche es erneut.','Item not added. Check your selection and try again.') :
      state.noPhoto ? words('Kein Luftbild von 1928 an dieser Stelle. Bitte ändere die Adresse.','No 1928 photo here. Please change the address.') :
      state.reviewPhase === 'failed' ? words('Das Foto konnte nicht geladen werden. Bitte wähle die Adresse erneut.','The photo could not load. Select the address again.') :
      state.reviewPhase === 'loading' ? words('Die Vorschau wird geladen.','Loading your preview.') :
      !readyToCheck(state) ? words('Bitte ergänze Titel und Ort.','Complete the title and area.') : '';
    set(status,message);
    status.hidden = !message;
    let cart = section.querySelector('[data-review-cart]');
    if (!cart) {
      cart = document.createElement('a');
      cart.className = 'ys-link bw-raw'; cart.dataset.reviewCart = '';
      cart.textContent = words('Warenkorb prüfen','Check cart');
      status.after(cart);
    }
    cart.hidden = issue !== 'verify';
    if (!cart.hidden) cart.href = api.cartPage();
    if (issue === 'verify') panel.hidden = true;
    section.querySelector('[data-review-change]').hidden = !(state.blank || state.reviewPhase === 'failed');
    if (state.blank || state.reviewPhase === 'failed') host.removeAttribute('data-review-mail-open');
    const extra = section.querySelector('[data-review-extra]');
    set(extra,mounted ? (file ? words('Datei ändern','Edit file') : words('Datei dazu','Add a file')) :
      file ? words('Mit JPG und PDF','With JPG and PDF') : state.copyIntent?.kind === 'same' ?
      words('2 gleiche Poster','2 identical posters') : words('Sparpakete','Bundles'));
    extra.hidden = panel.hidden || !!state.blank || !panel.querySelector('[data-ys-offers],.ys-addfile:not([hidden])');
    if (extra.hidden) { panel.removeAttribute('data-expanded-offer'); extra.setAttribute('aria-expanded','false'); }
    const question = panel.querySelector('.ys-inline-question');
    set(question,words('Siehst du deine Straße auf dem Luftbild von 1928?','Can you see your street in the 1928 photo?'));
    const mailChoice = panel.querySelector('[data-review-mail]');
    mailChoice.closest('.ys-confirm-row')?.toggleAttribute('data-no-email',$('mail').hidden);
    panel.querySelector('[data-review-mail]').hidden = !!$('mail').hidden || !!state.blank;
    if (!panel.hidden && !state.blank && canReview(state) && !api.busy()) {
      if (!panel.hasAttribute('data-monitoring')) {
        panel.setAttribute('data-monitoring','');
        markReview(panel);
      }
    } else panel.removeAttribute('data-monitoring');
  }

  function updateReviewInfo() {
    for (const panel of host.querySelectorAll('[data-ys-confirm]')) {
      const manual = !!state.blank && !state.noPhoto && !!state.manualBlank;
      const info = panel.querySelector('[data-ys-noinfo]');
      if (!info) continue;
      info.hidden = panel.hidden || !manual;
      if (!info.hidden && !info.querySelector('[data-ys-reload]')) {
        info.classList.add('bw-raw'); info.setAttribute('role','status');
        info.textContent = adDe ? 'Kein Foto zu sehen? Lade das Bild erneut oder wähle eine andere Adresse. ' :
          'No photo? Reload the image or choose another address. ';
        const again = document.createElement('button');
        again.type = 'button'; again.className = 'ys-link bw-raw'; again.dataset.ysReload = '';
        again.textContent = adDe ? 'Foto neu laden' : 'Reload photo';
        again.addEventListener('click', () => {
          if (!state.manualBlank || api.busy()) return;
          api.track?.('review-retry');
          showPoint(true);
          $('sheet').scrollIntoView?.({behavior: 'auto', block: 'center'});
          const label = $('sheet'); label.setAttribute('tabindex','-1'); label.focus?.({preventScroll:true});
        });
        info.append(again);
      }
      const question = panel.querySelector('p');
      if (question) question.hidden = manual;
      const no = panel.querySelector('[data-ys-no]');
      if (no) { no.hidden = manual || !!state.noPhoto; no.disabled = !canReview(state) || api.busy(); }
      const row = panel.querySelector('.ys-confirm-row');
      if (row) row.hidden = manual;
    }
  }
  const paintConfirm = () => { host.querySelectorAll('[data-ys-confirm]').forEach(p => { p.hidden = !state.lat || state.seen === true || state.confirming !== p.dataset.ysConfirm; if (p.hidden) p.querySelector('[data-ys-noinfo]').hidden = true; }); paintOwn(); paintAddFile(); };
  const refreshButton = () => {
    const ready = canReview(state), off = !ready || api.busy() || (ysMounted(state)&&!Number.isFinite(currentPrice(state)));
    const b = host.getRootNode().querySelector?.('[data-ys-add]'); if (b) b.disabled = off;
    host.querySelector('[data-ys-quickadd]').disabled = off; $('quick').hidden = !state.lat;
    host.querySelectorAll('[data-ys-yes]').forEach(y => { y.disabled = off; y.hidden = state.noPhoto === true || !!state.blank; });
    const why = host.getRootNode().querySelector?.('[data-ys-why]'); if (why) why.textContent = ready ? '' : state.noPhoto === true ? NO_PHOTO_LONG : (!state.lat ? (results.hidden ? 'Search for your address to continue.' : 'Tap one of the places under the search box.') : 'Fill in the title and area lines to continue.');
    if (why && state.lat && !state.noPhoto && readyToCheck(state) && !ready) {
      why.textContent = state.reviewPhase === 'failed' ? (adDe ? 'Das Foto fehlt. Wähle die Adresse erneut.' : 'The photo is missing. Select the address again.') :
        state.manualBlank ? (adDe ? 'Bitte prüfe das Foto erneut.' : 'Please check the photo again.') :
        (adDe ? 'Bitte warte, bis die Fotos geladen sind.' : 'Please wait for the photos to load.');
    }
    if (oneStep && !state.seen && state.lat) state.confirming = ready || state.manualBlank ? 'form' : null;
    paintConfirm();
    updateReviewInfo();
    syncInlineDecision();
    paintSampleProof();
    api.copyRow?.paint();
  };
  api.refresh = refreshButton;
  // "One more copy" (19 Dec 2026): the row under the saving line, shown once both of my photos of THIS spot are in (copyPreview), poster only (one-more-copy.js copyEligible).
  let copyPreview = false;
  api.copyRow = adDePhone ? null : mountCopyRow(host, {
    state, offerChoices: true, german: () => mailLocale() === 'de', unit: () => currentPrice({...state, format: 'poster'}),
    gate: () => ({format: state.format || 'poster', homes: 1, lat: state.lat, previewShown: copyPreview, blank: state.blank, paused: api.copyOk?.() === false, addFile: addFileWanted(state, api)}),
    track: step => { if (!oneStep || step !== 'copy-shown') api.track?.(step); }, busy: () => api.busy(), relabel: () => paintVariant(),
    start: () => { state.offerReset = false; api.copyClicking = true; try { host.getRootNode().querySelector?.('[data-ys-add]')?.click(); } finally { api.copyClicking = false; } },
  });

  const mailPrimary = api.plain1928 === true;
  const mailSendLabel = mailPrimary ? 'Send me my street in 1928' : 'Send me the picture';
  let checkMailFormSeen = null;
  function resetPosterOffer() {
    if (state.addFile || state.copyIntent?.kind === 'same') state.offerReset = true;
    state.addFile = false;
    state.copyIntent = null;
  }
  // The survey ends at the far eastern edge of Berlin: there the archive answers with a white picture. Measured on the picture itself (24 Dec 2026),
  // so the buyer reads it at once instead of a blank print that could still go into the cart.
  function whiteShare(layer = 'archive') {
    const data = rawPhotos.get(layer)?.data; if (!data?.length) return 1;
    let white = 0, all = 0;
    for (let p = 0; p < data.length; p += 28) { all++; if (data[p + 3] < 10 || (data[p] >= 250 && data[p + 1] >= 250 && data[p + 2] >= 250)) white++; }
    return all ? white / all : 0;
  }
  function noPhotoHere() {
    reviewed.delete(state); state.reviewPhase = 'unavailable'; state.manualBlank = false;
    state.blank = true; state.noPhoto = true; state.seen = false; state.confirming = null;
    api.flowChanged?.();
    $('mail').hidden = true; setStatus(NO_PHOTO_SHORT);
    paintShare(); resetPosterOffer(); paintVariant(); eraRefresh(); refreshButton();
  }
  function checkSurvey() {
    state.white = whiteShare();
    if (state.white >= .6) { if (!state.noPhoto) { api.track?.('blank'); api.track?.('blank-auto'); } noPhotoHere(); }
  }
  function showPoint(fresh) {
    if (!state.lat) return;
    eraCheckSpot();
    host.removeAttribute('data-ys-start'); host.removeAttribute('data-ys-ad');
    if (oneStep && fresh) host.removeAttribute('data-review-mail-open');
    api.secondView?.resetOffer(fresh ? '' : reviewKey(state));
    if (fresh || reviewed.get(state)?.key !== reviewKey(state)) {
      reviewed.delete(state); state.seen = false;
    }
    if (fresh || pendingPhotos.get(state) !== reviewKey(state)) {
      state.confirming = null; state.manualBlank = false;
    }
    pendingPhotos.set(state, reviewKey(state));
    state.reviewPhase = 'loading'; state.white = undefined; state.blank = !!state.manualBlank;
    api.flowChanged?.();
    paintOwn();
    if (fresh) look?.disarm();
    if ($('look')) $('look').hidden = false;
    $('sheet').hidden = false; $('example').hidden = true; $('fields').hidden = false;
    if (fresh || state.noPhoto) state.noPhoto = false;   // measured again below for every spot
    if (framedFirst && fresh && !state.formatChosen && !state.example && !api.mailReturning && (state.format || 'poster') === 'poster' && Number(currentPrice({...state, format: 'framed'})) > 0) state.format = 'framed';   // only until the visitor has chosen a format
    $('mail').hidden = ysMounted(state) && !(framedFirst && state.format === 'framed');
    if (fresh) state.blank = false;   // a new spot starts without the "It is blank" verdict
    if (fresh) $('undo').hidden = true;   // a new spot starts without the "It is blank" verdict
    paintShare();   // the share block is there whenever a spot is, also on framed and canvas; gone after "It is blank" (the 1928 survey did not reach that spot)
    if (!api.mailboxSeen && !state.example) { api.mailboxSeen = true; api.track?.('mailbox'); }   // legacy: a preview exists. mailvisible measures a visible mobile opener.
    if (fresh) { resetPosterOffer(); paintVariantCore(); paintMail(''); }
    checkMailFormSeen?.();
    $('caption').textContent = captionText(true);
    paintWords(); ensureFonts();
    api.cancelPhotos?.();
    copyPreview = false; api.copyRow?.paint();   // the row waits for this spot's two photos
    const mine = state.token = (state.token || 0) + 1;
    const valid = () => state.token === mine && host.isConnected;
    const loaded = new Set();
    const layers=ysLayout(state)==='1928-only'?['archive']:['archive','today'];
    const fromFinder = state.finderPoint?.lat === state.lat && state.finderPoint?.lon === state.lon;
    rawPhotos.clear();host.querySelectorAll('.ys-photo canvas').forEach(c=>c.remove());paintOptions();
    // Adding repaints the product on dispatch, reply and cart navigation. Fetching the same
    // photos here flashes a blank print and WebKit reports navigation cancellation as photoerror.
    // Reuse only the approved pixels. A changed spot, declined photo, link or retry never enters.
    const approved = reviewed.get(state);
    const stage = !fresh && approved && readyToAdd(state) && api.cartStage?.();
    if (stage && layers.every(layer => approved.photos.has(layer))) {
      for (const layer of layers) {
        rawPhotos.set(layer, approved.photos.get(layer));
        paintPhoto(layer);
      }
      state.white = approved.white;
      state.reviewPhase = 'ready';
      setStatus(''); setStatusToday('');
      const feedback = document.createElement('p');
      feedback.className = 'ys-cart-feedback bw-raw';
      feedback.setAttribute('role','status');
      feedback.setAttribute('data-ys-cart-feedback',stage);
      feedback.setAttribute('data-bw-da-keep-clear','');
      feedback.textContent = stage === 'opening'
        ? (adDe ? 'Zum Warenkorb hinzugefügt.' : 'Added to your cart.')
        : (adDe ? 'Wird in den Warenkorb gelegt.' : 'Adding to your cart.');
      host.inert = true;
      host.after(feedback);
      api.cartFeedbackOff = () => { feedback.remove(); host.inert = false; };
      refreshButton(); paintFlow();
      return;
    }
    const both = (layer, sampledTwice = false) => {
      if (!valid()) return;
      try {
        capturePhoto(layer);
        // Some decoders return a transparent first canvas immediately after onload.
        // Confirm once from the same image, with the add gate closed throughout.
        const empty = whiteShare(layer) >= (layer === 'archive' ? .6 : .995);
        if (empty && !sampledTwice) {
          const image = $(layer === 'archive' ? 'photo-1928' : 'photo-today').querySelector('img');
          const retry = () => { if (valid() && image.isConnected) both(layer,true); };
          const decoding = image.decode ? image.decode().catch(() => {}) : Promise.resolve();
          Promise.race([decoding,new Promise(resolve => setTimeout(resolve,220))]).then(() => setTimeout(retry,45));
          return;
        }
        if (empty && layer === 'today') throw Error('EMPTY_CURRENT_IMAGE');
      } catch (_) {
        if (state.noPhoto) return;
        state.reviewPhase = 'failed'; state.confirming = null; state.seen = false; reviewed.delete(state);
        api.track?.('preview-render-failed');
        setStatus(adDe ? 'Foto konnte nicht angezeigt werden. Wähle die Adresse erneut.' :
          'The photo could not be displayed. Choose the address again.');
        refreshButton(); api.flowChanged?.(); return;
      }
      loaded.add(layer);
      if (layer === 'archive') checkSurvey();
      if (loaded.size === layers.length) {
        if (!state.example) api.track?.('preview');   // an example tapped by an ad visitor is counted as 'example' only
        copyPreview = !state.noPhoto && !state.blank && Number.isFinite(state.white);
        if (copyPreview) {
          state.reviewPhase = 'ready';
          if (!state.example) {
            api.track?.('preview-ready');
            api.mailArm = armForPage();
            if (api.mailArm === 'b') host.setAttribute('data-review-mail-open','');
            countMail('ready');
            checkMailFormSeen?.();
            if (api.reviewLayout) api.track?.('review-' + api.reviewLayout + '-eligible');
          }
        }
        refreshButton(); api.flowChanged?.();
        api.copyRow?.paint(); if (state.confirming) paintAddFile();
        if (fromFinder) api.track?.('finder-preview');
        eraRefresh();   // desktop demand test: only once my own two photos are in
      }
      look?.paint();   // the large view, when it is up while the photos come in
    };
    const onPhotoError = () => {
      if (!valid() || state.noPhoto || state.reviewPhase === 'failed') return;
      state.reviewPhase = 'failed'; state.confirming = null;
      state.seen = false; reviewed.delete(state);
      refreshButton(); api.flowChanged?.();
    };
    const cancel = layers.map(layer => loadAerialPhoto({
      slot: $(layer === 'archive' ? 'photo-1928' : 'photo-today'),
      url: ysDesign(state) === 'atlas' ? (layer === 'archive' ? url1928Atlas(state.lat, state.lon, ysLayout(state)==='1928-only') : urlTodayAtlas(state.lat, state.lon)) : layer === 'archive' ? url1928(state.lat, state.lon, ysLayout(state)==='1928-only') : urlToday(state.lat, state.lon),
      layer, valid, track: step => {
        if (step === 'photoarchivefailed' || step === 'phototodayfailed') onPhotoError();
        api.track?.(step);
      }, status: layer === 'archive' ? setStatus : setStatusToday,
      loaded: () => both(layer),
    }));
    api.cancelPhotos = () => cancel.forEach(stop => stop());
    if (fresh) state.seen = false, state.confirming = null;   // a new spot may be outside the 1928 survey: ask again
    refreshButton();
    paintFlow();
  }
  // ---- Search: Photon first (typo-tolerant, Berlin bbox), Nominatim when Photon fails or finds nothing (max one request per second, contact email). ----
  let timer = 0;
  api.ysInput = input;
  const spacing = 1100;
  const PIN = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7zm0 9.6A2.6 2.6 0 1 1 12 6.4a2.6 2.6 0 0 1 0 5.2z"/></svg>';
  async function photon(q, signal) {
    // Photon gets 6 seconds; a hanging answer must not block the Nominatim fallback (seen 12 Nov 2026).
    const url = `${PHOTON}?q=${encodeURIComponent(q)}&limit=10&lang=de&bbox=${BERLIN.west},${BERLIN.south},${BERLIN.east},${BERLIN.north}`;
    const first = new AbortController(), stop = () => first.abort(), slow = setTimeout(stop, 6000);
    signal.addEventListener('abort', stop);
    try {
      const response = await fetch(url, {signal: first.signal, headers: {Accept: 'application/json'}});
      if (!response.ok) throw new Error('HTTP ' + response.status);
      return ((await response.json()).features || []).map(fromPhoton).filter(r => r.city === 'Berlin');
    } catch (error) {
      if (signal.aborted) throw Object.assign(new Error('stopped'), {name: 'AbortError'});
      if (error.name === 'AbortError') return [];
      throw error;
    } finally { clearTimeout(slow); signal.removeEventListener('abort', stop); }
  }
  async function nominatim(q, signal) {
    const wait = Math.max(0, (api.lastSearchAt || 0) + spacing - Date.now());
    if (wait) await new Promise(r => setTimeout(r, wait));
    api.lastSearchAt = Date.now();
    const url = `${NOMINATIM}?format=jsonv2&addressdetails=1&limit=5&countrycodes=de&bounded=1&viewbox=${BERLIN.west},${BERLIN.north},${BERLIN.east},${BERLIN.south}&q=${encodeURIComponent(q + ', Berlin')}&email=info@berlinwalk.com`;
    const response = await fetch(url, {signal, headers: {Accept: 'application/json'}});
    if (!response.ok) throw new Error('HTTP ' + response.status);
    return (await response.json()).map(r => ({...r, lat: Number(r.lat), lon: Number(r.lon)}));
  }
  // The storefront rebuilds this form now and then, once a few seconds after the page opens (seen 23 Nov 2026).
  // The running search is kept on `api`, so the rebuilt form shows its answer instead of losing it.
  // With a house number the register answers first (exact house, one row per district); Photon keeps streets, places and typing mistakes.
  async function lookup(q, signal) {
    const old = renamed(q), streets = photon(old ? old.query : spaced(q), signal).catch(error => { if (error.name === 'AbortError') throw error; return []; });
    streets.catch(() => {});
    let found = await findHouse(q, streets, signal), rows = found.rows;
    try { if (!rows.length && clean(api.ysInput.value, 80) === q) ({rows, found} = withFallback(found, await nominatim(spaced(q), signal))); } catch (error) { throw error.name === 'AbortError' ? error : Object.assign(new Error('no answer'), {name: 'NoAnswer'}); }
    return Object.assign([...rows], {found});
  }
  function show(job, rows) {
    const seen = new Set(), found = rows.found;
    rows = rows.filter(r => inBerlin(r.lat, r.lon)).filter(r => { const key = [placeLines(r)[0], r.address?.suburb || r.address?.city_district || ''].join('|').toLowerCase(); return !seen.has(key) && seen.add(key); }).slice(0, found?.kind === 'many' ? 10 : 5);
    state.results = rows;
    results.innerHTML = rows.map((r, i) => { const [main, sub] = placeLines(r); return `<li role="option"><button type="button" class="ys-pick" data-ys-pick="${i}">${PIN}<span class="ys-pick-text"><strong>${esc(main)}</strong><small>${esc(sub)}</small></span><span class="ys-pick-go" aria-hidden="true">›</span></button></li>`; }).join('');
    results.hidden = rows.length === 0;
    setNote(rows.length ? houseNote({...found, rows}) || 'Tap your place to put it on the poster:' : 'Nothing found in Berlin. Check the spelling, or try the street name with a house number.', rows.length > 0);
    if (!rows.length && !job.counted) { job.counted = true; api.track?.('noresult'); }
    // When the register is down a different street can have the same number
    // (Kantstraße 12 vs Neue Kantstraße 12). Leave suggestions for a deliberate tap.
    const typed = job.autoPick && parseAddress(job.q);
    const first = rows[0]?.address;
    const matches = !typed || (streetNorm(first?.road) === streetNorm(typed.street) &&
      streetNorm(first?.house_number) === streetNorm(String(typed.number) + typed.suffix) &&
      (!typed.plz || first?.postcode === typed.plz));
    if (typed && first && !matches && !['many', 'near', 'none'].includes(found?.kind)) {
      setNote(adDe ? 'Bitte prüfe Straße und Hausnummer. Wähle einen Vorschlag oder ändere deine Suche.' :
        'Check the street and house number. Choose a suggestion or change your search.', true);
    }
    if (job.autoPick && matches && rows.length && !state.lat && !['many', 'near', 'none'].includes(found?.kind)) { job.autoPick = false; results.querySelector('[data-ys-pick="0"]')?.click(); api.scrollSheet = Date.now(); scrollSheetSoon(); }
    refreshButton();
  }
  async function follow(job) {
    let rows;
    try { rows = await job.done; } catch (error) { if (error.name === 'NoAnswer' && api.ysSearch === job && input.isConnected) setNote('The address search did not answer. Try again in a moment.'); return; }
    if (api.ysSearch !== job || !input.isConnected || clean(input.value, 80) !== job.q) return;
    show(job, rows);
    if (api.addressListEnabled && job.submitted && !job.addressListHandled) {
      const match = singleSubmittedAddress(job.q, state.results);
      if (match) {
        job.addressListHandled = true;
        submitAddressList(match);
      }
    }
  }
  async function search(q, submitted = false) {
    if (!input.isConnected) return;
    q = clean(q, 80);
    if (q.length < 3) { results.hidden = true; setNote(q ? 'Keep typing (at least 3 letters).' : ''); refreshButton(); return; }
    if (outsideBerlin(q)) { api.ysSearch?.controller.abort(); api.ysSearch = null; state.results = []; results.innerHTML = ''; results.hidden = true; setNote('I can only make this print for addresses in Berlin.'); refreshButton(); return; }
    api.track?.('search');
    api.ysSearch?.controller.abort();
    const job = api.ysSearch = {q, submitted, controller: new AbortController()};
    job.done = lookup(q, job.controller.signal); job.done.catch(() => {});
    setNote('Searching…');
    await follow(job);
  }
  const schedule = () => { clearTimeout(timer); timer = setTimeout(() => search(input.value), 450); };
  // Keep the failure through catalogue redraws, never the token or the address.
  api.paintRestoreNotice = () => {
    if (state.previewRestoreNotice && !state.lat && !state.query && note.isConnected) {
      setNote('I could not reopen your saved preview. The link may be older than 30 days, so search your address to start again.');
    }
  };
  api.paintRestoreNotice();
  input.addEventListener('input', () => {
    if (!state.previewSuperseded && input.isConnected && api.ysInput === input) {
      if (api.previewJob) setNote('');
      api.cancelPreview?.();
    }
    if (state.previewRestoreNotice) { state.previewRestoreNotice = false; setNote(''); }
    state.query = input.value; schedule();
  });
  input.addEventListener('keydown', event => { if (event.key === 'Enter') { event.preventDefault(); clearTimeout(timer); search(input.value, true); } });
  $('go').addEventListener('click', () => { clearTimeout(timer); if (adField && !state.lat && !clean(input.value, 80)) { input.focus(); api.track?.('focus'); return; } search(input.value, true); });
  // Counted for ad tags only (funnel.js): the address box was touched or typed into. Never a focus the page set itself.
  if (api.plain1928 === true) for (const type of ['pointerdown', 'keydown', 'input']) input.addEventListener(type, () => api.track?.('focus'), {once: true});
  results.addEventListener('click', event => {
    const pick = event.target.closest('[data-ys-pick]'); if (!pick) return;
    const r = state.results?.[Number(pick.dataset.ysPick)]; if (!r) return;
    if (api.ysSearch) api.ysSearch.picked = true;
    if (api.addressListEnabled && event.isTrusted && !api.ysSearch?.addressListHandled) submitAddressList(r);
    if (oneStep) { settlePhonePick(host, input); api.finishAddressPick?.(); }
    state.example = '';
    behindBuyBox(); choose(r); api.track?.('pick');
    showSheet();
  });
  // One way onto the poster for a tapped result and for an example.
  function choose(r) {
    if (!state.previewSuperseded && host.isConnected && api.ysInput === input) api.cancelPreview?.();
    state.previewRestoreNotice = false;
    Object.assign(state, {lat: Math.round(Number(r.lat) * 1e5) / 1e5, lon: Math.round(Number(r.lon) * 1e5) / 1e5, address: addressLabel(r), title: titleFrom(r), area: areaFrom(r), query: input.value});
    host.querySelector('[data-ys="title"]').value = state.title; host.querySelector('[data-ys="area"]').value = state.area;
    results.hidden = true; setNote(''); if (flow) { host.dataset.ysAddr = ''; $('addrbtn')?.setAttribute('aria-expanded', 'false'); } showPoint(true);
  }
  // Example buttons (ad visitors): the same as a pick, with fixed coordinates and no search request. Never counted as search or pick, never sent to the address list; the box stays empty for the own address.
  host.querySelectorAll('[data-ys-example]').forEach(button => button.addEventListener('click', () => {
    const r = YS_AD_EXAMPLES[Number(button.dataset.ysExample)]; if (!r) return;
    clearTimeout(timer); api.ysSearch?.controller.abort(); api.ysSearch = null; state.results = []; results.innerHTML = '';
    input.value = ''; state.example = r.name;
    behindBuyBox(); choose(r); api.track?.('example');
    showSheet();
  }));
  $('ownbtn')?.addEventListener('click', () => {
    if (flow) { host.dataset.ysAddr = 'open'; $('addrbtn')?.setAttribute('aria-expanded', 'true'); }
    state.confirming = null; paintConfirm();   // an open cart question about the example closes
    input.value = ''; state.query = ''; results.hidden = true; setNote('');
    input.focus({preventScroll: true});   // inside the tap, so the phone opens its keyboard
    const box = input.closest('[data-ys-slot="search"]') || input;
    box.style.scrollMarginTop = '96px';
    box.scrollIntoView({behavior: 'auto', block: 'start'});   // at once: a smooth scroll is cut off when the keyboard opens or the layout moves
  });
  // After a pick the poster must be in view (Yusuf, 23 Nov 2026). Side by side (desktop): only when it is almost off-screen.
  // Stacked (phone, portrait iPad): whenever its top is cut off or less than 80 % of it shows between the store's sticky
  // bar and the phone buy bar; it then lands just under the sticky bar. A touch keyboard is closed first.
  function showSheet() {
    if (matchMedia('(pointer: coarse)').matches) input.blur();
    // The phone flow (9 Dec 2026): the poster is pinned once the page is scrolled past its own place, so a pick made further down (the search box sat under the poster) would leave the tab bar and the panel behind the poster.
    // The page goes back to the place where the poster has just reached the top: poster, tab bar and the open panel together. Nothing else in the flow scrolls the page.
    if (flow && flowScrollToPoster(host, $)) return;
    const sheet = $('sheet'), root = host.getRootNode(), box = sheet.getBoundingClientRect(), field = input.getBoundingClientRect();
    const bar = selector => { const el = root.querySelector?.(selector), b = el?.getBoundingClientRect(); return b && b.height && b.bottom > 0 && b.top < innerHeight && /sticky|fixed/.test(getComputedStyle(el).position) ? b : null; };
    const top = Math.max(0, bar('.shopbar')?.bottom || 0), bottom = Math.min(innerHeight, bar('.buy-bar:not([hidden])')?.top || innerHeight);
    const stacked = box.left < field.right && box.right > field.left;
    const seen = Math.min(box.bottom, bottom) - Math.max(box.top, top);
    if (stacked ? box.top >= top && seen >= 0.8 * Math.min(box.height, bottom - top) : box.bottom >= 90 && box.top <= innerHeight - 90) return;
    sheet.style.scrollMarginTop = Math.round(top + 12) + 'px';
    sheet.scrollIntoView({behavior: 'smooth', block: 'start'});
  }
  // ---- Tap either photo: pixel offset -> metres -> new point (both show the same ground box, so the maths is the same) ----
  let before = null, undoTimer = 0;
  for (const name of ['photo-1928', 'photo-today']) {
    $(name).addEventListener('click', event => {
      if (!state.lat) return;
      if (look && !look.armed() && look.open()) return;   // ad visitors: a tap looks closer; the cross moves after "Move the spot"
      const box = $(name).querySelector('img').getBoundingClientRect(); if (!box.width || !box.height) return;
      const [lat, lon] = (ysDesign(state) === 'atlas' ? movePointAtlas : movePoint)(state.lat, state.lon, (event.clientX - box.left) / box.width, (event.clientY - box.top) / box.height, name==='photo-1928' && ysLayout(state)==='1928-only');
      if (!inBerlin(lat, lon)) return;
      before = {lat: state.lat, lon: state.lon}; look?.disarm();
      state.lat = lat; state.lon = lon; state.blank = false; showPoint(false); $('undo').hidden = false;
      clearTimeout(undoTimer); undoTimer = setTimeout(() => { $('undo').hidden = true; }, 9000);   // it covers the title for a moment only
    });
  }
  if (ad || oneStep) { look = wireAdLook(host, state, {$, german: adDe, track: step => api.track?.(step), showSheet,
      posterTrial: oneStep ? null : enter => api.posterTrial?.(enter && copyPreview && !api.buyVisibleSeen && !state.example && !state.blank && readyToCheck(state))});
    api.lookShut = look?.shut;
  }
  // A tap to look closer also moves the cross (24 Dec 2026): say so on the poster and offer the way back.
  $('undo').addEventListener('click', () => { if (before) Object.assign(state, before, {blank: false}); before = null; $('undo').hidden = true; showPoint(false); });
  // ---- Phone flow: tabs, "Change address", "Email me this picture" (9 Dec 2026): the code is wireFlow above ----
  const flowApi = flow ? wireFlow(host, state, api, {$, input, tabs: FLOW_TABS, first: 'colour'}) : null;
  const paintFlow = () => { flowApi?.paint(); syncInlineDecision(); };
  // The yellow "Your words" tag and the button under the preview do the same: open whatever <details> holds the three print texts (Customise), bring them to the middle of the screen and,
  // on a desktop only, put the cursor in the personal line (on a phone the keyboard would cover the fields and move the page). 1 Dec 2026.
  const showPrintText = () => { const fields = $('fields'); for (let d = fields.closest('details'); d; d = d.parentElement?.closest('details')) d.open = true; fields.scrollIntoView({behavior: 'smooth', block: 'center'}); if (matchMedia('(min-width: 741px) and (hover: hover)').matches) $('line').focus({preventScroll: true}); };
  $('wordstag').addEventListener('click', showPrintText);
  $('edittext').addEventListener('click', showPrintText);
  for (const name of ['title', 'area', 'line']) {
    host.querySelector(`[data-ys="${name}"]`).addEventListener('input', event => { state[name] = event.target.value; paintWords(); refreshButton(); });
  }
  // Add buttons: before the 1928 yes they open the confirm panel instead of the cart (the click stops here, so the storefront's handler on the
  // shadow root never sees it); after it the buy-box button adds as before and the button under the poster presses it.
  // In the default flow addtap opens the review. In 01 the single CTA records both the tap and explicit approval. blank stays a union for historical reports.
  // Anonymous per-document opportunities only. This never sends a position, price, error or identity.
  function markReview(panel) {
    api.track?.('review-shown');
    const serial = api.reviewCheck = (api.reviewCheck || 0) + 1;
    const yes = panel.querySelector('[data-ys-yes]'), note = panel.querySelector('.ys-inline-question') || panel.querySelector('[data-ys-offers] > b') || panel.querySelector('p');
    const visible = node => {
      if (!node || !node.getClientRects().length) return false;
      const b = node.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2;
      if (!b.height || Math.min(innerHeight, b.bottom) - Math.max(0, b.top) < b.height * .75) return false;
      const root = node.getRootNode();
      return (!root.host || document.elementFromPoint(x,y) === root.host) && node.contains(root.elementFromPoint?.(x, y));
    };
    api.reviewOff?.();
    let observer, timer;
    const stop = api.reviewOff = () => { observer?.disconnect(); clearTimeout(timer); };
    const tryMark = () => {
      if (serial !== api.reviewCheck || panel.hidden || !panel.isConnected) { stop(); return; }
      if (!document.hidden && !yes?.disabled && visible(note) && visible(yes)) {
        api.track?.('review-visible'); stop();
      }
    };
    if (typeof IntersectionObserver === 'function') {
      observer = new IntersectionObserver(tryMark, {threshold:[0,.75,1]});
      if (yes) observer.observe(yes); if (note) observer.observe(note);
    }
    timer = setTimeout(tryMark, 650);
  };
  const realAdd = () => host.getRootNode().querySelector?.('[data-ys-add]');
  host.addEventListener('click', event => {
    const t = event.target.closest?.('[data-ys-quickadd], [data-ys-add], [data-ys-yes], [data-ys-no], [data-ys-jump]'); if (!t) return;
    if (t.matches('[data-ys-jump]')) { if (!$('options').hidden) { $('options').open = true; state.optionsOpen = true; } $('fields').scrollIntoView({behavior: 'smooth', block: 'start'}); return; }
    if (t.matches('[data-ys-no]')) {
      if (!canReview(state) || api.busy()) return;
      const panel = t.closest('[data-ys-confirm]');
      state.manualBlank = true; state.seen = false; reviewed.delete(state);
      state.blank = true; paintShare(); api.track?.('blank'); api.track?.('blank-user');
      resetPosterOffer(); paintVariant(); eraRefresh(); refreshButton(); api.flowChanged?.();
      const retry = panel.querySelector('[data-ys-reload]');
      retry?.focus?.({preventScroll:true});
      requestAnimationFrame(() => {
        if (!panel.isConnected || panel.hidden || !state.manualBlank) return;
        const stage = host.querySelector('.ys-stage');
        const top = stage && getComputedStyle(stage).position === 'sticky' ? stage.getBoundingClientRect().height + 12 : 12;
        const box = panel.getBoundingClientRect();
        if (box.top < top || box.bottom > innerHeight - 10) window.scrollBy({top: Math.round(box.top - top), behavior: 'instant'});
      });
      return;
    }
    if (t.matches('[data-ys-yes]')) {
      const panel = t.closest('[data-ys-confirm]');
      if (!canReview(state) || api.busy() || !panel || panel.hidden || panel.dataset.ysConfirm !== state.confirming) return;
      if (oneStep) api.track?.('addtap');
      // Retain the reviewed layers only for the lifetime of this approval.
      reviewed.set(state, {key:reviewKey(state), photos:new Map(rawPhotos), white:state.white});
      state.seen = true; state.confirming = null;
      api.track?.('seen'); refreshButton(); api.copyClicking = true;
      try { realAdd()?.click(); } finally { api.copyClicking = false; } return;
    }
    if (!canReview(state) || (oneStep && !api.copyClicking && state.seen !== true)) { event.stopPropagation(); return; }
    if (!api.copyClicking && state.copyIntent && !(state.confirming && state.copyIntent.kind === 'same') && !t.matches('[data-ys-yes]')) { state.copyIntent = null; paintVariant(); api.copyRow?.paint(); }   // a plain tap on Add to cart is a plain add
    if (!oneStep || !api.copyClicking) api.track?.('addtap');
    if (state.seen === true) { if (t.matches('[data-ys-quickadd]')) realAdd()?.click(); return; }
    event.stopPropagation();
    state.confirming = t.matches('[data-ys-quickadd]') ? 'quick' : 'form'; paintConfirm();
    const panel = host.querySelector(`[data-ys-confirm="${state.confirming}"]`);
    const stage = host.querySelector('.ys-stage');
    const behavior = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth';
    if ((panel.querySelector('[data-ys-offers]') || adDePhone) && stage && getComputedStyle(stage).position === 'sticky') {
      // The copy shortcut sits below Add. When it folds away the first option can slide behind the pinned photo.
      requestAnimationFrame(() => {
        if (!panel.isConnected || panel.hidden) return;
        const top = stage.getBoundingClientRect().height + (adDePhone ? 6 : 10), box = panel.getBoundingClientRect();
        if (adDePhone) {
          const low = innerHeight - 8;
          const yesBottom = panel.querySelector('[data-ys-yes]')?.getBoundingClientRect().bottom || 0;
          const noBottom = panel.querySelector('[data-ys-no]')?.getBoundingClientRect().bottom || 0;
          const actionsBottom = Math.max(yesBottom, noBottom);
          const needBottom = Math.min(box.bottom, actionsBottom > 0 ? actionsBottom + 8 : box.bottom);
          let dy = 0;
          if (box.top < top) dy = box.top - top;
          else if (needBottom > low) dy = Math.min(needBottom - low, box.top - top);
          if (Math.abs(dy) > 1) window.scrollBy({top: Math.round(dy), behavior});
        } else if (box.top < top || box.bottom > innerHeight - 14) window.scrollBy({top: box.top - top, behavior});
      });
    } else if (panel.getBoundingClientRect().bottom > innerHeight - 16) panel.scrollIntoView({behavior, block: 'nearest'});
    panel.querySelector('[data-ys-yes]').focus({preventScroll: true});
    markReview(panel);
    api.flowChanged?.();
  });
  // ---- "Keep this picture": success and error states under the poster ----
  // `which` names the button that was pressed: only its label shows "Sending…", and after a successful send only that button's label changes ("Send again" for the
  // picture button, "Send again with reminder" for the reminder button). The other button keeps its normal label. The status line is empty (and takes no space) until
  // there is something to say.
  function paintMail(kind, text = '', which = 'picture') {
    const status = $('mailstatus'); status.textContent = text; status.dataset.kind = kind || '';
    const busy = kind === 'busy', sent = kind === 'ok';
    const letterBox = $('mail')?.dataset.letter === '1';
    if (letterBox) {   // two buttons, one label each; only the pressed one says "Sending…", nothing else changes
      const t = mailLetterWords(mailLocale() === 'de');
      $('mailgo').disabled = busy; $('mailletter').disabled = busy;
      $('mailgo').textContent = busy && which === 'picture' ? t.sending : t.picture; $('mailletter').textContent = busy && which === 'letter' ? t.sending : t.letter;
      return;
    }
    $('mailgo').disabled = busy; $('mailgo').textContent = busy && which === 'picture' ? 'Sending…' : (sent && which === 'picture' ? 'Send again' : mailSendLabel);
    const remind = $('mailremind');
    if (remind) { remind.disabled = busy; remind.textContent = busy && which === 'remind' ? 'Sending…' : (sent && which === 'remind' ? 'Send again with reminder' : 'Send it and remind me once before Christmas'); }
  }
  const mailForm = $('mail');
  if (mailPrimary) {
    api.secondView ||= secondViewController(step => api.track?.(step));
    api.secondView.mount(host, mailForm);
    $('mailemail').addEventListener('input', () => api.secondView.resetOffer());
  }
  if (mailPrimary && mailForm && !api.mailFormSeen) {
    const seenTarget = mailForm.querySelector('.ys-mail-field') || mailForm;
    api.mailFormObserver?.disconnect();
    const checkSeen = () => {
      if (api.mailFormSeen || !seenTarget.isConnected || mailForm.hidden) return;
      const r = seenTarget.getBoundingClientRect();
      const visibleHeight = Math.min(innerHeight, r.bottom) - Math.max(0, r.top);
      if (!r.height || visibleHeight < r.height * 0.75) return;
      if (!seenTarget.contains(host.getRootNode().elementFromPoint(r.left + r.width / 2, r.top + r.height / 2))) return;
      api.mailFormSeen = true;
      api.track?.('mailform-seen');
      countMail('seen');
      api.mailFormObserver?.disconnect();
    };
    if (typeof IntersectionObserver === 'function') {
      const obs = api.mailFormObserver = new IntersectionObserver(entries => {
        if (entries.some(entry => entry.intersectionRatio >= 0.75)) checkSeen();
      }, {threshold: [0.75, 1]});
      obs.observe(seenTarget);
    }
    checkMailFormSeen = () => {
      if (api.mailFormSeen) return;
      for (const delay of [100, 450, 1100]) setTimeout(checkSeen, delay);
    };
  }
  mailForm.addEventListener('focusin', () => { if (!state.mailStartedAt || Date.now() - Date.parse(state.mailStartedAt) > 12 * 3600e3) state.mailStartedAt = new Date().toISOString(); });
  // One send for both buttons. B (`remind`) sends the sentence that is on screen as its consent text; A sends no consent at all.
  // `remind` true = the old reminder button (closed 20 Dec); `letter` true = the first button of the picture + letter box. Both false = the picture only (the form's own submit, so Enter in the email field).
  async function sendMail(remind, letter = false) {
    if ($('mailgo').disabled) return;
    const german = mailLocale() === 'de', words = mailLetterWords(german), letterBox = $('mail')?.dataset.letter === '1';
    if (!readyToCheck(state)) {
      paintMail('error', letterBox ? words.notReady : german ? 'Bitte prüfe die Adresse und die Textfelder deiner Vorschau.' : 'Please check your address and the text on your preview.');
      api.track?.('mailnotready'); return;
    }
    const email = $('mailemail').value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { paintMail('error', letterBox ? words.badEmail : 'Please enter a valid email address.'); $('mailemail').focus(); return; }
    const which = letter ? 'letter' : remind ? 'remind' : 'picture', q = new URLSearchParams(location.search);
    api.track?.('mailtry');
    if (mailPrimary) api.track?.('mailform-submit');
    const arm = trial() ? api.mailArm : '';
    countMail('submit', arm);
    const offer = mailPrimary && !remind && !state.example && mailPilotOpen() &&
      api.secondView.prepare(reviewKey(state), arm);
    if (letter) api.track?.('mailletter-try');
    paintMail('busy', letterBox ? words.sending : 'Sending…', which);
    const startedAt = state.mailStartedAt || new Date(Date.now() - 5000).toISOString();
    const shown = remind || letter ? String($('mailconsenttext')?.textContent || '').replace(/\s+/g, ' ').trim() : '';
    try {
      const response = await fetch(MAIL_ENDPOINT, {method: 'POST', mode: 'cors', credentials: 'omit', headers: {'content-type': 'application/json'}, body: JSON.stringify(mailRequest({
        remind, letter, shown, email, preview: mailPreview(state), pagePath: location.pathname, locale: mailLocale(), firstSrc: currentFirstSrc(), secondView: !!offer,
        utm: {source: q.get('utm_source') || '', medium: q.get('utm_medium') || '', campaign: q.get('utm_campaign') || '', content: q.get('utm_content') || '', term: q.get('utm_term') || ''},
        website: host.querySelector('[data-ys="mailhp"]').value, startedAt, submittedAt: new Date().toISOString(),
        idempotencyKey: `ys-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`}))});
      const body = await response.json().catch(() => ({}));
      if (response.ok) { paintMail('ok', letterBox ? mailMessage(200, letter ? body.marketing : '', false, letter, german) : mailMessage(200, body.marketing, remind), which); api.track?.('mailsend'); if (mailPrimary) api.track?.('mailform-accepted'); if (remind) api.track?.('mailremind'); if (letter && body.marketing !== 'failed') api.track?.('mailletter-ok');
        countMail('accepted', arm);
        // HTTP success can also mean a duplicate or suppressed request. Only a fresh
        // provider acceptance with the saved preview link has a ticket.
        if (offer && typeof body?.secondTicket === 'string' && body.secondTicket) {
          countMail('sent', arm);
          offer(body.secondTicket, email).catch(() => {});
        }
      }
      else { api.track?.('mailerror'); paintMail('error', letterBox ? mailMessage(response.status, '', false, letter, german) : mailMessage(response.status, '', remind), which); }
    } catch (e) { api.track?.('mailerror'); paintMail('error', letterBox ? mailMessage(0, '', false, letter, german) : mailMessage(0, '', remind), which); }
  }
  wireMailPress(mailForm, {picture: () => sendMail(false), letter: () => sendMail(false, true)});
  $('mailremind')?.addEventListener('click', () => sendMail(true));
  // data/mail-letter.json answered "on": repaint the box that was drawn before the answer (the typed address stays).
  const paintMailLetter = () => { if (api.sw?.letter === true && mailPrimary) mailLetterApply(mailForm, {primary: true, year: '1928', german: mailLocale() === 'de'}); };
  paintMailLetter();
  // ---- "Send this to someone who lived here": native sheet on a phone, else WhatsApp, Email and Copy link. Counts (consent-free path counts, no id): share-shown once the block is on screen,
  // share-send plus share-native / share-whatsapp / share-email / share-copy when a visitor actually sends or copies. The link is built from the state at the moment of the tap. ----
  const shareGerman = () => mailLocale() === 'de';
  const shareStatus = (kind, text) => { const el = $('sharestatus'); if (!el) return; el.textContent = text; el.dataset.kind = kind || ''; };
  const paintShare = () => {   // visible with a spot, hidden when the visitor said the 1928 photo is blank (nothing worth sending)
    const box = $('share'); if (!box) return;
    box.hidden = !state.lat || state.blank === true;
    const edit = $('edittext'); if (edit) edit.hidden = box.hidden;   // the "Change the text on the print" button shows with the share block: a spot, and not after "It is blank"
    if (!box.hidden) { sharePaint(); if (!api.shareSeen) { api.shareSeen = true; api.track?.('share-shown'); } }
  };
  const sharePaint = () => {   // keeps the two addresses current, so a long press or "open in a new tab" works too
    if (!state.lat) return;
    const links = shareLinks(state, shareGerman()), wa = $('sharewa'), mail = $('sharemail');
    if (wa) wa.href = links.whatsapp; if (mail) mail.href = links.mailto;
  };
  const shareCount = method => { api.track?.('share-send'); api.track?.('share-' + method); };
  $('sharego')?.addEventListener('click', async () => {
    if (!state.lat) return;
    try { await navigator.share(shareLinks(state, shareGerman()).native); shareStatus('', ''); shareCount('native'); }
    catch (e) { if (e?.name !== 'AbortError') shareStatus('error', 'Sharing did not open. Please try again.'); }
  });
  for (const [name, method] of [['sharewa', 'whatsapp'], ['sharemail', 'email']]) $(name)?.addEventListener('click', () => { sharePaint(); shareCount(method); });
  const copyText = async text => {
    try { await navigator.clipboard.writeText(text); return true; } catch (e) { /* fall through to the old way */ }
    try { const area = document.createElement('textarea'); area.value = text; area.setAttribute('readonly', ''); area.style.cssText = 'position:fixed;top:0;left:0;opacity:0'; host.append(area); area.select(); area.setSelectionRange(0, text.length); const ok = document.execCommand('copy'); area.remove(); return ok; } catch (e) { return false; }
  };
  let copiedTimer = 0;
  $('sharecopy')?.addEventListener('click', async () => {
    if (!state.lat) return;
    const button = $('sharecopy');
    if (!await copyText(shareLinks(state, shareGerman()).url)) { shareStatus('error', 'I could not copy the link. Use WhatsApp or email instead.'); return; }
    shareStatus('ok', 'Link copied'); button.textContent = 'Link copied'; shareCount('copy');
    clearTimeout(copiedTimer); copiedTimer = setTimeout(() => { if (button.isConnected) button.textContent = 'Copy link'; shareStatus('', ''); }, 2500);
  });
  // Both emailed links and the Finder use the same preview; the Finder transfers only the location.
  async function restorePreview(job, fromFinder) {
    const current = () => api.previewJob === job &&
      !isHomes(state) && !state.previewSuperseded && !nextLink(state) && !!api.ysInput?.isConnected;
    const quiet = () => {
      api.track?.(fromFinder ? 'finder-restorefail' : 'restorefail');
      if (fromFinder) {
        if (host.isConnected && !state.lat) setNote('Search for your address to continue.');
      } else if (!state.lat && !state.query && !isHomes(state)) {
        // The fetch can settle on a detached form. Render the hint in the most recent mount.
        state.previewRestoreNotice = true;
        api.paintRestoreNotice?.();
      }
    };
    try {
      const answer = await job.context;
      const preview = job.controller.signal.aborted ? null : answer;
      if (!current() || state.lat || (fromFinder && state.query)) return;
      const spot = spotFromPreview(preview);
      if (!spot || (!fromFinder && (!spot.area || (spot.format === 'digital' &&
          (!api.digital || !Number.isFinite(api.digitalPrice)))))) return quiet();
      // A late or invalid response must never update the source of a newer product.
      if (!fromFinder) rememberFirstSrc(preview.firstSrc);
      if (note.isConnected) setNote('');
      state.previewRestoreNotice = false;
      Object.assign(state, {lat: spot.lat, lon: spot.lon, title: spot.title, area: spot.area, address: spot.address, query: spot.title});
      if (fromFinder) {
        state.finderPoint = {lat: spot.lat, lon: spot.lon};
        api.scrollSheet = Date.now();
      } else {
        Object.assign(state, {format: spot.format, layout: spot.layout, colour: spot.colour, design: spot.design, size: spot.size || state.size, paper: spot.paper || state.paper});
        dropDesign(); paintOptions();
      }
      api.track?.(fromFinder ? 'finder-restored' : 'restored');
      if (!host.isConnected) { api.remount?.(); return; }
      $('title').value = state.title; $('area').value = state.area; input.value = state.query; $('paper').value = ysPaper(state).name;
      paintVariant(); showPoint(true); refreshButton();
      if (fromFinder) scrollSheetSoon();
    } catch (e) { if (current()) quiet(); }
    finally { if (api.previewJob === job) api.previewJob = null; }
  }
  // ---- Desktop demand test (29 Nov 2026): "Coming next: 1928, 1979 and today on one sheet" ----
  // Plain single-home 1928 page, desktop layout (wider than 740 px), switch data/era3.json on, a spot picked, my two photos loaded. Then the 1979 frame of the SAME ground box as the 1979 page
  // draws it (aerial-1979.js, fetched only now, only on desktop) and, when it is a full photo (West Berlin and the strip along the Wall), a small panel appears at the end of the preview column.
  // East Berlin, a gap in the flight, a failed photo, a phone, Homes: no panel and nothing counted. Counted steps (page counter only): era3-shown, era3-tap, era3-to1979. Nothing is stored, nobody is asked for an email.
  api.eraCleanup?.();
  let eraKey = '', eraJob = 0, eraStop = null, eraPanel = null, eraRaw = null, eraInserted = false;
  const eraDesktop = () => { try { return !matchMedia('(max-width:740px)').matches; } catch (e) { return false; } };
  const eraWanted = () => api.sw?.era3 === true && api.plain1928 === true && eraDesktop() && !isHomes(state) && !!state.lat && state.blank !== true;
  function eraDrop() { eraJob++; try { eraStop?.(); } catch (e) { /* stopping twice is fine */ } eraStop = null; eraPanel?.remove(); eraPanel = null; eraRaw = null; eraKey = ''; eraInserted = false; }
  function eraCheckSpot() { if (eraKey && eraKey !== `${state.lat}|${state.lon}`) eraDrop(); }   // a new spot: the old spot's 1979 photo goes at once
  function eraGrade() {   // the sheet's own colour grade, the way the 1979 page draws its old photo
    const canvas = eraPanel?.querySelector('canvas'); if (!eraRaw || !canvas) return;
    canvas.width = eraRaw.width; canvas.height = eraRaw.height;
    canvas.getContext('2d').putImageData(new ImageData(gradePixels(eraRaw.data, ysThemes(state)[ysColour(state)], true), eraRaw.width, eraRaw.height), 0, 0);
  }
  function eraBuild(tapped) {
    const german = mailLocale() === 'de', holder = document.createElement('div');
    holder.innerHTML = eraPanelHtml({german, tapped, link: eraLink(state, german)});
    const next = holder.firstElementChild, old = eraPanel;
    if (old) next.querySelector('[data-ys="eraphoto"]').replaceWith(old.querySelector('[data-ys="eraphoto"]'));
    return next;
  }
  function eraInsert() {
    const next = eraBuild(api.eraTapped === true);
    if (eraPanel && eraInserted) eraPanel.replaceWith(next); else if (ad && !flow && $('share') && !$('share').closest('.ys-visual')) $('share').after(next); else host.querySelector('.ys-visual').append(next);   // (tablet, ad visitors: behind the buy box, see behindBuyBox)
    eraPanel = next; eraInserted = true;
    next.querySelector('[data-ys="eratap"]')?.addEventListener('click', () => { api.eraTapped = true; api.track?.('era3-tap'); eraInsert(); });
    if (!api.eraSeen) { api.eraSeen = true; api.track?.('era3-shown'); }
  }
  async function eraRefresh() {
    if (!eraWanted()) { if (eraKey) eraDrop(); return; }
    const key = `${state.lat}|${state.lon}`;
    if (key === eraKey) return;
    eraDrop(); eraKey = key;
    const mine = ++eraJob, valid = () => mine === eraJob && host.isConnected && eraWanted();
    let old1979; try { old1979 = await import('./aerial-1979.js'); } catch (e) { return; }
    const box = boxFromWmsUrl(urlToday(state.lat, state.lon));
    if (!valid() || !box) return;
    eraPanel = eraBuild(false); eraInserted = false;
    const slot = eraPanel.querySelector('[data-ys="eraphoto"]'); let full = false;
    eraStop = old1979.loadOldPhoto({slot, box, valid, text: {loading: '', retrying: '', down: '', gaveUp: ''}, result: ({kind}) => { full = kind === 'ok'; },
      loaded: () => {
        if (!full || !valid()) return;
        const img = slot.querySelector('img'), canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth; canvas.height = img.naturalHeight;
        const context = canvas.getContext('2d'); context.drawImage(img, 0, 0); eraRaw = context.getImageData(0, 0, canvas.width, canvas.height);
        canvas.setAttribute('role', 'img'); canvas.setAttribute('aria-label', img.alt); img.after(canvas); img.hidden = true;
        eraInsert(); eraGrade();
      }});
  }
  const onEraClick = event => { if (event.composedPath().some(node => node?.matches?.('[data-ys-to1979]'))) api.track?.('era3-to1979'); };
  window.addEventListener('click', onEraClick, true);
  api.eraCleanup = () => { window.removeEventListener('click', onEraClick, true); eraDrop(); };
  function paintAddFile() {   // the "also add the digital file" row in every confirm panel (the 1928 add step is the panel the add buttons open)
    const panels = [...host.querySelectorAll('[data-ys-confirm]')];
    // An unresolved photo report must only lead to recovery. No price extras or tax row.
    for (const p of panels) p.toggleAttribute('data-photo-declined', !!state.manualBlank && !p.hidden);
    if (adDePhone || state.manualBlank) {
      host.querySelector('.ys-stage')?.removeAttribute('data-short-review');
      for (const p of panels) p.removeAttribute('data-short-review');
      state.addFile = false; state.copyIntent = null; state.offerReset = false;
      for (const p of panels) p.querySelector('[data-ys-offers]')?.remove();
      host.querySelectorAll('.ys-addfile').forEach(el => el.remove());
      return;
    }
    const active = panels.find(p => !p.hidden);
    for (const p of panels) p.toggleAttribute('data-short-review', p === active);
    host.querySelector('.ys-stage')?.toggleAttribute('data-short-review', !!active);
    const other = state.copyIntent?.kind === 'other';
    const choices = active && !other && !state.blank && copyPreview && (state.format || 'poster') === 'poster' &&
      api.copyOk?.() === true && addFileOffered(state, api) && posterChoices(currentPrice(state), api.digitalPrice);
    for (const p of panels) if (!choices || p !== active) p.querySelector('[data-ys-offers]')?.remove();
    if (choices || other) {
      host.querySelectorAll('.ys-addfile').forEach(el => el.remove());
      if (other) { state.addFile = false; return; }
      const german = mailLocale() === 'de';
      syncPosterChoices(active, state, api, choices, german, paintVariant);
      if (addFileWanted(state, api)) {
        const label = (german ? 'In den Warenkorb' : 'Add to cart') + ' · ' + money(choices.file, german);
        host.querySelectorAll('[data-ys-add],[data-ys-quickadd]').forEach(b => { if (b.textContent !== label) b.textContent = label; });
      }
      return;
    }
    syncAddFile(host, state, api, panels.map(el => ({el, before: el.querySelector('.ys-confirm-row')})), () => panels.some(panel => !panel.hidden && (!oneStep || panel.hasAttribute('data-expanded-offer'))));
  }
  // The design row follows data/atlas-1928.json (api.sw, filled in after the first paint). Switched off while a design is chosen: back to the 1928 design and the photos of its box.
  const paintDesignRow = () => {
    const on = designOn();
    const row = $('designrow'), hint = $('designhint');
    if (row) row.hidden = !on; if (hint) hint.hidden = !on;
    const changed = dropDesign();
    paintOptions();
    if (changed && state.lat) showPoint(true);
  };
  api.swPaint = () => { if (!host.isConnected) return; paintDesignRow(); paintAddFile(); eraRefresh(); paintMailLetter(); };
  // The token itself is never put into the form state or telemetry. Keep the pending
  // request across a normal catalogue redraw. Superseding a link aborts that request.
  const linkJob = token => {
    const controller = new AbortController();
    if (!token) return {controller, context: null};
    api.mailReturning = true;
    const deadline = setTimeout(() => controller.abort('timeout'), 12000);
    const context = fetch(CONTEXT_ENDPOINT + token, {method: 'GET', mode: 'cors', credentials: 'omit',
      cache: 'no-store', referrerPolicy: 'no-referrer', signal: controller.signal})
      .then(response => response.ok ? response.json() : null).then(data => data?.preview)
      .catch(() => null).finally(() => clearTimeout(deadline));
    api.secondView?.restore(token).catch(() => {});
    return {controller, context};
  };
  api.cancelPreview = () => {
    api.secondView?.clear();
    api.previewJob?.controller.abort(); api.previewJob = null;
    api.queuedPreview?.controller.abort(); api.queuedPreview = null;
  };
  if (api.plain1928 && api.remount && typeof location !== 'undefined') {
    linkedForms.add(state);
    const path = location.pathname;
    const switchLink = () => {
      if (!host.isConnected || api.ysInput !== input || location.pathname !== path || !nextLink(state)) return;
      const token = takePreviewToken();
      api.cancelPreview();
      // Revoke the old proof before a redraw or any asynchronous work. Leave the data of
      // any in-flight cart request intact until the store's existing busy lock is released.
      reviewed.delete(state); pendingPhotos.delete(state);
      state.seen = false; state.confirming = null; state.previewSuperseded = true;
      state.token = (state.token || 0) + 1;
      clearTimeout(timer); api.ysSearch?.controller.abort(); api.ysSearch = null;
      api.cancelPhotos?.(); api.lookShut?.(); api.lookShut = null;
      api.scrollSheet = 0; api.reviewOff?.(); refreshButton();
      api.queuedPreview = linkJob(token);
      api.remount();
    };
    window.addEventListener('hashchange', switchLink);
    api.previewOff = () => window.removeEventListener('hashchange', switchLink);
  }
  const queued = !state.previewSuperseded && api.queuedPreview;
  const first = !queued && !state.lat && !api.restoreDone ? splitPreviewToken() : null;
  // A fresh 1928 email can be read by the head before Wix scrolls to the hash.
  // Read once. A more recent link, typed location or queued restore always wins.
  const early = api.plain1928 && typeof window !== 'undefined' &&
    typeof window.__wob1928Once === 'function' && window.__wob1928Once();
  const mailed = queued || (first?.changed ? linkJob(takePreviewToken()) :
    first && typeof early === 'string' && PREVIEW_TOKEN.test(early) && !location.hash ? linkJob(early) : null);
  const finder = !queued && !state.lat && !api.restoreDone && api.finderPreview;
  if (mailed || finder) {
    api.restoreDone = true;
    api.handoffDone = true;
    api.queuedPreview = null;
    if (mailed && typeof window !== 'undefined') window.__bwYsFirstSrc = '';
    api.previewJob = mailed || {controller: new AbortController(), context: finder};
    restorePreview(api.previewJob, !mailed);
  }
  if (state.previewSuperseded) host.inert = true;
  if (api.previewJob && !state.lat && !state.query) {
    setNote(api.addressListGerman ? 'Deine Vorschau wird geöffnet…' : 'Opening your saved preview…');
  }
  if (state.lat) showPoint(false);
  if (bigWasOpen && host.getClientRects().length) look?.open(true);
  if (ad) watchAdBuy(host, state, api);
  refreshButton();
  // After a handed-over address the poster scrolls into view once; the storefront may re-render (and remount) meanwhile, so retry on the live node.
  function scrollSheetSoon() {
    [500, 1500, 3000].forEach(t => setTimeout(() => {
      if (!api.scrollSheet || Date.now() - api.scrollSheet > 8000) return;
      const sheet = host.isConnected ? $('sheet') : null;
      if (!sheet || sheet.hidden) return;
      const top = sheet.getBoundingClientRect().top;
      // The search box now sits right above the poster, so a poster that is already in the upper part of the screen stays where it is (no jump).
      if (top >= 0 && top < innerHeight * 0.55) { api.scrollSheet = 0; return; }
      sheet.scrollIntoView({block: 'start'}); if (Math.abs(sheet.getBoundingClientRect().top) < 120) api.scrollSheet = 0;
    }, t));
  }
  paintOwn();
  if (api.scrollSheet && state.lat) scrollSheetSoon();
  // Address typed into the homepage banner (Yusuf, 25 Oct 2026): it arrives in sessionStorage (never in the URL, so it does not
  // reach analytics or the pixel), is used once, and runs the normal search; a house number needs a matching street before automatic selection.
  const pending = api.ysSearch;
  if (pending && !pending.picked && pending.q === clean(input.value, 80)) { setNote('Searching…'); follow(pending); }
  if (!state.lat && !api.handoffDone) {
    api.handoffDone = true;
    let handed = '';
    try { const raw = JSON.parse(sessionStorage.getItem('bwYsStreet') || 'null'); sessionStorage.removeItem('bwYsStreet'); if (raw && Date.now() - raw.at < 10 * 60 * 1000) handed = clean(raw.q, 80); } catch (e) {}
    if (handed.length >= 3) {
      input.value = handed; state.query = handed;
      search(handed); if (api.ysSearch?.q === handed) api.ysSearch.autoPick = true;
    }
  }
  countChoice(host,state,api,()=>mountConfigurator(host,state,api));

}
