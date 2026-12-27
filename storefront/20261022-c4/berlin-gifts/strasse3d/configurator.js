// Deine Straße in 3D / Your street in 3D: the store configurator, after the phone design Yusuf chose on 26 December 2026 (Kokpit K39).
// storefront-element.js (mountGift) hands it an empty element of the product page; everything is drawn into that element's shadow root.
// First screen: picture, title, price, address. The model, colours, words and the cart button come once an address is chosen.
import {COLOURS, FIELDS, FONTS, LIMITS, addressLine, badLetters, buildDetails, clean, fold, mapPoint, matchingStreets, searchStreets, splitQuery, streetLine} from './core.mjs?v=strasse3d-20261227-v1';
import {addressOf, createLoader, makeScene, ownHouse} from './scene.mjs?v=strasse3d-20261227-v1';
import {makeViewer, setLettering} from './viewer.mjs?v=strasse3d-20261227-v1';
import {createData} from '../zuhause/data.mjs?v=berlin-gifts-20261224-v1';

export const VERSION = 'strasse3d-20261227-v1';
const HERE = import.meta.url, KEY = 'bwStrasse3d';
// Real orders put through the print program; the pictures in bilder/ show exactly these files. A tap opens the same design in 3D. The first one opens from the big picture.
const EXAMPLES = [
  {street: 'Marzahner Promenade', number: '24', zip: '12679', label: 'Marzahn', file: 'marzahn', colour: 'orange', font: 'plain', de: ['Bester Ausblick der Stadt', 'Marzahn'], en: ['Best view in town', 'Marzahn']},
  {street: 'Spreeufer', number: '2', zip: '10178', label: 'Spreeufer', file: 'spree', colour: 'orange', font: 'hand', de: ['Zuhause an der Spree', 'für Lena & Tom'], en: ['Home on the Spree', 'for Lena & Tom']},
  {street: 'Planufer', number: '85', zip: '10967', label: 'Planufer', file: 'kanal', colour: 'red', font: 'hand', de: ['Unser Sommer am Kanal', 'Kreuzberg'], en: ['Our summer on the canal', 'Kreuzberg']},
  {street: 'Lowise-Reuter-Ring', number: '21', zip: '12359', label: 'Hufeisensiedlung', file: 'hufeisen', colour: 'red', font: 'plain', de: ['Hier bist du groß geworden', 'Britz, 1994'], en: ['This is where you grew up', 'Britz, 1994']},
  {street: 'Viktoria-Luise-Platz', number: '4', zip: '10777', label: 'Schöneberg', file: 'platz', colour: 'plum', font: 'classic', de: ['Unsere erste Wohnung', 'Mia & Jonas'], en: ['Our first flat', 'Mia & Jonas']},
  {street: 'Gethsemanestraße', number: '8', zip: '10437', label: 'Gethsemanestraße', file: 'kirche', colour: 'blue', font: 'hand', de: ['Willkommen zu Hause', 'Familie Berger'], en: ['Welcome home', 'The Berger family']},
], GALLERY = [2, 3, 1, 4, 5, 0];
const FAMILIES = {
  hand: [{name: 'SHand', weight: 300, thin: 0.056, all: 1}, {name: 'SGrund', weight: 300}],
  classic: [{name: 'SClassic', weight: 500, thin: 0.028, all: 0.45}, {name: 'SClassic', weight: 500}],
  plain: [{name: 'SPlain', weight: 400, thin: 0.044, all: 1}, {name: 'SPlain', weight: 400}],
};
const PATHS = {
  pin: '<path d="M12 21s6.5-6 6.5-11a6.5 6.5 0 0 0-13 0C5.5 15 12 21 12 21Z"/><circle cx="12" cy="10" r="2.3"/>', arrow: '<path d="M3 12h17M13 5l7 7-7 7"/>', plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>',
  rotate: '<path d="M20 10a8.3 8.3 0 1 0-1.8 7.6M20 4.5V10h-5.5"/>', corners: '<path d="M3.5 9V3.5H9M15 3.5h5.5V9M20.5 15v5.5H15M9 20.5H3.5V15"/>', tick: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  truck: '<path d="M2 5h12v12H2zM14 9h4l4 4v4h-8"/><circle cx="6.5" cy="18" r="2"/><circle cx="17.5" cy="18" r="2"/>',
};
const icon = name => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${PATHS[name]}</svg>`;
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const get = async (file, tries = 0) => {   // without these small files there is no page: a weak line gets five more tries
  try {
    const response = await fetch(new URL(file + '?v=' + VERSION, HERE), {referrerPolicy: 'no-referrer'});
    if (!response.ok) throw Error('DATA_' + response.status);
    return await response.json();
  } catch (error) {
    if (tries > 4) throw error;
    await new Promise(done => setTimeout(done, 600 * (tries + 1))); return get(file, tries + 1);
  }
};
const addresses = createData().addresses;
let faces = null;
const fonts = () => (faces ||= Promise.all([['SHand', 'PlaywriteDESAS', '100 400'], ['SGrund', 'PlaywriteDEGrund', '100 400'], ['SClassic', 'CormorantItalic', '300 700'], ['SPlain', 'Wobby-Thin', '400']].map(async ([name, file, weight]) => {
  const face = await new FontFace(name, `url(${new URL(`fonts/${file}.woff2`, HERE).href})`, {weight}).load();
  document.fonts.add(face);
})).catch(error => { faces = null; throw error; }));

let typed = '';   // Wix builds the shop element a second time some seconds after opening: half an address must survive that
export async function mountGift(host, {lang = 'en', bridge = null, data = null} = {}) {
  const ui = lang === 'de' ? 'de' : 'en', shadow = host.shadowRoot || host.attachShadow({mode: 'open'});
  const [t, products, letters, config] = await Promise.all([get(`texts.${ui}.json`), get('../products.json'), get('letters.json'), get('config.json')]);
  const product = products.strasse3d || {productId: '', choices: {}, defaultChoices: {}};
  const cells = createLoader({base: new URL(data || config.data, HERE).href});
  const money = n => new Intl.NumberFormat(ui === 'de' ? 'de-DE' : 'en-IE', {style: 'currency', currency: bridge?.currency() || 'EUR', minimumFractionDigits: Number.isInteger(n) ? 0 : 2}).format(n);
  shadow.innerHTML = `<link rel="stylesheet" href="${esc(new URL('strasse3d.css?v=' + VERSION, HERE).href)}"><main id="s3" lang="${ui}" style="visibility:hidden">
