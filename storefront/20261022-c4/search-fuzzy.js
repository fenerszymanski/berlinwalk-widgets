// A search with a typing mistake (26 Dec 2026, "Fernsehtrm" gave nothing, "Fernsehturm" gives nine). Only when the typed words have no exact
// hit, the nearest words that really stand in the catalogue are tried, in English and German. A word with hits of its own is never changed,
// words under four letters and numbers are never changed, real words for things the shop does not sell are never changed, and if nothing is near
// the page stays empty.
import {normaliseSearch, SEARCH_SYNONYMS} from './design2-catalog.js?v=bezirk15-270102-v1';

// Words the search adds to products by their kind (matchesSearch), so a typo in them is found too; written as they are shown.
const KIND_WORDS = 'poster posters print prints mug mugs cup cups Tasse Tassen Kaffeetasse Kaffeetassen Becher hoodie hoodies shirt shirts tshirt tshirts tote Beutel Stoffbeutel Jutebeutel Tragetasche Kapuzenpullover Kapuzenpulli Kalender calendar Zeitung newspaper Geschenk Geschenke Hochzeitsgeschenk Geburtstagsgeschenk Weihnachtsgeschenk Einzugsgeschenk gift gifts Karte map Baum tree Straße street Luftbild aerial Adresse address personalisiert personalised download Hochzeit wedding Einzug Geburtstag birthday Weihnachten christmas Rahmen framed'.split(' ');
const SHOWN = {tshirt: 'T-shirt', ubahn: 'U-Bahn'};
// Real words for things the shop does not have: a letter apart from a catalogue word, so they came back as mugs, squares or the TV Tower (26 Dec 2026).
const NOT_TYPOS = new Set('buch bucher buecher book books plate plates towel towels hose hosen hulle huelle skirt board boards gabel blume blumen'.split(' '));
// Other spellings of a word the shop uses, too far apart for the typing rule.
const ALSO = {hoody: 'hoodie', hoodys: 'hoodies'};
const UMLAUT = {a: 'ä', o: 'ö', u: 'ü', A: 'Ä', O: 'Ö', U: 'Ü'};
const STOP = new Set('mein meine meinen meinem dein deine deinen deinem zur zum fur fuer my your for the a an der die das und and mit with von of in im'.split(' '));

// Edit distance with swapped neighbours counted as one step; `limit` ends the work early.
export function editDistance(a, b, limit = 2) {
  if (Math.abs(a.length - b.length) > limit) return limit + 1;
  let before = [], last = Array.from({length: b.length + 1}, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let value = Math.min(last[j] + 1, row[j - 1] + 1, last[j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) value = Math.min(value, before[j - 2] + 1);
      row.push(value);
    }
    before = last; last = row;
  }
  return last[b.length];
}

// How far a catalogue word may be from the typed one. Short words are touchy (cake is not cafe, wine is not line).
function near(typed, word) {
  if (word.length < 4) return 0;
  const long = typed.length >= 8, d = editDistance(typed, word, long ? 2 : 1);
  if (d === 0) return 0;
  if (d === 1) {
    const swapped = typed.length === word.length && [...typed].sort().join('') === [...word].sort().join('');
    // Another first letter is taken only in long words (Vernsehturm) or as swapped neighbours: iphone is not phone.
    if (typed[0] !== word[0]) return typed.length >= 8 || swapped ? 1 : 0;
    return typed.length >= 5 || swapped || typed.length !== word.length ? 1 : 0;
  }
  return d === 2 && long && typed[0] === word[0] ? 2 : 0;
}

// normalised word -> {show: how the catalogue writes it, count}. Neighbouring words are also kept joined ("brandenburgertor").
function vocabulary(texts) {
  const words = new Map();
  const add = (key, show, joined = false) => {
    if (key.length < 4 || /\d/.test(key)) return;
    let known = words.get(key);
    if (!known) words.set(key, known = {show, joined, count: 1});
    else {known.count++; if (known.show === known.show.toLowerCase() && show !== show.toLowerCase()) known.show = show;}
    if (!known.umlaut && /[äöü]/i.test(show)) known.umlaut = show;
  };
  for (const text of texts) {
    const parts = String(text || '').split(/[^\p{L}\p{N}]+/u).filter(Boolean);
    parts.forEach((part, i) => {
      add(normaliseSearch(part), part);
      const next = parts[i + 1];
      if (next && part.length >= 3 && next.length >= 3 && !STOP.has(part.toLowerCase())) add(normaliseSearch(part + next), part + ' ' + next, true);
    });
  }
  return words;
}

