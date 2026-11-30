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
    hint: 'Type your address, then tap it. Then put the marker on the middle of your roof. The preview is free.',
    hintHtml: 'Type your address, then tap it. Then put the marker on the middle of your roof. <span class="ys-note-free">The preview is free.</span>',
    marker: 'Put the marker on the middle of the roof. Tap a picture to move it.',
    found: (name, area) => `Found: ${name}, ${area}. Is the ring on your house? If not, tap the picture to move it.`,
    mapNote: 'This is a preview. In the print, the 1945 map is redrawn with cleaner lines.',
    captionPoster: (size, verb) => `Your poster, ${size}: today above, then 1928, the 1945 map and 1953. ${verb} any picture to move the ring onto your roof.`,
    captionDigital: verb => `Your digital file: today above, then 1928, the 1945 map and 1953. ${verb} any picture to move the ring onto your roof.`,
    verbs: ['Click', 'Tap'],
    reading: 'Reading the old maps…',
    loadingPics: 'Loading the pictures…',
    resultLabel: 'On the print',
    altHero: 'Aerial photograph of your house today, with a ring on the marker', alt1928: 'Aerial photograph of the same spot in 1928', alt1945: 'The 1945 damage map of the same spot', alt1953: 'Aerial photograph of the same spot in 1953',
    sampleAlt: 'Example print: Uhlandstraße 156 today, in 1928, on the 1945 map and in 1953',
    sampleTag: 'Example · your own address next',
    legend: ['destroyed', 'damaged'],
    fieldTitle: 'Title on the print (street and house number)', fieldArea: 'Area line', fieldLine: 'Your words on the print (optional)', linePlaceholder: 'Home since 2019',
    fieldHint: 'The house number is printed here. Up to 30, 30 and 40 characters.',
    badChars: chars => `The print font cannot draw ${chars.length > 1 ? 'these characters' : 'this character'}: ${chars.join(' ')}. Please change the text.`,
    closed: {
      off: {head: 'This spot is not on the 1945 damage map.', line: 'The map covers the inner city only. My 1928 print shows this exact spot instead.', button: 'See this address in 1928', from: price => `from ${price}`, sheet: '1945: not on the map sheet', why: 'This spot is not on the 1945 map. Pick a spot in the inner city to continue.'},
      unclear: {head: 'I cannot read this spot clearly yet.', line: 'Move the marker to the middle of the roof of your house.',
        damage: 'Unclear means the 1945 map colours the ground under the ring in more than one way, so it does not give one answer.',
        age: 'Unclear means the building-age map shows no single period under the ring, for example on a courtyard, a street or an empty lot.',
        both: 'Unclear means the old maps do not give one clear answer under the ring: mixed colours, or no building period.', sheet: 'Result unclear: move the marker', why: 'Move the marker to the middle of the roof to continue.'},
      photo: {head: 'One of the four pictures would be partly empty here.', line: 'This spot is close to the edge of the 1945 map sheet, so a picture would print with blank corners. Move the marker towards the middle of the city, or choose another spot.', sheet: 'A picture would be partly empty', why: 'A picture would be partly empty here. Move the marker to continue.'},
    },
    photo: {loading: 'Loading the pictures…', down: 'A picture is not coming through. I keep trying here.'},
    drySummary: 'Dry run: nothing was added to a cart. This is what the cart line would carry.',
    dryNoIds: 'Product ids: not created yet (placeholders).',
    faq: [
      {q: 'What do the maps show?', a: () => 'Two scanned atlas maps from Geoportal Berlin: the 1945 map of damaged and destroyed buildings, and a map of the age of buildings in 1992/93. Because they are scans of printed maps, the sheet says "marked", never "was". The pictures from 1928, 1953 and today are aerial photographs of the same ground.'},
      {q: 'Why is my address not covered?', a: link => `The 1945 damage map covers the inner city only, roughly 14 percent of Berlin. If your spot is outside it, the page tells you and cannot sell you this print. <a href="${link}" data-ys-1928-link>My 1928 print</a> works for every address in Berlin.`},
      {q: 'The sentence does not fit my house. What now?', a: () => 'The sentence describes the spot under the ring, not the whole house. Move the marker to the middle of the roof. Old maps and rebuilt houses do not always agree, and the preview shows the same sentence I print.'},
      {q: 'What does "I cannot read this spot clearly" mean?', a: () => 'At that spot the maps give mixed colours or no building period, so I would have to guess. I do not print a guess. Move the marker onto the roof and it usually clears up.'},
      {shared: 'Which paper should I pick?'},
      {shared: 'Can I change the text after I order?'},
      {shared: 'Where do you deliver, and how long does it take?'},
      {shared: 'Can I return it?'},
    ],
    attr: ({photon, osm, sources}) => `Address search by <a href="${photon}" target="_blank" rel="noopener noreferrer">Photon</a> and <a href="${osm}" target="_blank" rel="noopener noreferrer">© OpenStreetMap contributors</a>. Aerial photographs and maps: Geoportal Berlin, dl-de/zero-2.0. <a href="${sources}" target="_blank" rel="noopener" data-ys-sources>Image credits &amp; licences</a>`,
  }),
  de: Object.freeze({
    name: HOUSE_NAME.de, place: 'Dein Haus in vier Bildern',
    lead: 'Gib deine Adresse ein und setze die Markierung auf die Mitte deines Dachs. Du siehst dein Haus heute von oben, 1928, auf der Schadenskarte von 1945 und 1953, dazu einen Satz, was die alten Karten an dieser Stelle sagen. Die Vorschau ist kostenlos. Das Poster bestellen musst du nicht.',
    leadDigital: 'Dein Haus in vier Bildern als JPG und PDF. Kein Versand.',
    find: 'Finde dein Haus',
    hint: 'Gib deine Adresse ein und tippe sie an. Setze dann die Markierung auf die Mitte deines Dachs. Die Vorschau ist kostenlos.',
    hintHtml: 'Gib deine Adresse ein und tippe sie an. Setze dann die Markierung auf die Mitte deines Dachs. <span class="ys-note-free">Die Vorschau ist kostenlos.</span>',
    marker: 'Setze die Markierung auf die Mitte des Dachs. Tippe auf ein Bild, um sie zu verschieben.',
    found: (name, area) => `Gefunden: ${name}, ${area}. Sitzt der Ring auf deinem Haus? Wenn nicht, tippe auf das Bild, um ihn zu verschieben.`,
    mapNote: 'Das ist eine Vorschau. Im Druck wird die Karte von 1945 mit klareren Linien neu gezeichnet.',
    captionPoster: (size, verb) => `Dein Poster, ${size}: oben heute, darunter 1928, die Karte von 1945 und 1953. ${verb} auf ein Bild, um den Ring auf dein Dach zu setzen.`,
    captionDigital: verb => `Deine digitale Datei: oben heute, darunter 1928, die Karte von 1945 und 1953. ${verb} auf ein Bild, um den Ring auf dein Dach zu setzen.`,
    verbs: ['Klicke', 'Tippe'],
    reading: 'Die alten Karten werden gelesen…',
    loadingPics: 'Die Bilder werden geladen…',
    resultLabel: 'Auf dem Druck',
    altHero: 'Luftbild deines Hauses heute, mit einem Ring auf der Markierung', alt1928: 'Luftbild derselben Stelle von 1928', alt1945: 'Die Schadenskarte von 1945 an derselben Stelle', alt1953: 'Luftbild derselben Stelle von 1953',
    sampleAlt: 'Beispieldruck: Uhlandstraße 156 heute, 1928, auf der Karte von 1945 und 1953',
    sampleTag: 'Beispiel · als Nächstes deine Adresse',
    legend: ['zerstört', 'beschädigt'],
    fieldTitle: 'Titel auf dem Druck (Straße und Hausnummer)', fieldArea: 'Ortsteil-Zeile', fieldLine: 'Deine Worte auf dem Druck (optional)', linePlaceholder: 'Zuhause seit 2019',
    fieldHint: 'Die Hausnummer wird hier gedruckt. Bis zu 30, 30 und 40 Zeichen.',
    badChars: chars => `Die Schrift auf dem Druck kann ${chars.length > 1 ? 'diese Zeichen' : 'dieses Zeichen'} nicht zeichnen: ${chars.join(' ')}. Bitte ändere den Text.`,
    closed: {
      off: {head: 'Diese Stelle liegt nicht auf der Schadenskarte von 1945.', line: 'Die Karte deckt nur die Innenstadt ab. Mein Druck von 1928 zeigt genau diese Stelle.', button: 'Diese Adresse 1928 ansehen', from: price => `ab ${price}`, sheet: '1945: nicht auf dem Kartenblatt', why: 'Diese Stelle liegt nicht auf der Karte von 1945. Wähle eine Stelle in der Innenstadt, um weiterzumachen.'},
      unclear: {head: 'Diese Stelle kann ich noch nicht eindeutig lesen.', line: 'Setze die Markierung auf die Mitte des Dachs deines Hauses.',
        damage: 'Unklar heißt: Die Karte von 1945 färbt den Boden unter dem Ring auf mehr als eine Art, sie gibt also keine eindeutige Antwort.',
        age: 'Unklar heißt: Die Baualterskarte zeigt unter dem Ring keine einzelne Bauzeit, zum Beispiel auf einem Hof, einer Straße oder einer Baulücke.',
        both: 'Unklar heißt: Die alten Karten geben unter dem Ring keine eindeutige Antwort: gemischte Farben oder keine Bauzeit.', sheet: 'Ergebnis unklar: Markierung verschieben', why: 'Setze die Markierung auf die Mitte des Dachs, um weiterzumachen.'},
      photo: {head: 'Eines der vier Bilder wäre hier teilweise leer.', line: 'Diese Stelle liegt nah am Rand des Kartenblatts von 1945, ein Bild würde mit leeren Ecken gedruckt. Setze die Markierung weiter zur Stadtmitte oder wähle eine andere Stelle.', sheet: 'Ein Bild wäre teilweise leer', why: 'Ein Bild wäre hier teilweise leer. Verschiebe die Markierung, um weiterzumachen.'},
    },
    photo: {loading: 'Die Bilder werden geladen…', down: 'Ein Bild kommt gerade nicht an. Ich versuche es hier weiter.'},
    drySummary: 'Probelauf: Es wurde nichts in einen Warenkorb gelegt. Das würde die Warenkorbzeile enthalten.',
    dryNoIds: 'Produkt-IDs: noch nicht angelegt (Platzhalter).',
    faq: [
      {q: 'Was zeigen die Karten?', a: () => 'Zwei eingescannte Atlaskarten aus dem Geoportal Berlin: die Karte der beschädigten und zerstörten Gebäude von 1945 und eine Karte des Gebäudealters von 1992/93. Weil es Scans gedruckter Karten sind, steht auf dem Blatt „eingetragen“, nie „war“. Die Bilder von 1928, 1953 und heute sind Luftbilder desselben Ortes.'},
      {q: 'Warum ist meine Adresse nicht dabei?', a: link => `Die Schadenskarte von 1945 deckt nur die Innenstadt ab, etwa 14 Prozent von Berlin. Liegt deine Stelle außerhalb, sagt dir das die Seite und kann dir diesen Druck nicht verkaufen. <a href="${link}" data-ys-1928-link>Mein Druck von 1928</a> funktioniert für jede Adresse in Berlin.`},
      {q: 'Der Satz passt nicht zu meinem Haus. Was nun?', a: () => 'Der Satz beschreibt die Stelle unter dem Ring, nicht das ganze Haus. Setze die Markierung auf die Mitte des Dachs. Alte Karten und wiederaufgebaute Häuser stimmen nicht immer überein, und die Vorschau zeigt denselben Satz, den ich drucke.'},
      {q: 'Was heißt „Diese Stelle kann ich noch nicht eindeutig lesen“?', a: () => 'An dieser Stelle geben die Karten gemischte Farben oder keine Bauzeit, ich müsste also raten. Eine Vermutung drucke ich nicht. Setze die Markierung aufs Dach, dann klärt es sich meistens.'},
      {shared: 'Which paper should I pick?'},
      {shared: 'Can I change the text after I order?'},
      {shared: 'Where do you deliver, and how long does it take?'},
      {shared: 'Can I return it?'},
    ],
    attr: ({photon, osm, sources}) => `Adresssuche von <a href="${photon}" target="_blank" rel="noopener noreferrer">Photon</a> und <a href="${osm}" target="_blank" rel="noopener noreferrer">© OpenStreetMap-Mitwirkenden</a>. Luftbilder und Karten: Geoportal Berlin, dl-de/zero-2.0. <a href="${sources}" target="_blank" rel="noopener" data-ys-sources>Bildnachweise &amp; Lizenzen</a>`,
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

// Everything a house page needs from the street module (base = street-configurator.js) is taken from the object the storefront hands over, like the 1979 module does.
// profile: the ids and addresses of this product. PLACEHOLDERS until step 7 (Wix products): while they are null every "add to cart" is a dry run.
export function createYsHouse(base, profile) {
  const {clean, inBerlin, utm33, fromUtm33, wmsUrl, euro, YS_SIZES, YS_PAPERS, ysSize, ysPaper, ysPrice, ysDigital, fromPhoton, placeLines, addressLabel, areaFrom, trustHtml} = base;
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

  function mountConfigurator(host, state, api) {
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
    const ringSvg = (cx, cy, r, w) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#141414" stroke-width="${w + 4.8}"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#FAF7EE" stroke-width="${w}"/>`;
    const tag = (ux, top, year, size) => `<g class="ys-htag"><rect data-tag-rect x="${ux - 3}" y="${top - 3}" width="${size * 2.2}" height="${size * 0.72 + size * 0.6 + 3}" /><text data-tag-text x="${ux + size * 0.38 - 3}" y="${top + size * 0.3 + size * 0.7 - 3}" style="font-size:${size}px">${year}</text></g>`;
    const slot = (cls, name, label) => `<div class="ys-hpic ${cls}" data-ys="${name}"><img alt="${esc(label)}" decoding="async"></div>`;
    const sampleUrl = ASSET(de ? 'ys-house-sample-de.jpg' : 'ys-house-sample-en.jpg');
    visual.innerHTML = `<div class="ys-visual ys-visual-house">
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
      <p class="ys-caption" data-ys="caption">${esc(captionFor(state, !!state.lat))}</p>
      <p class="ys-caption" data-ys="mapnote">${esc(T().mapNote)}</p>
      <p class="ys-found" data-ys="found" role="status" hidden></p>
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
      <div class="ys-search"><input id="ys-q" data-ys="q" type="search" autocomplete="off" enterkeyhint="search" maxlength="80" placeholder="e.g. Uhlandstraße 156" value="${esc(state.query || '')}"><button type="button" class="outline" data-ys="go">Search</button></div>
      <p class="ys-note ys-note-hint" data-ys="searchnote" role="status">${T().hintHtml}</p>
      <div class="ys-resultswrap"><ul class="ys-results" data-ys="results" role="listbox" aria-label="Matching places" hidden></ul></div>
    </div>`;
    const optionsHtml = `<div class="ys-form ys-optform">
      <div class="ys-fields" data-ys="fields" ${state.lat ? '' : 'hidden'}>
        <div class="ys-row"><label>${esc(T().fieldTitle)}<input data-ys="title" maxlength="${L.title}" autocapitalize="words" value="${esc(state.title || '')}"></label><label>${esc(T().fieldArea)}<input data-ys="area" maxlength="${L.area}" value="${esc(state.area || '')}"></label></div>
        <label>${esc(T().fieldLine)}<input data-ys="line" maxlength="${L.line}" placeholder="${esc(T().linePlaceholder)}" value="${esc(state.line || '')}"></label>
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
            <select id="ys-paper" data-ys="paper">${YS_PAPERS.map(p => `<option value="${esc(p.name)}" ${p.name === ysPaper(state).name ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}</select>
            <p class="ys-hint" data-ys="papernote"></p>
          </div>
        </div>
      </details>
    </div>`;
    const searchSlot = host.querySelector('[data-ys-slot="search"]');
    if (searchSlot) { searchSlot.innerHTML = searchHtml; formSlot.innerHTML = optionsHtml; } else formSlot.innerHTML = searchHtml + optionsHtml;
    const $ = name => host.querySelector(`[data-ys="${name}"]`);
    const quickFormats = [...host.querySelectorAll('[data-ys-quick-format]')];

    function captionFor(s, live) {
      const t = T(), verb = verbOf(isGerman());
      if (!live) return t.marker;
      return ysDigital(s) ? t.captionDigital(verb) : t.captionPoster(ysSize(s), verb);
    }
    function paintVariant() {
      if (!api.digital && ysDigital(state)) state.format = 'poster';
      const optSummary = text => { $('optsummary').textContent = text; };
      host.querySelectorAll('[data-ys-format]').forEach(b => b.setAttribute('aria-checked', String(b.dataset.ysFormat === (state.format || 'poster'))));
      if (hasQuickFormats) {
        quickFormats.forEach(button => button.setAttribute('aria-pressed', String((button.dataset.ysQuickFormat === 'digital') === ysDigital(state))));
        $('quickprintsize').textContent = ysSize(state);
        $('quickdelivery').textContent = ysDigital(state) ? 'Sent by email within 24 hours' : 'Delivery in Germany in 3 to 5 working days';
      }
      $('options').hidden = !api.variants || ysDigital(state); $('variant').hidden = $('options').hidden;
      const delivery = host.querySelector('.ys-buy .delivery'); if (delivery) delivery.textContent = ysDigital(state) ? 'Prints cleanly at 30 x 40 cm too. Nothing is shipped, so it works anywhere.' : 'Arrives in 3 to 5 working days in Germany, 4 to 9 elsewhere. Frame not included.';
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
        const paper = ysPaper(state), amount = currentPrice(state);
        host.querySelectorAll('[data-ys-size]').forEach(b => b.setAttribute('aria-checked', String(b.dataset.ysSize === ysSize(state))));
        host.querySelectorAll('[data-ys-sizeprice]').forEach(el => { el.textContent = euro(currentPrice({...state, size: el.dataset.ysSizeprice})); });
        $('papernote').textContent = paper.note;
        optSummary(`${ysSize(state)} · ${paper.name} · ${euro(amount)}`); showPrice(priceEl, amount);
        const spec = host.querySelector('.ys-buy .spec'); if (spec) spec.textContent = `Personalised print · ${ysSize(state)} · ${paper.name}`;
        addButtons.forEach(b => { b.textContent = `Add to cart · ${euro(amount)}`; });
        $('quickspec').textContent = `${ysSize(state)} · ${paper.name}`;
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
      if (kind === 'off') {
        const price = api.price1928, hint = Number.isFinite(price) ? c.from(de ? deMoney(price) : euro(price)) : '';
        return `<p class="ys-rec-head"><strong>${esc(c.head)}</strong></p><p class="ys-rec-line">${esc(c.line)}</p><p class="ys-rec-go"><a class="ys-rec-button" href="${esc(toLink1928(de, state))}" data-ys-to1928>${esc(c.button)}</a>${hint ? `<span class="ys-rec-price">${esc(hint)}</span>` : ''}</p>`;
      }
      if (kind === 'unclear') {
        const why = state.result?.why || [], explain = why.length === 2 ? c.both : why[0] === 'age' ? c.age : c.damage;
        return `<p class="ys-rec-head"><strong>${esc(c.head)}</strong></p><p class="ys-rec-line">${esc(c.line)}</p><p class="ys-rec-line ys-hexplain">${esc(explain)}</p>`;
      }
      return `<p class="ys-rec-head"><strong>${esc(c.head)}</strong></p><p class="ys-rec-line">${esc(c.line)}</p>`;
    };
    const paintCover = () => {
      const html = cardHtml(), show = !!html;
      nocover.hidden = !show; nocover.dataset.state = state.closed || state.cover || ''; nocover.dataset.house = state.closed || '';
      nocover.classList.toggle('is-blocked', !!state.closed); nocover.classList.toggle('ys-recommend', state.closed === 'off');
      if (nocover._html !== html) { nocover._html = html; nocover.innerHTML = html; }   // only when it changes: a press on the card button must never meet a rebuilt button
      if (state.closed) $('sheet').dataset.closed = state.closed; else $('sheet').removeAttribute('data-closed');
    };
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
      paintCover();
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
      $('caption').textContent = captionFor(state, true);
      api.cancelPhotos?.();
      const mine = state.token = (state.token || 0) + 1; pointToken = mine;
      const valid = () => state.token === mine && host.isConnected;
      const key = [state.lat, state.lon].join('|');
      // A re-mount of the same page (the storefront redraws it when "Add to cart" is pressed, before it asks readyToAdd) must not throw the finished reading away: the same point with a clear result
      // keeps its state while the four pictures are drawn again. A moved point or a fresh pick starts from "loading". Found 30 Nov 2026 in candidate QA: without this the first real add failed with YS_NOT_READY.
      const keep = !fresh && state.cover === 'ok' && state.coverKey === key && !!state.result && !state.closed;
      if (!keep) { state.cover = 'loading'; state.result = null; state.closed = ''; }
      state.coverKey = key; state.empties = {};
      host.querySelectorAll('.ys-hpic img').forEach(img => { img.removeAttribute('src'); }); host.querySelectorAll('.ys-hpic canvas').forEach(c => c.remove());
      paintWords(); ensureFonts(); refreshButton();
      const controller = new AbortController(), loaded = new Set();
      let reading = null, finished = false;
      const settle = () => {
        if (!valid() || finished) return;
        if (reading && reading.kind === 'off') { finished = true; state.result = reading; state.closed = 'off'; state.cover = 'blocked'; api.track?.('off'); paintWords(); refreshButton(); return; }
        if (reading && reading.kind === 'unclear') { finished = true; state.result = reading; state.closed = 'unclear'; state.cover = 'blocked'; api.track?.('unclear'); paintWords(); refreshButton(); return; }
        if (!reading || loaded.size < PICS.length) return;
        finished = true; state.result = reading;
        const worst = Math.max(...Object.values(state.empties));
        if (worst > PHOTO_EMPTY_MAX) { state.closed = 'photo'; state.cover = 'blocked'; api.track?.('photo'); }
        else { state.cover = 'ok'; state.closed = ''; api.track?.('result-' + reading.class); }
        paintWords(); refreshButton();
      };
      readAt(state.lat, state.lon, controller.signal).then(r => { if (!valid()) return; reading = r; if (r.kind !== 'ok') paintWords(); settle(); },
        e => { if (e.name === 'AbortError' || !valid()) return; state.cover = 'error'; state.result = null; paintWords(); refreshButton(); });
      const cancels = PICS.map(([kind, name, layer]) => loadAerialPhoto({slot: $(name), url: photoUrl(kind, state.lat, state.lon), layer, valid, track: kind === 'today' || kind === 'y1928' ? step => api.track?.(step) : () => {}, fallback: kind === 'today' || kind === 'y1928' ? undefined : null,
        status: text => setStatus(text ? (text.startsWith('The ') && /not coming|could not/.test(text) ? T().photo.down : T().photo.loading) : ''),
        loaded: () => { if (!valid()) return; try { state.empties[kind] = emptyOf($(name).querySelector('img'), kind === 'y1945'); if (kind === 'y1945') recolourMap($(name)); } catch { state.empties[kind] = 1; } loaded.add(kind); settle(); }}));
      api.cancelPhotos = () => { controller.abort(); cancels.forEach(stop => stop()); };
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
      const response = await fetch(url, {signal, headers: {Accept: 'application/json'}});
      if (!response.ok) throw new Error('HTTP ' + response.status);
      return (await response.json()).map(r => ({...r, lat: Number(r.lat), lon: Number(r.lon)}));
    }
    async function lookup(q, signal) {
      let rows = [];
      try { rows = await photon(q, signal); } catch (error) { if (error.name === 'AbortError') throw error; }
      try { if (!rows.length && clean(api.ysHouseInput.value, 80) === q) rows = await nominatim(q, signal); } catch (error) { throw error.name === 'AbortError' ? error : Object.assign(new Error('no answer'), {name: 'NoAnswer'}); }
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
      api.track?.('search');
      api.ysHouseSearch?.controller.abort();
      const job = api.ysHouseSearch = {q, controller: new AbortController()};
      job.done = lookup(q, job.controller.signal); job.done.catch(() => {});
      setNote('Searching…');
      await follow(job);
    }
    const schedule = () => { clearTimeout(timer); timer = setTimeout(() => search(input.value), 450); };
    input.addEventListener('input', () => { state.query = input.value; schedule(); });
    input.addEventListener('keydown', event => { if (event.key === 'Enter') { event.preventDefault(); clearTimeout(timer); search(input.value); } });
    $('go').addEventListener('click', () => { clearTimeout(timer); search(input.value); });
    function pickRow(r) {
      if (api.ysHouseSearch) api.ysHouseSearch.picked = true;
      Object.assign(state, {lat: roundPoint(r.lat), lon: roundPoint(r.lon), address: addressLabel(r), title: titleFor(r), area: areaFrom(r), query: input.value});
      host.querySelector('[data-ys="title"]').value = state.title; host.querySelector('[data-ys="area"]').value = state.area;
      const [main, sub] = placeLines(r), found = $('found'); found.textContent = T().found(state.title || main, state.area || sub); found.hidden = false;
      results.hidden = true; setNote(''); showPoint(true); api.track?.('pick'); showSheet();
    }
    results.addEventListener('click', event => {
      const pick = event.target.closest('[data-ys-pick]'); if (!pick) return;
      const r = state.results?.[Number(pick.dataset.ysPick)]; if (r) pickRow(r);
    });
    // After a pick the sheet must be in view; phones close the keyboard first. Same rule as the 1979 page.
    function showSheet() {
      if (matchMedia('(pointer: coarse)').matches) input.blur();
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
        state.lat = lat; state.lon = lon; api.track?.('move');
        clearTimeout(moveTimer); moveTimer = setTimeout(() => showPoint(false), 120);   // the reading and four pictures follow the last tap, not every tap
        state.cover = 'loading'; state.result = null; state.closed = ''; paintWords(); refreshButton();
      });
    }
    for (const name of ['title', 'area', 'line']) {
      host.querySelector(`[data-ys="${name}"]`).addEventListener('input', event => { state[name] = event.target.value; paintWords(); refreshButton(); });
    }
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
  }

  return Object.freeze({...base, YS_PRODUCT_ID: profile.posterId, YS_DIGITAL_ID: profile.digitalId, YS_FRAMED_ID: null, YS_CANVAS_ID: null, YS_LIMITS: HOUSE_LIMITS, YS_FIELDS: HOUSE_FIELDS,
    ysProductId, readyToCheck, readyToAdd, buildCustomText, mountConfigurator, titleFor, toLink1928, photoUrl, profile, textFor, isGerman, idsReady});
}
