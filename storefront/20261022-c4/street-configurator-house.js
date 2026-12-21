// "What These Walls Have Seen" (German: "Wenn Wände reden könnten"), the house poster. 30 Nov 2026, local candidate, nothing live, nothing sold.
// Third sister of the street configurator: the buyer types a Berlin address, puts the marker on the middle of the roof and gets, at once and in the browser,
// what two old Geoportal maps say at that spot (1945 damage map, 1992/93 building-age map), shown on the sheet that will be printed: today from above (large),
// 1928, the 1945 map and 1953 below, one sentence, the built line and a line of their own.
//
// THE READING (section 1) IS A PORT OF content/products/your-house-cv/generator/house_read.py, line by line. The page and the generator must give the same
// token for the same marker point, otherwise the generator stops the order (RESULT_MISMATCH). RECIPE_ID below is the contract: change a constant here only
// together with house_read.py. tests/house-cv.test.mjs reads the 30 measured addresses and the five sample points from cached tiles and compares.
// Everything in section 1 is pure (RGBA arrays in, plain objects out) so node can run it.
import {loadAerialPhoto} from './aerial-source.js';

// ================================================================================================================================================
// 1. The reading (pure)
// ================================================================================================================================================
export const RECIPE_ID = 'raw-agree468-age6-int32-share60-allpairs-20261130';
export const TILE_M = 80, TILE_PX = 320;                  // reading tile: 80 m square, 0.25 m per pixel, EPSG:4326
export const READ_RADIUS_M = 6, AGREE_RADII_M = Object.freeze([4, 6, 8]), COVER_RADIUS_M = 15, COVER_MAX_EMPTY = 0.02;
const BLUE_B_OVER_R = 25, BLUE_B_OVER_G = 8, VIVID_R_MAX = 110;      // blue = B > R+25 and B > G+8; vivid (destroyed) when R < 110, pale (damaged) otherwise
const SHARE_CLASS = 0.35, SHARE_NONE_MAX = 0.08;                     // destroyed / damaged from 0.35 of the circle (destroyed wins a tie); none up to 0.08 together
const AGE_SAT_MIN = 70, AGE_MIN_COLOURED = 0.15, AGE_MIN_SHARE = 0.6;
export const FIRST_POSTWAR = 5;                                      // index of 1946-1961
export const CLASS_LETTER = Object.freeze({none: 'N', damaged: 'D', destroyed: 'X'});
// Legend colours of the building-age map, in the map's order; the token digit is the index.
export const AGE = Object.freeze([['bis 1869', [101, 45, 198]], ['1870-1899', [240, 55, 235]], ['1900-1918', [252, 76, 114]], ['1919-1932', [152, 251, 145]],
  ['1933-1945', [219, 243, 125]], ['1946-1961', [206, 90, 67]], ['1962-1974', [252, 152, 104]], ['1975 u. danach', [255, 218, 107]]].map(Object.freeze));
// Period labels as printed on the sheet (en, de). The map's own class names carry a hyphen; the sheet prints an en dash.
export const PERIOD_LABEL = Object.freeze([['up to 1869', 'bis 1869'], ['1870–1899', '1870–1899'], ['1900–1918', '1900–1918'], ['1919–1932', '1919–1932'],
  ['1933–1945', '1933–1945'], ['1946–1961', '1946–1961'], ['1962–1974', '1962–1974'], ['1975 or later', '1975 oder später']].map(Object.freeze));

const discCache = new Map();
// Pixel indices of the circle round the tile centre, same test as house_read.circle(): (x-c)^2 + (y-c)^2 <= r^2, c = (n-1)/2, r = metres / (TILE_M / TILE_PX).
export function circleIndices(n, radiusM) {
  const key = n + '|' + radiusM; if (discCache.has(key)) return discCache.get(key);
  const r = radiusM / (TILE_M / TILE_PX), c = (n - 1) / 2, out = [];
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if ((x - c) ** 2 + (y - c) ** 2 <= r ** 2) out.push(y * n + x);
  const arr = Int32Array.from(out); discCache.set(key, arr); return arr;
}
// A tile laid on white paper, one RGB triple per pixel: Pillow's Image.alpha_composite(white, tile) in its integer maths (PRECISION_BITS 7), so a partly
// transparent edge pixel comes out the same as in the generator. Alpha 0 = white, alpha 255 = the pixel itself.
export function overWhite(rgba) {
  const n = rgba.length / 4, out = new Uint8Array(n * 3);
  for (let i = 0; i < n; i++) {
    const a = rgba[4 * i + 3];
    if (a === 0) { out[3 * i] = out[3 * i + 1] = out[3 * i + 2] = 255; continue; }
    const coef1 = a * 128, coef2 = 128 * (255 - a);
    for (let c = 0; c < 3; c++) { const t = rgba[4 * i + c] * coef1 + 255 * coef2 + (0x80 << 7); out[3 * i + c] = (((t >> 8) + t) >> 8) >> 7; }
  }
  return out;
}
const classOf = (sd, sl) => sd >= SHARE_CLASS && sd >= sl ? 'destroyed' : sl >= SHARE_CLASS ? 'damaged' : sd + sl <= SHARE_NONE_MAX ? 'none' : 'unclear';
const round3 = v => Math.round(v * 1000) / 1000;
// Damage class at the point: read at 4, 6 and 8 m; it counts only when all three give the same clear class, otherwise 'unclear'. rgb = overWhite() of the damage tile.
export function readDamage(rgb, n = TILE_PX) {
  const by = [];
  for (const radius of [...new Set([...AGREE_RADII_M, READ_RADIUS_M])].sort((a, b) => a - b)) {
    const disc = circleIndices(n, radius); let dark = 0, light = 0;
    for (let k = 0; k < disc.length; k++) {
      const i = 3 * disc[k], r = rgb[i], g = rgb[i + 1], b = rgb[i + 2];
      if (b > r + BLUE_B_OVER_R && b > g + BLUE_B_OVER_G) { if (r < VIVID_R_MAX) dark++; else light++; }
    }
    const sd = dark / disc.length, sl = light / disc.length;
    by.push({radiusM: radius, class: classOf(sd, sl), shareDestroyed: round3(sd), shareDamaged: round3(sl)});
  }
  const main = by.find(b => b.radiusM === READ_RADIUS_M), seen = new Set(by.filter(b => AGREE_RADII_M.includes(b.radiusM)).map(b => b.class));
  const agreed = seen.size === 1 && !seen.has('unclear');
  return {class: agreed ? main.class : 'unclear', radiiAgree: agreed, shareDestroyed: main.shareDestroyed, shareDamaged: main.shareDamaged, byRadius: by};
}
// Building period at READ_RADIUS_M: the nearest legend colour among the saturated pixels (spread above 70) when they cover at least 0.15 of the circle; used only when the
// winning period holds at least 0.6 of the coloured pixels. Plain integer maths (the research tools had an int16 overflow here that turned purple "bis 1869" into "1919-1932").
export function readAge(rgb, n = TILE_PX) {
  const disc = circleIndices(n, READ_RADIUS_M), counts = new Array(AGE.length).fill(0); let coloured = 0;
  for (let k = 0; k < disc.length; k++) {
    const i = 3 * disc[k], r = rgb[i], g = rgb[i + 1], b = rgb[i + 2];
    if (Math.max(r, g, b) - Math.min(r, g, b) <= AGE_SAT_MIN) continue;
    coloured++;
    let best = 0, bestD = Infinity;
    for (let a = 0; a < AGE.length; a++) { const c = AGE[a][1], d = (r - c[0]) ** 2 + (g - c[1]) ** 2 + (b - c[2]) ** 2; if (d < bestD) { bestD = d; best = a; } }
    counts[best]++;
  }
  const colouredShare = round3(coloured / disc.length);
  if (coloured < AGE_MIN_COLOURED * disc.length) return {index: null, period: null, colouredShare};
  let win = 0; for (let a = 1; a < counts.length; a++) if (counts[a] > counts[win]) win = a;
  const share = counts[win] / coloured;
  return share < AGE_MIN_SHARE ? {index: null, period: null, share: round3(share), colouredShare} : {index: win, period: AGE[win][0], share: round3(share), colouredShare};
}
function emptyShare(rgba, n = TILE_PX) {
  const disc = circleIndices(n, COVER_RADIUS_M); let empty = 0;
  for (let k = 0; k < disc.length; k++) if (rgba[4 * disc[k] + 3] < 10) empty++;
  return empty / disc.length;
}
export const resultToken = (klass, index) => CLASS_LETTER[klass] + (index === null || index === undefined ? '-' : String(index));
// Both tiles are {data: RGBA (straight alpha), width, height} as the canvas gives them. Same fields as house_read.read_house() (the ones the page needs), plus
// kind: 'off' (not on the damage sheet) | 'unclear' | 'ok', and why: which of the two maps is unclear.
export function readHouse(damageTile, ageTile) {
  for (const t of [damageTile, ageTile]) if (!t || t.width !== TILE_PX || t.height !== TILE_PX || t.data.length !== TILE_PX * TILE_PX * 4) throw new Error('HOUSE_TILE_SIZE');
  const out = {recipeId: RECIPE_ID};
  const empty = emptyShare(damageTile.data);
  out.sheetEmptyShare = Math.round(empty * 10000) / 10000; out.sheetCovered = empty <= COVER_MAX_EMPTY;
  if (!out.sheetCovered) return Object.assign(out, {kind: 'off', class: null, period: null, periodIndex: null, token: null, unclear: ['off the damage sheet'], why: []});
  out.damage = readDamage(overWhite(damageTile.data));
  out.age = readAge(overWhite(ageTile.data));
  const ageEmpty = emptyShare(ageTile.data); out.age.sheetEmptyShare = Math.round(ageEmpty * 10000) / 10000;
  const klass = out.damage.class, idx = out.age.index, unclear = [], why = [];
  if (klass === 'unclear') { unclear.push('damage class not the same clear class at 4, 6 and 8 m (mixed colours under the point)'); why.push('damage'); }
  if (idx === null) { unclear.push(ageEmpty > COVER_MAX_EMPTY ? 'no building-age map at the point' : 'no clear building-age colour under the point (too little colour, or no period holds 60 % of it)'); why.push('age'); }
  out.class = unclear.length ? 'unclear' : klass; out.period = out.age.period; out.periodIndex = idx; out.unclear = unclear; out.why = why;
  out.token = unclear.length ? null : resultToken(klass, idx);
  out.kind = unclear.length ? 'unclear' : 'ok';
  return out;
}
export function parseToken(value) {
  const s = String(value ?? '').trim().toUpperCase();
  if (s.length !== 2 || !'NDX'.includes(s[0]) || !'01234567-'.includes(s[1])) throw new Error('BAD_RESULT_TOKEN');
  return {class: {N: 'none', D: 'damaged', X: 'destroyed'}[s[0]], periodIndex: s[1] === '-' ? null : Number(s[1])};
}
// The two reading tiles for a marker point: the same request, byte for byte, as wms_tiles.url_4326() with TRANSPARENT=TRUE (without it the area off the sheet comes
// back white and reads as "no damage marked"). CPython's math.radians is x * (pi / 180), not x * pi / 180: the last digit matters for the cache key and the bbox.
const ATLAS = 'https://gdi.berlin.de/services/wms/staedtebauliche_entwicklung';
export const LAYER_DAMAGE = 'berlin_1945_gebaeudeschaeden', LAYER_AGE = 'gebaeudealter_1992_93';
export function tileUrl(layer, lat, lon) {
  const dlat = TILE_M / 2 / 111320.0, dlon = TILE_M / 2 / (111320.0 * Math.cos(lat * (Math.PI / 180)));
  return `${ATLAS}?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&STYLES=&FORMAT=image/png&CRS=EPSG:4326&LAYERS=${layer}&BBOX=${(lat - dlat).toFixed(7)},${(lon - dlon).toFixed(7)},${(lat + dlat).toFixed(7)},${(lon + dlon).toFixed(7)}&WIDTH=${TILE_PX}&HEIGHT=${TILE_PX}&TRANSPARENT=TRUE`;
}
export const tileUrls = (lat, lon) => ({damage: tileUrl(LAYER_DAMAGE, lat, lon), age: tileUrl(LAYER_AGE, lat, lon)});
// The marker is rounded to 5 decimals BEFORE it is read: the generator re-reads at the rounded point from the order text and stops on any difference.
export const roundPoint = value => Math.round(Number(value) * 1e5) / 1e5;

// ================================================================================================================================================
// 2. The sentence, the built line, the words
// ================================================================================================================================================
// Sentence by damage class and by whether the 1992/93 map dates today's house before or after 1945 (house_layout.texts). The map is a scan of a printed atlas, so the
// wording says "marked", never "was". Destroyed + post-war and none / damaged + pre-war are the approved v5.4 wording; the other pairs were added on 30 Nov 2026.
const FIRST = {
  destroyed: ['1945: marked as destroyed.', '1945: als zerstört eingetragen.'], damaged: ['1945: marked as damaged.', '1945: als beschädigt eingetragen.'], none: ['1945: no damage marked.', '1945: kein Schaden eingetragen.']};
export function sentenceFor(klass, periodIndex, german) {
  const de = german ? 1 : 0, postwar = periodIndex >= FIRST_POSTWAR;
  const second = postwar ? ["Today's house came after.", 'Das heutige Haus kam danach.'] : klass === 'destroyed' ? ['Standing again.', 'Steht wieder.'] : ['Still standing.', 'Steht noch.'];
  return `${FIRST[klass][de]} ${second[de]}`;
}
// The grey line under the title: "<area> · built <period>" (post-war: "today's house built <period>").
export function builtLine(area, periodIndex, german) {
  const label = PERIOD_LABEL[periodIndex][german ? 1 : 0], postwar = periodIndex >= FIRST_POSTWAR;
  return `${area} · ` + (postwar ? (german ? `heutiges Haus gebaut ${label}` : `today's house built ${label}`) : (german ? `gebaut ${label}` : `built ${label}`));
}
export const CHIP_COLOUR = Object.freeze({destroyed: '#9c3222', damaged: '#dea054'});   // RUST (156,50,34) and OCHRE (222,160,84) of the sheet