<section id="landing">
  <button type="button" class="photo" id="demo" aria-label="${esc(t.photo)}"><img alt="" src="${esc(new URL('cover.webp?v=' + VERSION, HERE).href)}" width="1044" height="900" fetchpriority="high"></button>
  <div class="intro">
    <h1>${esc(t.headline)}</h1>
    <p class="lead">${esc(t.lead)}</p>
    <p class="price"><strong data-price></strong><span>${esc(t.shipping)} · ${esc(t.vat)}</span></p>
    <form id="finder" novalidate autocomplete="off">
      <div class="search"><label for="q">${icon('pin')}<span class="sr">${esc(t.address)}</span></label><input id="q" type="search" autocapitalize="words" autocomplete="off" spellcheck="false" maxlength="80" enterkeyhint="search" placeholder="${esc(t.short)}" aria-describedby="hint"><button type="submit" class="go">${esc(t.go)}${icon('arrow')}</button></div>
      <p id="hint" role="status" hidden></p><div id="list"></div>
    </form>
  </div>
  <div class="examples" role="group" aria-label="${esc(t.examples)}">${GALLERY.map(i => { const e = EXAMPLES[i]; return `<button type="button" data-example="${i}"><img alt="" src="${esc(new URL(`bilder/${e.file}-${ui}.webp?v=${VERSION}`, HERE).href)}" width="640" height="640" loading="lazy" decoding="async"><span>${esc(e.label)}${icon('rotate')}</span></button>`; }).join('')}</div>
