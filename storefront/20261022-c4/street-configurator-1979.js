// May 1979 West Berlin imagery and coverage, with the V4 Atlas Omurgası layout and 4-theme set.
import {boxFromWmsUrl, loadAerialPhoto} from './aerial-source.js';
import {loadOldPhoto, loadFrame, EMPTY_LIMIT} from './aerial-1979.js';
import {mountCopyRow} from './one-more-copy.js?v=cart-discount-20261220-v1';   // "one more copy" row under the saving line (19 Dec 2026, local candidate)

export const PRINT_OPTIONS_1979 = await fetch(new URL('./print-options-1979.json', import.meta.url)).then(r => {
  if (!r.ok) throw Error('PRINT_OPTIONS_1979_UNAVAILABLE');
  return r.json();
});
const DEFAULT_COLOUR = PRINT_OPTIONS_1979.defaultTheme || 'mist';
export function zoomAt(view, f, px, py, c, min = 1, max = 5) {
  const s = Math.min(max, Math.max(min, view.s * f)), r = s / view.s;
  return {s, x: px - c[0] - r * (px - c[0] - view.x), y: py - c[1] - r * (py - c[1] - view.y)};
}
export function clampView(view, w, h, paneW, paneH) {
  const lx = Math.max(0, (w * view.s - paneW) / 2), ly = Math.max(0, (h * view.s - paneH) / 2);
  return {s: view.s, x: view.s <= 1.001 ? 0 : Math.min(lx, Math.max(-lx, view.x)), y: view.s <= 1.001 ? 0 : Math.min(ly, Math.max(-ly, view.y))};
}
const ZOOM_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M15.5 15.5 21 21M10.5 7.5v6M7.5 10.5h6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
const ZOOM_1979_CSS = `.ys-visual-1979{position:relative}.ys-visual-1979 .ys-stage{position:relative;overflow:hidden}.ys-visual-1979 .ys-sample{cursor:zoom-in}
.ys-visual-1979 .bw-ys-photo-view{position:relative;overflow:hidden;cursor:zoom-in}.ys-visual-1979 .bw-ys-photo-view img{transform-origin:50% 50%;transition:transform .14s ease-out}.ys-visual-1979 .bw-ys-photo-view.ys-hz-on img{transform:scale(2.2);transition:none}
.ys-visual-1979 .ys-sheet{transform-origin:50% 50%;transition:transform .14s ease-out}
.ys-visual-1979 .ys-stage.ys-hz-on .ys-sheet:not([hidden]){transform:scale(2.2);transition:none}
.ys-hzoom{position:absolute;top:10px;right:10px;z-index:5;width:40px;height:40px;border-radius:50%;border:1px solid #0000002e;background:#fffdf7eb;color:#221e1a;display:grid;place-items:center;cursor:zoom-in;padding:0;box-shadow:0 1px 4px #00000026}
.ys-hzoom svg{width:20px;height:20px;display:block}
.ys-hviewer{padding:0;border:0;margin:0;width:100vw;max-width:100vw;height:100vh;height:100dvh;max-height:none;background:#141414f5;color:#faf7ee;overflow:hidden}
.ys-hviewer::backdrop{background:#141414e6}
.ys-hv-pane{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;touch-action:none;overflow:hidden;cursor:zoom-in;user-select:none;-webkit-user-select:none}
.ys-hv-pane.is-zoomed{cursor:grab}
.ys-hv-pane .ys-sheet{width:min(94vw,calc(88dvh * .75));flex:none;box-shadow:none;transform-origin:50% 50%;transition:none}
.ys-hv-pane .ys-photo{cursor:inherit}.ys-hv-pane .ys-hv-photo{display:block;flex:none;max-width:94vw;max-height:88dvh;width:auto;height:auto;transform-origin:50% 50%;transition:none;pointer-events:none;-webkit-user-drag:none;border-radius:4px}
.ys-hv-close{position:absolute;top:12px;right:12px;z-index:2;width:44px;height:44px;border-radius:50%;border:0;background:#faf7ee;color:#141414;font:400 26px/1 system-ui,sans-serif;cursor:pointer;display:grid;place-items:center}
.ys-hv-hint{position:absolute;left:50%;bottom:14px;transform:translateX(-50%);margin:0;max-width:calc(100% - 32px);width:max-content;text-align:center;font:13px/1.4 'Space Grotesk','Space Grotesk Fallback',sans-serif;color:#faf7ee;background:#141414d9;border-radius:999px;padding:6px 14px;pointer-events:none;transition:opacity .4s}
.ys-hv-hint.is-gone{opacity:0}`;
export const resolveColour1979 = value => {
  const key = String(value || DEFAULT_COLOUR).trim().toLowerCase();
  if (Object.hasOwn(PRINT_OPTIONS_1979.themes, key)) return key;
  const mapped = PRINT_OPTIONS_1979.legacyMap?.[key];
  return mapped && Object.hasOwn(PRINT_OPTIONS_1979.themes, mapped) ? mapped : DEFAULT_COLOUR;
};
// Design "Classic (like 1928)" (7 Dec 2026): the 1928 sheet with the 1979 photo, the 1928 colour set (Sepia default). Atlas stays the default; state.design 'classic' is the only other value.
// The design travels in the Print details as `Design: classic` (absent = Atlas). Colours are per design; a colour of the other design maps to its twin (mist/sepia, white/bw, linen/cream, navy/dark).
export const ysDesign1979 = state => (state?.design === 'classic' ? 'classic' : 'atlas');
export const CLASSIC_COLOURS_1979 = Object.freeze(['sepia', 'bw', 'cream', 'blue', 'dark']);
const CLASSIC_TWIN = Object.freeze({mist: 'sepia', white: 'bw', linen: 'cream', navy: 'dark'});
export const resolveClassicColour1979 = value => {
  const key = String(value || '').trim().toLowerCase();
  return CLASSIC_COLOURS_1979.includes(key) ? key : CLASSIC_TWIN[key] || 'sepia';
};
export const ysColour1979 = state => (ysDesign1979(state) === 'classic' ? resolveClassicColour1979(state?.colour) : resolveColour1979(state?.colour));

const GRID = {w: 1800, h: 2400}, PHOTO = {w: 1272, h: 760}, PHOTO_ONLY_H = 1564, RING = 26, GROUND_W = 368;
// Classic (the 1928 sheet, generator make_print_classic.py): photos 1400 x 746 units, single photo 1592 tall, everything centred on x = 900.
const CLASSIC = {photo: {w: 1400, h: 746}, onlyH: 1592, tx: {cx: 900, cap: 990, capOnly: 1836, capToday: 1836, title: 2011, area: 2083, coords: 2137, line: 2199, track79: 8, trackToday: 10}};
const CLASSIC_GROUND_ONLY_H = GROUND_W * CLASSIC.onlyH / CLASSIC.photo.w, CLASSIC_SCREEN_ONLY_H = Math.round(720 * CLASSIC.onlyH / CLASSIC.photo.w);
const GROUND_H = GROUND_W * PHOTO.h / PHOTO.w, GROUND_ONLY_H = GROUND_W * PHOTO_ONLY_H / PHOTO.w;
const SCREEN_W = 720, SCREEN_H = Math.round(SCREEN_W * PHOTO.h / PHOTO.w), SCREEN_ONLY_H = Math.round(SCREEN_W * PHOTO_ONLY_H / PHOTO.w);
const TX = {title: 1949, area: 2040, line: 2116, coordN: 1901, coordE: 1941};
const BERLIN = {west: 13.0884, east: 13.7612, north: 52.6755, south: 52.3383};
const NOMINATIM = 'https://nominatim.openstreetmap.org/search', PHOTON = 'https://photon.komoot.io/api/';
const SEARCH_HINT = 'Any home, yours now or from years ago. The preview is free.';
const SEARCH_HINT_HTML = 'Any home, yours now or from years ago. <span class="ys-note-free">The preview is free.</span>';
const DIGITAL_SPEC = 'Digital file · JPG + PDF · 45 x 60 cm at 300 ppi';
const DIGITAL_DELIVERY = 'Prints cleanly at 30 x 40 cm too. Nothing is shipped, so it works anywhere.';
const POSTER_DELIVERY = 'Arrives in 3 to 5 working days in Germany, 4 to 9 elsewhere. Frame not included.';
const POSTER_DELIVERY_MUSEUM = 'Arrives in 5 to 8 working days in Germany, 5 to 10 elsewhere. Frame not included.';

// ---- Allied places (26 Nov 2026, Yusuf: "Evet, ekle"). Veterans coming from the "Where did you serve?" Facebook series type a barracks name, and the address
// services find nothing for it ("Andrews Barracks", "RAF Gatow": 0 results in Photon and Nominatim, tested 26 Nov). These rows answer first, from this fixed list.
// Points: de.wikipedia "Liste der alliierten Einrichtungen in den West-Sektoren Berlins" (NS/EW), read 26 Nov 2026; Tempelhof, Checkpoint Charlie, Truman Plaza
// (the list's EW is a typo there), Teufelsberg and Tegel from the Photon/OSM building or the place's own Wikipedia article. Patton Barracks is in Heidelberg: not here.
export const PLACES_1979 = Object.freeze([
  {name: 'Andrews Barracks', aka: ['andrews kaserne', 'hauptkadettenanstalt'], lat: 52.43084, lon: 13.29912, road: 'Finckensteinallee', suburb: 'Lichterfelde', chip: true},
  {name: 'McNair Barracks', aka: ['mcnair kaserne', 'telefunken werk'], lat: 52.42013, lon: 13.28653, road: 'Goerzallee', suburb: 'Lichterfelde', chip: true},
  {name: 'Roosevelt Barracks', aka: ['roosevelt kaserne'], lat: 52.44482, lon: 13.30523, road: 'Gardeschützenweg', suburb: 'Lichterfelde'},
  {name: 'Turner Barracks', aka: ['turner kaserne'], lat: 52.45744, lon: 13.26159, road: 'Hüttenweg', suburb: 'Dahlem'},
  {name: 'Clay Headquarters', aka: ['clay compound', 'clay hq', 'us headquarters', 'us mission berlin', 'berlin brigade headquarters'], lat: 52.45145, lon: 13.27354, road: 'Clayallee', suburb: 'Dahlem', chip: true},
  {name: 'Truman Plaza', aka: [], lat: 52.45185, lon: 13.27024, road: 'Clayallee', suburb: 'Dahlem'},
  {name: 'Tempelhof Airport', de: 'Flughafen Tempelhof', aka: ['tempelhof air base', 'tempelhof central airport', 'flughafen tempelhof', 'platz der luftbrucke'], lat: 52.48065, lon: 13.38892, road: 'Platz der Luftbrücke', suburb: 'Tempelhof', chip: true},
  {name: 'Checkpoint Charlie', aka: [], lat: 52.50743, lon: 13.39038, road: 'Friedrichstraße', suburb: 'Kreuzberg', chip: true},
  {name: 'Teufelsberg', aka: ['field station berlin', 'teufelsberg field station'], lat: 52.49737, lon: 13.24116, road: 'Teufelsseechaussee', suburb: 'Grunewald'},
  {name: 'RAF Gatow', aka: ['royal air force gatow', 'flugplatz gatow', 'gatow airfield'], lat: 52.47444, lon: 13.13806, road: 'Kladower Damm', suburb: 'Gatow', chip: true},
  {name: 'Brooke Barracks', aka: ['seeckt kaserne'], lat: 52.52327, lon: 13.18811, road: 'Schmidt-Knobelsdorf-Straße', suburb: 'Wilhelmstadt', chip: true},
  {name: 'Wavell Barracks', aka: ['schmidt knobelsdorf kaserne'], lat: 52.52327, lon: 13.18811, road: 'Schmidt-Knobelsdorf-Straße', suburb: 'Wilhelmstadt'},
  {name: 'Smuts Barracks', aka: [], lat: 52.52018, lon: 13.18289, road: 'Wilhelmstraße', suburb: 'Wilhelmstadt'},
  {name: 'Spandau Prison', de: 'Gefängnis Spandau', aka: ['spandau allied prison', 'kriegsverbrechergefangnis spandau'], lat: 52.52111, lon: 13.18528, road: 'Wilhelmstraße', suburb: 'Wilhelmstadt'},
  {name: 'Montgomery Barracks', aka: ['blucher kaserne'], lat: 52.44659, lon: 13.12138, road: 'Sakrower Landstraße', suburb: 'Kladow'},
  {name: 'Quartier Napoléon', aka: ['quartier napoleon', 'julius leber kaserne'], lat: 52.55598, lon: 13.31723, road: 'Kurt-Schumacher-Damm', suburb: 'Wedding', chip: true},
  {name: 'Tegel Airport', de: 'Flughafen Tegel', aka: ['flughafen tegel', 'base aerienne 165'], lat: 52.55972, lon: 13.28778, road: '', suburb: 'Tegel'},
].map(Object.freeze));
// Where the one-tap base chips ("Stationed in West Berlin? Start from your base:") are shown (30 Nov 2026, Yusuf): the English page only. The German page draws neither the
// label nor the chips (no empty gap); typed barracks names keep answering in both languages (matchPlaces1979). One list, so a later change is one word.
export const PLACE_CHIP_LANGUAGES = Object.freeze(['en']);
export const placeChipsShown = german => PLACE_CHIP_LANGUAGES.includes(german ? 'de' : 'en');
const fold = value => String(value ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replaceAll('ß', 'ss').replace(/[^a-z0-9]+/g, ' ').trim();
// A row in the shape the search helpers read (Nominatim-like); osm 'historic' makes titleFrom print the place's own name.
export const placeRow = (place, german = false) => ({lat: place.lat, lon: place.lon, name: german && place.de ? place.de : place.name, city: 'Berlin', osm: ['historic', 'military'], fixed: true,
  address: {road: place.road, house_number: '', postcode: '', suburb: place.suburb, square: ''}});
// The fixed places that answer a typed text: at least 4 letters, the start of a name or of one of its words, or the whole name inside a longer text
// ("andrews barracks berlin"). Best first, at most 3, so the address results still have room. exact: the text is the name itself (no address search then).
export function matchPlaces1979(q, german = false) {
  const t = fold(q); if (t.length < 4) return [];
  const scored = [];
  for (const place of PLACES_1979) {
    const names = [place.name, place.de, ...place.aka].filter(Boolean).map(fold);
    let score = 0;
    for (const n of names) score = Math.max(score, n === t ? 4 : n.startsWith(t) ? 3 : (' ' + n).includes(' ' + t) ? 2 : t.includes(n) && n.length >= 6 ? 1 : 0);
    if (score) scored.push({place, score});
  }
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, 3).map(({place, score}) => Object.assign(placeRow(place, german), {exact: score === 4}));
}