export const HOUSE_NAME = Object.freeze({en: 'What These Walls Have Seen', de: 'Wenn Wände reden könnten'});
// German texts are drafts until Yusuf reads them. First person singular, plain words, no em dash, no year in a title.
export const TEXT_HOUSE = Object.freeze({
  en: Object.freeze({
    name: HOUSE_NAME.en, place: 'Your house in four pictures',
    lead: 'Type your address and put the marker on the middle of your roof. You see your house today from above, in 1928, on the 1945 damage map and in 1953, with one sentence on what the old maps say at that spot. The preview is free. Ordering the print is up to you.',
    leadDigital: 'Your house in four pictures, as a JPG and PDF. Nothing is shipped.',
    find: 'Find your house',
    hint: 'Type your address with the house number, then tap it. Then tap your roof in the big photo to put the ring on it. The preview is free.',
    hintHtml: 'Type your address with the house number, then tap it. Then tap your roof in the big photo to put the ring on it. <span class="ys-note-free">The preview is free.</span>',
    marker: 'This is an example. Type your address to see your own house.',
    tapPill: verb => `${verb} your roof to move the ring`,
    zoom: 'Zoom in', close: 'Close', zoomHint: ['Click or scroll to zoom. Drag to look around.', 'Pinch or double-tap to zoom. Drag to look around.'],
    suggest1928: 'This address can still work for my 1928 poster.',
    coverage: {summary: 'Which addresses work?', box: '1945 map', you: 'Your spot', aria: 'Map of Berlin with the area of the 1945 map marked as a box',
      text: 'The 1945 damage map is one atlas sheet of the old inner city, about 13 by 10 km. Roughly: everything inside the S-Bahn ring except its eastern end around Ostkreuz, plus Westend and a strip just outside the ring in the north and south.',
      districts: 'All of Mitte, Tiergarten, Moabit, Hansaviertel, Kreuzberg, Charlottenburg, Charlottenburg-Nord, Wilmersdorf, Halensee, Schmargendorf and Friedenau. Most of Schöneberg, Prenzlauer Berg and Neukölln. About half of Friedrichshain, Wedding, Gesundbrunnen and Tempelhof. Not on it: Spandau, Steglitz, Zehlendorf, Pankow, Lichtenberg, Marzahn, Köpenick and the other outer districts.'},
    found: (name, area) => `Found: ${name}, ${area}. Is the ring on your house? If not, tap the picture to move it.`,
    mapNote: 'This is a preview. In the print, the 1945 map is redrawn with cleaner lines.',
    captionPoster: (size, verb) => `Your poster, ${size}: today above, then 1928, the 1945 map and 1953. ${verb} your roof in any picture and the ring jumps there.`,
    captionDigital: verb => `Your digital file: today above, then 1928, the 1945 map and 1953. ${verb} your roof in any picture and the ring jumps there.`,
    verbs: ['Click', 'Tap'],
    reading: 'Reading the old maps…',
    loadingPics: 'Loading the pictures…',
    resultLabel: 'On the print',
    altHero: 'Aerial photograph of your house today, with a ring on the marker', alt1928: 'Aerial photograph of the same spot in 1928', alt1945: 'The 1945 damage map of the same spot', alt1953: 'Aerial photograph of the same spot in 1953',
    sampleAlt: 'Example print: Uhlandstraße 156 today, in 1928, on the 1945 map and in 1953',
    sampleTag: 'Example · your own address next',
    legend: ['destroyed', 'damaged'],
    fieldTitle: 'Title on the print (street and house number)', fieldArea: 'Area line', fieldLine: 'Your words on the print (optional)', lineHint: 'Leave it empty for no text on the print.',
    fieldHint: 'The house number is printed here. Up to 30, 30 and 40 characters.',
    badChars: chars => `The print font cannot draw ${chars.length > 1 ? 'these characters' : 'this character'}: ${chars.join(' ')}. Please change the text.`,
    closed: {
      off: {head: 'This spot is not on the 1945 damage map.', line: 'The 1945 map covers the old inner city only: the box on the map. My 1928 print shows this exact spot instead.', button: 'See this address in 1928', from: price => `from ${price}`, sheet: '1945: not on the map sheet', why: 'This spot is not on the 1945 map. Pick a spot inside the box to continue.'},
      unclear: {head: 'I cannot read this spot clearly yet.', line: 'Tap the roof of your house in the big photo. The ring jumps there and I read the maps again.',
        nohouse: 'The ring is on a square, a park, a street or a courtyard: there is no house under it to read.',
        nearest: 'Find the nearest house for me', looking: 'Looking for the nearest house I can read…',
        moved: m => `I moved the ring ${m} m to the nearest house I can read. Is it the right one? If not, tap your roof.`,
        none: 'I found no house I can read within 50 m. Search your street with the house number, or tap a roof in the big photo.',
        damage: 'Unclear means the 1945 map colours the ground under the ring in more than one way, so it does not give one answer.',
        age: 'Unclear means the building-age map shows no single period under the ring, for example on a courtyard, a street or an empty lot.',
        both: 'Unclear means the old maps do not give one clear answer under the ring: mixed colours, or no building period.', sheet: 'Result unclear: tap your roof', why: 'Tap your roof in the big photo to continue.'},
      photo: {head: 'One of the four pictures would be partly empty here.', line: 'This spot is close to the edge of the 1945 map sheet, so a picture would print with blank corners. Tap a spot closer to the middle of the city, or choose another address.', sheet: 'A picture would be partly empty', why: 'A picture would be partly empty here. Tap another spot to continue.'},
    },
    photo: {loading: 'Loading the pictures…', down: 'A picture is not coming through. I keep trying here.'},
    drySummary: 'Dry run: nothing was added to a cart. This is what the cart line would carry.',
    dryNoIds: 'Product ids: not created yet (placeholders).',
    faq: [
      {q: 'What do the maps show?', a: () => 'Two scanned atlas maps from Geoportal Berlin: the 1945 map of damaged and destroyed buildings, and a map of the age of buildings in 1992/93. Because they are scans of printed maps, the sheet says "marked", never "was". The pictures from 1928, 1953 and today are aerial photographs of the same ground.'},
      {q: 'Why is my address not covered?', a: link => `The 1945 damage map is one atlas sheet of the old inner city, about 13 by 10 km: roughly everything inside the S-Bahn ring except its eastern end around Ostkreuz, plus Westend and a strip just outside the ring in the north and south. "Which addresses work?" under the search box shows it on a map. If your spot is outside it, the page tells you and cannot sell you this print. <a href="${link}" data-ys-1928-link>My 1928 print</a> works for every address in Berlin.`},
      {q: 'The sentence does not fit my house. What now?', a: () => 'The sentence describes the spot under the ring, not the whole house. Tap the middle of your roof in the big photo. Old maps and rebuilt houses do not always agree, and the preview shows the same sentence I print.'},
      {q: 'What does "I cannot read this spot clearly" mean?', a: () => 'At that spot the maps give mixed colours or no building period, for example on a square, a park or a courtyard, so I would have to guess. I do not print a guess. Tap your roof in the big photo, or press "Find the nearest house for me", and it usually clears up.'},
      {shared: 'Which paper should I pick?'},
      {shared: 'Can I change the text after I order?'},
      {shared: 'Where do you deliver, and how long does it take?'},
      {shared: 'Can I return it?'},
    ],
    attr: ({photon, osm, sources}) => `Address search by the official Berlin address list (Geoportal Berlin), <a href="${photon}" target="_blank" rel="noopener noreferrer">Photon</a> and <a href="${osm}" target="_blank" rel="noopener noreferrer">© OpenStreetMap contributors</a>. Aerial photographs and maps: Geoportal Berlin, dl-de/zero-2.0. <a href="${sources}" target="_blank" rel="noopener" data-ys-sources>Image credits &amp; licences</a>`,
  }),
  de: Object.freeze({
    name: HOUSE_NAME.de, place: 'Dein Haus in vier Bildern',
    lead: 'Gib deine Adresse ein und setze die Markierung auf die Mitte deines Dachs. Du siehst dein Haus heute von oben, 1928, auf der Schadenskarte von 1945 und 1953, dazu einen Satz, was die alten Karten an dieser Stelle sagen. Die Vorschau ist kostenlos. Das Poster bestellen musst du nicht.',
    leadDigital: 'Dein Haus in vier Bildern als JPG und PDF. Kein Versand.',
    find: 'Finde dein Haus',
    hint: 'Gib deine Adresse mit Hausnummer ein und tippe sie an. Tippe dann im großen Foto auf dein Dach, um den Ring daraufzusetzen. Die Vorschau ist kostenlos.',
    hintHtml: 'Gib deine Adresse mit Hausnummer ein und tippe sie an. Tippe dann im großen Foto auf dein Dach, um den Ring daraufzusetzen. <span class="ys-note-free">Die Vorschau ist kostenlos.</span>',
    marker: 'Das ist ein Beispiel. Gib deine Adresse ein, um dein eigenes Haus zu sehen.',
    tapPill: verb => `${verb} auf dein Dach, um den Ring zu verschieben`,
    zoom: 'Vergrößern', close: 'Schließen', zoomHint: ['Zum Vergrößern klicken oder scrollen, zum Umsehen ziehen.', 'Mit zwei Fingern oder Doppeltippen vergrößern, zum Umsehen ziehen.'],
    suggest1928: 'Für mein Poster von 1928 kann diese Adresse trotzdem passen.',
    coverage: {summary: 'Welche Adressen gehen?', box: 'Karte 1945', you: 'Deine Stelle', aria: 'Karte von Berlin, das Gebiet der Karte von 1945 als Feld markiert',
      text: 'Die Schadenskarte von 1945 ist ein einziges Atlasblatt der alten Innenstadt, etwa 13 mal 10 km. Grob: alles innerhalb des S-Bahn-Rings außer seinem Ostende rund um Ostkreuz, dazu Westend und ein Streifen knapp außerhalb des Rings im Norden und Süden.',
      districts: 'Ganz dabei: Mitte, Tiergarten, Moabit, Hansaviertel, Kreuzberg, Charlottenburg, Charlottenburg-Nord, Wilmersdorf, Halensee, Schmargendorf und Friedenau. Größtenteils: Schöneberg, Prenzlauer Berg und Neukölln. Etwa zur Hälfte: Friedrichshain, Wedding, Gesundbrunnen und Tempelhof. Nicht dabei: Spandau, Steglitz, Zehlendorf, Pankow, Lichtenberg, Marzahn, Köpenick und die anderen Außenbezirke.'},
    found: (name, area) => `Gefunden: ${name}, ${area}. Sitzt der Ring auf deinem Haus? Wenn nicht, tippe auf das Bild, um ihn zu verschieben.`,
    mapNote: 'Das ist eine Vorschau. Im Druck wird die Karte von 1945 mit klareren Linien neu gezeichnet.',
    captionPoster: (size, verb) => `Dein Poster, ${size}: oben heute, darunter 1928, die Karte von 1945 und 1953. ${verb} in einem Bild auf dein Dach, dann springt der Ring dorthin.`,
    captionDigital: verb => `Deine digitale Datei: oben heute, darunter 1928, die Karte von 1945 und 1953. ${verb} in einem Bild auf dein Dach, dann springt der Ring dorthin.`,
    verbs: ['Klicke', 'Tippe'],
    reading: 'Die alten Karten werden gelesen…',
    loadingPics: 'Die Bilder werden geladen…',
    resultLabel: 'Auf dem Druck',
    altHero: 'Luftbild deines Hauses heute, mit einem Ring auf der Markierung', alt1928: 'Luftbild derselben Stelle von 1928', alt1945: 'Die Schadenskarte von 1945 an derselben Stelle', alt1953: 'Luftbild derselben Stelle von 1953',
    sampleAlt: 'Beispieldruck: Uhlandstraße 156 heute, 1928, auf der Karte von 1945 und 1953',
    sampleTag: 'Beispiel · als Nächstes deine Adresse',
    legend: ['zerstört', 'beschädigt'],
    fieldTitle: 'Titel auf dem Druck (Straße und Hausnummer)', fieldArea: 'Ortsteil-Zeile', fieldLine: 'Deine Worte auf dem Druck (optional)', lineHint: 'Leer lassen = kein Text auf dem Druck.',
    fieldHint: 'Die Hausnummer wird hier gedruckt. Bis zu 30, 30 und 40 Zeichen.',
    badChars: chars => `Die Schrift auf dem Druck kann ${chars.length > 1 ? 'diese Zeichen' : 'dieses Zeichen'} nicht zeichnen: ${chars.join(' ')}. Bitte ändere den Text.`,
    closed: {
      off: {head: 'Diese Stelle liegt nicht auf der Schadenskarte von 1945.', line: 'Die Karte von 1945 deckt nur die alte Innenstadt ab: das Feld auf der Karte. Mein Druck von 1928 zeigt genau diese Stelle.', button: 'Diese Adresse 1928 ansehen', from: price => `ab ${price}`, sheet: '1945: nicht auf dem Kartenblatt', why: 'Diese Stelle liegt nicht auf der Karte von 1945. Wähle eine Stelle im Feld, um weiterzumachen.'},
      unclear: {head: 'Diese Stelle kann ich noch nicht eindeutig lesen.', line: 'Tippe im großen Foto auf das Dach deines Hauses. Der Ring springt dorthin und ich lese die Karten neu.',
        nohouse: 'Der Ring liegt auf einem Platz, in einem Park, auf einer Straße oder in einem Hof: Darunter steht kein Haus, das ich lesen kann.',
        nearest: 'Nächstes Haus für mich finden', looking: 'Ich suche das nächste Haus, das ich lesen kann…',
        moved: m => `Ich habe den Ring ${m} m zum nächsten Haus verschoben, das ich lesen kann. Ist es das richtige? Wenn nicht, tippe auf dein Dach.`,
        none: 'Im Umkreis von 50 m finde ich kein Haus, das ich lesen kann. Suche deine Straße mit Hausnummer oder tippe im großen Foto auf ein Dach.',
        damage: 'Unklar heißt: Die Karte von 1945 färbt den Boden unter dem Ring auf mehr als eine Art, sie gibt also keine eindeutige Antwort.',
        age: 'Unklar heißt: Die Baualterskarte zeigt unter dem Ring keine einzelne Bauzeit, zum Beispiel auf einem Hof, einer Straße oder einer Baulücke.',
        both: 'Unklar heißt: Die alten Karten geben unter dem Ring keine eindeutige Antwort: gemischte Farben oder keine Bauzeit.', sheet: 'Ergebnis unklar: tippe auf dein Dach', why: 'Tippe im großen Foto auf dein Dach, um weiterzumachen.'},
      photo: {head: 'Eines der vier Bilder wäre hier teilweise leer.', line: 'Diese Stelle liegt nah am Rand des Kartenblatts von 1945, ein Bild würde mit leeren Ecken gedruckt. Tippe auf eine Stelle näher zur Stadtmitte oder wähle eine andere Adresse.', sheet: 'Ein Bild wäre teilweise leer', why: 'Ein Bild wäre hier teilweise leer. Tippe auf eine andere Stelle, um weiterzumachen.'},
    },
    photo: {loading: 'Die Bilder werden geladen…', down: 'Ein Bild kommt gerade nicht an. Ich versuche es hier weiter.'},
    drySummary: 'Probelauf: Es wurde nichts in einen Warenkorb gelegt. Das würde die Warenkorbzeile enthalten.',
    dryNoIds: 'Produkt-IDs: noch nicht angelegt (Platzhalter).',
    faq: [
      {q: 'Was zeigen die Karten?', a: () => 'Zwei eingescannte Atlaskarten aus dem Geoportal Berlin: die Karte der beschädigten und zerstörten Gebäude von 1945 und eine Karte des Gebäudealters von 1992/93. Weil es Scans gedruckter Karten sind, steht auf dem Blatt „eingetragen“, nie „war“. Die Bilder von 1928, 1953 und heute sind Luftbilder desselben Ortes.'},
      {q: 'Warum ist meine Adresse nicht dabei?', a: link => `Die Schadenskarte von 1945 ist ein einziges Atlasblatt der alten Innenstadt, etwa 13 mal 10 km: grob alles innerhalb des S-Bahn-Rings außer seinem Ostende rund um Ostkreuz, dazu Westend und ein Streifen knapp außerhalb des Rings im Norden und Süden. „Welche Adressen gehen?“ unter dem Suchfeld zeigt es auf einer Karte. Liegt deine Stelle außerhalb, sagt dir das die Seite und kann dir diesen Druck nicht verkaufen. <a href="${link}" data-ys-1928-link>Mein Druck von 1928</a> funktioniert für jede Adresse in Berlin.`},
      {q: 'Der Satz passt nicht zu meinem Haus. Was nun?', a: () => 'Der Satz beschreibt die Stelle unter dem Ring, nicht das ganze Haus. Tippe im großen Foto auf die Mitte deines Dachs. Alte Karten und wiederaufgebaute Häuser stimmen nicht immer überein, und die Vorschau zeigt denselben Satz, den ich drucke.'},
      {q: 'Was heißt „Diese Stelle kann ich noch nicht eindeutig lesen“?', a: () => 'An dieser Stelle geben die Karten gemischte Farben oder keine Bauzeit, zum Beispiel auf einem Platz, in einem Park oder in einem Hof, ich müsste also raten. Eine Vermutung drucke ich nicht. Tippe im großen Foto auf dein Dach oder nutze „Nächstes Haus für mich finden“, dann klärt es sich meistens.'},
      {shared: 'Which paper should I pick?'},
      {shared: 'Can I change the text after I order?'},
      {shared: 'Where do you deliver, and how long does it take?'},
      {shared: 'Can I return it?'},
    ],
    attr: ({photon, osm, sources}) => `Adresssuche über das amtliche Berliner Adressverzeichnis (Geoportal Berlin), <a href="${photon}" target="_blank" rel="noopener noreferrer">Photon</a> und <a href="${osm}" target="_blank" rel="noopener noreferrer">© OpenStreetMap-Mitwirkenden</a>. Luftbilder und Karten: Geoportal Berlin, dl-de/zero-2.0. <a href="${sources}" target="_blank" rel="noopener" data-ys-sources>Bildnachweise &amp; Lizenzen</a>`,
  }),
});
export const isGerman = (search = typeof location !== 'undefined' ? location.search : '', pathname = typeof location !== 'undefined' ? location.pathname : '') => new URLSearchParams(search).get('lang') === 'de' || /^\/de(?:\/|$)/.test(pathname);
export const textFor = german => TEXT_HOUSE[german ? 'de' : 'en'];