</section>
<section id="product" hidden>
  <div class="location">${icon('pin')}<strong id="place"></strong><span id="area"></span><button type="button" id="change" class="link">${esc(t.change)}</button></div>
  <div class="grid">
  <div class="stage"><canvas id="city" tabindex="0" role="img" aria-describedby="gesture"></canvas>
    <p id="busy" role="status"></p>
    <div class="modes"><button id="angle" type="button" aria-pressed="true">3D</button><button id="above" type="button" aria-pressed="false">${esc(t.above)}</button></div>
    <button id="closer" class="square" type="button" aria-pressed="false" aria-label="${esc(t.closer)}">${icon('corners')}</button>
    <button id="spin" type="button">${icon('rotate')}${esc(t.turn)}</button>
    <div class="zoom"><button id="zoomOut" class="square" type="button" aria-label="${esc(t.less)}">${icon('minus')}</button><button id="zoomIn" class="square" type="button" aria-label="${esc(t.more)}">${icon('plus')}</button></div>
    <span class="sr" id="gesture">${esc(t.gesture)}</span></div>
  <div class="editor">
    <div class="flex title-row"><h2 class="big" id="title" tabindex="-1">${esc(t.model)}</h2><span class="size">${esc(t.size)}</span></div>
    <p class="note" id="houseNote" hidden></p>
    <button type="button" class="flex mark" id="mark" role="switch" aria-checked="true"><span>${esc(t.mark)}</span><span class="toggle" aria-hidden="true"></span></button>
    <p class="other"><button type="button" class="link" id="other"></button><span id="otherNote" role="status"></span></p>
    <section class="inks"><div class="flex"><h2 id="colour"></h2><span id="colourName" aria-live="polite"></span></div>
      <div id="swatches" role="group" aria-labelledby="colour">${COLOURS.map((c, i) => `<button type="button" data-colour="${i}" style="--tone:${c[1]}" title="${esc(c[ui === 'de' ? 2 : 3])}" aria-label="${esc(c[ui === 'de' ? 2 : 3])}"><span>${icon('tick')}</span></button>`).join('')}</div>
      <p class="note" id="water" hidden>${esc(t.water)}</p></section>
    <section class="words"><h2>${esc(t.message)}</h2>
      <label><span class="sr">${esc(t.first)}</span><input id="line0" type="text" placeholder="${esc(t.firstExample)}" autocomplete="off" spellcheck="false" maxlength="${LIMITS.lines[0]}" enterkeyhint="next"></label>
      <label><span class="sr">${esc(t.second)}</span><input id="line1" type="text" placeholder="${esc(t.secondExample)}" autocomplete="off" spellcheck="false" maxlength="${LIMITS.lines[1]}" enterkeyhint="done"></label>
      <p class="note" id="wordNote" role="status"></p></section>
    <h2 id="fontTitle">${esc(t.style)}</h2>
    <div class="fonts" role="group" aria-labelledby="fontTitle">${FONTS.map(f => `<button type="button" data-font="${f}"><span aria-hidden="true">Aa</span>${esc(t[f])}</button>`).join('')}</div>
    <p class="price buy"><strong data-price></strong><span>${esc(t.shipping)} · ${esc(t.vat)}</span></p>
    <p class="note">${esc(t.check)}</p>
    <button type="button" class="primary" id="add"></button>
    <p class="after" role="status"><span id="after"></span> <a id="cart" hidden href="https://www.walkofberlin.com/${ui === 'de' ? 'de/' : ''}cart-page">${esc(t.viewCart)}</a></p>
    <p class="note" id="border" hidden>${esc(t.border)}</p>
    <p class="ship">${icon('truck')}${esc(t.onlyGermany)}</p>
  </div></div>