const titled = word => SHOWN[word.toLowerCase()] || (word.length > 1 && word === word.toUpperCase() ? word[0] + word.slice(1).toLowerCase() : word);

// matches(product, query) is the store's own exact search. texts are the catalogue's words. Returns the corrected query or ''.
export function searchCorrection(query, products, {matches, texts}) {
  const found = q => products.some(p => matches(p, q));
  const typed = String(query || '').trim();
  if (!typed || typed.length > 100 || found(typed)) return '';
  const tokens = typed.split(/\s+/);
  if (tokens.length > 6) return '';
  const words = vocabulary([...texts, ...SEARCH_SYNONYMS.flat(), ...KIND_WORDS]);
  // First only words without any hit are changed. If they all have one and still no product carries them together, a half word
  // ("Victory colum") may be completed: whole catalogue words are never touched.
  return attempt(tokens, words, found, token => found(token)) || (tokens.length > 1 ? attempt(tokens, words, found, (token, key) => words.has(key) || key.length < 4) : '');
}

function attempt(tokens, words, found, keep) {
  const options = [];
  let changed = false;
  for (const token of tokens) {
    const key = normaliseSearch(token).replace(/^([a-z]) /, '$1');   // "t-shirt", "U-Bahn"
    const parts = key.split(' ');
    if (!key || parts.every(part => STOP.has(part)) || keep(token, key)) {options.push([token]); continue;}
    // Tuerme, Spaeti, Koeln: the written-out umlaut.
    const plain = key.replace(/([aou])e/g, '$1');
    if (plain !== key && found(plain)) {
      // Shown with its umlaut: "Baer" reads Bär, not bar.
      options.push([words.get(plain)?.umlaut || token.replace(/([aou])e/gi, (_, vowel) => UMLAUT[vowel])]); changed = true; continue;
    }
    if (ALSO[key] && found(ALSO[key])) {options.push([titled(words.get(ALSO[key])?.show || ALSO[key])]); changed = true; continue;}
    if (NOT_TYPOS.has(key)) return '';
    if (parts.length > 1 || key.length < 4 || /\d/.test(key)) return '';
    const candidates = [];
    for (const [word, entry] of words) {
      const distance = entry.joined && word === key ? 0.5 : entry.joined && key.length < 8 ? 0 : near(key, word);
      if (!distance) continue;
      let shared = 0; while (shared < word.length && word[shared] === key[shared]) shared++;
      candidates.push({word, distance: distance + (entry.joined && distance >= 1 ? 0.25 : 0), shared, count: entry.count, show: entry.show});
    }
    candidates.sort((a, b) => a.distance - b.distance || b.shared - a.shared || (b.word.at(-1) === key.at(-1)) - (a.word.at(-1) === key.at(-1)) || b.count - a.count || a.word.localeCompare(b.word));
    const usable = [];
    for (const candidate of candidates.slice(0, 12)) {
      if (found(candidate.show)) usable.push(titled(candidate.show));
      if (usable.length === 3) break;
    }
    if (!usable.length) return '';
    options.push(usable); changed = true;
  }
  if (!changed) return '';
  // The best word of each; other near words are tried when the best ones never stand on one product together.
  let tries = [{words: [], rank: 0}];
  for (const list of options) tries = tries.flatMap(t => list.map((word, rank) => ({words: [...t.words, word], rank: t.rank + rank}))).sort((a, b) => a.rank - b.rank).slice(0, 12);
  return tries.map(t => t.words.join(' ')).find(found) || '';
}