// ================================================================================================================================================
// 3. Fields, limits, characters the fonts cannot draw, the order text
// ================================================================================================================================================
// The generator's limits (house_layout.TITLE_MAX / AREA_MAX / LINE_MAX). The title carries the house number, so 30 and not the 24 of the 1928 page.
export const HOUSE_LIMITS = Object.freeze({title: 30, area: 30, line: 40, address: 80, details: 200});
export const HOUSE_FIELDS = Object.freeze({address: 'Address or place in Berlin', details: 'Print details (set by the map)'});
// Same cleaning as the 1928 page's clean(): no control characters or angle brackets, no field separators, collapsed spaces.
export const cleanText = (value, max) => String(value ?? '').normalize('NFC').replace(/[\u0000-\u001f\u007f<>]/g, ' ').replace(/\/\/|\|/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
// Code points the print fonts can draw, measured with the generator's own has_glyph() test (house_layout.unsupported_chars) on 30 Nov 2026:
// Wobby regular (title) and Wobby italic (personal line) share one set, Space Grotesk (area line) has another. Ranges are hexadecimal, inclusive.
const range = text => text.split(',').map(part => part.split('-').map(h => parseInt(h, 16))).map(([a, b = a]) => [a, b]);
const DRAWABLE = {
  title: range('20-23,25-3b,3f-5a,61-7a,a0-a1,ab,b0,b7,bb,bf-d6,d8-f6,f8-137,139-148,14c-17e,218-21b,237,1e9e,2010-2011,2013-2014,2018-201a,201c-201e,2026,2039-203a,20ac,2192'),
  area: range('20-7e,a0-180,18f,192,1a0-1a1,1af-1b0,1c4-1dc,1e6-1e7,1ea-1eb,1fa-21b,22a-22d,230-233,237,243,251,259,2b9-2bc,2be-2bf,2c6-2cc,2d8-2dd,300-304,306-30c,30f,311-312,31b,323-324,326-328,32e,331,335-338,1e08-1e09,1e0c-1e0f,1e14-1e17,1e1c-1e1d,1e20-1e21,1e24-1e25,1e2a-1e2b,1e2e-1e2f,1e36-1e3b,1e42-1e49,1e4c-1e53,1e5a-1e69,1e6c-1e6f,1e78-1e7b,1e80-1e85,1e8e-1e8f,1e92-1e93,1e97,1e9e,1ea0-1ef9,2007-200b,2010,2012-2015,2018-201a,201c-201e,2020-2022,2026,2030,2032-2033,2039-203a,2044,2052,20a1,20a3-20a4,20a6-20a7,20a9,20ab-20ad,20b1-20b2,20b5,20b9-20ba,20bc-20bd,20bf,2113,2116,2120,2122,2126,212e,2153-2154,215b-215e,2190-2199'),
};
DRAWABLE.line = DRAWABLE.title;   // Wobby italic draws the same characters as Wobby regular
const drawable = (kind, ch) => { const cp = ch.codePointAt(0); return DRAWABLE[kind].some(([a, b]) => cp >= a && cp <= b); };
// Characters of the three texts the fonts cannot draw (each once, in order), as the generator would refuse them (UNSUPPORTED_CHARACTER).
export function unsupportedChars({title = '', area = '', line = ''} = {}) {
  const bad = [];
  for (const [kind, text] of [['title', title], ['area', area], ['line', line]]) for (const ch of text) if (!/\s/.test(ch) && !drawable(kind, ch) && !bad.includes(ch)) bad.push(ch);
  return bad;
}
// The "Print details (set by the map)" text, same format as the 1928 page with a Res token and no Layout / Colour:
//   Map point 52.49828,13.32487//Title:Uhlandstraße 156|Area:Wilmersdorf, Berlin//Line:Home of Anna//Lang:de//Res:D1//Ref:src.x~j123
// Never longer than 200 characters: Ref is cut first, the other parts are never cut (the limits keep them at 165 at most).
export function buildDetails({lat, lon, title, area, line, german, token, ref}) {
  if (!/^[NDX][0-7]$/.test(token || '')) throw new Error('HOUSE_RESULT_MISSING');
  const parts = [`Map point ${roundPoint(lat).toFixed(5)},${roundPoint(lon).toFixed(5)}`, `Title:${cleanText(title, HOUSE_LIMITS.title)}|Area:${cleanText(area, HOUSE_LIMITS.area)}`];
  const own = cleanText(line, HOUSE_LIMITS.line); if (own) parts.push(`Line:${own}`);
  if (german) parts.push('Lang:de');
  parts.push(`Res:${token}`);
  const room = HOUSE_LIMITS.details - parts.join('//').length - '//Ref:'.length;
  if (ref && room >= 6) parts.push(`Ref:${String(ref).slice(0, room)}`);
  const details = parts.join('//');
  if (details.length > HOUSE_LIMITS.details) throw new Error('PRINT_DETAILS_TOO_LONG');
  return details;
}
// The street part of a title like "Uhlandstraße 156" (the 1928 print never prints the house number), for the link to the 1928 page.
export const streetOf = title => cleanText(title, 80).replace(/\s+\d+\s*[a-zA-Z]?(?:\s*[-–/]\s*\d+\s*[a-zA-Z]?)?$/, '').trim();
// Ground box of every picture on the sheet: 197.1 x 148.5 m round the marker (house_layout: HERO_W/H 1460 x 1100 units at 0.135 m per unit).
export const GROUND = Object.freeze({w: 1460 * 0.135, h: 1100 * 0.135});
export function movePoint(utm33, fromUtm33, lat, lon, fx, fy) {
  const [cx, cy] = utm33(lat, lon);
  return fromUtm33(cx + (fx - 0.5) * GROUND.w, cy + (0.5 - fy) * GROUND.h, [lat, lon]).map(roundPoint);
}
// Share of a picture that is empty (transparent, or every channel at least 250: the 1928 and 1953 services answer white where they have no flight), measured on a
// picture reduced to about an eighth, like the generator's empty_share(). The page counts a picture as partly empty from PHOTO_EMPTY_MAX, a little below the
// generator's 2 %, because the two measures differ in the resampling (the generator reduces with Pillow's bicubic, the page averages blocks).
export const PHOTO_EMPTY_MAX = 0.015;
export function emptyOfPicture(rgba, width, height, {transparentOnly = false} = {}) {
  const f = transparentOnly ? 1 : 8, w = Math.max(1, Math.floor(width / f)), h = Math.max(1, Math.floor(height / f)); let empty = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let r = 0, g = 0, b = 0, a = 0, n = 0;
    for (let dy = 0; dy < f; dy++) for (let dx = 0; dx < f; dx++) { const i = 4 * ((y * f + dy) * width + x * f + dx); r += rgba[i]; g += rgba[i + 1]; b += rgba[i + 2]; a += rgba[i + 3]; n++; }
    r /= n; g /= n; b /= n; a /= n;
    if (a < 10 || (!transparentOnly && r >= 250 && g >= 250 && b >= 250)) empty++;
  }
  return empty / (w * h);
}

// ================================================================================================================================================
// 4. The page designer
// ================================================================================================================================================
const BERLIN = {west: 13.0884, east: 13.7612, north: 52.6755, south: 52.3383};
const NOMINATIM = 'https://nominatim.openstreetmap.org/search', PHOTON = 'https://photon.komoot.io/api/';
const SHEET = Object.freeze({grid: {w: 1800, h: 2400}, x0: 170, x1: 1630, hero: {x: 170, y: 430, w: 1460, h: 1100}, th: {y: 1720, w: 470, h: 354, gap: 25}, ringM: 15, mapM: 0.135, markW: 190});
const WMS = Object.freeze({
  today: ['https://gdi.berlin.de/services/wms/truedop_2026', 'truedop_2026'], y1928: ['https://gdi.berlin.de/services/wms/luftbild_1928_04', 'c_luftbilder_1928_04_raster'],
  y1953: ['https://gdi.berlin.de/services/wms/luftbild_1953_22', 'c_luftbilder_1953_22_raster'], y1945: [ATLAS, LAYER_DAMAGE]});
const PIC_PX = Object.freeze({hero: [960, 723], thumb: [480, 362]});
const PICS = Object.freeze([['today', 'photo-today', 'today', 'hero'], ['y1928', 'photo-1928', 'archive', 'thumb'], ['y1945', 'photo-1945', 'archive', 'thumb'], ['y1953', 'photo-1953', 'archive', 'thumb']]);
const ASSET = file => new URL('./assets/' + file, import.meta.url).href;
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const deMoney = value => `${Number(value).toFixed(2).replace('.', ',')} €`;