</section></main>`;
  const $ = id => shadow.getElementById(id), root = $('s3'), all = q => [...shadow.querySelectorAll(q)], sheet = shadow.querySelector('link');
  // The shop's bar stays at the top and gets lower on phones after some scrolling; the model sticks below it.
  let head = 0;
  const bar = host.getRootNode().querySelector?.('.surface .d2-bar');
  function syncHead() {
    const small = root.classList.contains('typing') && (visualViewport?.height || innerHeight) < innerHeight - 120;   // keyboard open: the room belongs to the model and the field
    if (bar) bar.style.visibility = small ? 'hidden' : '';
    head = bar && !small && getComputedStyle(bar).position === 'sticky' ? Math.ceil(bar.getBoundingClientRect().height) : 0;
    root.style.setProperty('--head', Math.max(head, visualViewport?.offsetTop || 0) + 'px');
  }
  if (bar) new ResizeObserver(syncHead).observe(bar);
  visualViewport?.addEventListener('scroll', syncHead);
  // On a phone the picture takes the room that the shop's header, the title, the price and the address box leave on the first screen. Set once before anything is
  // shown and again only when the width changes, so nothing jumps while the browser bars come and go.
  let wide = 0;
  function fit() {
    if (wide === innerWidth || !$('landing').offsetHeight) return;
    wide = innerWidth;
    const photo = $('demo'); photo.style.height = '';
    if (photo.offsetTop !== $('finder').offsetTop && photo.offsetWidth > innerWidth * 0.9) {
      const top = host.getBoundingClientRect().top + scrollY, need = shadow.querySelector('.search').getBoundingClientRect().bottom - photo.getBoundingClientRect().bottom, whole = photo.offsetHeight;
      photo.style.height = Math.round(Math.max(170, Math.min(whole, innerHeight - top - need - 14))) + 'px';
    }
  }
  addEventListener('resize', fit);
  sheet.onload = sheet.onerror = () => { fit(); root.style.visibility = ''; };
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), track = step => bridge?.track(step);
  const state = {screen: 'start', address: null, home: [0, 0], mark: true, colour: 0, font: 'hand', lines: ['', ''], example: 0, adding: false, message: '', picking: false, note: ''};
  let scene = null, tiles = null, own = [], ready = false, failed = false, run = 0, ink = null;
  const put = (id, value) => { if ($(id).textContent !== value) $(id).textContent = value; };
  const variant = () => (bridge?.variants() || []).find(v => Object.entries(product.defaultChoices || {}).every(([k, x]) => v.choices[k] === x)) || null;
  const bad = () => [...new Set(state.lines.flatMap(line => badLetters(line, letters)))];
  const viewer = makeViewer($('city'), {
    onPick: id => { if (state.picking) { if (id >= 0) choose(id); return true; } return false; },
    onView: v => { $('above').setAttribute('aria-pressed', v.above); $('angle').setAttribute('aria-pressed', !v.above); $('closer').setAttribute('aria-pressed', v.focus); $('zoomIn').disabled = v.most; $('zoomOut').disabled = v.least; },
  });

  function save() { try { const {address, home, mark, colour, font, lines, example} = state; sessionStorage.setItem(KEY, JSON.stringify({address, home, mark, colour, font, lines, example})); } catch (error) {} }

  function update() {
    const soon = !product.productId || config.open !== true, price = soon ? null : variant(), wet = !!scene?.water;
    all('[data-price]').forEach(node => { node.textContent = price ? money(price.price) : soon ? t.priceSoon : ''; node.hidden = !price && !soon; });
    if (wet && COLOURS[state.colour][0] === 'blue') state.colour = 0;
    const colour = COLOURS[state.colour], canMark = own.length > 0;
    $('mark').setAttribute('aria-checked', String(state.mark && canMark)); $('mark').disabled = ready && !canMark;
    $('other').parentElement.hidden = !ready || (!state.mark && canMark) || (!canMark && !scene.houses.length); put('other', state.picking ? t.pickStop : state.home[0] || state.home[1] ? t.backHome : canMark ? t.wrongHouse : t.otherHousePick); put('otherNote', state.note);
    $('houseNote').hidden = !(ready && !canMark); put('houseNote', t.noHouse);
    put('colour', state.mark && canMark ? t.colour : t.textColour); put('colourName', colour[ui === 'de' ? 2 : 3]); $('water').hidden = !wet;
    all('[data-colour]').forEach((b, i) => { b.hidden = wet && COLOURS[i][0] === 'blue'; b.setAttribute('aria-pressed', String(i === state.colour)); });
    all('[data-font]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.font === state.font)));
    const wrong = bad(); put('wordNote', wrong.length ? t.letters.replace('{chars}', wrong.join(' ')) : state.lines.some(l => l.trim()) ? '' : t.empty); $('wordNote').classList.toggle('bad', wrong.length > 0);
    $('busy').hidden = ready; if (failed) $('busy').innerHTML = `${esc(t.loadFailed)} <button type="button" class="link" id="retry">${esc(t.retry)}</button>`; else put('busy', t.loading);
    root.classList.toggle('picking', state.picking);
    put('add', soon ? t.soon : state.adding ? t.adding : price ? `${t.add} · ${money(price.price)}` : t.add);
    $('add').disabled = soon || state.adding || !ready || !price;
    put('after', state.message || (!soon && !price ? t.priceWait : ''));
    $('border').hidden = !(ready && scene.beyond);
    if (state.address) { put('place', streetLine(state.address)); put('area', state.address.area); $('city').setAttribute('aria-label', `${t.model}: ${streetLine(state.address)}, ${colour[ui === 'de' ? 2 : 3]}, ${state.lines.filter(Boolean).join(', ')}`); }
  }
  let inkFor = '';
  async function paint(fast = false) {
    const key = JSON.stringify([state.lines, state.font]);
    if (inkFor !== key) {
      inkFor = key;
      const wrong = bad(), lines = state.lines.map(line => [...line].filter(c => !wrong.includes(c)).join(''));
      try { await fonts(); } catch (error) {}
      if (inkFor !== key) return;
      ink = setLettering(document.createElement('canvas'), lines, state.font, FAMILIES);
    }
    viewer.set({hex: COLOURS[state.colour][1], mark: state.mark, letters: ink}, fast);
  }

  function show(screen, focus = true) {
    state.screen = screen; $('landing').hidden = screen !== 'start'; $('product').hidden = screen === 'start'; root.dataset.screen = screen; syncHead(); if (screen === 'start' && !root.style.visibility) fit();
    if (focus) { const top = host.getBoundingClientRect().top - head; if (top < 0 || screen !== 'start') scrollBy({top, behavior: 'auto'}); }
    update();
  }
  // The words and colours of an example belong to that example: another address starts with what the buyer had before.
  let mine = null;
  function leaveExample() {
    const e = EXAMPLES[state.example - 1]; if (!e) return;
    const back = mine || {lines: ['', ''], colour: 0, font: 'hand'};
    state.lines = state.lines.map((line, i) => line === e[ui][i] ? back.lines[i] : line);
    if (COLOURS[state.colour][0] === e.colour) state.colour = back.colour;
    if (state.font === e.font) state.font = back.font;
    mine = null;
  }
  async function open(address, {example = 0, home = [0, 0], focus = true} = {}) {
    if (!example) leaveExample();
    const id = ++run; Object.assign(state, {address, home, example, message: '', picking: false, note: ''}); $('cart').hidden = true;
    scene = null; ready = failed = false; own = []; viewer.clear(); $('q').value = streetLine(address); list([]); hint('');
    for (const i of [0, 1]) $('line' + i).value = state.lines[i];
    show('model', focus); save();
    try {
      const xy = address.xy, found = await cells(xy);
      if (id !== run) return;
      if (!found.length) throw Error('NO_DATA');
      tiles = found; own = ownHouse(found, [xy[0] + home[0], xy[1] + home[1]]) || [];
      scene = makeScene(found, xy); scene.beyond = scene.houses.some(h => cells.beyond(h.id));
      viewer.load(scene, new Set(own)); ready = true;
    } catch (error) { if (id !== run) return; failed = true; }
    update(); if (ready) paint();
  }
  function choose(body) {
    if (own.includes(body) && !(state.home[0] || state.home[1])) { state.picking = false; state.note = ''; return update(); }
    const at = addressOf(tiles, body, state.address.xy);
    if (!at) { state.note = t.noNumber; return update(); }
    state.home = [at[0] - state.address.xy[0], at[1] - state.address.xy[1]]; own = ownHouse(tiles, at) || [];
    Object.assign(state, {picking: false, mark: true, note: state.home[0] || state.home[1] ? t.otherHouse : ''}); changed();
    viewer.set({home: new Set(own), mark: true}); update();
  }
  function changed() { state.message = ''; $('cart').hidden = true; save(); }

  // ---- address search ----
  const hint = text => { put('hint', text); $('hint').hidden = !text; }, list = nodes => { $('list').replaceChildren(...nodes); shadow.querySelector('.examples').hidden = nodes.length > 0; };
  let searching = 0, timer, street = null, matches = [];
  async function look(value) {
    const id = ++searching, {q} = splitQuery(value);
    if (street && !value.startsWith(street.street)) street = null;
    if (q.length < 2) { matches = []; list([]); hint(t.typeAddress); return []; }
    hint(t.searching);
    try {
      const rows = (await addresses(q)).filter(row => !street || (row[0] === street.street && row[2] === street.area));
      if (id !== searching) return null;
      matches = searchStreets(rows, value);
      const first = matches[0] && fold(matches[0].street), numbered = !!first && q !== first && q.startsWith(first), streets = numbered ? [] : matchingStreets(rows, value), pick = streets.length > 0 && !streets.some(row => fold(row.street) === q);
      const item = (text, area, act) => { const b = document.createElement('button'); b.type = 'button'; b.innerHTML = `${esc(text)} <span>${esc(area)}</span>`; b.onclick = act; return b; };
      hint(pick ? t.pickStreet : !matches.length ? t.notFound : streets.length ? t.addNumber : t.pickOne);
      list(pick ? streets.slice(0, 6).map(row => item(row.street, row.area, () => { street = row; $('q').value = row.street + ' '; $('q').focus(); look($('q').value); }))
        : matches.slice(0, 6).map(m => item(streetLine(m), `${m.zip} ${m.area}`, () => { track('pick'); $('q').blur(); open(m); })));
      return pick ? [] : matches;
    } catch (error) { if (id === searching) { hint(t.searchFailed); list([]); } return []; }
  }
  $('q').oninput = () => { typed = $('q').value; clearTimeout(timer); timer = setTimeout(() => { track('search'); look($('q').value); }, 170); };
  $('finder').onsubmit = async ev => {
    ev.preventDefault(); clearTimeout(timer);
    const found = await look($('q').value), q = splitQuery($('q').value).q;
    if (!found) return;
    const exact = found.filter(m => fold(streetLine(m)) === q);   // only an exact, single address opens by itself
    if (exact.length === 1) { track('pick'); $('q').blur(); open(exact[0]); }
  };
  async function example(i) {
    const e = EXAMPLES[i];
    try {
      const rows = await addresses(fold(e.street)), all = searchStreets(rows, `${e.street} ${e.number}`, 40), m = all.find(r => r.zip === e.zip && r.number === e.number) || all.find(r => r.zip === e.zip) || all[0];
      if (!m) return;
      if (state.example) leaveExample();
      mine = {lines: [...state.lines], colour: state.colour, font: state.font};
      Object.assign(state, {lines: [...e[ui]], colour: COLOURS.findIndex(c => c[0] === e.colour), font: e.font, mark: true}); open(m, {example: i + 1});
    } catch (error) { hint(t.searchFailed); }
  }
  all('[data-example]').forEach(b => { b.onclick = () => example(Number(b.dataset.example)); });
  $('demo').onclick = () => example(0);
  $('change').onclick = () => { show('start'); if (matchMedia('(hover: hover) and (pointer: fine)').matches) { $('q').focus({preventScroll: true}); $('q').select(); } };   // on a phone the keyboard would cover the field and the examples

  // ---- controls ----
  for (const id of ['angle', 'above', 'closer']) $(id).onclick = () => viewer.action(id);
  $('spin').onclick = () => viewer.action('spin', Math.PI / 5); $('zoomIn').onclick = () => viewer.action('zoom', 1.25); $('zoomOut').onclick = () => viewer.action('zoom', 0.8);
  $('busy').onclick = ev => { if (ev.target.id === 'retry') open(state.address, {example: state.example, home: state.home, focus: false}); };
  $('mark').onclick = () => { state.mark = !state.mark; state.picking = false; changed(); update(); paint(); };
  $('other').onclick = () => {
    if (state.picking) { state.picking = false; state.note = ''; }
    else if (state.home[0] || state.home[1]) { state.home = [0, 0]; own = ownHouse(tiles, state.address.xy) || []; state.note = ''; changed(); viewer.set({home: new Set(own)}); }
    else { state.picking = true; state.note = t.pickHouse; shadow.querySelector('.stage').scrollIntoView({block: 'nearest', behavior: calm.matches ? 'auto' : 'smooth'}); }
    update();
  };
  all('[data-colour]').forEach((b, i) => { b.onclick = () => { state.colour = i; changed(); update(); paint(); }; });
  all('[data-font]').forEach(b => { b.onclick = () => { state.font = b.dataset.font; changed(); update(); paint(); }; });
  const inputs = [$('line0'), $('line1')];
  let settle = [], last = null, rising = 0, seen = 0, left = null, until = 0;
  function typing() {   // the keyboard leaves half a phone: the model gets smaller and stays above the field
    const on = inputs.includes(shadow.activeElement); root.classList.toggle('typing', on);
    if (!on) {   // the keyboard goes down, however slowly: the field must not end up behind the model, which is growing back
      if (last) { left = last; until = performance.now() + 2500; last = null; }
      if (!left || performance.now() > until) return;
      const field = left; syncHead(); settle.forEach(clearTimeout); settle = [80, 380, 700].map(ms => setTimeout(() => under(field, true), ms)); return;
    }
    syncHead();   // what is left of the page above the keyboard, less the shop's bar and the room the field and its label need
    root.style.setProperty('--room', Math.round((visualViewport?.height || innerHeight) - Math.max(0, head - (visualViewport?.offsetTop || 0)) - 132) + 'px');
    last = shadow.activeElement;   // Safari scrolls by itself while the keyboard comes up, so look again; later the page belongs to the buyer's finger
    const tall = Math.round(visualViewport?.height || innerHeight), moved = Math.abs(tall - seen) > 40; seen = tall;   // the keyboard is still coming up, however slowly
    if (moved || performance.now() < rising) { settle.forEach(clearTimeout); settle = [0, 140, 420, 900].map(ms => setTimeout(() => under(shadow.activeElement), ms)); }
  }
  function under(field, closed = false) {   // the field stands right below the model, never behind it
    if (closed === inputs.includes(shadow.activeElement)) return;
    const box = field.getBoundingClientRect(), stage = root.querySelector('.stage').getBoundingClientRect(); if (stage.right <= box.left) return;
    if (closed && box.top >= stage.bottom + 30 && box.bottom < innerHeight) return;   // after typing: only when the model covers it
    const off = box.top - stage.bottom - 40; if (Math.abs(off) > 4) scrollBy({top: off, behavior: 'instant'});
  }
  visualViewport?.addEventListener('resize', typing);
  let wait;
  inputs.forEach((field, i) => {
    field.oninput = () => { state.lines[i] = field.value; changed(); update(); clearTimeout(wait); wait = setTimeout(() => paint(true), 60); };
    field.onfocus = () => { rising = performance.now() + 900; viewer.action('words'); typing(); }; field.onblur = () => { setTimeout(() => { if (!inputs.includes(shadow.activeElement)) viewer.action('angle'); }, 90); state.lines[i] = clean(field.value, LIMITS.lines[i]); if (field.value !== state.lines[i]) field.value = state.lines[i]; update(); paint(); setTimeout(typing, 60); };
    field.onkeydown = ev => { if (ev.key === 'Enter' && !ev.isComposing) { ev.preventDefault(); if (i) field.blur(); else inputs[1].focus({preventScroll: true}); } };
  });

  function order() {
    const p = mapPoint(state.address.xy), canMark = own.length > 0;
    return {[FIELDS.address]: addressLine(state.address), [FIELDS.details]: buildDetails({lat: p.lat, lon: p.lon, colour: COLOURS[state.colour][0], mark: state.mark && canMark, home: state.home, font: state.font, lines: state.lines, lang: ui, ref: bridge?.ref() || ''})};
  }
  $('add').onclick = async () => {
    const chosen = variant();
    if (config.open !== true || state.adding || !ready || !product.productId || !bridge || !chosen) return;
    if (bad().length) { inputs[0].focus(); return; }
    state.adding = true; state.message = ''; track('add'); update();
    try {
      await bridge.request('add', {productId: product.productId, quantity: 1, customTextFields: order(), choices: {...(product.defaultChoices || {})}});
      state.message = t.added; $('cart').hidden = false; track('cart-ok'); bridge.added(chosen.price);
    } catch (error) { state.message = t.cartFail; track('cart-fail'); }
    state.adding = false; update();
  };
  host.strasse3d = {order, state, open, example, get scene() { return scene; }, get ready() { return ready; }, get own() { return own; }, viewer};   // for the tests

  track('open'); void fonts().catch(() => {});
  let kept = null; try { kept = JSON.parse(sessionStorage.getItem(KEY) || 'null'); } catch (error) {}
  if (kept?.address?.xy && Array.isArray(kept.lines)) { Object.assign(state, {mark: kept.mark !== false, colour: COLOURS[kept.colour] ? kept.colour : 0, font: FONTS.includes(kept.font) ? kept.font : 'hand', lines: [0, 1].map(i => clean(kept.lines[i], LIMITS.lines[i]))}); open(kept.address, {home: kept.home || [0, 0], example: EXAMPLES[kept.example - 1] ? kept.example : 0, focus: false}); }
  else { show('start', false); if (typed) { $('q').value = typed; look(typed); } }
}