// ---- Words (English and German, one table). Strings shared with the 1928 page stay English here and go through ys-de.js like on the 1928 page. ----
// What the flight covers (Yusuf, 22 Nov 2026): West Berlin, and along the Wall also a strip of East Berlin on the other side (Pariser Platz is in it). Further east
// there is no 1979 photo; the page then recommends my 1928 print for the same spot.
export const TEXT_1979 = Object.freeze({
  en: Object.freeze({
    name: 'Your West Berlin Street in 1979', place: 'May 1979 and today',
    lead: 'The home you live in now, or one you left years ago, seen from above in May 1979 and today. West Berlin and the strip of East Berlin along the Wall.',
    leadDigital: 'Your Berlin home as a JPG and PDF. Nothing is shipped.',
    wallStory: {"framed": "<p>Type your West Berlin address and see your street from above in May 1979, the way a survey plane photographed it, with the same spot today right below it, at the same scale. Move the cross onto your building, add a line of your own, and I print it for you.</p>\n<p>In 1979 the Wall still ran through the city. This flight was made over West Berlin, so you see your Kiez the way West Berliners knew it: the courtyards, the empty lots the war had left, the new estates of the 1960s and 70s. If your house is newer, you will see what stood there before it.</p>\n<p>A good gift for someone who grew up in West Berlin, for parents who moved to the city in the 1970s, or for anyone who wants to see their street before the Wall came down.</p>\n<p><strong>What you get</strong></p>\n<ul>\n<li>Your personalised print in 30 x 40 or 45 x 60 cm, in a black, white or natural wood frame with acrylic glazing. Choose Premium Matte or Fine Art paper. A hanging kit is included.</li>\n<li>Your street or square as the title, your district, the map coordinates of your spot, and your own line (optional, up to 40 characters).</li>\n<li>Your house number is never printed.</li>\n</ul>\n<p><strong>Before you order</strong></p>\n<ul>\n<li>The preview shows exactly what will be printed.</li>\n<li>West Berlin, plus a strip of East Berlin along the Wall (Pariser Platz, for example). Further east there is no 1979 photo; the preview tells you, and my 1928 print shows that spot instead.</li>\n<li>Each print is made for you, so it cannot be returned for a change of mind. If it arrives damaged or wrong, I replace it.</li>\n</ul>\n\n<p>Aerial photographs: Geoportal Berlin (May 1979 aerial survey of West Berlin and today's true orthophoto), Datenlizenz Deutschland Zero 2.0. Address search: © OpenStreetMap contributors.</p>", "canvas": "<p>Type your West Berlin address and see your street from above in May 1979, the way a survey plane photographed it, with the same spot today right below it, at the same scale. Move the cross onto your building, add a line of your own, and I print it for you.</p>\n<p>In 1979 the Wall still ran through the city. This flight was made over West Berlin, so you see your Kiez the way West Berliners knew it: the courtyards, the empty lots the war had left, the new estates of the 1960s and 70s. If your house is newer, you will see what stood there before it.</p>\n<p>A good gift for someone who grew up in West Berlin, for parents who moved to the city in the 1970s, or for anyone who wants to see their street before the Wall came down.</p>\n<p><strong>What you get</strong></p>\n<ul>\n<li>Your personalised canvas in 30 x 40 or 45 x 60 cm, stretched over a 2 cm wooden frame and ready to hang. The background colour of the print continues around the edges.</li>\n<li>Your street or square as the title, your district, the map coordinates of your spot, and your own line (optional, up to 40 characters).</li>\n<li>Your house number is never printed.</li>\n</ul>\n<p><strong>Before you order</strong></p>\n<ul>\n<li>The preview shows exactly what will be printed.</li>\n<li>West Berlin, plus a strip of East Berlin along the Wall (Pariser Platz, for example). Further east there is no 1979 photo; the preview tells you, and my 1928 print shows that spot instead.</li>\n<li>Each print is made for you, so it cannot be returned for a change of mind. If it arrives damaged or wrong, I replace it.</li>\n</ul>\n\n<p>Aerial photographs: Geoportal Berlin (May 1979 aerial survey of West Berlin and today's true orthophoto), Datenlizenz Deutschland Zero 2.0. Address search: © OpenStreetMap contributors.</p>"},
    altOld: 'Aerial photograph of your home in 1979, with a cross on your building',
    altRec: 'Aerial photograph of your home in 1928, with a cross on your building',
    sampleAlt: 'Example print: Spandauer Damm in 1979 and today',
    find: 'Find your home in 1979',
    places: 'Stationed in West Berlin? Start from your base:',
    captionPoster: (size, verb) => `Your poster, ${size}: 1979 above, today below, same ground and scale. ${verb} either photo to move the cross.`,
    captionDigital: verb => `Your digital file: 1979 above, today below, same ground and scale. ${verb} either photo to move the cross.`,
    captionOnly: 'Your home in 1979. One large aerial photograph, with your building marked.',
    captionRec: verb => `This spot in 1928 above, today below, same ground and scale. ${verb} either photo to move the cross.`,
    verbs: ['Click', 'Tap'],
    zoom: 'Zoom in', close: 'Close', zoomHint: ['Click or scroll to zoom. Drag to look around.', 'Pinch or double-tap to zoom. Drag to look around.'],
    layouts: {'then-now': '1979 & today', '1928-only': '1979 only'},
    checking: 'Checking the 1979 photo…',
    whyChecking: 'Checking the 1979 photo for your spot…',
    whyBlocked: 'There is no 1979 photo here. Pick another spot to continue.',
    whyError: 'The 1979 photo has not loaded yet. Try again in a moment.',
    errorBlock: 'The 1979 photo could not load. Search for the place again, or try again in a moment.',
    // The plain message: shown only when the 1928 recommendation cannot be drawn (the 1928 photo did not load).
    noCover: link => `There is no 1979 aerial photo for this spot. The May 1979 flight covered West Berlin and the streets along the Wall on the eastern side; for places further east, see ${link('my 1928 print')}.`,
    // The recommendation card (blocked spot, 1928 photo of the same box in the old-photo slot). east: the spot lies in former East Berlin, more than 250 m
    // from the sector border; hole: every other blocked spot (a gap in West Berlin, the border zone, anything the polygons cannot place).
    recommend: {
      east: {head: 'The May 1979 flight did not reach this part of East Berlin.', line: 'It covered West Berlin and the streets along the Wall on the eastern side. My 1928 print shows this exact spot.'},
      hole: {head: 'There is no 1979 photo for this exact spot.', line: 'My 1928 print shows this exact spot, East and West.'},
      button: 'See this address in 1928',
      from: price => `from ${price}`,
      // On the photo itself (the sheet shows a 1928 picture in the old-photo slot): a band across the picture and a large corner tag, so nobody mistakes it for the 1979 poster.
      band: '1928 · This spot is not in the 1979 photo', tag: '1928',
    },
    photo: {loading: 'Loading the 1979 photo…', retrying: 'Retrying the 1979 photo…', down: 'The 1979 photo is not coming through. I keep trying here.', gaveUp: 'The 1979 photo could not load. Search for the place again later.'},
    // FAQ: {shared} items are the 1928 page's own question and answer (storefront-element.js YS_FAQ, found by question text; ys-de.js translates them);
    // the 1928 "more than one home" question is left out because the 1979 print has one home only.
    faq: [
      {q: 'Why West Berlin?', a: link => `The May 1979 aerial survey I use was flown over West Berlin. Along the Wall it also caught a strip of East Berlin, so many streets near the border are in it too, Pariser Platz for example. Further east there is no 1979 photo; for those addresses <a href="${link}" data-ys-1928-link>my 1928 print</a> shows the spot.`},
      {q: 'How do I know if my address is covered?', a: () => 'Type it in. The preview loads the 1979 photo of your spot. If there is none, it tells you, and you cannot add the print to your cart.'},
      {shared: 'Which paper should I pick?'},
      {q: 'Is a frame included?', a: () => 'The poster comes unframed. Choose Framed if you would like a wooden frame with acrylic glazing and a hanging kit.'},
      {q: 'What if the 1979 photo is blank at my spot?', a: () => 'The 1979 survey did not cover every corner, even in West Berlin. The preview shows exactly what I print: if the top photo is blank or missing, it tells you and the print cannot go in your cart. Pick a place nearby.'},
      {shared: 'Can I change the text after I order?'},
      {shared: 'Where do you deliver, and how long does it take?'},
      {shared: 'Can I return it?'},
    ],
    attr: ({photon, osm, sources}) => `Address search by <a href="${photon}" target="_blank" rel="noopener noreferrer">Photon</a> and <a href="${osm}" target="_blank" rel="noopener noreferrer">© OpenStreetMap contributors</a>. Aerial photographs: Geoportal Berlin, dl-de/zero-2.0. <a href="${sources}" target="_blank" rel="noopener" data-ys-sources>Image credits &amp; licences</a>`,
  }),
  de: Object.freeze({
    name: 'Deine West-Berliner Straße 1979', place: 'Mai 1979 und heute',
    lead: 'Gib die Adresse deines Zuhauses ein, heute oder von früher, und sieh es kostenlos von oben, im Mai 1979 und heute. West-Berlin und der Streifen Ost-Berlins entlang der Mauer. Als Poster bestellen kannst du es, musst du aber nicht.',
    leadDigital: 'Dein Berliner Zuhause als JPG und PDF. Kein Versand.',
    wallStory: {"framed": "<p>Gib eine West-Berliner Adresse ein und sieh deine Straße aus der Luft im Mai 1979. Darunter siehst du denselben Ausschnitt heute im gleichen Maßstab. Setze das Fadenkreuz auf dein Haus und ergänze auf Wunsch eine eigene Zeile.</p>\n<p><strong>Das bekommst du</strong></p><ul><li>Dein personalisierter Druck in 30 × 40 oder 45 × 60 cm. Wähle einen schwarzen, weißen oder naturfarbenen Holzrahmen mit Acrylglas und Premium-Matt- oder Fine-Art-Papier. Eine Aufhängung liegt bei.</li><li>Der Name deiner Straße oder deines Platzes, der Ortsteil und die Koordinaten stehen auf dem Druck. Deine Hausnummer wird nie gedruckt.</li></ul>\n<p>Die Aufnahme zeigt West-Berlin und einen Streifen Ost-Berlins entlang der Mauer. Die Vorschau zeigt dir, ob dein Ort im Luftbild liegt. Weiter östlich kannst du meinen Druck von 1928 wählen.</p>\n<p>Ich fertige jeden Druck für dich an. Wenn er beschädigt oder falsch ankommt, ersetze ich ihn.</p>\n<p>Luftbilder aus dem Geoportal Berlin, Datenlizenz Deutschland Zero 2.0. Adresssuche © OpenStreetMap-Mitwirkende.</p>", "canvas": "<p>Gib eine West-Berliner Adresse ein und sieh deine Straße aus der Luft im Mai 1979. Darunter siehst du denselben Ausschnitt heute im gleichen Maßstab. Setze das Fadenkreuz auf dein Haus und ergänze auf Wunsch eine eigene Zeile.</p>\n<p><strong>Das bekommst du</strong></p><ul><li>Dein personalisierter Leinwanddruck in 30 × 40 oder 45 × 60 cm. Die Leinwand ist auf einen 2 cm tiefen Holzkeilrahmen gespannt und fertig zum Aufhängen. Die Hintergrundfarbe des Motivs läuft über die Kanten.</li><li>Der Name deiner Straße oder deines Platzes, der Ortsteil und die Koordinaten stehen auf dem Druck. Deine Hausnummer wird nie gedruckt.</li></ul>\n<p>Die Aufnahme zeigt West-Berlin und einen Streifen Ost-Berlins entlang der Mauer. Die Vorschau zeigt dir, ob dein Ort im Luftbild liegt. Weiter östlich kannst du meinen Druck von 1928 wählen.</p>\n<p>Ich fertige jeden Druck für dich an. Wenn er beschädigt oder falsch ankommt, ersetze ich ihn.</p>\n<p>Luftbilder aus dem Geoportal Berlin, Datenlizenz Deutschland Zero 2.0. Adresssuche © OpenStreetMap-Mitwirkende.</p>"},
    altOld: 'Luftbild deines Zuhauses von 1979, mit einem Kreuz auf deinem Gebäude',
    altRec: 'Luftbild deines Zuhauses von 1928, mit einem Kreuz auf deinem Gebäude',
    sampleAlt: 'Beispieldruck: Spandauer Damm 1979 und heute',
    find: 'Finde dein Zuhause 1979',
    places: 'In West-Berlin stationiert? Starte bei deinem Standort:',
    captionPoster: (size, verb) => `Dein Poster, ${size}: oben 1979, unten heute, gleicher Ausschnitt und Maßstab. ${verb} auf ein Foto, um das Kreuz zu verschieben.`,
    captionDigital: verb => `Deine digitale Datei: oben 1979, unten heute, gleicher Ausschnitt und Maßstab. ${verb} auf ein Foto, um das Kreuz zu verschieben.`,
    captionOnly: 'Dein Zuhause 1979. Ein großes Luftbild, dein Gebäude ist markiert.',
    captionRec: verb => `Diese Stelle um 1928 oben, heute unten, gleicher Ausschnitt und Maßstab. ${verb} auf ein Foto, um das Kreuz zu verschieben.`,
    verbs: ['Klicke', 'Tippe'],
    zoom: 'Vergrößern', close: 'Schließen', zoomHint: ['Zum Vergrößern klicken oder scrollen, zum Umsehen ziehen.', 'Mit zwei Fingern oder Doppeltippen vergrößern, zum Umsehen ziehen.'],
    layouts: {'then-now': '1979 und heute', '1928-only': 'Nur 1979'},
    checking: 'Das Foto von 1979 wird geprüft…',
    whyChecking: 'Das Foto von 1979 wird für deine Stelle geprüft…',
    whyBlocked: 'Hier gibt es kein Foto von 1979. Wähle eine andere Stelle, um weiterzumachen.',
    whyError: 'Das Foto von 1979 ist noch nicht geladen. Versuche es gleich noch einmal.',
    errorBlock: 'Das Foto von 1979 konnte nicht geladen werden. Suche den Ort noch einmal oder versuche es gleich erneut.',
    noCover: link => `Für diese Stelle gibt es kein Luftbild von 1979. Der Bildflug vom Mai 1979 erfasste West-Berlin und die Straßen entlang der Mauer auf der Ostseite; für Orte weiter östlich siehe ${link('meinen Druck von 1928')}.`,
    recommend: {
      east: {head: 'Der Bildflug vom Mai 1979 hat diesen Teil Ost-Berlins nicht erreicht.', line: 'Er zeigt West-Berlin und die Straßen entlang der Mauer auf der Ostseite. Mein Druck von 1928 zeigt genau diese Stelle.'},
      hole: {head: 'Für genau diese Stelle gibt es kein Foto von 1979.', line: 'Mein Druck von 1928 zeigt genau diese Stelle, in Ost und West.'},
      button: 'Diese Adresse in 1928 ansehen',
      from: price => `ab ${price}`,
      band: '1928 · Diese Stelle ist nicht auf dem Foto von 1979', tag: '1928',
    },
    photo: {loading: 'Das Foto von 1979 wird geladen…', retrying: 'Das Foto von 1979 wird erneut geladen…', down: 'Das Foto von 1979 kommt gerade nicht an. Ich versuche es hier weiter.', gaveUp: 'Das Foto von 1979 konnte nicht geladen werden. Suche den Ort später noch einmal.'},
    faq: [
      {q: 'Warum West-Berlin?', a: link => `Die Luftbildbefliegung vom Mai 1979, die ich verwende, wurde über West-Berlin geflogen. Entlang der Mauer hat sie auch einen Streifen Ost-Berlins erfasst, viele Straßen nahe der Grenze sind also dabei, zum Beispiel der Pariser Platz. Weiter östlich gibt es kein Foto von 1979; solche Adressen zeigt <a href="${link}" data-ys-1928-link>mein Druck von 1928</a>.`},
      {q: 'Woher weiß ich, ob meine Adresse dabei ist?', a: () => 'Gib sie ein. Die Vorschau lädt das Foto von 1979 für deine Stelle. Gibt es dort keins, sagt sie es dir, und du kannst den Druck nicht in den Warenkorb legen.'},
      {shared: 'Which paper should I pick?'},
      {q: 'Ist ein Rahmen dabei?', a: () => 'Das Poster kommt ohne Rahmen. Mit der Option Gerahmt erhältst du einen Holzrahmen mit Acrylglas und Aufhängung.'},
      {q: 'Was, wenn das Foto von 1979 an meiner Stelle leer ist?', a: () => 'Die Befliegung von 1979 deckte nicht jede Ecke ab, auch in West-Berlin nicht. Die Vorschau zeigt genau, was ich drucke: Ist das obere Foto leer oder fehlt es, sagt sie es dir, und du kannst den Druck nicht in den Warenkorb legen. Wähle einen Ort in der Nähe.'},
      {shared: 'Can I change the text after I order?'},
      {shared: 'Where do you deliver, and how long does it take?'},
      {shared: 'Can I return it?'},
    ],
    attr: ({photon, osm, sources}) => `Adresssuche von <a href="${photon}" target="_blank" rel="noopener noreferrer">Photon</a> und <a href="${osm}" target="_blank" rel="noopener noreferrer">© OpenStreetMap-Mitwirkenden</a>. Luftbilder: Geoportal Berlin, dl-de/zero-2.0. <a href="${sources}" target="_blank" rel="noopener" data-ys-sources>Bildnachweise &amp; Lizenzen</a>`,
  }),
});
// ---- Which side of the Wall a spot was on (22 Nov 2026) --------------------------------------------------------------------------------------------------
// data/berlin-sides-1989.json: the East and the West Berlin side areas of the audited Address Time Machine reconstruction (97 official ALKIS Ortsteile mapped to
// East or West with Berlin's own old-district mapping, topology checked 30 Aug 2026), simplified to 10 m, EPSG:25833. An administrative reconstruction, not a legal
// border, so "East Berlin" is only said for a spot inside the East area AND more than NEAR_BORDER_M from the West area (the dataset's own rule for "near the Wall").
export const NEAR_BORDER_M = 250;
const SIDES_URL = new URL('./data/berlin-sides-1989.json', import.meta.url).href;
let sidesRequest = null;
export const loadSides = (fetchImpl = globalThis.fetch.bind(globalThis)) => sidesRequest || (sidesRequest = fetchImpl(SIDES_URL).then(response => { if (!response.ok) throw new Error('SIDES_UNAVAILABLE'); return response.json(); }).catch(error => { sidesRequest = null; throw error; }));
function inRing(x, y, flat) {
  let inside = false;
  for (let i = 0, j = flat.length / 2 - 1; i < flat.length / 2; j = i++) {
    const xi = flat[2 * i], yi = flat[2 * i + 1], xj = flat[2 * j], yj = flat[2 * j + 1];
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
const inAreas = (areas, x, y) => areas.some(area => inRing(x, y, area.outer) && !area.holes.some(hole => inRing(x, y, hole)));
function edgeDistance(areas, x, y) {
  let best = Infinity;
  for (const area of areas) for (const flat of [area.outer, ...area.holes]) {
    const n = flat.length / 2;
    for (let i = 0; i < n; i++) {
      const x1 = flat[2 * i], y1 = flat[2 * i + 1], x2 = flat[2 * ((i + 1) % n)], y2 = flat[2 * ((i + 1) % n) + 1], dx = x2 - x1, dy = y2 - y1, len = dx * dx + dy * dy;
      const t = len ? Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / len)) : 0;
      best = Math.min(best, Math.hypot(x - (x1 + t * dx), y - (y1 + t * dy)));
    }
  }
  return best;
}
// {side: 'east' | 'near-border' | 'west' | 'other', margin: metres to the other side's area}. Only 'east' may be called East Berlin on the page.
export function classifySide(sides, lat, lon, utm33) {
  const [easting, northing] = utm33(lat, lon), x = easting - sides.origin[0], y = northing - sides.origin[1];
  if (inAreas(sides.east, x, y)) { const margin = edgeDistance(sides.west, x, y); return {side: margin >= NEAR_BORDER_M ? 'east' : 'near-border', margin: Math.round(margin)}; }
  return {side: inAreas(sides.west, x, y) ? 'west' : 'other', margin: Math.round(edgeDistance(sides.east, x, y))};
}
// The spot as it travels to the 1928 page: in the URL FRAGMENT, which no server, pixel or analytics request ever carries (the 1928 page reads it once on load and
// removes it from the address at once, like its Finder and e-mail tokens). Point to five decimals, title, area and address as the print and the cart carry them.
export function spotFragment(state) {
  const q = new URLSearchParams();
  q.set('ys', `${Number(state.lat).toFixed(5)},${Number(state.lon).toFixed(5)}`);
  for (const [key, value] of [['t', state.title], ['a', state.area], ['q', state.address]]) if (value) q.set(key, String(value));
  return q.toString();
}
const deMoney = value => `${Number(value).toFixed(2).replace('.', ',')} €`;
export const isGerman = (search = typeof location !== 'undefined' ? location.search : '') => new URLSearchParams(search).get('lang') === 'de';
export const textFor = german => TEXT_1979[german ? 'de' : 'en'];
export const DESIGN_TEXT_1979 = Object.freeze({
  en: Object.freeze({label: 'Design', atlas: 'Atlas', classic: 'Classic (like 1928)', hint: 'Classic: the same design as the 1928 print, to hang next to it.'}),
  de: Object.freeze({label: 'Design', atlas: 'Atlas', classic: 'Klassisch (wie 1928)', hint: 'Klassisch: dasselbe Design wie der 1928-Druck, passend daneben.'}),
});
// The button under the preview (1 Dec 2026), same words as the 1928 page (street-configurator.js): the print texts sit inside Customise, which stays closed after an address pick. The text node goes through ys-de.js.
const EDIT_TEXT_HTML = '<span class="ys-edit-icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="1em" height="1em" aria-hidden="true" focusable="false" style="vertical-align:-.125em"><path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></span> <span>Change the text on the print</span>';
const verbOf = german => textFor(german).verbs[globalThis.matchMedia?.('(pointer: fine)')?.matches ? 0 : 1];
const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));