// ---- Where the 1945 map is (Yusuf, 30 Nov 2026: "inner city'nin tanımı eksik"). Measured 30 Nov 2026: the opaque part of berlin_1945_gebaeudeschaeden in one 900 x 700 read of
// all Berlin is a single rectangle (98.9 % filled). The outline of Berlin is the two 1989 halves of berlin-address-time-machine/data, simplified (Douglas-Peucker 0.7 units).
export const SHEET_BOX = Object.freeze({south: 52.4633, north: 52.5515, west: 13.2607, east: 13.4550});
const COVER = Object.freeze({w: 400, h: 329.4, west: 13.08835, east: 13.76116, north: 52.67551, k: Math.cos(52.5 * (Math.PI / 180))});
const COVER_PATH = 'M220,186 219,187 213,182 212,184 209,181 212,177 217,174 203,163 201,166 197,166 196,167 194,167 194,167 191,165 190,165 188,163 185,162 185,164 173,165 171,163 172,152 171,150 168,149 168,147 168,146 169,145 170,144 165,137 169,134 170,135 173,132 178,139 181,135 187,132 186,132 185,129 185,122 183,122 184,120 183,112 179,106 178,104 175,101 173,101 154,83 162,82 168,74 171,66 171,63 166,48 171,46 171,43 173,40 175,39 174,38 179,37 179,32 181,31 182,27 184,27 190,32 193,31 195,35 200,39 202,37 205,37 206,37 206,30 209,30 210,26 214,25 221,27 229,21 229,19 222,18 215,13 221,6 224,8 230,0 231,2 233,0 230,7 230,9 238,5 236,16 239,20 252,29 256,28 257,30 258,30 255,45 248,49 248,54 246,57 243,67 243,69 244,69 250,81 261,81 273,86 278,89 283,95 286,100 289,99 291,102 293,102 295,113 297,118 297,123 326,130 324,135 319,134 319,142 338,142 339,146 329,153 324,160 318,177 322,178 313,190 312,195 314,196 311,200 313,201 314,200 317,200 317,204 318,204 318,202 319,202 319,197 321,197 330,192 333,192 341,197 344,197 351,201 353,205 361,206 363,215 366,216 367,211 366,210 363,202 364,202 370,207 373,208 376,214 381,219 393,222 397,224 396,227 398,227 397,232 400,232 399,234 396,233 397,228 394,229 390,232 389,237 382,236 377,233 381,236 387,237 387,241 388,242 388,243 386,243 382,249 381,253 387,262 385,263 384,267 382,269 380,269 377,271 373,269 369,274 365,276 364,278 363,278 363,277 358,283 356,283 355,285 356,286 358,285 361,288 363,287 362,291 364,291 364,293 360,300 358,301 359,301 356,301 353,299 347,302 344,306 344,310 342,311 341,314 338,316 338,320 335,325 334,329 332,329 330,328 326,321 327,320 327,307 332,301 332,298 329,298 330,291 324,292 321,287 308,295 308,289 304,283 301,282 300,275 283,281 266,280 266,275 268,268 262,272 254,267 258,262 259,256 258,255 258,251 256,247 257,243 249,241 223,219 219,211 230,212 232,206 227,197 227,194 220,186ZM56,259 42,266 41,273 49,271 50,273 48,275 42,275 34,273 32,272 25,278 27,280 27,281 26,282 23,279 23,277 25,277 25,278 30,273 28,273 28,272 30,271 27,270 23,272 22,272 17,267 14,265 12,262 12,261 11,261 14,259 13,256 11,256 10,260 8,259 7,256 5,256 6,258 5,260 1,257 -0,250 4,248 7,244 10,246 15,241 14,238 21,231 18,226 12,220 14,213 13,210 13,205 17,197 17,194 24,191 48,162 34,154 33,152 17,155 19,142 25,117 29,120 34,120 35,117 34,112 39,100 39,94 36,90 26,94 25,90 24,90 24,86 28,86 33,84 36,82 41,76 45,75 47,77 57,80 61,83 70,87 70,87 71,85 77,86 78,81 71,75 67,67 70,65 76,54 79,46 84,47 92,46 94,47 102,47 105,48 105,40 103,34 108,35 116,34 117,22 115,22 116,14 122,16 130,16 132,18 126,21 131,31 129,37 132,44 127,47 134,46 143,49 148,52 156,50 156,52 158,51 160,51 166,49 171,60 171,66 168,74 162,82 154,83 173,101 175,101 178,104 179,106 183,111 184,119 183,122 185,122 185,129 186,132 187,132 181,135 178,139 173,132 170,135 169,134 165,137 170,144 169,145 168,146 168,147 168,149 171,150 172,152 171,163 173,165 185,164 185,162 188,163 190,165 191,165 194,167 194,167 196,167 197,166 201,166 203,163 217,173 217,174 214,177 212,177 209,181 212,184 213,182 219,187 220,185 227,194 227,197 232,206 230,212 219,211 225,221 249,241 257,243 256,247 258,251 258,255 259,256 258,262 254,267 233,273 231,266 226,250 223,248 196,259 196,262 202,283 198,292 178,291 178,280 168,280 169,275 161,271 151,262 152,258 133,270 123,255 124,253 110,264 106,265 101,263 96,264 94,248 86,249 81,248 72,253 65,254 56,259Z';
export function coverXY(lat, lon) { const scale = COVER.w / ((COVER.east - COVER.west) * COVER.k); return [(lon - COVER.west) * COVER.k * scale, (COVER.north - lat) * scale]; }
export const onSheetBox = (lat, lon) => lat >= SHEET_BOX.south && lat <= SHEET_BOX.north && lon >= SHEET_BOX.west && lon <= SHEET_BOX.east;
export function coverageSvg(t, spot) {
  const c = t.coverage, f = n => n.toFixed(1), [x0, y0] = coverXY(SHEET_BOX.north, SHEET_BOX.west), [x1, y1] = coverXY(SHEET_BOX.south, SHEET_BOX.east), [ax, ay] = coverXY(52.5219, 13.4132);
  let dot = '';
  if (spot && Number.isFinite(spot[0]) && Number.isFinite(spot[1])) {
    const [sx, sy] = coverXY(spot[0], spot[1]), left = sx > 300;
    dot = `<circle cx="${f(sx)}" cy="${f(sy)}" r="7" fill="#d23b26" stroke="#fff" stroke-width="2.5"/><text class="ys-hcover-you" x="${f(left ? sx - 11 : sx + 11)}" y="${f(sy + 5)}" text-anchor="${left ? 'end' : 'start'}">${esc(c.you)}</text>`;
  }
  return `<svg class="ys-hcover-map" viewBox="0 0 ${COVER.w} ${COVER.h}" role="img" aria-label="${esc(c.aria)}"><path d="${COVER_PATH}" fill="#e9e2d2" stroke="#a3967d" stroke-width="1.2" stroke-linejoin="round"/>`
    + `<rect x="${f(x0)}" y="${f(y0)}" width="${f(x1 - x0)}" height="${f(y1 - y0)}" fill="#9c3222" fill-opacity=".2" stroke="#9c3222" stroke-width="2.2"/><text class="ys-hcover-box" x="${f(x0 + 5)}" y="${f(y0 - 7)}">${esc(c.box)}</text>`
    + `<circle cx="${f(ax)}" cy="${f(ay)}" r="3.2" fill="#221e1a"/><text class="ys-hcover-small" x="${f(ax - 6)}" y="${f(ay + 4)}" text-anchor="end">Alexanderplatz</text>${dot}</svg>`;
}
// Spots round the marker for "Find the nearest house for me": rings of 10 to 50 m, eight directions each (north first, then clockwise), rounded like every marker.
export function nearbyRings(lat, lon, rings = [10, 20, 30, 40, 50]) {
  const perLat = 111320, perLon = 111320 * Math.cos(lat * (Math.PI / 180));
  return rings.map(m => Array.from({length: 8}, (_, i) => { const a = i * Math.PI / 4; return [roundPoint(lat + m * Math.cos(a) / perLat), roundPoint(lon + m * Math.sin(a) / perLon), m]; }));
}
// The official Berlin address list (app.berlinwalk.com, same service as the Address Time Machine): exact house points in about 0.7 s, where Photon takes 3 to 5 s (measured 30 Nov 2026).
export const OFFICIAL_SEARCH = 'https://app.berlinwalk.com/api?route=berlin-location';
export function officialRequest(q) {
  const text = String(q ?? '').split(',')[0].replace(/\s+/g, ' ').trim(), m = text.match(/^(.*\S)\s+(\d{1,4})\s*([a-zA-Z])?$/);
  const body = m && m[1].length >= 3 ? {query: m[1], houseNumber: m[2] + (m[3] || '').toUpperCase()} : {query: text};
  return body.query.length >= 3 && body.query.length <= 80 && /^[\p{L}\p{N}\s.'’-]+$/u.test(body.query) ? body : null;
}
export function fromOfficial(candidate) {
  const c = candidate || {}, lat = Number(c.lat), lon = Number(c.lon), road = String(c.street || '').trim();
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || !road) return null;
  return {lat, lon, name: '', city: 'Berlin', official: true, osm: ['place', 'house'],
    address: {road, house_number: String(c.houseNumber || '').trim() + String(c.houseNumberSuffix || '').trim(), postcode: String(c.postcode || ''), suburb: String(c.locality || c.district || ''), square: ''}};
}
const sameStreet = (a, b) => String(a ?? '').toLowerCase().replace(/\s+/g, ' ').trim() === String(b ?? '').toLowerCase().replace(/\s+/g, ' ').trim();
// Street and house number for ranking a typed address ("Uhlandstr. 156" = "Uhlandstraße 156", "12 a" = "12A").
export const streetKey = s => String(s ?? '').toLowerCase().normalize('NFC').replace(/stra(ß|ss)e\b|str\b\.?/g, 'str').replace(/[\s.'’-]+/g, '');
const numberKey = s => String(s ?? '').toLowerCase().replace(/\s+/g, '');
export function exactHouse(row, body) {
  const a = row?.address || {};
  return !!body?.houseNumber && numberKey(a.house_number) === numberKey(body.houseNumber) && streetKey(a.road) === streetKey(body.query);
}
const STOP_VALUES = new Set(['station', 'stop', 'halt', 'platform', 'subway_entrance', 'tram_stop', 'bus_stop', 'stop_position']);
export const isStop = row => ['railway', 'public_transport'].includes(row?.osm?.[0] ?? row?.category) || STOP_VALUES.has(row?.osm?.[1] ?? row?.type);
// When the official list stays silent (its 20 requests a minute are used up, or the address is not on it), Photon decides the order, and for
// "Uhlandstraße 1" it put the U-Bahn station first (1 Dec 2026). For a typed house number: that house first, then houses on that street,
// then the street, then anything else, stations and stops last. Stable, so Photon's own order holds inside each group.
export function rankForNumber(rows, body) {
  if (!body?.houseNumber || !Array.isArray(rows)) return rows;
  const group = r => exactHouse(r, body) ? 0 : isStop(r) ? 4 : streetKey(r?.address?.road) === streetKey(body.query) ? (r?.address?.house_number ? 1 : 2) : 3;
  return rows.map((r, i) => [group(r), i, r]).sort((x, y) => x[0] - y[0] || x[1] - y[1]).map(x => x[2]);
}
// Pinch and pan maths of the zoom view: zoom by factor f about client point (px, py); c = untransformed centre of the sheet. Pure, so node can test it.
export function zoomAt(view, f, px, py, c, min = 1, max = 5) {
  const s = Math.min(max, Math.max(min, view.s * f)), r = s / view.s;
  return {s, x: px - c[0] - r * (px - c[0] - view.x), y: py - c[1] - r * (py - c[1] - view.y)};
}
export function clampView(view, w, h, paneW, paneH) {
  const lx = Math.max(0, (w * view.s - paneW) / 2), ly = Math.max(0, (h * view.s - paneH) / 2);
  return {s: view.s, x: view.s <= 1.001 ? 0 : Math.min(lx, Math.max(-lx, view.x)), y: view.s <= 1.001 ? 0 : Math.min(ly, Math.max(-ly, view.y))};
}
// Styles of the parts added on 30 Nov 2026 (zoom, tap hint, coverage map, nearest-house button). Kept in this module so storefront.css and its cache key stay as they are.
const HOUSE_CSS = `.ys-visual-house{position:relative}.ys-visual-house .ys-stage{position:relative;overflow:hidden}.ys-visual-house .bw-ys-photo-view{position:relative;overflow:hidden;cursor:zoom-in}.ys-visual-house .bw-ys-photo-view img{transform-origin:50% 50%;transition:transform .14s ease-out}.ys-visual-house .bw-ys-photo-view.ys-hz-on img{transform:scale(2.2);transition:none}
.ys-visual-house .ys-sheet{transform-origin:50% 50%;transition:transform .14s ease-out}
.ys-visual-house .ys-stage.ys-hz-on .ys-sheet:not([hidden]){transform:scale(2.2);transition:none}
.ys-hzoom{position:absolute;top:10px;right:10px;z-index:5;width:40px;height:40px;border-radius:50%;border:1px solid #0000002e;background:#fffdf7eb;color:#221e1a;display:grid;place-items:center;cursor:zoom-in;padding:0;box-shadow:0 1px 4px #00000026}
.ys-hzoom svg{width:20px;height:20px;display:block}
.ys-htap{position:absolute;left:50%;bottom:8px;transform:translateX(-50%);z-index:3;pointer-events:none;background:#141414d6;color:#faf7ee;border-radius:999px;padding:5px 12px;font:600 clamp(11px,calc(var(--u)*30),14px)/1.25 'Space Grotesk','Space Grotesk Fallback',sans-serif;white-space:normal;text-align:center;width:max-content;max-width:90%}
.ys-htap[hidden]{display:none}
.ys-hcover{margin:8px 0 0;font-size:14px;line-height:1.45;color:var(--ink)}
.ys-hcover>summary{cursor:pointer;font-weight:600;color:var(--leaf,#123d18);text-decoration:underline;text-underline-offset:3px;width:max-content;max-width:100%}
.ys-hcover-body{padding:8px 0 2px}
.ys-hcover-body p{margin:6px 0 0;font-size:13px;color:var(--muted,#4a4a44)}
.ys-hcover-map{display:block;width:100%;max-width:420px;height:auto;margin:4px 0 0;background:#faf7ee;border-radius:8px}
.ys-hcover-map text{font-family:'Space Grotesk','Space Grotesk Fallback',sans-serif;fill:#221e1a}
.ys-hcover-box{font-size:15px;font-weight:600;fill:#9c3222!important}.ys-hcover-small{font-size:12px}.ys-hcover-you{font-size:14px;font-weight:600;fill:#b02a17!important}
.ys-hcard .ys-hcover-map{max-width:340px;margin:8px 0}
.ys-hcard button.ys-rec-button{border:0;cursor:pointer;font:inherit}
.ys-hcard .ys-rec-1928{display:grid;gap:6px;margin:12px 0 0;padding:12px 0 0;border-top:1px solid #e3b9bd}
.ys-hcard .ys-rec-1928 .ys-rec-line{margin:0}
.ys-hcard .ys-rec-1928 .ys-rec-go{margin:2px 0 0}
.ys-hcard .ys-rec-1928 .ys-rec-button{max-width:100%;box-sizing:border-box}
.ys-hcard button.ys-rec-button[disabled]{opacity:.6;cursor:progress}
.ys-hviewer{padding:0;border:0;margin:0;width:100vw;max-width:100vw;height:100vh;height:100dvh;max-height:none;background:#141414f5;color:#faf7ee;overflow:hidden}
.ys-hviewer::backdrop{background:#141414e6}
.ys-hv-pane{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;touch-action:none;overflow:hidden;cursor:zoom-in;user-select:none;-webkit-user-select:none}
.ys-hv-pane.is-zoomed{cursor:grab}
.ys-hv-pane .ys-sheet{width:min(94vw,calc(88dvh * .75));flex:none;box-shadow:none;transform-origin:50% 50%;transition:none}
.ys-hv-pane .ys-hpic{cursor:inherit}.ys-hv-pane .ys-hv-photo{display:block;flex:none;max-width:94vw;max-height:88dvh;width:auto;height:auto;transform-origin:50% 50%;transition:none;pointer-events:none;-webkit-user-drag:none;border-radius:4px}
.ys-hv-close{position:absolute;top:12px;right:12px;z-index:2;width:44px;height:44px;border-radius:50%;border:0;background:#faf7ee;color:#141414;font:400 26px/1 system-ui,sans-serif;cursor:pointer;display:grid;place-items:center}
.ys-hv-hint{position:absolute;left:50%;bottom:14px;transform:translateX(-50%);margin:0;max-width:calc(100% - 32px);width:max-content;text-align:center;font:13px/1.4 'Space Grotesk','Space Grotesk Fallback',sans-serif;color:#faf7ee;background:#141414d9;border-radius:999px;padding:6px 14px;pointer-events:none;transition:opacity .4s}
.ys-hv-hint.is-gone{opacity:0}
.ys-visual-house .ys-sample .ys-words-tag,.ys-hv-pane .ys-sample .ys-words-tag{top:1.6%;left:9.5%;right:auto;bottom:auto;max-width:87%;transform:none}.ys-visual-house .ys-sample .ys-words-tag::before,.ys-hv-pane .ys-sample .ys-words-tag::before{display:none}`;
// The "Example" tag sits in the empty paper above the address, on the left text margin, clear of the zoom button top right (1 Dec 2026): at the bottom, the 1928 place (bottom 2 %, arrow up) covered the
// buyer's line on phones; the sample print has 7.5 % empty paper on top and 6.5 % under that line (measured on ys-house-sample-en/de.jpg).
const ZOOM_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M15.5 15.5 21 21M10.5 7.5v6M7.5 10.5h6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';

// Everything a house page needs from the street module (base = street-configurator.js) is taken from the object the storefront hands over, like the 1979 module does.
// profile: the ids and addresses of this product. PLACEHOLDERS until step 7 (Wix products): while they are null every "add to cart" is a dry run.
export function createYsHouse(base, profile) {
  const {clean, inBerlin, utm33, fromUtm33, wmsUrl, euro, YS_SIZES, YS_PAPERS, ysSize, ysPaper, ysPaperLabel, ysPrice, ysDigital, fromPhoton, placeLines, addressLabel, areaFrom, trustHtml, EDIT_TEXT_HTML} = base;
  const {FLOW_TABS_HOUSE, FLOW_ADDR_HTML, flowTabsHtml, wireFlow, flowScrollToPoster} = base;
  const T = () => textFor(isGerman());
  const verbOf = german => textFor(german).verbs[globalThis.matchMedia?.('(pointer: fine)')?.matches ? 0 : 1];
  const idsReady = () => !!(profile.posterId && profile.digitalId);
  const ysProductId = state => ysDigital(state) ? profile.digitalId : profile.posterId;
  const photoUrl = (kind, lat, lon) => {
    const [x, y] = utm33(lat, lon), [base_, layer] = WMS[kind], [pw, ph] = kind === 'today' ? PIC_PX.hero : PIC_PX.thumb;
    return wmsUrl(base_, layer, x, y, GROUND.w, GROUND.h, pw, ph) + (kind === 'y1945' ? '&TRANSPARENT=TRUE' : '');
  };
  // The title for the print: street and house number as on a street sign (not upper-cased), at most 30 characters; too long a street name gives way, the number stays.
  const titleFor = result => {
    const a = result?.address || {}, street = clean(a.road || a.pedestrian || a.footway || '', 80), number = clean(a.house_number || '', 8);
    if (!street) return clean(a.square || result?.name || '', HOUSE_LIMITS.title);
    const full = [street, number].filter(Boolean).join(' ');
    if (full.length <= HOUSE_LIMITS.title) return full;
    return number ? street.slice(0, HOUSE_LIMITS.title - number.length - 1).trim() + ' ' + number : street.slice(0, HOUSE_LIMITS.title).trim();
  };
  const readyToCheck = state => Number.isFinite(state.lat) && Number.isFinite(state.lon) && inBerlin(state.lat, state.lon) && clean(state.address, HOUSE_LIMITS.address).length > 0 &&
    clean(state.title, HOUSE_LIMITS.title).length > 0 && clean(state.area, HOUSE_LIMITS.area).length > 0 &&
    unsupportedChars({title: clean(state.title, HOUSE_LIMITS.title), area: clean(state.area, HOUSE_LIMITS.area), line: clean(state.line, HOUSE_LIMITS.line)}).length === 0;
  // Everything the print needs AND a clear reading with four full pictures: no add button works without it (the storefront's add handler asks this too).
  const readyToAdd = state => readyToCheck(state) && state.cover === 'ok' && /^[NDX][0-7]$/.test(state.result?.token || '');
  const buildCustomText = (state, search) => {
    const lat = roundPoint(state.lat), lon = roundPoint(state.lon), query = search ?? (typeof location !== 'undefined' ? location.search : '');
    const german = new URLSearchParams(query).get('lang') === 'de' || (typeof location !== 'undefined' && /^\/de(?:\/|$)/.test(location.pathname));
    const journey = typeof window !== 'undefined' && /^[a-z0-9]{6,16}$/.test(window.__bwStoreJourneyRef || '') ? `j${window.__bwStoreJourneyRef}` : '';
    let landing = ''; try { landing = base.sourceLabel(query, typeof document !== 'undefined' ? document.referrer : '', typeof window !== 'undefined' ? window.__bwYsVia : ''); } catch { landing = ''; }
    const ref = [landing && `src.${landing}`, journey, base.adRef(query)].filter(Boolean).join('~');
    return {[HOUSE_FIELDS.address]: clean(state.address, HOUSE_LIMITS.address),
      [HOUSE_FIELDS.details]: buildDetails({lat, lon, title: state.title, area: state.area, line: state.line, german, token: state.result?.token, ref})};
  };
  const toLink1928 = (german, state) => {
    const q = new URLSearchParams();
    q.set('ys', `${Number(state.lat).toFixed(5)},${Number(state.lon).toFixed(5)}`);
    for (const [key, value] of [['t', streetOf(state.title)], ['a', state.area], ['q', state.address]]) if (value) q.set(key, String(value));
    return `${german ? profile.page1928.de : profile.page1928.en}#${q.toString()}`;
  };
  const sketch = {};

  // The button under the preview (1 Dec 2026, same words and same tap as the 1928 page: street-configurator.js EDIT_TEXT_HTML, ys-de.js translates it). The three print texts sit inside the closed Customise panel,
  // which an address pick never opens. Shown once an address is on the sheet, also while it says "Result unclear: tap your roof" (the buyer goes on from there and the sheet carries the words).
  // Hidden before a pick and in the dead ends: a spot off the 1945 map (card to the 1928 print), a picture that would print half empty, a photo error.
  const editTextShown = state => !!state.lat && state.closed !== 'off' && state.closed !== 'photo' && state.cover !== 'error';
  // The page's own markup for the three slots (picture, search, options), 1 Dec 2026: the loading box draws the SAME markup (storefront-element.js earlyYsHtml, Yusuf 30 Nov 2026:
  // "ilk önce diğer tasarım geliyor sonra bu yeni bizim tasarım yüklüyor"), so box and page have one layout at every width. Pure: reads state and api, touches nothing.
  function captionFor(s, live) {
    const t = T(), verb = verbOf(isGerman());
    if (!live) return t.marker;
    return ysDigital(s) ? t.captionDigital(verb) : t.captionPoster(ysSize(s), verb);
  }
  function houseMarkup(state, api) {
    const de = isGerman(), L = HOUSE_LIMITS, G = SHEET.grid;
    const hasQuickFormats = api.variants && api.digital && Number.isFinite(api.digitalPrice);
    const ringUnits = SHEET.ringM / SHEET.mapM, thumbW = SHEET.th.w, thumbM = GROUND.w / thumbW;
    const thumbX = i => SHEET.x0 + i * (SHEET.th.w + SHEET.th.gap), thumbRing = SHEET.ringM / thumbM;
    const heroC = [SHEET.hero.x + SHEET.hero.w / 2, SHEET.hero.y + SHEET.hero.h / 2], thumbC = i => [thumbX(i) + SHEET.th.w / 2, SHEET.th.y + SHEET.th.h / 2];
    const ringSvg = (cx, cy, r, w) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#141414" stroke-width="${w + 4.8}"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#FAF7EE" stroke-width="${w}"/>`;
    const tag = (ux, top, year, size) => `<g class="ys-htag"><rect data-tag-rect x="${ux - 3}" y="${top - 3}" width="${size * 2.2}" height="${size * 0.72 + size * 0.6 + 3}" /><text data-tag-text x="${ux + size * 0.38 - 3}" y="${top + size * 0.3 + size * 0.7 - 3}" style="font-size:${size}px">${year}</text></g>`;
    const slot = (cls, name, label) => `<div class="ys-hpic ${cls}" data-ys="${name}"><img alt="${esc(label)}" decoding="async"></div>`;
    const sampleUrl = ASSET(de ? 'ys-house-sample-de.jpg' : 'ys-house-sample-en.jpg');
    const visualHtml = `<style>${HOUSE_CSS}</style><div class="ys-visual ys-visual-house">
      <button type="button" class="ys-hzoom" data-ys-zoom aria-label="${esc(T().zoom)}" title="${esc(T().zoom)}">${ZOOM_ICON}</button>
      <div class="ys-stage">
        <div class="ys-sheet ys-hsheet" data-ys="sheet" data-house ${state.lat ? '' : 'hidden'}>
          ${slot('ys-hpic-hero', 'photo-today', T().altHero)}${slot('ys-hpic-th ys-hpic-th0', 'photo-1928', T().alt1928)}${slot('ys-hpic-th ys-hpic-th1', 'photo-1945', T().alt1945)}${slot('ys-hpic-th ys-hpic-th2', 'photo-1953', T().alt1953)}
          <span class="ys-status" data-ys="status" role="status" hidden></span>
          <svg class="ys-type ys-htype" viewBox="0 0 ${G.w} ${G.h}" role="group" aria-label="Text on the print">
            <text class="ys-ht" data-ys="ptitle" x="${SHEET.x0}" y="300"></text>
            <text class="ys-hs" data-ys="parea" x="${SHEET.x0}" y="374"></text>
            ${ringSvg(heroC[0], heroC[1], ringUnits, 6)}${[0, 1, 2].map(i => ringSvg(thumbC(i)[0], thumbC(i)[1], thumbRing, 5.4)).join('')}
            ${tag(SHEET.hero.x, SHEET.hero.y, '2026', 64)}${tag(thumbX(0), SHEET.th.y, '1928', 40)}${tag(thumbX(1), SHEET.th.y, '1945', 40)}${tag(thumbX(2), SHEET.th.y, '1953', 40)}
            <rect data-ys="chip" x="${SHEET.x0}" y="1608" width="43" height="43" hidden/>
            <text class="ys-hv" data-ys="verdict" x="${SHEET.x0}" y="1652"></text>
            <g data-ys="legend"><rect x="${thumbX(1)}" y="${SHEET.th.y + SHEET.th.h + 27}" width="26" height="26" fill="${CHIP_COLOUR.destroyed}"/><text class="ys-hl" data-ys="legend0" x="${thumbX(1) + 35}" y="${SHEET.th.y + SHEET.th.h + 50}"></text>
              <rect data-ys="legendchip" x="${thumbX(1) + 100}" y="${SHEET.th.y + SHEET.th.h + 27}" width="26" height="26" fill="${CHIP_COLOUR.damaged}"/><text class="ys-hl" data-ys="legend1" x="${thumbX(1) + 135}" y="${SHEET.th.y + SHEET.th.h + 50}"></text></g>
            <text class="ys-hline" data-ys="pline" x="${SHEET.x0}" y="2236"></text>
          </svg>
          <img class="ys-hmark" src="${esc(ASSET('ys-house-wordmark.png'))}" alt="" width="190" decoding="async">
        </div>
        <div class="ys-sheet ys-sample" data-ys="example" ${state.lat ? 'hidden' : ''}><img src="${esc(sampleUrl)}" alt="${esc(T().sampleAlt)}"><span class="ys-words-tag" aria-hidden="true"><span>${esc(T().sampleTag)}</span></span></div>
      </div>
      <button type="button" class="ys-edit-text" data-ys="edittext" ${editTextShown(state) ? '' : 'hidden'}>${EDIT_TEXT_HTML}</button>
      <p class="ys-caption" data-ys="caption">${esc(captionFor(state, !!state.lat))}</p>
      <p class="ys-caption" data-ys="mapnote">${esc(T().mapNote)}</p>
      <p class="ys-found" data-ys="found" role="status" ${state.foundText ? '' : 'hidden'}>${esc(state.foundText || '')}</p>
      <div class="ys-nocover ys-hcard" data-ys="nocover" role="status" aria-live="polite" hidden></div>
      <div class="ys-quick${hasQuickFormats ? ' ys-quick-with-formats' : ''}" data-ys="quick" ${state.lat ? '' : 'hidden'}>
        ${hasQuickFormats ? `<div class="ys-quick-formats" role="group" aria-label="Choose your format">
          <button type="button" data-ys-quick-format="digital" aria-pressed="${ysDigital(state)}"><strong>Digital file</strong><small>JPG + PDF</small></button>
          <button type="button" data-ys-quick-format="print" aria-pressed="${!ysDigital(state)}"><strong>Physical print</strong><small><span data-ys="quickprintsize"></span></small></button>
        </div>
        <p class="ys-quick-delivery" data-ys="quickdelivery"></p>` : ''}
        <button type="button" class="primary" data-ys-quickadd disabled>Add to cart</button>
        <p class="ys-quick-spec"><span data-ys="quickspec">Personalised print</span><span class="ys-quick-sep"> · </span><button type="button" class="ys-link" data-ys-jump>Change size, paper or text</button></p>
        ${trustHtml(true, 'ys-trust-compact')}
      </div>
      <div class="ys-dry" data-ys="dry" role="status" hidden></div>
    </div>`;
    const searchHtml = `<div class="ys-form ys-searchform">
      <label class="ys-label ys-find" for="ys-q">${esc(T().find)}</label>
      <div class="ys-search"><input id="ys-q" data-ys="q" type="search" autocomplete="off" autocorrect="off" autocapitalize="words" spellcheck="false" enterkeyhint="search" maxlength="80" placeholder="e.g. Uhlandstraße 156" value="${esc(state.query || '')}"><button type="button" class="outline" data-ys="go">Search</button></div>
      <p class="ys-note ys-note-hint" data-ys="searchnote" role="status">${T().hintHtml}</p>
      <div class="ys-resultswrap"><ul class="ys-results" data-ys="results" role="listbox" aria-label="Matching places" hidden></ul></div>
      <details class="ys-hcover" data-ys="coverage"><summary>${esc(T().coverage.summary)}</summary><div class="ys-hcover-body">${coverageSvg(T(), null)}<p>${esc(T().coverage.text)}</p><p>${esc(T().coverage.districts)}</p></div></details>
    </div>`;
    const optionsHtml = `<div class="ys-form ys-optform">
      <div class="ys-fields" data-ys="fields" ${state.lat ? '' : 'hidden'}>
        <div class="ys-row"><label>${esc(T().fieldTitle)}<input data-ys="title" maxlength="${L.title}" autocapitalize="words" value="${esc(state.title || '')}"></label><label>${esc(T().fieldArea)}<input data-ys="area" maxlength="${L.area}" value="${esc(state.area || '')}"></label></div>
        <label>${esc(T().fieldLine)}<input data-ys="line" maxlength="${L.line}" value="${esc(state.line || '')}"></label>
        <p class="ys-hint" data-ys="linehint">${esc(T().lineHint)}</p>
        <p class="ys-hint" data-ys="fieldhint">${esc(T().fieldHint)}</p>
        <p class="ys-hint ys-hbad" data-ys="badchars" role="alert" hidden></p>
      </div>
      <div class="ys-format ys-format-top" data-ys="format" ${api.digital ? '' : 'hidden'}>
        <span class="ys-label" id="ys-format-l">What you get</span>
        <div class="ys-sizes ys-formats" role="radiogroup" aria-labelledby="ys-format-l">${[['poster', 'Poster', true], ['digital', 'Digital file', api.digital]].filter(([, , available]) => available).map(([key, label]) => `<button type="button" role="radio" class="ys-size" data-ys-format="${key}" aria-checked="${(state.format || 'poster') === key}"><span>${label}</span></button>`).join('')}</div>
      </div>
      <details class="ys-options" data-ys="options" ${state.optionsOpen ? 'open' : ''} ${api.variants && !ysDigital(state) ? '' : 'hidden'}>
        <summary><span class="ys-options-t">Size and paper</span><span class="ys-options-v" data-ys="optsummary"></span></summary>
        <div class="ys-options-body">
          <div class="ys-variant" data-ys="variant" ${api.variants && !ysDigital(state) ? '' : 'hidden'}>
            <span class="ys-label" id="ys-size-l">Size</span>
            <div class="ys-sizes" role="radiogroup" aria-labelledby="ys-size-l">${YS_SIZES.map(z => `<button type="button" role="radio" class="ys-size" data-ys-size="${esc(z)}" aria-checked="${z === ysSize(state)}">${esc(z)}<small data-ys-sizeprice="${esc(z)}"></small></button>`).join('')}</div>
            <label class="ys-label" for="ys-paper">Paper</label>
            <select id="ys-paper" data-ys="paper">${YS_PAPERS.map(p => `<option value="${esc(p.name)}" ${p.name === ysPaper(state).name ? 'selected' : ''}>${esc(ysPaperLabel(p, de))}</option>`).join('')}</select>
            <p class="ys-hint" data-ys="papernote">${esc(ysPaper(state).note || '')}</p>
          </div>
        </div>
      </details>
    </div>`;
    return {visualHtml, searchHtml, optionsHtml};
  }
  function mountConfigurator(host, state, api) {
    api.flowTeardown?.();   // the phone flow (design2.js) put the stage and the option rows into its own wrapper: take them apart before the slots are written again
    api.cleanupHouse?.();
    if (!['digital'].includes(state.format) || !api.digital) state.format = 'poster';
    const de = isGerman(), L = HOUSE_LIMITS, G = SHEET.grid;
    const currentPrice = s => api.variantPrice ? api.variantPrice(s) : ysPrice(s);
    const showPrice = (el, amount) => { if (el) el.innerHTML = api.priceHtml ? api.priceHtml(amount, state) : euro(amount); };
    const hasQuickFormats = api.variants && api.digital && Number.isFinite(api.digitalPrice);
    const visual = host.querySelector('[data-ys-slot="visual"]'), formSlot = host.querySelector('[data-ys-slot="form"]');
    const ringUnits = SHEET.ringM / SHEET.mapM, thumbW = SHEET.th.w, thumbM = GROUND.w / thumbW;
    const thumbX = i => SHEET.x0 + i * (SHEET.th.w + SHEET.th.gap), thumbRing = SHEET.ringM / thumbM;
    const heroC = [SHEET.hero.x + SHEET.hero.w / 2, SHEET.hero.y + SHEET.hero.h / 2], thumbC = i => [thumbX(i) + SHEET.th.w / 2, SHEET.th.y + SHEET.th.h / 2];
    // The phone flow of the 1928 page (9 Dec 2026), on this page since the 10 Dec 2026 candidate: on a phone, plain house page and the gate (storefront-element.js ysFlowOn) the poster is pinned and two tabs (Size, Text) sit under it.
    // The markup is the same on every page; the tab bar and the address row are added next to the stage afterwards. Nothing shows before an address is picked.
    const flow = (() => { try { return matchMedia('(max-width:740px)').matches && api.flowKind === 'house' && api.flowOn === true; } catch (e) { return false; } })();
    host.toggleAttribute('data-ys-flow', flow);
    if (flow) host.dataset.ysKind = 'house';
    const {visualHtml, searchHtml, optionsHtml} = houseMarkup(state, api);
    visual.innerHTML = visualHtml;
    if (flow) { visual.querySelector('.ys-stage').insertAdjacentHTML('afterend', flowTabsHtml(FLOW_TABS_HOUSE, state.tab || 'size')); visual.querySelector('.ys-visual').insertAdjacentHTML('afterbegin', FLOW_ADDR_HTML); }
    const searchSlot = host.querySelector('[data-ys-slot="search"]');
    if (searchSlot) { searchSlot.innerHTML = searchHtml; formSlot.innerHTML = optionsHtml; } else formSlot.innerHTML = searchHtml + optionsHtml;
    const $ = name => host.querySelector(`[data-ys="${name}"]`);
    $('photo-today').insertAdjacentHTML('beforeend', `<span class="ys-htap" data-ys="tap" aria-hidden="true" hidden>${esc(T().tapPill(verbOf(isGerman())))}</span>`);
    const quickFormats = [...host.querySelectorAll('[data-ys-quick-format]')];

    function paintVariant() {
      if (!api.digital && ysDigital(state)) state.format = 'poster';
      if (flow) host.dataset.ysFmt = ysDigital(state) ? 'digital' : 'poster';   // the phone flow's Size panel hides what the digital file has no use for (storefront.css)
      const optSummary = text => { $('optsummary').textContent = text; };
      host.querySelectorAll('[data-ys-format]').forEach(b => b.setAttribute('aria-checked', String(b.dataset.ysFormat === (state.format || 'poster'))));
      const isMuseumPoster = !ysDigital(state) && ysPaper(state).name === 'Museum-Quality Matte';
      if (hasQuickFormats) {
        quickFormats.forEach(button => button.setAttribute('aria-pressed', String((button.dataset.ysQuickFormat === 'digital') === ysDigital(state))));
        $('quickprintsize').textContent = ysSize(state);
        $('quickdelivery').textContent = ysDigital(state) ? 'Sent by email within 24 hours' : isMuseumPoster ? 'Delivery in Germany in 5 to 8 working days' : 'Delivery in Germany in 3 to 5 working days';
      }
      $('options').hidden = !api.variants || ysDigital(state); $('variant').hidden = $('options').hidden;
      const delivery = host.querySelector('.ys-buy .delivery'); if (delivery) delivery.textContent = ysDigital(state) ? 'Prints cleanly at 30 x 40 cm too. Nothing is shipped, so it works anywhere.' : isMuseumPoster ? 'Arrives in 5 to 8 working days in Germany, 5 to 10 elsewhere. Frame not included.' : 'Arrives in 3 to 5 working days in Germany, 4 to 9 elsewhere. Frame not included.';
      const root = host.getRootNode().querySelectorAll ? host.getRootNode() : host, kind = ysDigital(state) ? 'digital' : 'poster';
      root.querySelectorAll('[data-ys-legal]').forEach(el => { el.hidden = el.dataset.ysLegal !== kind; });
      root.querySelectorAll('[data-ys-shipping]').forEach(el => { el.hidden = ysDigital(state); });
      host.querySelector('[data-ys-jump]').textContent = ysDigital(state) ? 'Change format or text' : 'Change size, paper or text';
      const priceEl = host.querySelector('.product-title .price'), addButtons = host.querySelectorAll('[data-ys-add],[data-ys-quickadd]');
      if (ysDigital(state)) {
        if (!Number.isFinite(api.digitalPrice)) return;
        optSummary(`Digital file · ${euro(api.digitalPrice)}`); showPrice(priceEl, api.digitalPrice);
        const spec = host.querySelector('.ys-buy .spec'); if (spec) spec.textContent = 'Digital file · JPG + PDF · 45 x 60 cm at 300 ppi';
        addButtons.forEach(b => { b.textContent = `Add to cart · ${euro(api.digitalPrice)}`; });
        $('quickspec').textContent = 'Digital file · JPG + PDF';
      } else if (!api.variants) {
        optSummary('Printed poster'); addButtons.forEach(b => { b.textContent = 'Add to cart'; });
      } else {
        const paper = ysPaper(state), paperLabel = ysPaperLabel(paper, de), amount = currentPrice(state);
        host.querySelectorAll('[data-ys-size]').forEach(b => b.setAttribute('aria-checked', String(b.dataset.ysSize === ysSize(state))));
        host.querySelectorAll('[data-ys-sizeprice]').forEach(el => { el.textContent = euro(currentPrice({...state, size: el.dataset.ysSizeprice})); });
        $('papernote').textContent = paper.note;
        optSummary(`${ysSize(state)} · ${paperLabel} · ${euro(amount)}`); showPrice(priceEl, amount);
        const spec = host.querySelector('.ys-buy .spec'); if (spec) spec.textContent = `Personalised print · ${ysSize(state)} · ${paperLabel}`;
        addButtons.forEach(b => { b.textContent = `Add to cart · ${euro(amount)}`; });
        $('quickspec').textContent = `${ysSize(state)} · ${paperLabel}`;
      }
      $('caption').textContent = captionFor(state, !!state.lat);
    }
    host.querySelectorAll('[data-ys-size]').forEach(b => b.addEventListener('click', () => { state.size = b.dataset.ysSize; paintVariant(); refreshButton(); }));
    function chooseFormat(format) {
      const previous = state.format || 'poster'; if (format === previous || api.busy()) return;
      state.format = format; paintVariant(); refreshButton();
    }
    host.querySelectorAll('[data-ys-format]').forEach(button => button.addEventListener('click', () => chooseFormat(button.dataset.ysFormat)));
    quickFormats.forEach(button => button.addEventListener('click', () => chooseFormat(button.dataset.ysQuickFormat === 'digital' ? 'digital' : 'poster')));
    $('paper').addEventListener('change', e => { state.paper = e.target.value; paintVariant(); refreshButton(); });
    queueMicrotask(paintVariant);
    api.cancelPhotos?.();

    // ---- The sheet: texts fitted like the generator fits them (title 156 down to 60, built line 38 to 26, sentence 70 to 40, personal line 56 to 30) ----
    const ptitle = $('ptitle'), parea = $('parea'), verdict = $('verdict'), pline = $('pline'), chip = $('chip');
    const width = el => { try { return el.getComputedTextLength(); } catch { return 0; } };
    const fit = (el, size, min, max, step = 2) => { el.style.fontSize = size + 'px'; while (size > min && width(el) > max) { size -= size < 50 ? 1 : step; el.style.fontSize = size + 'px'; } return size; };
    function paintTags() {
      host.querySelectorAll('.ys-htag').forEach(g => {
        const text = g.querySelector('[data-tag-text]'), rect = g.querySelector('[data-tag-rect]'), size = parseFloat(text.style.fontSize), w = width(text) || text.textContent.length * size * 0.58;
        rect.setAttribute('width', String(w + size * 0.76 + 3));
      });
    }
    function paintWords() {
      const t = T(), reading = state.result, closed = state.closed;
      ptitle.textContent = clean(state.title, L.title); parea.textContent = '';
      const own = clean(state.line, L.line);
      pline.textContent = own; pline.style.fontSize = '56px';
      fit(ptitle, 156, 60, SHEET.x1 - SHEET.x0);
      if (reading && reading.kind === 'ok' && !closed) {
        parea.textContent = builtLine(clean(state.area, L.area), reading.periodIndex, de);
        verdict.textContent = sentenceFor(reading.class, reading.periodIndex, de); verdict.classList.remove('ys-hv-closed');
        const colour = CHIP_COLOUR[reading.class];
        chip.hidden = !colour; if (colour) chip.setAttribute('fill', colour);
      } else {
        parea.textContent = clean(state.area, L.area);
        verdict.textContent = closed ? t.closed[closed].sheet : state.cover === 'loading' ? t.reading : '';
        verdict.classList.add('ys-hv-closed'); chip.hidden = true;
      }
      fit(parea, 38, 26, SHEET.x1 - SHEET.x0);
      const chipW = !chip.hidden ? 68 : 0;
      verdict.setAttribute('x', String(SHEET.x0 + chipW)); fit(verdict, 70, 40, SHEET.x1 - SHEET.x0 - chipW);
      if (own) fit(pline, 56, 30, SHEET.x1 - SHEET.x0 - (SHEET.markW + 70));
      $('legend0').textContent = t.legend[0]; $('legend1').textContent = t.legend[1];
      {   // the legend under the map: chip, word, gap, chip, word (house_layout: 26-unit chips, 9 gap, 26 between the two entries)
        const l0 = $('legend0'), l1 = $('legend1'), chip1 = $('legendchip'), x1 = thumbX(1) + 35 + (width(l0) || t.legend[0].length * 15) + 26;
        chip1.setAttribute('x', String(x1)); l1.setAttribute('x', String(x1 + 35));
      }
      const lg = $('legend'); lg.style.display = closed ? 'none' : '';
      paintTags();
      const bad = unsupportedChars({title: clean(state.title, L.title), area: clean(state.area, L.area), line: own});
      const note = $('badchars'); note.hidden = bad.length === 0; note.textContent = bad.length ? t.badChars(bad) : '';
      const status = $('resulttext');
    }
    let fontsReady = null;
    const ensureFonts = () => {
      if (!fontsReady) fontsReady = (document.fonts?.load ? Promise.all([["400 156px Wobby", 'Uhlandstraße 156'], ["italic 400 56px Wobby", 'Home of Anna'], ["400 38px 'Space Grotesk'", 'Wilmersdorf, Berlin · built 1870–1899']].map(([face, text]) => document.fonts.load(face, text))).catch(() => []) : Promise.resolve([]))
        .then(() => { if (host.isConnected && state.lat) paintWords(); });
      return fontsReady;
    };

    // ---- Closed states and the buy gate ----
    const nocover = $('nocover'), results = $('results'), note = $('searchnote'), input = $('q');
    const setNote = (text, choose = false) => { if (text) note.textContent = text; else note.innerHTML = T().hintHtml; note.classList.toggle('ys-choose', !!text && choose); note.classList.toggle('ys-note-hint', !text); };
    const setStatus = text => { const s = $('status'); s.textContent = text; s.hidden = !text; };
    const cardHtml = () => {
      const t = T(), kind = state.closed;
      if (!kind) return state.cover === 'loading' && state.lat ? esc(t.reading) : state.cover === 'error' ? esc(t.photo.down) : '';
      const c = t.closed[kind];
      // The 1928 button with its price hint, the same on the off card and (6 Dec 2026, Yusuf: when the typed place does not work the page suggests the 1928 poster) under the unclear and partly-empty cards.
      const to1928Html = () => {
        const o = t.closed.off, price = api.price1928, hint = Number.isFinite(price) ? o.from(de ? deMoney(price) : euro(price)) : '';
        return `<p class="ys-rec-go"><a class="ys-rec-button" href="${esc(toLink1928(de, state))}" data-ys-to1928>${esc(o.button)}</a>${hint ? `<span class="ys-rec-price">${esc(hint)}</span>` : ''}</p>`;
      };
      const suggestHtml = () => `<div class="ys-rec-1928"><p class="ys-rec-line">${esc(t.suggest1928)}</p>${to1928Html()}</div>`;
      if (kind === 'off') {
        return `<p class="ys-rec-head"><strong>${esc(c.head)}</strong></p><p class="ys-rec-line">${esc(c.line)}</p>${coverageSvg(t, [state.lat, state.lon])}<p class="ys-rec-line ys-hexplain">${esc(t.coverage.text)}</p>${to1928Html()}`;
      }
      if (kind === 'unclear') {
        const why = state.result?.why || [], noHouse = why.length === 1 && why[0] === 'age' && state.result?.damage?.class === 'none';
        const explain = noHouse ? c.nohouse : why.length === 2 ? c.both : why[0] === 'age' ? c.age : c.damage;
        const near = state.nearest === 'busy' ? `<p class="ys-rec-go"><button type="button" class="ys-rec-button" disabled>${esc(c.looking)}</button></p>`
          : state.nearest === 'none' ? `<p class="ys-rec-line">${esc(c.none)}</p>` : `<p class="ys-rec-go"><button type="button" class="ys-rec-button" data-ys-nearest>${esc(c.nearest)}</button></p>`;
        return `<p class="ys-rec-head"><strong>${esc(c.head)}</strong></p><p class="ys-rec-line ys-hexplain">${esc(explain)}</p><p class="ys-rec-line">${esc(c.line)}</p>${near}${suggestHtml()}`;
      }
      return `<p class="ys-rec-head"><strong>${esc(c.head)}</strong></p><p class="ys-rec-line">${esc(c.line)}</p>${suggestHtml()}`;
    };
    const paintCover = () => {
      const html = cardHtml(), show = !!html;
      nocover.hidden = !show; nocover.dataset.state = state.closed || state.cover || ''; nocover.dataset.house = state.closed || '';
      nocover.classList.toggle('is-blocked', !!state.closed); nocover.classList.toggle('ys-recommend', state.closed === 'off');
      if (nocover._html !== html) { nocover._html = html; nocover.innerHTML = html; }   // only when it changes: a press on the card button must never meet a rebuilt button
      if (state.closed) $('sheet').dataset.closed = state.closed; else $('sheet').removeAttribute('data-closed');
      if (flow) { if (state.closed) host.dataset.ysClosed = state.closed; else host.removeAttribute('data-ys-closed'); }   // the phone flow: nothing to choose while the spot cannot be printed (storefront.css hides the tab bar and the panels)
    };
    const paintEditText = () => { const edit = $('edittext'); if (edit) edit.hidden = !editTextShown(state); };
    const refreshButton = () => {
      const ready = readyToCheck(state), off = !ready || api.busy() || state.cover !== 'ok';
      const b = host.getRootNode().querySelector?.('[data-ys-add]'); if (b) b.disabled = off;
      host.querySelector('[data-ys-quickadd]').disabled = off; $('quick').hidden = !state.lat || !!state.closed;
      const why = host.getRootNode().querySelector?.('[data-ys-why]');
      if (why) {
        const t = T();
        why.textContent = !state.lat ? (results.hidden ? 'Search for your address to continue.' : 'Tap one of the places under the search box.') : state.closed ? t.closed[state.closed].why
          : !ready ? 'Fill in the title and area lines to continue.' : state.cover === 'loading' ? t.loadingPics : state.cover === 'error' ? t.photo.down : '';
      }
      if (b) b.hidden = !!state.closed;
      const tap = $('tap'); if (tap) tap.hidden = !state.lat || state.cover === 'loading' || (!!state.moved && state.closed !== 'unclear') || state.closed === 'off';
      paintCover(); paintEditText();
      api.refreshBuyBar?.();
    };
    api.refresh = refreshButton;

    // ---- Reading the maps at the marker: two 320 px tiles with TRANSPARENT=TRUE, read on a canvas, run through readHouse() ----
    const readCache = sketch.cache || (sketch.cache = new Map());
    function loadTile(url, signal) {
      return new Promise((resolve, reject) => {
        const img = new Image(); img.crossOrigin = 'anonymous'; img.decoding = 'async';
        const timer = setTimeout(() => { img.onload = img.onerror = null; img.removeAttribute('src'); reject(new Error('timeout')); }, 20000);
        signal?.addEventListener('abort', () => { clearTimeout(timer); img.onload = img.onerror = null; reject(Object.assign(new Error('stopped'), {name: 'AbortError'})); });
        img.onload = () => { clearTimeout(timer); try { const c = document.createElement('canvas'); c.width = TILE_PX; c.height = TILE_PX; const ctx = c.getContext('2d', {willReadFrequently: true}); ctx.drawImage(img, 0, 0); const d = ctx.getImageData(0, 0, TILE_PX, TILE_PX); resolve({data: d.data, width: d.width, height: d.height}); } catch (e) { reject(e); } };
        img.onerror = () => { clearTimeout(timer); reject(new Error('loaderror')); };
        img.src = url;
      });
    }
    async function readAt(lat, lon, signal) {
      const key = lat + ',' + lon; if (readCache.has(key)) return readCache.get(key);
      const urls = tileUrls(lat, lon);
      let tiles; try { tiles = await Promise.all([loadTile(urls.damage, signal), loadTile(urls.age, signal)]); } catch (e) { if (e.name === 'AbortError') throw e; await new Promise(r => setTimeout(r, 1500)); tiles = await Promise.all([loadTile(urls.damage, signal), loadTile(urls.age, signal)]); }
      const reading = readHouse(tiles[0], tiles[1]); readCache.set(key, reading); if (readCache.size > 40) readCache.delete(readCache.keys().next().value); return reading;
    }

    // ---- The four pictures ----
    const emptyOf = (img, transparentOnly) => {
      const w = img.naturalWidth, h = img.naturalHeight; if (!w || !h) return 1;
      const c = document.createElement('canvas'); c.width = w; c.height = h; const ctx = c.getContext('2d', {willReadFrequently: true}); ctx.drawImage(img, 0, 0);
      return emptyOfPicture(ctx.getImageData(0, 0, w, h).data, w, h, {transparentOnly});
    };
    // The 1945 picture is the service's atlas tile; its two blues (vivid = destroyed, pale = damaged) are painted in the sheet's rust and ochre with the same thresholds as the reading, so the
    // legend under it matches. The printed panel is a smoother redraw of this tile (map_redraw.py), which is not ported: this is the cheap part of it.
    function recolourMap(slotEl) {
      const img = slotEl.querySelector('img'); if (!img?.naturalWidth) return;
      let c = slotEl.querySelector('canvas'); if (!c) { c = document.createElement('canvas'); c.setAttribute('aria-hidden', 'true'); img.after(c); }
      c.width = img.naturalWidth; c.height = img.naturalHeight;
      const ctx = c.getContext('2d', {willReadFrequently: true}); ctx.drawImage(img, 0, 0);
      const d = ctx.getImageData(0, 0, c.width, c.height), px = d.data;
      for (let i = 0; i < px.length; i += 4) {
        if (px[i + 3] < 10) continue;
        const r = px[i], g = px[i + 1], b = px[i + 2];
        if (b > r + 25 && b > g + 8) { const rgb = r < 110 ? [156, 50, 34] : [222, 160, 84]; px[i] = rgb[0]; px[i + 1] = rgb[1]; px[i + 2] = rgb[2]; px[i + 3] = 255; }
      }
      ctx.putImageData(d, 0, 0);
    }
    let pointToken = 0;
    function showPoint(fresh) {
      if (!state.lat) return;
      state.lat = roundPoint(state.lat); state.lon = roundPoint(state.lon);
      $('sheet').hidden = false; $('example').hidden = true; $('fields').hidden = false; $('quick').hidden = false;
      paintEditText();
      $('caption').textContent = captionFor(state, true);
      api.cancelPhotos?.();
      const mine = state.token = (state.token || 0) + 1; pointToken = mine;
      const valid = () => state.token === mine && host.isConnected;
      const key = [state.lat, state.lon].join('|');
      // A re-mount of the same page (the storefront redraws it when "Add to cart" is pressed, before it asks readyToAdd) must not throw the finished reading away: the same point with a clear result
      // keeps its state while the four pictures are drawn again. A moved point or a fresh pick starts from "loading". Found 30 Nov 2026 in candidate QA: without this the first real add failed with YS_NOT_READY.
      // 30 Nov 2026: the storefront also re-mounts this page when nothing changed (during Black Friday every 15 s, after each catalogue read). A spot that was already read,
      // clear or closed, keeps its result, and its four pictures come back from the copies kept in `sketch.pics` instead of four new downloads (no blank flash, no "Loading").
      const keep = !fresh && state.coverKey === key && !!state.result && ['ok', 'blocked'].includes(state.cover);
      if (!keep) { state.cover = 'loading'; state.result = null; state.closed = ''; state.nearest = ''; }
      const saved = keep && sketch.pics?.key === key ? sketch.pics : null;
      if (!saved) sketch.pics = {key, nodes: {}, empties: {}};
      state.coverKey = key; state.empties = {};
      host.querySelectorAll('.ys-hpic img').forEach(img => { img.removeAttribute('src'); }); host.querySelectorAll('.ys-hpic canvas').forEach(c => c.remove());
      paintWords(); ensureFonts(); refreshButton();
      const controller = new AbortController(), loaded = new Set();
      let reading = null, finished = false;
      const settle = () => {
        if (!valid() || finished) return;
        if (reading && reading.kind === 'off') { finished = true; state.result = reading; state.closed = 'off'; state.cover = 'blocked'; api.track?.('off'); paintWords(); refreshButton(); return; }
        if (reading && reading.kind === 'unclear') {
          finished = true; state.result = reading; state.closed = 'unclear'; state.cover = 'blocked'; if (!keep) api.track?.('unclear'); paintWords(); refreshButton();
          if (state.autoNearest) { state.autoNearest = false; queueMicrotask(() => findNearest()); }
          return;
        }
        if (!reading || loaded.size < PICS.length) return;
        finished = true; state.result = reading;
        const worst = Math.max(...Object.values(state.empties));
        if (worst > PHOTO_EMPTY_MAX) { state.closed = 'photo'; state.cover = 'blocked'; api.track?.('photo'); }
        else { state.cover = 'ok'; state.closed = ''; api.track?.('result-' + reading.class); }
        paintWords(); refreshButton();
      };
      readAt(state.lat, state.lon, controller.signal).then(r => { if (!valid()) return; reading = r; if (r.kind !== 'ok') paintWords(); settle(); },
        e => { if (e.name === 'AbortError' || !valid()) return; state.cover = 'error'; state.result = null; paintWords(); refreshButton(); });
      const restored = [];
      const cancels = PICS.map(([kind, name, layer]) => {
        const old = saved?.nodes[name];
        if (old && Number.isFinite(saved.empties[kind])) {
          const slotEl = $(name); slotEl.querySelector('img').replaceWith(old.img.cloneNode(false)); if (old.canvas) slotEl.append(old.canvas);
          state.empties[kind] = saved.empties[kind]; restored.push(kind); return () => {};
        }
        return loadAerialPhoto({slot: $(name), url: photoUrl(kind, state.lat, state.lon), layer, valid, track: kind === 'today' || kind === 'y1928' ? step => api.track?.(step) : () => {}, fallback: kind === 'today' || kind === 'y1928' ? undefined : null,
          status: text => setStatus(text ? (text.startsWith('The ') && /not coming|could not/.test(text) ? T().photo.down : T().photo.loading) : ''),
          loaded: () => {
            if (!valid()) return;
            try { state.empties[kind] = emptyOf($(name).querySelector('img'), kind === 'y1945'); if (kind === 'y1945') recolourMap($(name)); } catch { state.empties[kind] = 1; }
            if (sketch.pics?.key === key) { sketch.pics.nodes[name] = {img: $(name).querySelector('img').cloneNode(false), canvas: $(name).querySelector('canvas')}; sketch.pics.empties[kind] = state.empties[kind]; }
            loaded.add(kind); settle();
          }});
      });
      for (const kind of restored) loaded.add(kind);
      if (restored.length) queueMicrotask(settle);
      api.cancelPhotos = () => { controller.abort(); cancels.forEach(stop => stop()); };
      paintFlow();
    }

    // ---- Search: Photon first, Nominatim when Photon fails or finds nothing (one request per second, contact email). Same as the 1979 page. ----
    let timer = 0;
    api.ysHouseInput = input;
    const spacing = 1100;
    const PIN = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7zm0 9.6A2.6 2.6 0 1 1 12 6.4a2.6 2.6 0 0 1 0 5.2z"/></svg>';
    async function photon(q, signal) {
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
      const own = new AbortController(), stop = () => own.abort(), slow = setTimeout(stop, 8000);   // 30 Nov 2026: without a limit a hanging answer kept "Searching…" for ever
      signal.addEventListener('abort', stop);
      try {
        const response = await fetch(url, {signal: own.signal, headers: {Accept: 'application/json'}});
        if (!response.ok) throw new Error('HTTP ' + response.status);
        return (await response.json()).map(r => ({...r, lat: Number(r.lat), lon: Number(r.lon)}));
      } catch (error) { if (signal.aborted) throw Object.assign(new Error('stopped'), {name: 'AbortError'}); throw error; }
      finally { clearTimeout(slow); signal.removeEventListener('abort', stop); }
    }
    async function official(q, signal) {
      const body = officialRequest(q); if (!body) return [];
      const own = new AbortController(), stop = () => own.abort(), slow = setTimeout(stop, 5000);
      signal.addEventListener('abort', stop);
      try {
        const response = await fetch(OFFICIAL_SEARCH, {method: 'POST', signal: own.signal, headers: {'content-type': 'application/json', accept: 'application/json'}, body: JSON.stringify(body)});
        if (!response.ok) return [];
        return ((await response.json()).candidates || []).map(fromOfficial).filter(Boolean);
      } catch (error) {
        if (signal.aborted) throw Object.assign(new Error('stopped'), {name: 'AbortError'});
        return [];
      } finally { clearTimeout(slow); signal.removeEventListener('abort', stop); }
    }
    const answers = sketch.answers || (sketch.answers = new Map());
    async function lookup(q, signal) {
      if (answers.has(q)) return answers.get(q);
      const body = officialRequest(q), numbered = !!body?.houseNumber;
      const fromList = body && (numbered || body.query.length >= 5) ? official(q, signal) : Promise.resolve([]); fromList.catch(() => {});   // the list allows 20 requests a minute per visitor
      const fromPhoton = photon(q, signal).catch(error => { if (error.name === 'AbortError') throw error; return []; }); fromPhoton.catch(() => {});
      let rows = [], asked = false;
      if (numbered) rows = await fromList;   // a street and a house number: the official point sits on the building, and it answers first
      if (!rows.length) {
        rows = rankForNumber(await fromPhoton, body);
        // The list was silent for a house number and Photon does not know that house: ask Nominatim too (one request a second) and put its exact house first.
        if (numbered && !rows.some(r => exactHouse(r, body)) && clean(api.ysHouseInput.value, 80) === q) {
          asked = true;
          const extra = await nominatim(q, signal).catch(error => { if (error.name === 'AbortError') throw error; return []; });
          rows = rankForNumber(rows.length ? [...extra.filter(r => exactHouse(r, body)), ...rows] : extra, body);
        }
        // A square or a place name ("Alexanderplatz"): Photon puts the point in the middle of it, where there is no house. Real addresses of that name go first.
        const listed = await Promise.race([fromList, new Promise(resolve => setTimeout(() => resolve([]), 1200))]);
        const same = listed.filter(r => sameStreet(r.address.road, body?.query));
        if (!numbered && same.length && (!rows.length || (!rows[0].address?.house_number && rows[0].osm?.[0] !== 'highway'))) rows = [...same, ...rows];
        else if (!rows.length) rows = listed;
      }
      try { if (!rows.length && !asked && clean(api.ysHouseInput.value, 80) === q) rows = await nominatim(q, signal); } catch (error) { throw error.name === 'AbortError' ? error : Object.assign(new Error('no answer'), {name: 'NoAnswer'}); }
      if (rows.length) { answers.set(q, rows); if (answers.size > 40) answers.delete(answers.keys().next().value); }
      return rows;
    }
    function show(job, rows) {
      const seen = new Set();
      rows = rows.filter(r => inBerlin(r.lat, r.lon)).filter(r => { const key = [placeLines(r)[0], r.address?.suburb || r.address?.city_district || ''].join('|').toLowerCase(); return !seen.has(key) && seen.add(key); }).slice(0, 5);
      state.results = rows;
      results.innerHTML = rows.map((r, i) => { const [main, sub] = placeLines(r); return `<li role="option"><button type="button" class="ys-pick" data-ys-pick="${i}">${PIN}<span class="ys-pick-text"><strong>${esc(main)}</strong><small>${esc(sub)}</small></span><span class="ys-pick-go" aria-hidden="true">›</span></button></li>`; }).join('');
      results.hidden = rows.length === 0;
      setNote(rows.length ? 'Tap your place to put it on the poster:' : 'Nothing found in Berlin. Check the spelling, or try the street name with a house number.', rows.length > 0);
      if (!rows.length && !job.counted) { job.counted = true; api.track?.('noresult'); }
      refreshButton();
    }
    async function follow(job) {
      let rows;
      try { rows = await job.done; } catch (error) { if (error.name === 'NoAnswer' && api.ysHouseSearch === job && input.isConnected) setNote('The address search did not answer. Try again in a moment.'); return; }
      if (api.ysHouseSearch !== job || !input.isConnected || clean(input.value, 80) !== job.q) return;
      show(job, rows);
    }
    async function search(q) {
      if (!input.isConnected) return;
      q = clean(q, 80);
      if (q.length < 3) { results.hidden = true; setNote(q ? 'Keep typing (at least 3 letters).' : ''); refreshButton(); return; }
      api.track?.('search'); state.searchedQ = q;
      api.ysHouseSearch?.controller.abort();
      const job = api.ysHouseSearch = {q, controller: new AbortController()};
      job.done = lookup(q, job.controller.signal); job.done.catch(() => {});
      setNote('Searching…');
      await follow(job);
    }
    const schedule = () => { clearTimeout(timer); timer = setTimeout(() => search(input.value), 280); };
    input.addEventListener('input', () => { state.query = input.value; schedule(); });
    // Enter or Search: the list of an earlier, shorter search must not stay under the finger (30 Nov 2026: "Uhlandstraße" showed the U-Bahn station on Kurfürstendamm first).
    const searchNow = () => { clearTimeout(timer); if (clean(input.value, 80) !== api.ysHouseSearch?.q) results.hidden = true; search(input.value); };
    input.addEventListener('keydown', event => { if (event.key === 'Enter') { event.preventDefault(); searchNow(); } });
    $('go').addEventListener('click', searchNow);
    function pickRow(r) {
      if (api.ysHouseSearch) api.ysHouseSearch.picked = true;
      Object.assign(state, {lat: roundPoint(r.lat), lon: roundPoint(r.lon), address: addressLabel(r), title: titleFor(r), area: areaFrom(r), query: input.value, moved: false, autoNearest: !r.address?.house_number});
      host.querySelector('[data-ys="title"]').value = state.title; host.querySelector('[data-ys="area"]').value = state.area;
      const [main, sub] = placeLines(r), found = $('found'); found.textContent = state.foundText = T().found(state.title || main, state.area || sub); found.hidden = false;
      results.hidden = true; setNote(''); if (flow) { host.dataset.ysAddr = ''; $('addrbtn')?.setAttribute('aria-expanded', 'false'); } showPoint(true); api.track?.('pick'); showSheet();
    }
    results.addEventListener('click', event => {
      const pick = event.target.closest('[data-ys-pick]'); if (!pick) return;
      const r = state.results?.[Number(pick.dataset.ysPick)]; if (r) pickRow(r);
    });
    // After a pick the sheet must be in view; phones close the keyboard first. Same rule as the 1979 page.
    function showSheet() {
      if (matchMedia('(pointer: coarse)').matches) input.blur();
      if (flow && flowScrollToPoster(host, $)) return;   // the phone flow: poster, tab bar and the open panel together (storefront.css pins the poster)
      const sheet = $('sheet'), root = host.getRootNode(), box = sheet.getBoundingClientRect(), field = input.getBoundingClientRect();
      const bar = selector => { const el = root.querySelector?.(selector), b = el?.getBoundingClientRect(); return b && b.height && b.bottom > 0 && b.top < innerHeight && /sticky|fixed/.test(getComputedStyle(el).position) ? b : null; };
      const top = Math.max(0, bar('.shopbar')?.bottom || 0), bottom = Math.min(innerHeight, bar('.buy-bar:not([hidden])')?.top || innerHeight);
      const stacked = box.left < field.right && box.right > field.left, seen = Math.min(box.bottom, bottom) - Math.max(box.top, top);
      if (stacked ? box.top >= top && seen >= 0.8 * Math.min(box.height, bottom - top) : box.bottom >= 90 && box.top <= innerHeight - 90) return;
      sheet.style.scrollMarginTop = Math.round(top + 12) + 'px'; sheet.scrollIntoView({behavior: 'smooth', block: 'start'});
    }
    const pending = api.ysHouseSearch;
    if (pending && !pending.picked && pending.q === clean(input.value, 80)) { setNote('Searching…'); follow(pending); }
    // Tap a picture: pixel offset -> metres -> new marker (all four pictures show the same ground box, centred on the marker, so the whole sheet moves).
    let moveTimer = 0;
    for (const name of ['photo-today', 'photo-1928', 'photo-1945', 'photo-1953']) {
      $(name).addEventListener('click', event => {
        if (!state.lat) return;
        const box = $(name).getBoundingClientRect(); if (!box.width || !box.height) return;
        const [lat, lon] = movePoint(utm33, fromUtm33, state.lat, state.lon, (event.clientX - box.left) / box.width, (event.clientY - box.top) / box.height);
        if (!inBerlin(lat, lon)) return;
        state.lat = lat; state.lon = lon; state.moved = true; state.autoNearest = false; api.track?.('move');
        clearTimeout(moveTimer); moveTimer = setTimeout(() => showPoint(false), 120);   // the reading and four pictures follow the last tap, not every tap
        state.cover = 'loading'; state.result = null; state.closed = ''; paintWords(); refreshButton();
      });
    }
    for (const name of ['title', 'area', 'line']) {
      host.querySelector(`[data-ys="${name}"]`).addEventListener('input', event => { state[name] = event.target.value; paintWords(); refreshButton(); });
    }
    // "Find the nearest house for me": the same reading on rings of 10 to 50 m round the ring; the closest clear spot becomes the new marker (and is read again there,
    // exactly like a tap, so the generator's re-read matches). A search or a tap in the meantime wins.
    async function findNearest() {
      if (!state.lat || state.nearest === 'busy') return;
      const mine = state.token, from = [state.lat, state.lon];
      state.nearest = 'busy'; refreshButton();
      try {
        for (const ring of nearbyRings(from[0], from[1])) {
          const reads = await Promise.all(ring.filter(([lat, lon]) => inBerlin(lat, lon)).map(([lat, lon, m]) => readAt(lat, lon).then(r => ({r, lat, lon, m}), () => null)));
          if (state.token !== mine || !host.isConnected) return;
          const hit = reads.find(x => x && x.r.kind === 'ok');
          if (hit) {
            state.nearest = ''; state.lat = hit.lat; state.lon = hit.lon; state.moved = true; api.track?.('move');
            showPoint(false);
            const found = $('found'); found.textContent = state.foundText = T().closed.unclear.moved(hit.m); found.hidden = false;
            return;
          }
        }
        if (state.token === mine) { state.nearest = 'none'; refreshButton(); }
      } catch { if (state.token === mine) { state.nearest = ''; refreshButton(); } }
    }
    // Zoom (Yusuf, 30 Nov 2026: "mouse over zoom, mobilde de en iyi zoom opsiyonu"). Mouse: the sheet magnifies under the pointer while it hovers (a click still moves the ring,
    // the picture boxes are measured after the zoom). Everywhere: the button opens a full-screen view; pinch, double tap, click or the wheel zoom, one finger or the mouse pans.
    const stageEl = host.querySelector('.ys-visual-house .ys-stage');
    const fine = () => globalThis.matchMedia?.('(hover: hover) and (pointer: fine)').matches;
    const shownSheet = () => (state.lat ? $('sheet') : $('example'));
    stageEl.addEventListener('pointermove', event => {
      if (event.pointerType !== 'mouse' || !fine() || event.target.closest?.('.ys-hzoom')) { stageEl.classList.remove('ys-hz-on'); return; }
      const sheet = shownSheet(); if (!sheet || sheet.hidden) return;
      const stageBox = stageEl.getBoundingClientRect(), x = event.clientX - stageBox.left - sheet.offsetLeft, y = event.clientY - stageBox.top - sheet.offsetTop;
      if (x < 0 || y < 0 || x > sheet.offsetWidth || y > sheet.offsetHeight) { stageEl.classList.remove('ys-hz-on'); return; }
      sheet.style.transformOrigin = `${x}px ${y}px`; stageEl.classList.add('ys-hz-on');
    });
    stageEl.addEventListener('pointerleave', () => stageEl.classList.remove('ys-hz-on'));
    // The room photos (1 Dec 2026, Yusuf: "sadece ana poster değil, diğer fotoğraflara da aynı zoom fonksiyonunu ekle"): design2 shows them in .bw-ys-photo-view next to the stage.
    // The same zoom: a mouse magnifies under the pointer, the zoom button (now on the whole picture area) and a tap or click open the full-screen view with that photo.
    const visualEl = host.querySelector('.ys-visual-house');
    const shownPhoto = () => { const view = visualEl?.querySelector('.bw-ys-photo-view'); const img = view && !view.hidden ? view.querySelector('img') : null; return img && (img.currentSrc || img.src) ? img : null; };
    visualEl?.addEventListener('pointermove', event => {
      const view = event.target.closest?.('.bw-ys-photo-view'), img = view?.querySelector('img');
      if (!view || !img || event.pointerType !== 'mouse' || !fine() || event.target.closest?.('.ys-hzoom')) { visualEl.querySelectorAll('.bw-ys-photo-view.ys-hz-on').forEach(node => node.classList.remove('ys-hz-on')); return; }
      const viewBox = view.getBoundingClientRect(), x = event.clientX - viewBox.left - img.offsetLeft, y = event.clientY - viewBox.top - img.offsetTop;
      if (x < 0 || y < 0 || x > img.offsetWidth || y > img.offsetHeight) { view.classList.remove('ys-hz-on'); return; }
      img.style.transformOrigin = `${x}px ${y}px`; view.classList.add('ys-hz-on');
    });
    visualEl?.addEventListener('pointerleave', () => visualEl.querySelectorAll('.bw-ys-photo-view.ys-hz-on').forEach(node => node.classList.remove('ys-hz-on')));
    function openViewer() {
      const photo = shownPhoto(), src = photo ? null : shownSheet(); if (!photo && !src) return;
      const t = T(), dialog = document.createElement('dialog');
      dialog.className = 'ys-hviewer'; dialog.setAttribute('aria-label', t.zoom);
      dialog.innerHTML = `<style>${HOUSE_CSS}</style><div class="ys-hv-pane"></div><button type="button" class="ys-hv-close" aria-label="${esc(t.close)}">×</button><p class="ys-hv-hint">${esc(t.zoomHint[fine() ? 0 : 1])}</p>`;
      let copy;
      if (photo) { copy = document.createElement('img'); copy.className = 'ys-hv-photo'; copy.alt = photo.alt || ''; copy.decoding = 'async'; copy.src = photo.currentSrc || photo.src; }
      else {
        copy = src.cloneNode(true);
        copy.hidden = false; copy.removeAttribute('data-ys'); copy.style.transform = ''; copy.style.transformOrigin = '';
        copy.querySelectorAll('[data-ys]').forEach(el => el.removeAttribute('data-ys')); copy.querySelectorAll('.ys-htap,.ys-status').forEach(el => el.remove());
        const from = src.querySelectorAll('canvas'), to = copy.querySelectorAll('canvas');
        to.forEach((c, i) => { try { c.width = from[i].width; c.height = from[i].height; c.getContext('2d').drawImage(from[i], 0, 0); } catch {} });
      }
      // In the shadow root itself, with its own style (1 Dec 2026): a store render (every 15 s while the Black Friday catalogue is read) removes the page but keeps this view open; inside the page it was removed.
      const pane = dialog.querySelector('.ys-hv-pane'); pane.append(copy); (host.getRootNode?.() || host).append(dialog);
      let view = {s: 1, x: 0, y: 0}, lastTap = 0, lastXY = [0, 0];
      const pointers = new Map();
      const centre = () => { const b = pane.getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; };
      const hint = dialog.querySelector('.ys-hv-hint'), hideHint = () => hint.classList.add('is-gone'); setTimeout(hideHint, 4000);
      const apply = () => { const b = pane.getBoundingClientRect(); view = clampView(view, copy.offsetWidth, copy.offsetHeight, b.width, b.height); copy.style.transform = `translate(${view.x}px, ${view.y}px) scale(${view.s})`; pane.classList.toggle('is-zoomed', view.s > 1.001); if (view.s > 1.001) hideHint(); };
      const toggleAt = (x, y) => { view = view.s > 1.05 ? {s: 1, x: 0, y: 0} : zoomAt(view, 2.6, x, y, centre()); apply(); };
      let moved = 0, pinch = null;
      pane.addEventListener('pointerdown', event => { pane.setPointerCapture?.(event.pointerId); pointers.set(event.pointerId, [event.clientX, event.clientY]); moved = 0;
        if (pointers.size === 2) { const [a, b] = [...pointers.values()]; pinch = {d: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, mid: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]}; } });
      pane.addEventListener('pointermove', event => {
        const prev = pointers.get(event.pointerId); if (!prev) return;
        pointers.set(event.pointerId, [event.clientX, event.clientY]);
        if (pointers.size === 2 && pinch) {
          const [a, b] = [...pointers.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
          view = zoomAt(view, d / pinch.d, mid[0], mid[1], centre()); view = {...view, x: view.x + mid[0] - pinch.mid[0], y: view.y + mid[1] - pinch.mid[1]};
          pinch = {d, mid}; moved += 10; apply(); return;
        }
        const dx = event.clientX - prev[0], dy = event.clientY - prev[1]; moved += Math.abs(dx) + Math.abs(dy);
        if (view.s > 1.001) { view = {...view, x: view.x + dx, y: view.y + dy}; apply(); }
      });
      const up = event => {
        if (!pointers.has(event.pointerId)) return;
        pointers.delete(event.pointerId); if (pointers.size < 2) pinch = null;
        if (event.type !== 'pointerup' || pointers.size || moved > 8) return;
        const now = Date.now(), near = Math.hypot(event.clientX - lastXY[0], event.clientY - lastXY[1]) < 30;
        if (event.pointerType === 'mouse') toggleAt(event.clientX, event.clientY);
        else if (now - lastTap < 320 && near) { toggleAt(event.clientX, event.clientY); lastTap = 0; return; }
        lastTap = now; lastXY = [event.clientX, event.clientY];
      };
      pane.addEventListener('pointerup', up); pane.addEventListener('pointercancel', up);
      pane.addEventListener('wheel', event => { event.preventDefault(); view = zoomAt(view, Math.exp(-event.deltaY * 0.0022), event.clientX, event.clientY, centre()); apply(); }, {passive: false});
      dialog.querySelector('.ys-hv-close').addEventListener('click', () => dialog.close());
      dialog.addEventListener('close', () => dialog.remove());
      try { dialog.showModal(); } catch { dialog.setAttribute('open', ''); }
      api.track?.('zoom');
    }
    host.addEventListener('click', event => {
      if (event.target.closest?.('[data-ys-zoom]')) { event.preventDefault(); openViewer(); return; }
      if (event.target.closest?.('[data-ys-nearest]')) { event.preventDefault(); findNearest(); return; }
      if (!state.lat && event.target.closest?.('[data-ys="example"]')) openViewer();   // the example print: a tap or a click opens the big view
      if (event.target.closest?.('.bw-ys-photo-view') && shownPhoto()) openViewer();   // a room photo: the same
    });
    // A re-mount must not take the cursor out of a field the buyer is typing in.
    const FIELDS = ['q', 'title', 'area', 'line'];
    const noteFocus = event => { const name = event.target?.dataset?.ys; if (!FIELDS.includes(name)) return; sketch.focus = {name, el: event.target, start: event.target.selectionStart, end: event.target.selectionEnd}; };
    host.addEventListener('focusin', noteFocus); host.addEventListener('input', noteFocus); host.addEventListener('keyup', noteFocus); host.addEventListener('pointerup', noteFocus);
    host.addEventListener('focusout', event => { const el = event.target; setTimeout(() => { if (sketch.focus?.el === el && el.isConnected) sketch.focus = null; }, 0); });
    // ---- The add buttons. Disabled until the reading is clear and the four pictures are in; this guard also stops a stale click from reaching the storefront's handler.
    // While the product ids are placeholders (step 7 not done) or the page runs a dry run, "add to cart" shows the two values it would send and sends nothing.
    const realAdd = () => host.getRootNode().querySelector?.('[data-ys-add]');
    const dryRun = () => api.dry === true || !idsReady();
    function showDry() {
      const box = $('dry'), t = T();
      let fields; try { fields = buildCustomText(state); } catch (e) { fields = {error: String(e.message)}; }
      const choices = ysDigital(state) ? 'Digital file' : `${ysSize(state)} · ${ysPaper(state).name}`;
      const rows = [['Product', ysProductId(state) || t.dryNoIds], ['Choices', choices], ...Object.entries(fields)];
      box.innerHTML = `<p><strong>${esc(t.drySummary)}</strong></p><dl>${rows.map(([k, v]) => `<dt>${esc(k)}</dt><dd data-dry="${esc(k)}">${esc(v)}</dd>`).join('')}</dl>`;
      box.hidden = false; box.dataset.fields = JSON.stringify(fields);
      api.track?.('addtap');
    }
    // The button under the preview opens whatever <details> holds the three print texts (Customise), brings them to the middle of the screen and, on a desktop only, puts the cursor in the personal line
    // (on a phone the keyboard would cover the fields and move the page). The very function street-configurator.js and street-configurator-1979.js run (1 Dec 2026).
    const showPrintText = () => { const fields = $('fields'); for (let d = fields.closest('details'); d; d = d.parentElement?.closest('details')) d.open = true; fields.scrollIntoView({behavior: 'smooth', block: 'center'}); if (matchMedia('(min-width: 741px) and (hover: hover)').matches) $('line').focus({preventScroll: true}); };
    // The phone flow's tabs and address row (street-configurator.js wireFlow, the 1928 page's own code). Registered before showPrintText's listener below, which the Text tab opener then never lets through.
    const flowApi = flow ? wireFlow(host, state, api, {$, input, tabs: FLOW_TABS_HOUSE, first: 'size'}) : null;
    const paintFlow = () => flowApi?.paint();
    $('edittext').addEventListener('click', showPrintText);
    host.addEventListener('click', event => {
      const t = event.target.closest?.('[data-ys-quickadd], [data-ys-add], [data-ys-jump]'); if (!t) return;
      if (t.matches('[data-ys-jump]')) { if (!$('options').hidden) { $('options').open = true; state.optionsOpen = true; } $('fields').scrollIntoView({behavior: 'smooth', block: 'start'}); return; }
      if (!readyToAdd(state) || api.busy()) { event.stopPropagation(); return; }
      if (dryRun()) { event.stopPropagation(); event.preventDefault(); showDry(); return; }
      api.track?.('addtap');
      if (t.matches('[data-ys-quickadd]')) realAdd()?.click();
    });
    const onCardClick = event => { if (event.composedPath().some(node => node?.matches?.('[data-ys-to1928]'))) api.track?.('to-1928'); };
    window.addEventListener('click', onCardClick, true);
    api.cleanupHouse = () => { window.removeEventListener('click', onCardClick, true); clearTimeout(moveTimer); api.cancelPhotos?.(); };
    // Nothing else is stored or sent: no mail box, no add-the-file row, no share row on this page. Page opened is counted once per page load.
    api.track?.('open');
    if (state.lat) showPoint(false);
    refreshButton();
    if (sketch.focus && !sketch.focus.el.isConnected) {
      const el = $(sketch.focus.name);
      if (el) { const {start, end} = sketch.focus; try { el.focus({preventScroll: true}); el.setSelectionRange(start ?? el.value.length, end ?? el.value.length); } catch {} sketch.focus = {...sketch.focus, el}; }
    }
    // A re-mount inside the pause after the last key took the waiting search with the old box: search what the new box holds, once.
    { const q = clean(input.value, 80); if (q.length >= 3 && q !== state.searchedQ) schedule(); }
  }

  return Object.freeze({...base, earlyMarkup: (state, api) => houseMarkup(state || {}, api || {}), YS_PRODUCT_ID: profile.posterId, YS_DIGITAL_ID: profile.digitalId, YS_FRAMED_ID: null, YS_CANVAS_ID: null, YS_LIMITS: HOUSE_LIMITS, YS_FIELDS: HOUSE_FIELDS,
    ysProductId, readyToCheck, readyToAdd, buildCustomText, mountConfigurator, titleFor, toLink1928, photoUrl, profile, textFor, isGerman, idsReady});
}