// A street or an address typed into the store search (1 Jan 2027). Of 54 different searches in December about 30 were one, and the page said "No results
// found" although the store prints such places. Only used when the catalogue has no hit. It reads the shape of the words, not a street register:
// a street word (Straße, Str., Weg, Platz, Allee, Damm, Ufer ...), a house number behind a name, or a Berlin postcode beside a name.
const GOODS = new Set('poster posters print prints druck drucke hoodie hoodies shirt shirts tshirt tshirts tasse tassen mug mugs cup cups becher beutel tote tasche bag bags kalender calendar postkarte postkarten postcard postcards guide guides audio sticker aufkleber magnet magnete rahmen frame framed gerahmt leinwand canvas gutschein voucher iphone'.split(' '));
const NOT_A_STREET = new Set('berlin kreuzberg linie line bus tram gleis platform groesse grosse size set teil part edition serie series nummer number nr tag day jahr year'.split(' '));
export function isAddressSearch(query) {
  const words = normaliseSearch(query).split(' ').filter(Boolean), q = words.join(' ');
  if (!/[a-z]{3}/.test(q) || words.some(w => GOODS.has(w)) || /\bt shirts?\b/.test(q)) return false;
  // "Nymphenburger Straße", "corinthstr", "Hernnhuter Weg", also with a slip in the ending ("rüdigerstrassr"); the street word alone is no address.
  if (/[a-z0-9] ?(?:str|stras{1,2}[a-z]?|weg|platz|allee|damm|ufer|chaussee|promenade)(?: |$)/.test(q)) return true;
  if (/^(?:\d+ )?(?:strasse|platz|allee|ufer) (?:der|des|am|vor) [a-z0-9]/.test(q)) return true;
  if (words.length > 1 && words.some(w => /^1[0-4]\d{3}$/.test(w))) return true;
  const unit = /^(?:x|cm|mm|m|km|min|uhr|eur|euro|euros|jahre|years|stuck|prozent|percent|\d+x\d+)$/;
  return words.some((w, i) => i > 0 && /^[1-9]\d{0,2}[a-z]?$/.test(w) && /^[a-z]{4,}$/.test(words[i - 1]) && !NOT_A_STREET.has(words[i - 1]) && !unit.test(words[i + 1] || ''));
}