export function createYs1979(base, profile) {
  const {ysLayout, ysSize, ysPaper, ysPaperLabel, ysPrice, ysDigital, readyToCheck, clean, inBerlin, utm33, fromUtm33, urlToday, gradePixels,
    titleFrom, areaFrom, fromPhoton, placeLines, addressLabel, euro, YS_LIMITS, YS_SIZES, YS_PAPERS, ysMounted, ysFrame, YS_FRAMES, YS_FRAMED_PAPERS, MOUNTED_DELIVERY, FRAMED_SPEC, CANVAS_SPEC, mountedChristmasOpen} = base;
  const {FLOW_TABS, FLOW_ADDR_HTML, MAIL_OPENER_HTML, flowTabsHtml, wireFlow, flowScrollToPoster} = base;
  const L1979 = YS_LIMITS;
  const T = () => textFor(isGerman());
  const D = () => DESIGN_TEXT_1979[isGerman() ? 'de' : 'en'];
  const layoutLabel = key => T().layouts[key] || PRINT_OPTIONS_1979.layouts[key];
  const classicOptions = base.PRINT_OPTIONS;   // the 1928 file (print-options.json): Sepia, Black & white, Cream, Blue, Dark
  const themeOf = state => (ysDesign1979(state) === 'classic' ? classicOptions.themes : PRINT_OPTIONS_1979.themes)[ysColour1979(state)];
  const optionNames = (state, german = isGerman()) => ({
    layout: textFor(german).layouts[ysLayout(state)],
    colour: themeOf(state).name,
    design: DESIGN_TEXT_1979[german ? 'de' : 'en'][ysDesign1979(state)],
  });
  const addFileKey = state => base.addFileKey(state, ysColour1979);
  const addFileWanted = (state, api) => base.addFileWanted(state, api, ysColour1979);
  const formatLabel = { poster: 'Poster', framed: 'Framed print', canvas: 'Canvas print' };
  const ysProductId = state => {
    if (ysDigital(state)) return profile.digitalId;
    if (state.format === 'framed') return profile.framedId;
    if (state.format === 'canvas') return profile.canvasId;
    return profile.posterId;
  };
  // Today's photo URL adapted to V4's 1272 : 760 frame aspect (no hardcoded WMS origin here; derives from base.urlToday).
  const urlToday1979 = (lat, lon, design = 'atlas') => {
    if (design === 'classic') return urlToday(lat, lon);   // the 1928 shape: 1400 : 746, 720 x 384 px
    const u = new URL(urlToday(lat, lon));
    const box = boxFromWmsUrl(u.href);
    u.searchParams.set('BBOX', [box.cx - GROUND_W / 2, box.cy - GROUND_H / 2, box.cx + GROUND_W / 2, box.cy + GROUND_H / 2].map(v => v.toFixed(2)).join(','));
    u.searchParams.set('WIDTH', String(SCREEN_W));
    u.searchParams.set('HEIGHT', String(SCREEN_H));
    return u.href;
  };
  const oldBox = (lat, lon, only, design = 'atlas') => {
    const box = boxFromWmsUrl(urlToday1979(lat, lon, design));
    if (design === 'classic') return only ? {...box, h: CLASSIC_GROUND_ONLY_H, ph: CLASSIC_SCREEN_ONLY_H} : box;
    return only ? {...box, h: GROUND_ONLY_H, ph: SCREEN_ONLY_H} : box;
  };
  const movePoint1979 = (lat, lon, fx, fy, only = false, design = 'atlas') => {
    if (design === 'classic') return base.movePoint(lat, lon, fx, fy, only);
    const [cx, cy] = utm33(lat, lon);
    return fromUtm33(cx + (fx - 0.5) * GROUND_W, cy + (0.5 - fy) * (only ? GROUND_ONLY_H : GROUND_H), [lat, lon]).map(v => Math.round(v * 1e5) / 1e5);
  };
  const buildCustomText1979 = (state, search) => {
    // Classic adds `//Design:classic` (16 characters) after the colour, and the 1979 colour name can be longer or shorter than the shared builder's: the shared builder is told how many
    // characters are still to come, so its Ref (with the first-touch part last, 8 Dec 2026) is already cut for the final room and needs no second cut here.
    const classic = ysDesign1979(state) === 'classic';
    const reserve = classic ? 16 + ysColour1979(state).length - base.ysColour(state).length : 0;
    const out = base.buildCustomText(state, search, reserve);
    const key = base.YS_FIELDS.details;
    out[key] = out[key].replace(/(\/\/Colour:)[^/]*/i, `$1${ysColour1979(state)}`);
    if (classic) {
      // `Design:classic` follows the colour. The shared builder fills the 200 characters with the source Ref; the Ref gives way (the longest line without it is 199).
      const parts = out[key].split('//'), at = parts.findIndex(part => /^Colour:/i.test(part));
      parts.splice(at + 1, 0, 'Design:classic');
      const refAt = parts.findIndex(part => /^Ref:/i.test(part)), ref = refAt >= 0 ? parts.splice(refAt, 1)[0] : '';
      let details = parts.join('//');
      if (details.length > L1979.details) throw Error('PRINT_DETAILS_TOO_LONG');
      const room = L1979.details - details.length - '//Ref:'.length;
      if (ref && room >= 6) details += '//Ref:' + ref.slice(4, 4 + room);
      out[key] = details;
    }
    return out;
  };
  const mailPreview1979 = state => ({...base.mailPreview(state), colour: ysColour1979(state), ...(ysDesign1979(state) === 'classic' ? {design: 'classic'} : {})});
  const spotFromPreview1979 = preview => {
    const spot = base.spotFromPreview(preview);
    if (!spot) return null;
    const design = preview?.design === 'classic' ? 'classic' : undefined;
    return {...spot, design, colour: design ? resolveClassicColour1979(preview?.colour) : resolveColour1979(preview?.colour)};
  };
  const coordParts = (lat, lon) => {
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) return ['', ''];
    const r5 = v => Number(Number(v).toFixed(5));
    return [`${r5(lat).toFixed(4)}° N`, `${r5(lon).toFixed(4)}° E`];
  };
  const oldPhotoBlocked = state => state.cover === 'blocked';
  const recActive = state => oldPhotoBlocked(state) && !!state.rec;
  const readyToAdd = state => readyToCheck(state) && state.cover === 'ok';
  const noCoverHtml = (german, link) => T().noCover(label => `<a href="${escape(link)}" data-ys-1928-link>${escape(label)}</a>`);
  const toLink1928 = (german, state) => `${german ? profile.page1928.de : profile.page1928.en}#${spotFragment(state)}`;
  const cardHtml = (german, side, link, price) => {
    const r = T().recommend, kind = side === 'east' ? r.east : r.hole, hint = Number.isFinite(price) ? r.from(german ? deMoney(price) : euro(price)) : '';
    return `<p class="ys-rec-head"><strong>${escape(kind.head)}</strong></p><p class="ys-rec-line">${escape(kind.line)}</p><p class="ys-rec-go"><a class="ys-rec-button" href="${escape(link)}" data-ys-to1928>${escape(r.button)}</a>${hint ? `<span class="ys-rec-price">${escape(hint)}</span>` : ''}</p>`;
  };
  const CROSS_SVG = (() => {
    const r = RING * PHOTO.w / GROUND_W, g = r * 0.35, L = r * 0.75, x = PHOTO.w / 2, y = PHOTO.h / 2;
    const arms = [[x - L, y, x - g, y], [x + g, y, x + L, y], [x, y - L, x, y - g], [x, y + g, x, y + L]].map(a => a.map(v => v.toFixed(2)));
    const draw = (stroke, w) => arms.map(([x1, y1, x2, y2]) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${w}"/>`).join('');
    return `<svg class="ys-ring" viewBox="0 0 ${PHOTO.w} ${PHOTO.h}" aria-hidden="true">${draw('#141414', 4.4)}${draw('#FAF7EE', 2.4)}</svg>`;
  })();
  const captionFor = (state, live) => {
    const t = T(), verb = verbOf(isGerman());
    if (live && state.rec) return t.captionRec(verb);
    if (live && ysLayout(state) === '1928-only') return t.captionOnly;
    if (ysDigital(state)) return live ? t.captionDigital(verb) : 'Example file. Search an address to see your home, then add your own words.';
    if (ysMounted(state)) {
      const label = isGerman()
        ? (state.format === 'framed' ? 'Gerahmter Druck' : 'Leinwanddruck')
        : formatLabel[state.format];
      return label + ' · ' + ysSize(state);
    }
    return live ? t.captionPoster(ysSize(state), verb) : 'Example poster, SIZE. Search an address to see your home, then add your own words.'.replace('SIZE', ysSize(state));
  };
  // Local copy of base.wireMailA that sends mailPreview1979(state) (V4 colour key) while leaving street-configurator.js untouched.
  function wireMail1979(host, state, api, {assetId = base.MAIL_ASSET_1979, ready = () => true} = {}) {
    const $ = name => host.querySelector(`[data-ys="${name}"]`), form = $('mail');
    if (!form) return null;
    const letterBox = () => form.dataset.letter === '1', words = () => base.MAIL_LETTER_TEXT[base.mailLocale() === 'de' ? 'de' : 'en'];
    const paint = (kind, text = '', which = 'picture') => {
      const status = $('mailstatus'); status.textContent = text; status.dataset.kind = kind || '';
      const busy = kind === 'busy', sent = kind === 'ok';
      if (letterBox()) {   // "picture + letter" box (data/mail-letter.json): two buttons, only the pressed one says "Sending…"
        const t = words(); $('mailgo').disabled = busy; $('mailletter').disabled = busy;
        $('mailgo').textContent = busy && which === 'picture' ? t.sending : t.picture; $('mailletter').textContent = busy && which === 'letter' ? t.sending : t.letter;
        return;
      }
      $('mailgo').disabled = busy; $('mailgo').textContent = busy ? 'Sending…' : (sent ? 'Send again' : 'Send me the picture');
    };
    form.addEventListener('focusin', () => { if (!state.mailStartedAt || Date.now() - Date.parse(state.mailStartedAt) > 12 * 3600e3) state.mailStartedAt = new Date().toISOString(); });
    // `letter` true = the first button of the picture + letter box; the picture only (the form's own submit, Enter in the email field) stays exactly what it was.
    async function send(letter = false) {
      if (!ready() || $('mailgo').disabled) return;
      const email = $('mailemail').value.trim(), german = base.mailLocale() === 'de', lb = letterBox();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { paint('error', lb ? words().badEmail : 'Please enter a valid email address.'); $('mailemail').focus(); return; }
      const q = new URLSearchParams(location.search), which = letter ? 'letter' : 'picture';
      if (letter) api.track?.('mailletter-try');
      paint('busy', lb ? words().sending : 'Sending…', which);
      const startedAt = state.mailStartedAt || new Date(Date.now() - 5000).toISOString();
      const shown = letter ? String($('mailconsenttext')?.textContent || '').replace(/\s+/g, ' ').trim() : '';
      try {
        const response = await fetch(base.MAIL_ENDPOINT, {method: 'POST', mode: 'cors', credentials: 'omit', headers: {'content-type': 'application/json'}, body: JSON.stringify(base.mailRequest({
          remind: false, letter, shown, assetId, email, preview: mailPreview1979(state), pagePath: location.pathname, locale: base.mailLocale(), firstSrc: base.currentFirstSrc(),
          utm: {source: q.get('utm_source') || '', medium: q.get('utm_medium') || '', campaign: q.get('utm_campaign') || '', content: q.get('utm_content') || '', term: q.get('utm_term') || ''},
          website: host.querySelector('[data-ys="mailhp"]').value, startedAt, submittedAt: new Date().toISOString(),
          idempotencyKey: `ys-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`}))});
        const answer = await response.json().catch(() => ({}));
        if (response.ok) { paint('ok', letter ? base.mailMessage(200, answer.marketing, false, true, german) : base.mailMessage(200, '', false), which); api.track?.('mailsend'); if (letter && answer.marketing !== 'failed') api.track?.('mailletter-ok'); }
        else paint('error', letter ? base.mailMessage(response.status, '', false, true, german) : base.mailMessage(response.status, '', false), which);
      } catch (e) { paint('error', letter ? base.mailMessage(0, '', false, true, german) : base.mailMessage(0, '', false), which); }
    }
    base.wireMailPress(form, {picture: () => send(), letter: () => send(true)});
    return {paint, send};
  }

  function mountConfigurator(host, state, api) {
    api.flowTeardown?.();   // the phone flow (design2.js) put the stage and the option rows into its own wrapper: take them apart before the slots are written again
    api.homesCleanup?.(); api.cleanup1979?.(); api.copyRow?.dispose(); api.copyRow = null;
    if (state.homesCount) state.homesCount = 0;
    if (!['digital', 'framed', 'canvas'].includes(state.format) || !api[state.format]) state.format = 'poster';
    const L = YS_LIMITS, de = isGerman();
    // The design row follows data/classic-1979.json (api.sw, filled in after the first paint). A design in the state (link, preview mail) while the answer says off falls back to Atlas; before the answer is in (api.sw.known) the wish is kept.
    const dropDesign = () => { if (state.design === 'classic' && api.sw?.known === true && api.sw?.classic1979 !== true) { state.design = undefined; state.colour = resolveColour1979(state.colour); return true; } return false; };
    dropDesign();
    const currentPrice = s => api.variantPrice ? api.variantPrice(s) : ysMounted(s) ? null : ysPrice(s);
    const priceLabel = amount => Number.isFinite(amount) ? euro(amount) : 'Currently unavailable';
    const showPrice = (el, amount) => { if (el) el.innerHTML = api.priceHtml ? api.priceHtml(amount, state) : euro(amount); };
    const hasQuickFormats = api.variants && api.digital && Number.isFinite(api.digitalPrice);
    const visual = host.querySelector('[data-ys-slot="visual"]'), formSlot = host.querySelector('[data-ys-slot="form"]');
    // The phone flow of the 1928 page (9 Dec 2026), on this page since the 10 Dec 2026 candidate: on a phone, plain 1979 page and the gate (storefront-element.js ysFlowOn): the poster is pinned, four tabs sit under it.
    // The markup below is the same on every page; the tab bar and the address row are added next to the stage afterwards. Nothing shows before an address is picked.
    const flow = (() => { try { return matchMedia('(max-width:740px)').matches && api.flowKind === '1979' && api.flowOn === true; } catch (e) { return false; } })();
    host.toggleAttribute('data-ys-flow', flow);
    if (flow) host.dataset.ysKind = '1979';
    const lbl79 = de ? 'MAI 1979' : 'MAY 1979', sub79 = de ? 'LUFTBILD' : 'AERIAL';
    const lblTd = de ? 'HEUTE' : 'TODAY', subTd = de ? 'GLEICHER MASSSTAB' : 'SAME SCALE';
    const classicOn = () => ysDesign1979(state) === 'classic';
    const optionImage = (colour, layout, classic = false) => {
      const url = new URL(`./assets/options-1979/${classic ? 'classic-' : ''}${colour}-${layout}${de ? '-de' : ''}.jpg`, import.meta.url);
      if (de && layout === 'then-now' && !classic) url.searchParams.set('v', '1979-scale-20261202');
      return url.href;
    };
    const sampleUrl = () => (classicOn() ? optionImage(ysColour1979(state), ysLayout(state), true) : !de && ysColour1979(state) === DEFAULT_COLOUR && ysLayout(state) === 'then-now'
      ? api.sample
      : optionImage(ysColour1979(state), ysLayout(state)));
    visual.innerHTML = `<style>${ZOOM_1979_CSS}</style><div class="ys-visual ys-visual-1979">
      <button type="button" class="ys-hzoom" data-ys-zoom aria-label="${escape(T().zoom)}" title="${escape(T().zoom)}">${ZOOM_ICON}</button>
      <div class="ys-stage" data-ys-v4="1">
        <div class="ys-sheet ys-sheet-v4" data-ys="sheet" ${state.lat ? '' : 'hidden'}>
          <div class="ys-photo ys-photo-1928" data-ys="photo-1928">
            <img class="ys-1928" alt="${escape(T().altOld)}" decoding="async">
            ${CROSS_SVG}
            <span class="ys-wm" aria-hidden="true"></span>
            <span class="ys-status" data-ys="status" role="status"></span>
            <span class="ys-rec-tag" data-ys="rectag" aria-hidden="true" hidden></span>
            <span class="ys-rec-band" data-ys="recband" hidden></span>
          </div>
          <div class="ys-photo ys-photo-today" data-ys="photo-today">
            <img class="ys-todayimg" alt="Aerial photograph of the same spot today, same ground and scale, with a cross on the same spot" decoding="async">
            ${CROSS_SVG}
            <span class="ys-wm" aria-hidden="true"></span>
            <span class="ys-status" data-ys="status-today" role="status" hidden></span>
          </div>
          <svg class="ys-type ys-type-v4" viewBox="0 0 ${GRID.w} ${GRID.h}" role="group" aria-label="Text on the print">
            <g class="ys-v4-spine">
              <text class="ys-v4-yr" x="118" y="294">19</text>
              <text class="ys-v4-yr" x="118" y="452">79</text>
              <rect class="ys-v4-bar" x="124" y="492" width="76" height="5"/>
              <line class="ys-v4-axis ys-v4-axis-top" x1="132" y1="518" x2="132" y2="594"/>
              <line class="ys-v4-axis ys-v4-axis-mid" x1="132" y1="622" x2="132" y2="970"/>
              <line class="ys-v4-axis ys-v4-axis-low" x1="132" y1="998" x2="132" y2="1732"/>
              <line class="ys-v4-axis ys-v4-axis-only" x1="132" y1="622" x2="132" y2="1732"/>
              <rect class="ys-v4-dot-79" x="126" y="602" width="12" height="12"/>
              <text class="ys-cap ys-cap-1928" x="154" y="616">${lbl79}</text>
              <text class="ys-v4-sub" x="154" y="648">${sub79}</text>
              <g class="ys-v4-today-mark">
                <rect class="ys-v4-dot-td" x="126" y="978" width="12" height="12"/>
                <text class="ys-cap ys-cap-today" x="154" y="992">${lblTd}</text>
                <text class="ys-v4-sub" x="154" y="1024">${subTd}</text>
              </g>
            </g>
            <text class="ys-pcoords ys-pcoords-n" data-ys="pcoords" x="124" y="${TX.coordN}"></text>
            <text class="ys-pcoords ys-pcoords-e" data-ys="pcoords-e" x="124" y="${TX.coordE}"></text>
            <line class="ys-v4-trule" x1="408" y1="1806" x2="1680" y2="1806"/>
            <text class="ys-ptitle" data-ys="ptitle" x="408" y="${TX.title}"></text>
            <text class="ys-parea" data-ys="parea" x="408" y="${TX.area}"></text>
            <text class="ys-pline" data-ys="pline" x="408" y="${TX.line}"></text>
          </svg>
          <svg class="ys-type ys-type-classic" viewBox="0 0 ${GRID.w} ${GRID.h}" role="group" aria-label="Text on the print" aria-hidden="true">
            <text class="ys-cap ys-cap-c79" data-ys="ccap79" x="${CLASSIC.tx.cx + CLASSIC.tx.track79 / 2}" y="${CLASSIC.tx.cap}">1979</text>
            <text class="ys-cap ys-cap-ctd" data-ys="ccaptoday" x="${CLASSIC.tx.cx + CLASSIC.tx.trackToday / 2}" y="${CLASSIC.tx.capToday}">${de ? 'HEUTE' : 'TODAY'}</text>
            <text class="ys-ptitle" data-ys="cptitle" x="${CLASSIC.tx.cx}" y="${CLASSIC.tx.title}"></text>
            <text class="ys-parea" data-ys="cparea" x="${CLASSIC.tx.cx}" y="${CLASSIC.tx.area}"></text>
            <text class="ys-pcoords" data-ys="cpcoords" x="${CLASSIC.tx.cx}" y="${CLASSIC.tx.coords}"></text>
            <text class="ys-pline" data-ys="cpline" x="${CLASSIC.tx.cx}" y="${CLASSIC.tx.line}"></text>
          </svg>
          <button type="button" class="ys-words-tag ys-words-tag-v4" data-ys="wordstag" hidden><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M11.3 1.9a1.5 1.5 0 0 1 2.1 0l.7.7a1.5 1.5 0 0 1 0 2.1L5.6 13.2 2 14l.8-3.6z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg><span>Your words</span></button>
        </div>
        <div class="ys-sheet ys-sample ys-sample-v4" data-ys="example" ${state.lat ? 'hidden' : ''}><img src="${escape(sampleUrl())}" alt="${escape(T().sampleAlt)}"><span class="ys-words-tag ys-words-tag-v4" aria-hidden="true"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M11.3 1.9a1.5 1.5 0 0 1 2.1 0l.7.7a1.5 1.5 0 0 1 0 2.1L5.6 13.2 2 14l.8-3.6z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg><span>Sunday walks · since 1979</span></span></div>
      </div>
      <button type="button" class="ys-edit-text" data-ys="edittext" ${state.lat && !recActive(state) ? '' : 'hidden'}>${EDIT_TEXT_HTML}</button>
      <p class="ys-caption" data-ys="caption">${escape(captionFor(state, !!state.lat))}</p>
      <div class="ys-nocover" data-ys="nocover" role="status" aria-live="polite" hidden></div>
      <div class="ys-quick${hasQuickFormats ? ' ys-quick-with-formats' : ''}" data-ys="quick" ${state.lat ? '' : 'hidden'}>
        ${hasQuickFormats ? `<div class="ys-quick-formats" role="group" aria-label="Choose your format">
          <button type="button" data-ys-quick-format="digital" aria-pressed="${ysDigital(state)}"><strong>Digital file</strong><small>JPG + PDF</small></button>
          <button type="button" data-ys-quick-format="print" aria-pressed="${!ysDigital(state)}"><strong>Physical print</strong><small><span data-ys="quickprintkind"></span><span data-ys="quickprintsize"></span></small></button>
        </div>
        <p class="ys-quick-delivery" data-ys="quickdelivery"></p>` : ''}
        <button type="button" class="primary" data-ys-quickadd disabled>Add to cart</button>
        <p class="ys-quick-spec"><span data-ys="quickspec">Personalised print</span><span class="ys-quick-sep"> · </span><button type="button" class="ys-link" data-ys-jump>Change size, paper or text</button></p>
        ${base.trustHtml(true, 'ys-trust-compact')}
      </div>
      ${base.mailBoxHtml({hidden: true, remind: false, year: '1979', german: de, letter: api.sw?.letter === true})}
    </div>`;
    if (flow) { visual.querySelector('.ys-stage').insertAdjacentHTML('afterend', flowTabsHtml(FLOW_TABS, state.tab || 'colour')); visual.querySelector('.ys-visual').insertAdjacentHTML('afterbegin', FLOW_ADDR_HTML); visual.querySelector('[data-ys="mail"]')?.insertAdjacentHTML('afterbegin', MAIL_OPENER_HTML); }
    const searchHtml = `<div class="ys-form ys-searchform">
      ${base.searchCountHtml?.(api.searchCount, '1979', base.mailLocale?.() === 'de') ?? ''}
      <label class="ys-label ys-find" for="ys-q">${escape(T().find)}</label>
      <div class="ys-search"><input id="ys-q" data-ys="q" type="search" autocomplete="off" autocorrect="off" autocapitalize="words" spellcheck="false" enterkeyhint="search" maxlength="${L.address}" placeholder="e.g. Kurfürstendamm" value="${escape(state.query || '')}"><button type="button" class="outline" data-ys="go">Search</button></div>
      <p class="ys-note ys-note-hint" data-ys="searchnote" role="status">${SEARCH_HINT_HTML}</p>
      ${base.addressListNoticeHtml?.(api.addressListGerman ?? isGerman()) ?? ''}
      <div class="ys-resultswrap"><ul class="ys-results" data-ys="results" role="listbox" aria-label="Matching places" hidden></ul></div>
      ${placeChipsShown(de) ? `<div class="ys-places" data-ys="places" role="group" aria-labelledby="ys-places-l"><p class="ys-places-l" id="ys-places-l">${escape(T().places)}</p><div class="ys-places-row">${PLACES_1979.map((p, i) => p.chip ? `<button type="button" class="ys-place" data-ys-place="${i}">${escape(de && p.de ? p.de : p.name)}</button>` : '').join('')}</div></div>` : ''}
    </div>`;
    const optionsHtml = `<div class="ys-form ys-optform">
      <div class="ys-fields" data-ys="fields" ${state.lat ? '' : 'hidden'}>
        <div class="ys-row"><label>Title on the print<input data-ys="title" maxlength="${L.title}" autocapitalize="characters" value="${escape(state.title || '')}"></label><label>Area line<input data-ys="area" maxlength="${L.area}" value="${escape(state.area || '')}"></label></div>
        <label>Your words on the print (optional)<input data-ys="line" maxlength="${L.line}" value="${escape(state.line || '')}"></label>
        <p class="ys-hint" data-ys="linehint">Leave it empty for no text on the print.</p>
        <p class="ys-hint">The house number is never printed.</p>
      </div>
      <div class="ys-format ys-format-top" data-ys="format" ${api.digital || api.framed || api.canvas ? '' : 'hidden'}>
        <span class="ys-label" id="ys-format-l">What you get</span>
        <div class="ys-sizes ys-formats" role="radiogroup" aria-labelledby="ys-format-l">${[['poster', 'Poster', true], ['framed', 'Framed', api.framed], ['canvas', 'Canvas', api.canvas], ['digital', 'Digital file', api.digital]].filter(([, , available]) => available).map(([key, label]) => `<button type="button" role="radio" class="ys-size" data-ys-format="${key}" aria-checked="${(state.format || 'poster') === key}"><span>${label}</span></button>`).join('')}</div>
      </div>
      <div class="ys-choice-row" data-ys="layoutrow" role="group" aria-label="Layout"><span class="ys-label">Layout</span><div class="ys-layouts" role="radiogroup" aria-label="Layout">${Object.keys(PRINT_OPTIONS_1979.layouts).map(key => `<button type="button" role="radio" data-ys-layout="${key}" aria-checked="${key === ysLayout(state)}"><img class="ys-layout-thumb" data-ys-thumb="${key}" src="${optionImage(classicOn() ? 'sepia' : 'mist', key, classicOn())}" alt="">${escape(layoutLabel(key))}</button>`).join('')}</div></div>
      <div class="ys-choice-row ys-design-row" data-ys="designrow" role="group" aria-label="${escape(D().label)}" ${api.sw?.classic1979 === true ? '' : 'hidden'}><span class="ys-label">${escape(D().label)}</span><div class="ys-layouts ys-designs" role="radiogroup" aria-label="${escape(D().label)}">${['atlas', 'classic'].map(key => `<button type="button" role="radio" data-ys-design="${key}" aria-checked="${key === ysDesign1979(state)}">${escape(D()[key])}</button>`).join('')}</div></div>
      <p class="ys-hint ys-design-hint" data-ys="designhint" ${api.sw?.classic1979 === true ? '' : 'hidden'}>${escape(D().hint)}</p>
      <div class="ys-choice-row" data-ys="colourrow" role="group" aria-label="Colour"><span class="ys-label">Colour <small data-ys="colourname">${escape(optionNames(state).colour)}</small></span>${[['atlas', PRINT_OPTIONS_1979.themes], ['classic', classicOptions.themes]].map(([design, themes]) => `<div class="ys-swatches${design === 'classic' ? '' : ' ys-swatches-1979'}" data-ys-swatches="${design}" role="radiogroup" aria-label="Colour" ${design === ysDesign1979(state) ? '' : 'hidden'}>${Object.entries(themes).map(([key, t]) => `<button type="button" role="radio" data-ys-colour="${key}" title="${escape(t.name)}" aria-label="${escape(t.name)}" aria-checked="${design === ysDesign1979(state) && key === ysColour1979(state)}" style="--swatch:rgb(${(design === 'classic' ? t.mid : t.main).join(',')});--paper:rgb(${t.bg.join(',')})${design === 'atlas' ? `;--accent:rgb(${t.accent.join(',')})` : ''}"><span aria-hidden="true"></span></button>`).join('')}</div>`).join('')}</div>
      <details class="ys-options" data-ys="options" ${state.optionsOpen ? 'open' : ''} ${api.variants && !ysDigital(state) ? '' : 'hidden'}>
        <summary><span class="ys-options-t">Size and paper</span><span class="ys-options-v" data-ys="optsummary"></span></summary>
        <div class="ys-options-body">
          <div class="ys-variant" data-ys="variant" ${api.variants && !ysDigital(state) ? '' : 'hidden'}>
            <span class="ys-label" id="ys-size-l">Size</span>
            <div class="ys-sizes" role="radiogroup" aria-labelledby="ys-size-l">${YS_SIZES.map(z => `<button type="button" role="radio" class="ys-size" data-ys-size="${escape(z)}" aria-checked="${z === ysSize(state)}">${escape(z)}<small data-ys-sizeprice="${escape(z)}"></small></button>`).join('')}</div>
            <div data-ys="framechoices" hidden><span class="ys-label" id="ys-frame-l">Frame</span>
              <div class="ys-frames" role="radiogroup" aria-labelledby="ys-frame-l">${YS_FRAMES.map((name, i) => `<button type="button" role="radio" class="ys-frame" data-ys-frame="${name}" aria-checked="${ysFrame(state) === name}"><span class="ys-frame-dot" style="--frame-colour:${['#242522', '#efeee9', '#b78961'][i]}"></span><span>${name}</span></button>`).join('')}</div>
            </div>
            <label class="ys-label" for="ys-paper" data-ys="paperlabel">Paper</label>
            <select id="ys-paper" data-ys="paper">${YS_PAPERS.map(p => `<option value="${escape(p.name)}" ${p.name === ysPaper(state).name ? 'selected' : ''}>${escape(ysPaperLabel(p, isGerman()))}</option>`).join('')}</select>
            <p class="ys-hint" data-ys="papernote"></p>
          </div>
        </div>
      </details>
    </div>`;
    const searchSlot = host.querySelector('[data-ys-slot="search"]');
    if (searchSlot) { searchSlot.innerHTML = searchHtml; formSlot.innerHTML = optionsHtml; } else formSlot.innerHTML = searchHtml + optionsHtml;
    const $ = name => host.querySelector(`[data-ys="${name}"]`);
    const quickFormats = [...host.querySelectorAll('[data-ys-quick-format]')];
    const optSummary = text => { $('optsummary').textContent = text; };
    $('options').addEventListener('toggle', () => { state.optionsOpen = $('options').open; });
    function paintVariant() { paintVariantCore(); api.copyRow?.labels(); api.copyRow?.paint(); }   // "Same address again" chosen: the add buttons say 2 and carry the price of both
    function paintVariantCore() {
      if (!api.digital && ysDigital(state)) state.format = 'poster';
      const mounted = ysMounted(state), framed = state.format === 'framed', canvas = state.format === 'canvas';
      const kind = ysDigital(state) ? 'digital' : 'poster';
      const stage = host.querySelector('.ys-stage');
      if (flow) host.dataset.ysFmt = canvas ? 'canvas' : framed ? 'framed' : ysDigital(state) ? 'digital' : 'poster';   // the phone flow's Size panel hides what the chosen format has no use for (storefront.css)
      stage.dataset.format = mounted ? state.format : 'poster';
      const multiLine = host.querySelector('[data-ys-multi-line]'); if (multiLine) multiLine.hidden = mounted;   // the saving line under the add button is for posters and digital files only (10 Dec 2026)
      stage.dataset.frame = ysFrame(state);
      stage.style.setProperty('--frame-ratio', String(12 / (ysSize(state) === YS_SIZES[1] ? 450 : 300)));
      const picker = $('paper'), paperKind = framed ? 'framed' : 'poster';
      if (picker.dataset.kind !== paperKind) {
        picker.innerHTML = (framed ? YS_FRAMED_PAPERS : YS_PAPERS).map(p => `<option value="${escape(p.name)}">${escape(framed ? p.name : ysPaperLabel(p, isGerman()))}</option>`).join('');
        picker.dataset.kind = paperKind;
      }
      picker.value = ysPaper(state).name;
      picker.hidden = canvas;
      $('paperlabel').hidden = canvas;
      $('papernote').hidden = canvas;
      $('framechoices').hidden = !framed;
      host.querySelector('.ys-options-t').textContent = canvas ? 'Size' : framed ? 'Size, frame and paper' : 'Size and paper';
      if (mounted) $('options').open = true;
      host.querySelectorAll('[data-ys-frame]').forEach(b => b.setAttribute('aria-checked', String(b.dataset.ysFrame === ysFrame(state))));

      host.querySelectorAll('[data-ys-format]').forEach(b => b.setAttribute('aria-checked', String(b.dataset.ysFormat === (state.format || 'poster'))));
      const isMuseumPoster = !mounted && !ysDigital(state) && ysPaper(state).name === 'Museum-Quality Matte';
      if (hasQuickFormats) {
        quickFormats.forEach(button => button.setAttribute('aria-pressed', String((button.dataset.ysQuickFormat === 'digital') === ysDigital(state))));
        const physical = ysDigital(state) ? state.lastPrintFormat || 'poster' : state.format;
        $('quickprintkind').textContent = formatLabel[physical];
        $('quickprintsize').textContent = ysSize({...state, format: physical});
        $('quickdelivery').textContent = ysDigital(state) ? 'Sent by email within 24 hours' : (mounted || isMuseumPoster) ? 'Delivery in Germany in 5 to 8 working days' : 'Delivery in Germany in 3 to 5 working days';
      }
      $('options').hidden = (!api.variants && !mounted) || ysDigital(state);
      $('variant').hidden = $('options').hidden;
      const delivery = host.querySelector('.ys-buy .delivery'); if (delivery) delivery.textContent = mounted ? MOUNTED_DELIVERY : ysDigital(state) ? DIGITAL_DELIVERY : isMuseumPoster ? POSTER_DELIVERY_MUSEUM : POSTER_DELIVERY;
      const root = host.getRootNode().querySelectorAll ? host.getRootNode() : host;
      root.querySelectorAll('[data-ys-legal]').forEach(el => { el.hidden = el.dataset.ysLegal !== kind; });
      root.querySelectorAll('[data-ys-shipping]').forEach(el => { el.hidden = mounted || ysDigital(state); });
      root.querySelectorAll('[data-ys-mounted-delivery]').forEach(el => { el.hidden = !mounted; });
      root.querySelectorAll('[data-ys-mounted-christmas]').forEach(el => { el.hidden = !mounted || !mountedChristmasOpen(); });
      root.querySelectorAll('[data-ys-story]').forEach(el => { el.hidden = el.dataset.ysStory !== state.format; });
      const wallGallery = root.querySelector('.bw-acc-wall');
      if (wallGallery) wallGallery.hidden = !wallGallery.querySelector('.p12-real-print:not([hidden])');
      host.querySelector('[data-ys-jump]').textContent = ysDigital(state) ? 'Change format or text' : mounted ? 'Change options or text' : 'Change size, paper or text';
      if (ysDigital(state)) {
        if (!Number.isFinite(api.digitalPrice)) return;
        const label = euro(api.digitalPrice);
        optSummary(`Digital file · ${label}`);
        showPrice(host.querySelector('.product-title .price'), api.digitalPrice);
        const spec = host.querySelector('.ys-buy .spec'); if (spec) spec.textContent = DIGITAL_SPEC;
        const add = host.querySelector('[data-ys-add]'); if (add) add.textContent = `Add to cart · ${label}`;
        host.querySelector('[data-ys-quickadd]').textContent = `Add to cart · ${label}`;
        $('quickspec').textContent = 'Digital file · JPG + PDF';
        $('caption').textContent = captionFor(state, !!state.lat);
        return;
      }
      if (mounted) {
        const amount = currentPrice(state), label = priceLabel(amount), size = ysSize(state);
        const parts = [formatLabel[state.format], size, ...(framed ? [ysFrame(state) + ' frame', ysPaper(state).name + ' paper'] : [])];
        host.querySelectorAll('[data-ys-size]').forEach(b => b.setAttribute('aria-checked', String(b.dataset.ysSize === size)));
        host.querySelectorAll('[data-ys-sizeprice]').forEach(el => {
          el.textContent = priceLabel(currentPrice({...state, [state.format + 'Size']: el.dataset.ysSizeprice}));
        });
        $('papernote').textContent = ysPaper(state).note;
        optSummary([...parts.slice(1), label].join(' · '));
        const price = host.querySelector('.product-title .price');
        if (Number.isFinite(amount)) showPrice(price, amount);
        else if (price) price.textContent = label;
        const spec = host.querySelector('.ys-buy .spec');
        if (spec) spec.textContent = framed ? FRAMED_SPEC : CANVAS_SPEC;
        host.querySelectorAll('[data-ys-add],[data-ys-quickadd]').forEach(b => { b.textContent = 'Add to cart · ' + label; });
        $('quickspec').textContent = parts.join(' · ');
        $('caption').textContent = captionFor(state, !!state.lat);
        return;
      }
      if (!api.variants) { optSummary('Printed poster'); $('caption').textContent = captionFor(state, !!state.lat); return; }
      const paper = ysPaper(state), paperLabel = ysPaperLabel(paper, isGerman());
      host.querySelectorAll('[data-ys-size]').forEach(b => b.setAttribute('aria-checked', String(b.dataset.ysSize === ysSize(state))));
      host.querySelectorAll('[data-ys-sizeprice]').forEach(el => { el.textContent = euro(currentPrice({...state, size: el.dataset.ysSizeprice})); });
      $('papernote').textContent = paper.note;
      optSummary(`${ysSize(state)} · ${paperLabel} · ${euro(currentPrice(state))}`);
      showPrice(host.querySelector('.product-title .price'), currentPrice(state));
      const spec = host.querySelector('.ys-buy .spec'); if (spec) spec.textContent = `Personalised print · ${ysSize(state)} · ${paperLabel}`;
      const add = host.querySelector('[data-ys-add]'); if (add) add.textContent = `Add to cart · ${euro(currentPrice(state))}`;
      host.querySelector('[data-ys-quickadd]').textContent = `Add to cart · ${euro(currentPrice(state))}`;
      $('quickspec').textContent = `${ysSize(state)} · ${paperLabel}`;
      $('caption').textContent = captionFor(state, !!state.lat);
    }
    host.querySelectorAll('[data-ys-size]').forEach(b => b.addEventListener('click', () => { state[ysMounted(state) ? state.format + 'Size' : 'size'] = b.dataset.ysSize; paintVariant(); refreshButton(); }));
    function chooseFormat(format) {
      const previous = state.format || 'poster';
      if (format === previous || api.busy()) return;
      if (!ysDigital(state)) state.lastPrintFormat = previous;
      state.format = format;
      if (format !== 'poster') api.track?.(format);
      paintVariant();
      refreshButton();
    }
    host.querySelectorAll('[data-ys-format]').forEach(button => button.addEventListener('click', () => chooseFormat(button.dataset.ysFormat)));
    quickFormats.forEach(button => button.addEventListener('click', () => chooseFormat(button.dataset.ysQuickFormat === 'digital' ? 'digital' : state.lastPrintFormat || 'poster')));
    $('paper').addEventListener('change', e => { state[ysMounted(state) ? 'framedPaper' : 'paper'] = e.target.value; paintVariant(); refreshButton(); });
    host.querySelectorAll('[data-ys-frame]').forEach(b => b.addEventListener('click', () => { state.frame = b.dataset.ysFrame; paintVariant(); refreshButton(); }));
    queueMicrotask(paintVariant);
    api.cancelPhotos?.();
    const ptitle = $('ptitle'), parea = $('parea'), pcoordsN = $('pcoords'), pcoordsE = $('pcoords-e'), pline = $('pline');
    function paintWords() {
      ptitle.textContent = clean(state.title, L.title).toUpperCase().replaceAll('ẞ', 'SS');
      parea.textContent = clean(state.area, L.area);
      const [cn, ce] = coordParts(Number(state.lat), Number(state.lon));
      pcoordsN.textContent = cn;
      pcoordsE.textContent = ce;
      const line = clean(state.line, L.line);
      pline.textContent = line;
      const cl = name => $(name);
      cl('cptitle').textContent = ptitle.textContent; cl('cparea').textContent = parea.textContent;
      cl('cpcoords').textContent = base.coordsText(Number(state.lat), Number(state.lon)); cl('cpline').textContent = line;
      // 5 Dec 2026 (Yusuf: "Evet, kaldır"): an empty line prints nothing, no caption of our own (same as the 1928 page)
      $('wordstag').hidden = !!line;
      if (classicOn()) {   // the 1928 sheet: 118 (96 from 17 letters), shrinking in steps of 4 until it fits 1400 units
        const ctitle = cl('cptitle');
        let csize = base.titleSize(ctitle.textContent);
        ctitle.style.setProperty('--fs', csize);
        const cwidth = () => { try { return ctitle.getComputedTextLength(); } catch { return 0; } };
        while (csize > 48 && cwidth() > CLASSIC.photo.w) { csize -= 4; ctitle.style.setProperty('--fs', csize); }
        return;
      }
      let size = 98;
      ptitle.style.setProperty('--fs', size);
      const width = () => { try { return ptitle.getComputedTextLength(); } catch { return 0; } };
      while (size > 44 && width() > PHOTO.w) { size -= 2; ptitle.style.setProperty('--fs', size); }
    }
    const rawPhotos = new Map();
    function paintPhoto(layer) {
      const data = rawPhotos.get(layer); if (!data) return;
      const slot = $(layer === 'archive' ? 'photo-1928' : 'photo-today');
      let canvas = slot.querySelector('canvas'); if (!canvas) { canvas = document.createElement('canvas'); canvas.setAttribute('aria-hidden', 'true'); slot.querySelector('img').after(canvas); }
      canvas.width = data.width; canvas.height = data.height;
      canvas.getContext('2d').putImageData(new ImageData(gradePixels(data.data, themeOf(state), layer === 'archive'), data.width, data.height), 0, 0);
    }
    function capturePhoto(layer) {
      const img = $(layer === 'archive' ? 'photo-1928' : 'photo-today').querySelector('img'), c = document.createElement('canvas');
      c.width = img.naturalWidth; c.height = img.naturalHeight; const ctx = c.getContext('2d'); ctx.drawImage(img, 0, 0);
      rawPhotos.set(layer, ctx.getImageData(0, 0, c.width, c.height)); paintPhoto(layer);
    }
    // The small label over the old photo: 1979 (MAY 1979 on Atlas); the recommendation card shows a 1928 picture there, so it says 1928.
    function paintOldCap() {
      const v4 = host.querySelector('.ys-cap-1928'), c79 = $('ccap79');
      if (v4) v4.textContent = state.rec ? '1928' : lbl79;
      if (c79) c79.textContent = state.rec ? '1928' : '1979';
    }
    function paintOptions() {
      const only = ysLayout(state) === '1928-only', ck = ysColour1979(state), t = themeOf(state), sheet = $('sheet'), classic = classicOn(), design = ysDesign1979(state);
      sheet.dataset.layout = ysLayout(state); sheet.dataset.colour = ck; sheet.dataset.design = design;
      sheet.classList.toggle('ys-sheet-v4', !classic);
      for (const key of ['bg', 'main', 'ink', 'grey', 'key', 'accent']) if (t[key]) sheet.style.setProperty('--print-' + key, `rgb(${t[key].join(',')})`);
      if (t.titleRule) { sheet.style.setProperty('--print-trule', `rgb(${t.titleRule.join(',')})`); sheet.style.setProperty('--print-trule-w', String(t.titleRuleW)); }
      host.querySelectorAll('.ys-words-tag').forEach(tag => tag.classList.toggle('ys-words-tag-v4', !classic));
      $('example')?.classList.toggle('ys-sample-v4', !classic);
      host.querySelectorAll('[data-ys-design]').forEach(b => b.setAttribute('aria-checked', String(b.dataset.ysDesign === design)));
      host.querySelectorAll('[data-ys-swatches]').forEach(group => { group.hidden = group.dataset.ysSwatches !== design; });
      host.querySelectorAll('[data-ys-thumb]').forEach(img => { img.src = optionImage(classic ? 'sepia' : 'mist', img.dataset.ysThumb, classic); });
      const cap79 = $('ccap79'), capToday = $('ccaptoday');
      cap79.setAttribute('y', only ? CLASSIC.tx.capOnly : CLASSIC.tx.cap); capToday.style.display = only ? 'none' : '';
      host.querySelectorAll('[data-ys-layout]').forEach(b => b.setAttribute('aria-checked', String(b.dataset.ysLayout === ysLayout(state))));
      host.querySelectorAll('[data-ys-colour]').forEach(b => b.setAttribute('aria-checked', String(b.dataset.ysColour === ck)));
      $('colourname').textContent = optionNames(state).colour;
      $('photo-today').hidden = only;
      const cross = $('photo-1928').querySelector('.ys-ring');
      cross.setAttribute('viewBox', classic ? (only ? '0 -423 1400 1592' : '0 0 1400 746') : only ? '0 -402 1272 1564' : `0 0 ${PHOTO.w} ${PHOTO.h}`);
      for (const layer of rawPhotos.keys()) paintPhoto(layer);
      $('caption').textContent = captionFor(state, !!state.lat);
      paintOldCap();
      if (state.lat) paintWords();
      if (!state.lat) { const exImg = $('example')?.querySelector('img'); if (exImg) exImg.src = sampleUrl(); }
    }
    host.querySelectorAll('[data-ys-layout]').forEach(b => b.addEventListener('click', () => { if (state.layout === b.dataset.ysLayout) return; state.layout = b.dataset.ysLayout; api.track?.('layout-' + state.layout); paintOptions(); if (state.lat) showPoint(true); }));
    host.querySelectorAll('[data-ys-colour]').forEach(button => button.addEventListener('click', () => {
      if (state.colour === button.dataset.ysColour) return;
      state.colour = button.dataset.ysColour;
      api.track?.('colour-' + state.colour);
      paintOptions();
      paintAddFile();
    }));
    // Design row (7 Dec 2026): Atlas (default) or Classic (like 1928). The photos are loaded again, because the two sheets cut different ground boxes (1272 : 760 against 1400 : 746).
    host.querySelectorAll('[data-ys-design]').forEach(button => button.addEventListener('click', () => {
      const next = button.dataset.ysDesign === 'classic' ? 'classic' : 'atlas';
      if (ysDesign1979(state) === next || api.sw?.classic1979 !== true) return;
      state.design = next === 'classic' ? 'classic' : undefined;
      state.colour = ysColour1979(state);
      api.track?.('design-' + next);
      paintOptions(); paintAddFile();
      if (state.lat) showPoint(true);
    }));
    queueMicrotask(paintOptions);
    let fontsReady = null;
    const ensureFonts = () => {
      if (!fontsReady) fontsReady = (document.fonts?.load ? Promise.all([["400 98px 'Wobby'", 'SPANDAUER DAMM'], ["700 164px 'Wobby'", '1979'], ["400 38px 'Space Grotesk'", 'Berlin'], ["500 40px 'Space Grotesk'", 'Berlin'], ["600 23px 'IBM Plex Mono'", 'MAY 1979 TODAY'], ["400 22px 'IBM Plex Mono'", '52.5208° N 13.2957° E'],
        ...(classicOn() ? [["400 118px 'DM Serif Display'", 'SPANDAUER DAMM'], ["600 28px 'Space Grotesk'", '1979 TODAY HEUTE'], ["400 30px 'IBM Plex Mono'", '52.5208° N, 13.2957° E']] : [])]
        .map(([face, text]) => document.fonts.load(face, text))).catch(() => []) : Promise.resolve([])).then(() => { if (host.isConnected && state.lat) paintWords(); });
      return fontsReady;
    };
    const status = $('status'), statusToday = $('status-today'), results = $('results'), note = $('searchnote'), input = $('q'), nocover = $('nocover');
    const setNote = (text, choose = false) => { if (text) note.textContent = text; else note.innerHTML = SEARCH_HINT_HTML; note.classList.toggle('ys-choose', !!text && choose); note.classList.toggle('ys-note-hint', !text); };
    const setStatus = text => { status.textContent = text; status.hidden = !text; };
    const setStatusToday = text => { statusToday.textContent = text; statusToday.hidden = !text; };
    const paintCover = () => {
      const blocked = oldPhotoBlocked(state), loading = state.cover === 'loading' && !!state.lat, failed = state.cover === 'error';
      nocover.hidden = !(blocked || failed || loading);
      nocover.dataset.state = state.cover || '';
      nocover.dataset.rec = state.rec ? state.rec.side : '';
      nocover.classList.toggle('is-blocked', (blocked && !state.rec) || failed);
      nocover.classList.toggle('ys-recommend', blocked && !!state.rec);
      const html = blocked && state.rec ? cardHtml(de, state.rec.side, toLink1928(de, state), api.price1928) : blocked ? noCoverHtml(de, de ? profile.page1928.de : profile.page1928.en)
        : failed ? escape(T().errorBlock) : loading ? escape(T().checking) : null;
      if (html !== null && nocover._html !== html) { nocover._html = html; nocover.innerHTML = html; }
      paintRec();
    };
    const paintRec = () => {
      const on = recActive(state), r = T().recommend;
      $('sheet').toggleAttribute('data-rec', on);
      const band = $('recband'), tag = $('rectag');
      if (on && band.textContent !== r.band) band.textContent = r.band;
      if (on && tag.textContent !== r.tag) tag.textContent = r.tag;
      band.hidden = tag.hidden = !on;
      $('layoutrow').hidden = on;
      $('fields').toggleAttribute('data-rec', on);
      const edit = $('edittext'); if (edit) edit.hidden = on || !state.lat;
    };
    const refreshButton = () => {
      const ready = readyToCheck(state), off = !ready || api.busy() || state.cover !== 'ok' || (ysMounted(state) && !Number.isFinite(currentPrice(state)));
      const b = host.getRootNode().querySelector?.('[data-ys-add]'); if (b) b.disabled = off;
      host.querySelector('[data-ys-quickadd]').disabled = off; $('quick').hidden = !state.lat;
      const why = host.getRootNode().querySelector?.('[data-ys-why]');
      if (why) why.textContent = recActive(state) ? '' : !ready ? (!state.lat ? (results.hidden ? 'Search for your address to continue.' : 'Tap one of the places under the search box.') : 'Fill in the title and area lines to continue.')
        : state.cover === 'blocked' ? T().whyBlocked : state.cover === 'error' ? T().whyError : state.cover === 'loading' ? T().whyChecking : '';
      paintCover();
      paintMailBox(); paintAddFile();
      api.refreshBuyBar?.();
      api.copyRow?.paint();
    };
    api.refresh = refreshButton;
    // "One more copy" (19 Dec 2026): the row under the saving line, shown once both of my photos of THIS spot are in and the old photo is a real one (copyPreview and cover ok), poster only.
    let copyPreview = false;
    api.copyRow = mountCopyRow(host, {
      state, german: () => isGerman(), unit: () => currentPrice({...state, format: 'poster'}),
      gate: () => ({format: state.format || 'poster', homes: 1, lat: state.lat, previewShown: copyPreview && state.cover === 'ok', blank: false, paused: api.copyOk?.() === false, addFile: addFileWanted(state, api)}),
      track: step => api.track?.(step), busy: () => api.busy(), relabel: () => paintVariant(),
      start: () => { api.copyClicking = true; try { realAdd()?.click(); } finally { api.copyClicking = false; } },
    });
    const mailVisible = () => api.sw?.mail1979 === true && !!state.lat && state.cover === 'ok' && !recActive(state) && !ysMounted(state);
    function paintMailBox() {
      const box = $('mail'); if (!box) return;
      if (api.sw?.letter === true) base.mailLetterApply(box, {primary: false, year: '1979', german: base.mailLocale() === 'de'});   // data/mail-letter.json answered "on": the box drawn before the answer gets its two buttons (the typed address stays)
      const show = mailVisible(); box.hidden = !show;
      if (show && !api.mailboxSeen) { api.mailboxSeen = true; api.track?.('mailbox'); }
    }
    wireMail1979(host, state, api, {assetId: base.MAIL_ASSET_1979, ready: () => readyToCheck(state) && state.cover === 'ok'});
    function paintAddFile() {
      const form = (flow && host.querySelector('.bw-panel[data-panel="size"]')) || host.querySelector('.ys-optform');   // the phone flow: the box sits in the Size panel (design2.js moves a box that was written before the panel existed)
      if (state.addFile && state.addFileKey !== addFileKey(state)) state.addFile = false;
      base.syncAddFile(host, state, api, [{el: form, before: null}],
        () => !!state.lat && state.cover === 'ok' && !recActive(state), ysColour1979);
    }
    const paintDesignRow = () => {
      const on = api.sw?.classic1979 === true;
      $('designrow').hidden = !on; $('designhint').hidden = !on;
      if (dropDesign()) { paintOptions(); paintAddFile(); if (state.lat) showPoint(true); }
    };
    api.swPaint = () => { if (host.isConnected) { paintMailBox(); paintAddFile(); paintDesignRow(); } };
    const onOldPhoto = ({kind, share, alt}) => {
      state.cover = kind === 'ok' ? 'ok' : kind === 'error' ? 'error' : 'blocked';
      state.coverKind = kind; state.coverShare = share; state.seen = kind === 'ok';
      state.rec = state.cover === 'blocked' && alt ? {side: alt.side === 'east' ? 'east' : 'hole'} : null;
      paintOldCap();
      const img = $('photo-1928').querySelector('img'); if (img) img.alt = state.rec ? T().altRec : T().altOld;
      $('caption').textContent = captionFor(state, !!state.lat);
      api.track?.(kind === 'ok' ? 'seen' : kind === 'error' ? 'photoerror' : 'blank');
      refreshButton();
    };
    async function alternativeFrame(box) {
      const [sides, frame] = await Promise.all([loadSides().catch(() => null), loadFrame(box, {folder: '1928', noData: 'white'}).catch(() => null)]);
      if (!frame || frame.kind !== 'ok') return null;
      const side = sides ? classifySide(sides, state.lat, state.lon, utm33).side : 'other';
      return {frame, side, share: frame.share};
    }
    function showPoint(fresh) {
      if (!state.lat) return;
      $('sheet').hidden = false; $('example').hidden = true; $('fields').hidden = false;
      $('caption').textContent = captionFor(state, true);
      paintWords(); ensureFonts();
      api.cancelPhotos?.();
      copyPreview = false; api.copyRow?.paint();   // the row waits for this spot's photos
      const mine = state.token = (state.token || 0) + 1;
      const valid = () => state.token === mine && host.isConnected;
      const loaded = new Set(), only = ysLayout(state) === '1928-only', layers = only ? ['archive'] : ['archive', 'today'];
      rawPhotos.clear(); host.querySelectorAll('.ys-photo canvas').forEach(c => c.remove()); paintOptions();
      const key = [state.lat, state.lon, ysLayout(state), ysDesign1979(state)].join('|'), keep = state.cover === 'ok' && state.coverKey === key;
      if (!keep) { state.cover = 'loading'; state.coverKind = ''; state.coverShare = null; state.seen = false; state.rec = null; paintOldCap(); }
      state.coverKey = key;
      const both = layer => {
        if (!valid()) return;
        capturePhoto(layer); loaded.add(layer);
        if (loaded.size === layers.length && state.cover === 'ok') { api.track?.('preview'); copyPreview = true; api.copyRow?.paint(); }
      };
      const cancel = [loadOldPhoto({slot: $('photo-1928'), box: oldBox(state.lat, state.lon, only, ysDesign1979(state)), valid, track: step => api.track?.(step), status: setStatus,
        text: T().photo, result: onOldPhoto, loaded: () => both('archive'), alternative: () => alternativeFrame(oldBox(state.lat, state.lon, only, ysDesign1979(state)))})];
      if (!only) cancel.push(loadAerialPhoto({slot: $('photo-today'), url: urlToday1979(state.lat, state.lon, ysDesign1979(state)), layer: 'today', valid, track: step => api.track?.(step), status: setStatusToday, loaded: () => both('today')}));
      api.cancelPhotos = () => cancel.forEach(stop => stop());
      refreshButton();
      paintFlow();
    }
    // ---- Search: Photon first, Nominatim when Photon fails or finds nothing (one request per second, contact email). ----
    let timer = 0;
    api.ys1979Input = input;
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
      try { if (!rows.length && clean(api.ys1979Input.value, 80) === q) rows = await nominatim(q, signal); } catch (error) { throw error.name === 'AbortError' ? error : Object.assign(new Error('no answer'), {name: 'NoAnswer'}); }
      return rows;
    }
    function show(job, rows) {
      const seen = new Set();
      rows = rows.filter(r => inBerlin(r.lat, r.lon)).filter(r => { const key = [placeLines(r)[0], r.address?.suburb || r.address?.city_district || ''].join('|').toLowerCase(); return !seen.has(key) && seen.add(key); }).slice(0, 5);
      state.results = rows;
      results.innerHTML = rows.map((r, i) => { const [main, sub] = placeLines(r); return `<li role="option"><button type="button" class="ys-pick" data-ys-pick="${i}">${PIN}<span class="ys-pick-text"><strong>${escape(main)}</strong><small>${escape(sub)}</small></span><span class="ys-pick-go" aria-hidden="true">›</span></button></li>`; }).join('');
      results.hidden = rows.length === 0;
      setNote(rows.length ? 'Tap your place to put it on the poster:' : 'Nothing found in Berlin. Check the spelling, or try the street name with a house number.', rows.length > 0);
      if (!rows.length && !job.counted) { job.counted = true; api.track?.('noresult'); }
      refreshButton();
    }
    async function follow(job) {
      let rows;
      try { rows = await job.done; } catch (error) { if (error.name === 'NoAnswer' && api.ys1979Search === job && input.isConnected) setNote('The address search did not answer. Try again in a moment.'); return; }
      if (api.ys1979Search !== job || !input.isConnected || clean(input.value, 80) !== job.q) return;
      if (job.early && rows.length === job.early && results.querySelectorAll('[data-ys-pick]').length === job.early) return;
      show(job, rows);
      if (job.submitted && !job.addressListHandled) {
        const match = base.singleSubmittedAddress?.(job.q, state.results);
        if (match) {
          job.addressListHandled = true;
          base.submitAddressList(match, '1979');
        }
      }
    }
    async function search(q, submitted = false) {
      if (!input.isConnected) return;
      q = clean(q, 80);
      if (q.length < 3) { results.hidden = true; setNote(q ? 'Keep typing (at least 3 letters).' : ''); refreshButton(); return; }
      api.track?.('search');
      api.ys1979Search?.controller.abort();
      const job = api.ys1979Search = {q, submitted, controller: new AbortController()};
      const fixed = matchPlaces1979(q, de);
      job.done = fixed[0]?.exact ? Promise.resolve(fixed) : lookup(q, job.controller.signal).then(rows => [...fixed, ...rows], error => { if (error.name !== 'AbortError' && fixed.length) return fixed; throw error; });
      job.done.catch(() => {});
      if (fixed.length) { show(job, fixed); job.early = fixed.length; } else setNote('Searching…');
      await follow(job);
    }
    const schedule = () => { clearTimeout(timer); timer = setTimeout(() => search(input.value), 450); };
    input.addEventListener('input', () => { state.query = input.value; schedule(); });
    input.addEventListener('keydown', event => { if (event.key === 'Enter') { event.preventDefault(); clearTimeout(timer); search(input.value, true); } });
    $('go').addEventListener('click', () => { clearTimeout(timer); search(input.value, true); });
    function pickRow(r, trusted = false) {
      if (api.ys1979Search) api.ys1979Search.picked = true;
      if (trusted && !r.fixed && !api.ys1979Search?.addressListHandled) base.submitAddressList?.(r, '1979');
      Object.assign(state, {lat: Math.round(Number(r.lat) * 1e5) / 1e5, lon: Math.round(Number(r.lon) * 1e5) / 1e5, address: addressLabel(r), title: titleFrom(r), area: areaFrom(r), query: input.value});
      host.querySelector('[data-ys="title"]').value = state.title; host.querySelector('[data-ys="area"]').value = state.area;
      results.hidden = true; setNote(''); if (flow) { host.dataset.ysAddr = ''; $('addrbtn')?.setAttribute('aria-expanded', 'false'); } showPoint(true); api.track?.('pick');
      showSheet();
    }
    results.addEventListener('click', event => {
      const pick = event.target.closest('[data-ys-pick]'); if (!pick) return;
      const r = state.results?.[Number(pick.dataset.ysPick)]; if (!r) return;
      if (r.fixed) api.track?.('place-list');
      pickRow(r, event.isTrusted);
    });
    $('places')?.addEventListener('click', event => {
      const chip = event.target.closest('[data-ys-place]'); if (!chip) return;
      const place = PLACES_1979[Number(chip.dataset.ysPlace)]; if (!place) return;
      clearTimeout(timer); api.ys1979Search?.controller.abort(); api.ys1979Search = null;
      const r = placeRow(place, de); input.value = r.name;
      api.track?.('place-chip');
      pickRow(r);
    });
    function showSheet() {
      if (matchMedia('(pointer: coarse)').matches) input.blur();
      if (flow && flowScrollToPoster(host, $)) return;   // the phone flow: poster, tab bar and the open panel together (storefront.css pins the poster)
      const sheet = $('sheet'), root = host.getRootNode(), box = sheet.getBoundingClientRect(), field = input.getBoundingClientRect();
      const bar = selector => { const el = root.querySelector?.(selector), b = el?.getBoundingClientRect(); return b && b.height && b.bottom > 0 && b.top < innerHeight && /sticky|fixed/.test(getComputedStyle(el).position) ? b : null; };
      const top = Math.max(0, bar('.shopbar')?.bottom || 0), bottom = Math.min(innerHeight, bar('.buy-bar:not([hidden])')?.top || innerHeight);
      const stacked = box.left < field.right && box.right > field.left;
      const seen = Math.min(box.bottom, bottom) - Math.max(box.top, top);
      if (stacked ? box.top >= top && seen >= 0.8 * Math.min(box.height, bottom - top) : box.bottom >= 90 && box.top <= innerHeight - 90) return;
      sheet.style.scrollMarginTop = Math.round(top + 12) + 'px';
      sheet.scrollIntoView({behavior: 'smooth', block: 'start'});
    }
    const pending = api.ys1979Search;
    if (pending && !pending.picked && pending.q === clean(input.value, 80)) { setNote('Searching…'); follow(pending); }
    for (const name of ['photo-1928', 'photo-today']) {
      $(name).addEventListener('click', event => {
        if (!state.lat) return;
        const box = $(name).querySelector('img').getBoundingClientRect(); if (!box.width || !box.height) return;
        const [lat, lon] = movePoint1979(state.lat, state.lon, (event.clientX - box.left) / box.width, (event.clientY - box.top) / box.height, name === 'photo-1928' && ysLayout(state) === '1928-only', ysDesign1979(state));
        if (!inBerlin(lat, lon)) return;
        state.lat = lat; state.lon = lon; showPoint(false);
      });
    }
    const showPrintText = () => { const fields = $('fields'); for (let d = fields.closest('details'); d; d = d.parentElement?.closest('details')) d.open = true; fields.scrollIntoView({behavior: 'smooth', block: 'center'}); if (matchMedia('(min-width: 741px) and (hover: hover)').matches) $('line').focus({preventScroll: true}); };
    const stageEl = host.querySelector('.ys-visual-1979 .ys-stage'), visualEl = host.querySelector('.ys-visual-1979');
    const fine = () => globalThis.matchMedia?.('(hover: hover) and (pointer: fine)').matches;
    const shownSheet = () => (state.lat ? $('sheet') : $('example'));
    const shownPhoto = () => { const view = visualEl?.querySelector('.bw-ys-photo-view'); const img = view && !view.hidden ? view.querySelector('img') : null; return img && (img.currentSrc || img.src) ? img : null; };
    stageEl?.addEventListener('pointermove', event => {
      if (event.pointerType !== 'mouse' || !fine() || event.target.closest?.('.ys-hzoom')) { stageEl.classList.remove('ys-hz-on'); return; }
      const sheet = shownSheet(); if (!sheet || sheet.hidden) return;
      const stageBox = stageEl.getBoundingClientRect(), x = event.clientX - stageBox.left - sheet.offsetLeft, y = event.clientY - stageBox.top - sheet.offsetTop;
      if (x < 0 || y < 0 || x > sheet.offsetWidth || y > sheet.offsetHeight) { stageEl.classList.remove('ys-hz-on'); return; }
      sheet.style.transformOrigin = `${x}px ${y}px`; stageEl.classList.add('ys-hz-on');
    });
    stageEl?.addEventListener('pointerleave', () => stageEl.classList.remove('ys-hz-on'));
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
      dialog.innerHTML = `<style>${ZOOM_1979_CSS}</style><div class="ys-hv-pane"></div><button type="button" class="ys-hv-close" aria-label="${escape(t.close)}">×</button><p class="ys-hv-hint">${escape(t.zoomHint[fine() ? 0 : 1])}</p>`;
      let copy;
      if (photo) { copy = document.createElement('img'); copy.className = 'ys-hv-photo'; copy.alt = photo.alt || ''; copy.decoding = 'async'; copy.src = photo.currentSrc || photo.src; }
      else {
        copy = src.cloneNode(true);
        copy.hidden = false; copy.style.transform = ''; copy.style.transformOrigin = '';
        copy.querySelectorAll('.ys-status,[data-ys="wordstag"]').forEach(el => el.remove());
        copy.querySelectorAll('[data-ys]').forEach(el => el.removeAttribute('data-ys'));
        const from = src.querySelectorAll('canvas'), to = copy.querySelectorAll('canvas');
        to.forEach((c, i) => { try { c.width = from[i].width; c.height = from[i].height; c.getContext('2d').drawImage(from[i], 0, 0); } catch {} });
      }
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
      if (!state.lat && event.target.closest?.('[data-ys="example"]')) { openViewer(); return; }
      if (event.target.closest?.('.bw-ys-photo-view') && shownPhoto()) openViewer();
    });
    // The phone flow's tabs, address row and mail line (street-configurator.js wireFlow, the 1928 page's own code). It is registered before showPrintText's listeners below, which the Text tab opener then never lets through.
    const flowApi = flow ? wireFlow(host, state, api, {$, input, tabs: FLOW_TABS, first: 'colour'}) : null;
    const paintFlow = () => flowApi?.paint();
    $('wordstag').addEventListener('click', showPrintText);
    $('edittext').addEventListener('click', showPrintText);
    for (const name of ['title', 'area', 'line']) {
      host.querySelector(`[data-ys="${name}"]`).addEventListener('input', event => { state[name] = event.target.value; paintWords(); refreshButton(); });
    }
    const realAdd = () => host.getRootNode().querySelector?.('[data-ys-add]');
    host.addEventListener('click', event => {
      const t = event.target.closest?.('[data-ys-quickadd], [data-ys-add], [data-ys-jump]'); if (!t) return;
      if (t.matches('[data-ys-jump]')) { if (!$('options').hidden) { $('options').open = true; state.optionsOpen = true; } $('fields').scrollIntoView({behavior: 'smooth', block: 'start'}); return; }
      if (!readyToAdd(state) || api.busy()) { event.stopPropagation(); return; }
      if (!api.copyClicking && state.copyIntent) { state.copyIntent = null; paintVariant(); api.copyRow?.paint(); }   // a plain tap on Add to cart is a plain add
      api.track?.('addtap');
      if (t.matches('[data-ys-quickadd]')) realAdd()?.click();
    });
    const onCardClick = event => { if (event.composedPath().some(node => node?.matches?.('[data-ys-to1928]'))) api.track?.('ys79-to-1928'); };
    window.addEventListener('click', onCardClick, true);
    api.cleanup1979 = () => { window.removeEventListener('click', onCardClick, true); api.copyRow?.dispose(); };
    async function restorePreview(context) {
      const quiet = () => { api.track?.('restorefail'); api.restoreNote = 'I could not reopen your saved preview. The link may be older than 30 days, so search your address to start again.'; if (host.isConnected && !state.lat) setNote(api.restoreNote); };
      try {
        const spot = spotFromPreview1979(await context);
        if (!spot) return quiet();
        if (state.lat) return;
        Object.assign(state, {lat: spot.lat, lon: spot.lon, title: spot.title, area: spot.area, address: spot.address, query: spot.title, format: spot.format, layout: spot.layout, colour: spot.colour, design: api.sw?.classic1979 === true ? spot.design : undefined, size: spot.size || state.size, paper: spot.paper || state.paper});
        api.track?.('restored');
        if (!host.isConnected) { api.remount?.(); return; }
        $('title').value = state.title; $('area').value = state.area; input.value = state.query; $('paper').value = ysPaper(state).name;
        paintVariant(); showPoint(true); refreshButton();
      } catch (e) { quiet(); }
    }
    if (api.restoreNote && !state.lat) setNote(api.restoreNote);
    const emailedToken = !state.lat && !api.restoreDone ? base.takePreviewToken() : '';
    if (emailedToken) {
      api.restoreDone = true;
      restorePreview(fetch(base.CONTEXT_ENDPOINT + emailedToken, {method: 'GET', mode: 'cors', credentials: 'omit', cache: 'no-store', referrerPolicy: 'no-referrer'}).then(response => response.ok ? response.json() : null).then(data => { base.rememberFirstSrc(data?.preview?.firstSrc); return data?.preview; }));   // first-touch source of the visit that asked for the mail (8 Dec 2026)
    }
    if (state.lat) showPoint(false);
    refreshButton();
  }

  return Object.freeze({...base, PRINT_OPTIONS: PRINT_OPTIONS_1979, YS_PRODUCT_ID: profile.posterId, YS_DIGITAL_ID: profile.digitalId, YS_FRAMED_ID: profile.framedId, YS_CANVAS_ID: profile.canvasId,
    ysColour: ysColour1979, buildCustomText: buildCustomText1979, mailPreview: mailPreview1979, spotFromPreview: spotFromPreview1979, movePoint: movePoint1979, urlToday: urlToday1979,
    ysProductId, readyToAdd, recActive, optionNames, addFileKey, addFileWanted, mountConfigurator, oldBox, captionFor, EMPTY_LIMIT, profile, textFor, isGerman, classifySide, spotFragment, loadSides, PLACES_1979, placeChipsShown, PLACE_CHIP_LANGUAGES});
}