// A district or a neighbourhood typed into the store search (2 Jan 2027). Of nine different words the visitors of the shop ads typed, eight were one ("Pankow T-Shirt",
// "T-Shirt Heiligensee"), and most of them found nothing although the list's own district filter had the shirts. The twelve districts with their 97 official
// neighbourhoods (Ortsteile, Amt für Statistik Berlin-Brandenburg); after the bar a few names people use that are not official but lie in one district only.
const DISTRICTS = {
  mitte: ['Mitte', 'Mitte, Moabit, Hansaviertel, Tiergarten, Wedding, Gesundbrunnen', 'Scheunenviertel, Nikolaiviertel, Sprengelkiez, Soldiner Kiez'],
  'friedrichshain-kreuzberg': ['Friedrichshain-Kreuzberg', 'Friedrichshain, Kreuzberg', 'Bergmannkiez, Graefekiez, Wrangelkiez, Samariterkiez'],
  pankow: ['Pankow', 'Prenzlauer Berg, Weißensee, Blankenburg, Heinersdorf, Karow, Stadtrandsiedlung Malchow, Pankow, Blankenfelde, Buch, Französisch Buchholz, Niederschönhausen, Rosenthal, Wilhelmsruh',
    'Prenzlberg=Prenzlauer Berg, Kollwitzkiez, Helmholtzkiez, Bötzowkiez, Bötzowviertel, Winskiez, Winsviertel'],
  'charlottenburg-wilmersdorf': ['Charlottenburg-Wilmersdorf', 'Charlottenburg, Wilmersdorf, Schmargendorf, Grunewald, Westend, Charlottenburg-Nord, Halensee', ''],
  spandau: ['Spandau', 'Spandau, Haselhorst, Siemensstadt, Staaken, Gatow, Kladow, Hakenfelde, Falkenhagener Feld, Wilhelmstadt', ''],
  'steglitz-zehlendorf': ['Steglitz-Zehlendorf', 'Steglitz, Lichterfelde, Lankwitz, Zehlendorf, Dahlem, Nikolassee, Wannsee, Schlachtensee', ''],
  'tempelhof-schoeneberg': ['Tempelhof-Schöneberg', 'Schöneberg, Friedenau, Tempelhof, Mariendorf, Marienfelde, Lichtenrade', 'Bayerisches Viertel, Akazienkiez'],
  neukoelln: ['Neukölln', 'Neukölln, Britz, Buckow, Rudow, Gropiusstadt', 'Rixdorf, Reuterkiez, Schillerkiez'],
  'treptow-koepenick': ['Treptow-Köpenick', 'Alt-Treptow, Plänterwald, Baumschulenweg, Johannisthal, Niederschöneweide, Altglienicke, Adlershof, Bohnsdorf, Oberschöneweide, Köpenick, Friedrichshagen, Rahnsdorf, Grünau, Müggelheim, Schmöckwitz',
    'Treptow, Schöneweide'],
  'marzahn-hellersdorf': ['Marzahn-Hellersdorf', 'Marzahn, Biesdorf, Kaulsdorf, Mahlsdorf, Hellersdorf', ''],
  lichtenberg: ['Lichtenberg', 'Friedrichsfelde, Karlshorst, Lichtenberg, Falkenberg, Malchow, Wartenberg, Neu-Hohenschönhausen, Alt-Hohenschönhausen, Fennpfuhl, Rummelsburg', 'Hohenschönhausen'],
  reinickendorf: ['Reinickendorf', 'Reinickendorf, Tegel, Konradshöhe, Heiligensee, Frohnau, Hermsdorf, Waidmannslust, Lübars, Wittenau, Märkisches Viertel, Borsigwalde', '']
};
const plainName = name => normaliseSearch(name), writtenOut = name => normaliseSearch(name.replace(/[äöü]/gi, c => ({ä: 'ae', ö: 'oe', ü: 'ue'})[c.toLowerCase()]));
const PLACES = new Map(), PLACE_NAMES = [];
for (const [slug, [title, official, known]] of Object.entries(DISTRICTS)) {
  for (const entry of [title, ...official.split(', '), ...(known ? known.split(', ') : [])]) {
    const [typed, name = typed] = entry.split('='), place = {slug, district: title, name, whole: name === title};
    if (typed.length > 6) PLACE_NAMES.push(typed);   // words for the typing correction: short ones are too near to others (Blitz is not Britz, Karo is not Karow)
    for (const key of [plainName(typed), writtenOut(typed)]) for (const form of [key, key.replace(/ /g, '')]) if (!PLACES.has(form)) PLACES.set(form, place);
  }
}
const WEAR_WORDS = new Set('shirt shirts tshirt tshirts tee tees hoodie hoodies hoody hoodys pullover pulli sweatshirt sweatshirts sweater kapuzenpullover kapuzenpulli'.split(' '));
// Words around the place that say nothing about the product.
const AROUND = new Set('in im aus dem der die das von vom fur fuer mit mein meine meinen dein deine from for the a an my your berlin berliner bezirk ortsteil stadtteil kiez district neighbourhood neighborhood alt'.split(' '));
// Wedding is a district of Berlin and a party, Buch a neighbourhood and a book: only next to a garment are they surely the place.
const TWO_MEANINGS = new Set(['wedding', 'buch']);

// {slug, district, name, whole, rest} for the first place in the words, `rest` being what else was typed; null without a place.
export function placeInSearch(query) {
  const words = normaliseSearch(query).split(' ').filter(Boolean);
  if (!words.length || words.length > 8) return null;
  const wear = words.some(w => WEAR_WORDS.has(w)), goods = w => GOODS.has(w) || WEAR_WORDS.has(w) || w === 't' || AROUND.has(w);
  for (let size = Math.min(3, words.length); size; size--) for (let at = 0; at + size <= words.length; at++) {
    const typed = words.slice(at, at + size).join(' '), left = [...words.slice(0, at), ...words.slice(at + size)];
    let place = PLACES.get(typed);
    // "Pankower T-Shirt", but not "Spandauer Vorstadt" or "Rosenthaler Platz", which lie in other districts.
    if (!place && size === 1 && /er$/.test(typed) && left.every(goods) && typed !== 'bucher') place = PLACES.get(typed.slice(0, -2));
    if (!place || (TWO_MEANINGS.has(typed) && !wear)) continue;
    const rest = left.filter(w => !AROUND.has(w)).join(' ').replace(/\b(?:pullover|pulli|sweatshirts?|sweater)\b/, 'hoodie');
    // An address keeps its own answer (d2addressOffer).
    if (rest && isAddressSearch(query)) return null;
    return {...place, rest};
  }
  return null;
}
// The store's search with the places added. `matches(p, query)` is the plain search, `districtsOf(p)` gives the slugs of a product's label, `areasOf(p)` the neighbourhoods
// its design shows. matches() of the answer is for the correction of typing mistakes, so it has no last resort; find() never leaves a known place empty.
export function placeSearch({matches, districtsOf, areasOf = () => []}) {
  let last = {};
  const read = query => last.query === query ? last.place : (last = {query, place: placeInSearch(query)}).place;
  const fits = (p, place) => !place.rest || matches(p, place.rest);
  const exact = (p, query, place) => matches(p, query) || (!!place && (place.whole ? districtsOf(p).includes(place.slug) : areasOf(p).includes(place.name)) && fits(p, place));
  return {
    names: PLACE_NAMES,
    matches(p, query) {const place = read(query); return exact(p, query, place) || (!!place && districtsOf(p).includes(place.slug) && fits(p, place));},
    // {named: products named after the place, exact: all products that carry the words themselves, more: others of the district, place, missing: nothing carried the words}
    find(products, query) {
      const place = read(query), hit = products.filter(p => exact(p, query, place));
      if (!place) return {named: [], exact: hit, more: [], place: null, missing: false};
      const seen = new Set(hit), near = products.filter(p => !seen.has(p) && districtsOf(p).includes(place.slug));
      let more = near.filter(p => fits(p, place));
      if (!hit.length && !more.length) more = near;
      const word = ` ${plainName(place.name)} `, named = hit.filter(p => ` ${plainName(String(p.name || ''))} `.includes(word));
      return {named, exact: hit, more, place, missing: !hit.length && more.length > 0};
    }
  };
}

// The neighbourhood a clothing design or a mug shows where neither its name nor its place line says it, so that "Moabit T-Shirt" finds the Westhafen crane. Only real
// places a design draws or names; the district of each must stand in the product's label (tests/search-district.test.mjs).
const DESIGN_AREAS = {
  Moabit: 'berlin-auf-links-westhafen', Tiergarten: 'reichstag siegessaeule wohnung-mit-durchzug rainy-day-crayfish-2017',
  Kreuzberg: 'berlin-auf-links-kotti berlin-auf-links-gleisdreieck kotti oberbaumbruecke oberbaum-walk-home berlin-0317-oberbaumbruecke',
  Friedrichshain: 'berlin-auf-links-boxhagener-platz fundstuecke-vom-boxi oberbaumbruecke oberbaum-walk-home berlin-0317-oberbaumbruecke',
  'Prenzlauer Berg': 'mauerpark mauerpark-seite-b schoenhauser-allee berlin-0317-currywurst-for-two',
  Charlottenburg: 'berlin-uhr gedaechtniskirche searchlights-and-spires-1922', Westend: 'radio-tower-on-air-1926', Grunewald: 'teufelsberg berlin-auf-links-teufelsberg laptop-boar-2020',
  Haselhorst: 'juliusturm', Steglitz: 'bierpinsel berlin-bierpinsel', Zehlendorf: 'shoe-fox-2020', Nikolassee: 'strandbad-wannsee', Tegel: 'borsigtor'
};
const AREAS_OF = new Map();
for (const [area, designs] of Object.entries(DESIGN_AREAS)) for (const design of designs.split(' ')) AREAS_OF.set(design, [...(AREAS_OF.get(design) || []), area]);
export const designAreas = id => AREAS_OF.get(String(id || '').replace(/^(?:shirt|hoodie|tote|baby-tee|mug)-/, '').replace(/-(?:classic|premium|sf500)$/, '')) || [];
