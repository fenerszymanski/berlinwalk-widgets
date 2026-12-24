// Our Home in Berlin / Unser Zuhause: the store configurator. storefront-element.js (mountGift) calls mountGift(host, ...)
// with an empty element of the product page; everything is drawn into that element's own shadow root, so the page scrolls as
// one and the store's styles stay out. Until 22 Dec 2026 it ran in an iframe with a fixed height, which hid the buy button on
// phones. The cart goes through the bridge (berlin-gifts/store-bridge.js).
import {FIELDS, LIMITS, STYLES, addressLine, buildDetails, clean, defaultText, fold, inPolygon, matchingStreets, orderPoint, splitQuery, searchStreets, streetLine, unsupported, validMonth, viewBox} from './core.mjs?v=berlin-gifts-20261224-v1';
import {createData, VERSION} from './data.mjs?v=berlin-gifts-20261224-v1';
import {drawMap, drawPoster, loadFonts, mapKey} from './draw.mjs?v=berlin-gifts-20261224-v1';

const HERE = import.meta.url;
const EXAMPLE = {names: 'Lea & Jonas', month: '2021-05'};
const FIRST_YEAR = 1940;
// The part of the poster (y and height on the 1200 grid) that carries the buyer's words, for the strip above the text fields.
const WORDS = {A: [925, 245], B: [962, 206]};
const ICONS = {
  truck: '<path d="M2 5h12v12H2zM14 9h4l4 4v4h-8"/><circle cx="6.5" cy="18" r="2"/><circle cx="17.5" cy="18" r="2"/>',
  box: '<path d="m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10"/>',
  back: '<path d="M4 9h11a5 5 0 0 1 0 10H8M4 9l4-4M4 9l4 4"/>',
};
const icon = name => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name]}</svg>`;
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const get = async file => {
  const response = await fetch(new URL(file + '?v=' + VERSION, HERE), {referrerPolicy: 'no-referrer'});
  if (!response.ok) throw Error('DATA_' + response.status);
  return response.json();
};
const data = createData();
let fonts = null;
const posterFonts = () => (fonts ||= loadFonts(new URL('draw.mjs', HERE)).catch(error => { fonts = null; throw error; }));

export async function mountGift(host, {lang = 'en', bridge = null} = {}) {
  const ui = lang === 'de' ? 'de' : 'en';
  const shadow = host.shadowRoot || host.attachShadow({mode: 'open'});
  shadow.innerHTML = `<link rel="stylesheet" href="${esc(new URL('zuhause.css?v=' + VERSION, HERE).href)}"><main id="gz" lang="${ui}" style="visibility:hidden"></main>`;
  const root = shadow.getElementById('gz'), sheet = shadow.querySelector('link');
  sheet.onload = sheet.onerror = () => { root.style.visibility = ''; };
  const $ = id => shadow.getElementById(id);
  const track = step => bridge?.track(step);
  const phone = matchMedia('(max-width: 799px)'), touch = matchMedia('(pointer: coarse)'), calm = matchMedia('(prefers-reduced-motion: reduce)');

  let t, product, manifest;
  const state = {
    style: 'A', lang: ui, address: null, example: true, moved: null, pinning: false, searching: false,
    custom: {title: null, subline: null}, names: '', month: '', year: '', coords: true,
    scale: {A: STYLES.A.scale, B: STYLES.B.scale}, choices: null, adding: false, message: '',
  };
  // The map layer currently on screen: {key, spec, layer, buildings, hit, ready, failed}
  let map = null, broken = false, sequence = 0, timer, controller, pointFor = null, point = null;

  function currentSpec() {
    const source = state.moved || state.address.xy;
    if (pointFor !== source) { pointFor = source; point = orderPoint(source); }
    const words = defaultText(state.style, state.lang, state.address), month = `${state.year}-${state.month}`;
    return {
      style: state.style, lang: state.lang, lat: point.lat, lon: point.lon, xy: point.xy, scale: state.scale[state.style],
      coords: state.style === 'B' && state.coords,
      title: clean(state.custom.title ?? words.title, LIMITS.title),
      subline: clean(state.custom.subline ?? words.subline, LIMITS.subline),
      names: clean(state.names || (state.example ? EXAMPLE.names : ''), LIMITS.names),
      month: validMonth(month) ? month : (state.example && !state.month && !state.year ? EXAMPLE.month : ''),
    };
  }

  function problems() {
    const spec = currentSpec(), found = {};
    const check = (key, value) => { const bad = unsupported(value, manifest.glyphs); if (bad.length) found[key] = t.unsupported.replace('{chars}', bad.join(' ')); };
    check('title', spec.title); check('subline', spec.subline); check('names', spec.names);
    if (!spec.title) found.title = t.titleNeeded;
    if (!state.month !== !state.year) found.month = t.monthBoth;
    return found;
  }

  const variant = choices => bridge?.variants().find(v => Object.keys(choices).every(key => v.choices[key] === choices[key]));
  const money = amount => new Intl.NumberFormat(ui === 'de' ? 'de-DE' : 'en-IE', {style: 'currency', currency: bridge?.currency() || 'EUR'}).format(amount);

  function shell() {
    const step = (number, text) => `<i aria-hidden="true">${number}</i>${esc(text)}`;
    const styleButton = (key, image) => `<button type="button" id="style${key}" aria-pressed="false"><img src="${new URL(image + '?v=' + VERSION, HERE).href}" alt="" width="44" height="58"><span><b>${esc(t['style' + key])}</b><small>${esc(t['style' + key + 'Hint'])}</small></span></button>`;
    const field = (id, label, control) => `<div class="field"><label for="${id}">${esc(label)}</label>${control}<p class="warn" id="${id}Warn" role="alert"></p></div>`;
    const option = (value, text) => `<option value="${esc(value)}">${esc(text)}</option>`;
    const monthName = new Intl.DateTimeFormat(ui === 'de' ? 'de-DE' : 'en-GB', {month: 'long', timeZone: 'UTC'});
    const months = Array.from({length: 12}, (_, i) => option(String(i + 1).padStart(2, '0'), monthName.format(Date.UTC(2021, i, 1)))).join('');
    const newest = new Date().getFullYear() + 1;
    const years = Array.from({length: newest - FIRST_YEAR + 1}, (_, i) => option(String(newest - i), String(newest - i))).join('');
    root.innerHTML = `<h1>${esc(t.heading)}</h1><p class="intro">${esc(t.intro)}</p>
<div class="layout" id="layout">
<div class="find" id="find"><label class="step" for="q">${step(1, t.address)}</label><input id="q" type="search" autocomplete="off" enterkeyhint="search" placeholder="${esc(t.addressPlaceholder)}" disabled><p class="hint" id="hint" role="status"></p><div class="results" id="list"></div></div>
<div class="stage-col" id="stageCol">
<div class="stage"><span class="badge" id="badge">${esc(t.example)}</span><canvas id="poster" width="1800" height="2400" role="img" aria-label="${esc(t.preview)}"></canvas><span class="busy" id="busy">${esc(t.loading)}</span></div>
<p class="msg" id="msg" role="status"></p>
<div class="tools"><button type="button" id="enlarge" disabled>${esc(t.enlarge)}</button><button type="button" id="pin" aria-pressed="false" disabled>${esc(t.movePin)}</button><button type="button" id="undo" hidden>${esc(t.backToAddress)}</button></div>
<div class="width"><label for="scale">${esc(t.width)}</label><input type="range" id="scale"><span id="measure"></span></div></div>
<div class="form">
<fieldset><legend class="step">${step(2, t.style)}</legend><div class="styles">${styleButton('A', ui === 'de' ? 'style-a.jpg' : 'style-a-en.jpg')}${styleButton('B', ui === 'de' ? 'style-b.jpg' : 'style-b-en.jpg')}</div></fieldset>
<section class="words" aria-labelledby="wordsHead"><h2 class="step" id="wordsHead">${step(3, t.words)}</h2>
<canvas class="strip" id="strip" width="1200" height="327" aria-hidden="true"></canvas>
${field('title', t.titleLabel, `<input id="title" maxlength="${LIMITS.title}" autocomplete="off">`)}
${field('subline', t.subline, `<input id="subline" maxlength="${LIMITS.subline}" autocomplete="off">`)}
${field('names', t.names, `<input id="names" maxlength="${LIMITS.names}" autocomplete="off" placeholder="${esc(t.namesPlaceholder)}">`)}
<div class="field" role="group" aria-labelledby="movedHead"><span class="label" id="movedHead">${esc(t.moved)}</span><div class="pair"><select id="month" aria-label="${esc(t.monthPick)}">${option('', t.monthPick)}${months}</select><select id="year" aria-label="${esc(t.yearPick)}">${option('', t.yearPick)}${years}</select></div><p class="warn" id="monthWarn" role="alert"></p></div>
<details class="more" id="more"><summary>${esc(t.more)}</summary>
${field('lang', t.printLang, `<select id="lang">${option('de', 'Deutsch')}${option('en', 'English')}</select>`)}
<label class="check" id="coordsRow"><input type="checkbox" id="coords">${esc(t.coords)}</label></details></section>
<fieldset id="sizeSet"><legend class="step">${step(4, t.sizePaper)}</legend><div class="sizes" id="sizes" role="radiogroup" aria-label="${esc(t.size)}">${product.choices.Size.map(size => `<button type="button" role="radio" data-size="${esc(size)}" aria-checked="false"><b>${esc(size)}</b><small></small></button>`).join('')}</div>
<div class="field" id="paperRow"><label for="paper">${esc(t.paper)}</label><select id="paper" aria-describedby="paperNote">${product.choices.Paper.map(paper => option(paper, t.papers[paper] || paper)).join('')}</select><p class="hint" id="paperNote"></p></div></fieldset>
<p class="ship">${ui === 'de' ? 'Gratisversand in Deutschland' : 'Free shipping in Germany'}</p><p class="tax">${ui === 'de' ? 'Umsatzsteuerfrei nach § 19 UStG' : 'No German VAT charged (§ 19 UStG)'}</p>
<button type="button" class="buy" id="add" disabled aria-describedby="why">${esc(t.add)}</button>
<p class="why" id="why" role="status"></p>
<p class="after" id="after" role="status"><span id="afterText"></span><a id="viewCart" hidden href="https://www.walkofberlin.com/${ui === 'de' ? 'de/' : ''}cart-page">${esc(t.viewCart)}</a></p>
<ul class="service"><li>${icon('truck')}<span id="arrives">${esc(t.usual)}</span></li><li>${icon('box')}<span>${esc(t.shipping)}</span></li><li>${icon('back')}<span>${esc(t.returns)}</span></li></ul>
<p class="fine">${esc(t.fine)}</p><p class="fine">${esc(t.credit)}</p>
</div></div>
<div class="bar" id="bar" hidden><button type="button" class="mini" id="mini" aria-label="${esc(t.enlarge)}"><canvas id="miniPoster" width="144" height="192"></canvas></button><span class="bar-text"><b id="barPrice"></b><small id="barNote"></small><small>${ui === 'de' ? 'Umsatzsteuerfrei nach § 19 UStG' : 'No German VAT charged (§ 19 UStG)'}</small></span><button type="button" class="buy" id="barAdd"></button></div>
<dialog id="zoomDialog" aria-label="${esc(t.preview)}"><div class="tools"><button type="button" id="detail">${esc(t.detail)}</button><button type="button" id="close">${esc(t.close)}</button></div><img id="zoomImage" alt="${esc(t.preview)}"></dialog>`;
  }

  // ---- drawing ----
  function paint() {
    if (!map) return;
    const spec = currentSpec(), style = map.spec.style;
    // Words follow the fields at once; place, width and design follow the map layer that is loaded.
    drawPoster($('poster'), {...spec, style, xy: map.spec.xy, scale: map.spec.scale, coords: style === 'B' && state.coords}, map.db, map.buildings, map.layer);
    if (!phone.matches) return;
    // The phone shows the same drawing twice more: the words above their fields, and the small poster in the bar.
    const copy = (canvas, top, height) => {
      const c = canvas.getContext('2d');
      c.imageSmoothingQuality = 'high';
      c.drawImage($('poster'), 0, top * 2, 1800, height * 2, 0, 0, canvas.width, canvas.height);
    };
    const [top, height] = WORDS[style], strip = $('strip'), tall = Math.round(height * strip.width / 900);
    if (strip.height !== tall) strip.height = tall;
    copy(strip, top, height);
    copy($('miniPoster'), 0, 1200);
  }

  function layerFor(spec, db, buildings) {
    const layer = document.createElement('canvas');
    layer.width = 1800; layer.height = 2400;
    const c = layer.getContext('2d');
    c.setTransform(2, 0, 0, 2, 0, 0);
    c.fillStyle = spec.style === 'B' ? '#fcf8f0' : '#fff2dd'; c.fillRect(0, 0, 900, 1200);
    const hit = drawMap(c, spec, db, buildings);
    return {layer, hit};
  }

  function refreshMap(delay = 0) {
    const spec = currentSpec(), key = mapKey(spec);
    if (map?.key === key && map.ready) { sequence++; controller?.abort(); clearTimeout(timer); map.stale = false; paint(); return update(); }
    const id = ++sequence;
    clearTimeout(timer); controller?.abort();
    broken = false;
    if (map) map.stale = true;
    timer = setTimeout(async () => {
      controller = new AbortController();
      const own = controller;
      try {
        const db = await data.mapFor(spec);
        if (id !== sequence) return;
        const first = layerFor(spec, db, []);
        map = {key, spec, db, buildings: [], ...first, ready: spec.style === 'A', failed: false, stale: false};
        paint(); update();
        if (spec.style !== 'B') return;
        const limit = setTimeout(() => own.abort(), 25000);
        try {
          const buildings = await data.buildingsFor(spec, {signal: own.signal});
          if (id !== sequence) return;
          const full = layerFor(spec, db, buildings);
          map = {key, spec, db, buildings, ...full, ready: true, failed: false, stale: false};
        } catch (error) {
          if (id !== sequence) return;
          map = {...map, ready: true, failed: true};
        } finally { clearTimeout(limit); }
        paint(); update();
      } catch (error) {
        if (id !== sequence) return;
        map = null; broken = true;
        update();
      }
    }, delay);
    update();
  }

  // ---- state of the controls ----
  function status() {
    if (state.pinning) return t.pinMode;
    if (!map || map.stale || !map.ready) return map?.spec.style === 'B' && !map.stale ? t.loadingBuildings : t.loading;
    if (map.failed) return t.buildingsFailed;
    if (map.spec.style === 'B' && !map.buildings.length) return t.noBuildings;
    if (state.example) return t.exampleNote;
    if (state.moved) return t.pinMoved;
    return map.spec.style === 'B' ? (map.hit ? t.picked : t.notPicked) : t.cityView + ' · ' + state.address.area;
  }

  // What still stands between the buyer and the cart: {text, go: id of the control that solves it} or {text, wait: true}.
  function blocker(found) {
    if (state.example && !state.searching) return {text: t.whyAddress, go: 'q', address: true};
    if (state.searching) return {text: t.whyPick, go: 'q', address: true};
    if (state.pinning) return {text: t.whyPin, go: 'poster'};
    for (const key of ['title', 'subline', 'names', 'month']) if (found[key]) return {text: found[key], go: key};
    if (broken) return {text: t.loadFailed, go: 'retry'};
    if (!map || map.stale || !map.ready || map.key !== mapKey(currentSpec())) return {text: t.loading, wait: true};
    if (map.spec.style === 'B' && !map.failed && !map.buildings.length) return {text: t.noBuildings, go: 'scale'};
    if (product.productId && !variant(state.choices)) return {text: t.priceWait, wait: true};
    return null;
  }

  const put = (id, value) => { if ($(id).textContent !== value) $(id).textContent = value; };
  function update() {
    const spec = currentSpec(), words = defaultText(state.style, state.lang, state.address), found = problems();
    for (const key of ['A', 'B']) $('style' + key).setAttribute('aria-pressed', String(state.style === key));
    for (const key of ['title', 'subline']) if (shadow.activeElement !== $(key)) $(key).value = state.custom[key] ?? words[key];
    for (const key of ['title', 'subline', 'names', 'month']) put(key + 'Warn', found[key] || '');
    $('lang').value = state.lang;
    const range = $('scale'), limits = STYLES[state.style];
    if (range.dataset.style !== state.style) { Object.assign(range, {min: limits.min, max: limits.max, step: limits.step}); range.dataset.style = state.style; }
    range.value = spec.scale;
    put('measure', (spec.scale / 1000).toLocaleString(ui === 'de' ? 'de-DE' : 'en-GB', {maximumFractionDigits: 2}) + ' ' + t.km);
    $('coordsRow').hidden = state.style !== 'B';
    $('coords').checked = state.coords;
    $('badge').hidden = !state.example;
    const waiting = !broken && (!map || map.stale || !map.ready), message = broken ? t.loadFailed : status();
    $('busy').hidden = !waiting;
    if (broken || (map?.failed && !waiting)) $('msg').innerHTML = `${esc(message)} <button type="button" id="retry">${esc(t.retry)}</button>`;
    else put('msg', message);
    $('enlarge').disabled = $('mini').disabled = waiting || broken;
    $('pin').disabled = !map;
    $('pin').setAttribute('aria-pressed', String(state.pinning));
    $('poster').classList.toggle('pinning', state.pinning);
    $('undo').hidden = !state.moved;

    const chosen = variant(state.choices), soon = !product.productId;
    for (const button of $('sizes').children) {
      const size = button.dataset.size, row = variant({...state.choices, Size: size});
      button.setAttribute('aria-checked', String(size === state.choices.Size));
      button.querySelector('small').textContent = row ? money(row.price) : '';
    }
    $('paper').value = state.choices.Paper;
    put('paperNote', t.paperNotes[state.choices.Paper] || '');
    const stop = blocker(found), price = chosen ? money(chosen.price) : '';
    const label = soon ? t.soon : state.adding ? t.adding : t.add + (price ? ' · ' + price : '');
    put('add', label);
    // With something missing the button stays usable and leads to it; it only rests while something loads.
    $('add').disabled = $('barAdd').disabled = state.adding || !!stop?.wait;
    $('add').dataset.blocked = $('barAdd').dataset.blocked = stop ? '1' : '';
    put('why', stop && !state.adding ? stop.text : '');
    put('barPrice', price);
    put('barNote', state.choices.Size + ' · ' + (t.papers[state.choices.Paper] || state.choices.Paper));
    put('barAdd', soon ? t.soon : state.adding ? t.adding : stop?.address ? t.barAddress : stop?.go ? t.barCheck : t.add);
    put('afterText', state.message || (soon ? t.soonNote : ''));
    syncBar();
  }

  // The delivery days follow the paper: the museum paper is printed elsewhere and takes longer.
  let daysFor = '';
  async function showDays() {
    const paper = state.choices.Paper;
    if (daysFor === paper) return;
    daysFor = paper;
    const usual = paper === 'Museum-Quality Matte' ? t.usualMuseum : t.usual;
    put('arrives', usual);
    const range = await Promise.resolve(bridge?.delivery?.({...state.choices}, ui === 'de')).catch(() => '');
    if (daysFor === paper && range) put('arrives', t.arrives.replace('{range}', range));
  }

  function changed() { state.message = ''; $('viewCart').hidden = true; }

  const show = (node, block = 'start') => node.scrollIntoView({block, behavior: calm.matches ? 'auto' : 'smooth'});
  function goTo(id) {
    if (id === 'retry') { show($('msg'), 'center'); return retry(); }
    const node = $(id);
    if (id === 'poster') return show($('stageCol'));
    node.focus({preventScroll: true});
    show(id === 'q' ? $('find') : id === 'scale' ? $('stageCol') : node.closest('.field'), id === 'q' || id === 'scale' ? 'start' : 'center');
  }
  function retry() { map = null; refreshMap(); }

  // ---- address search ----
  function select(address) {
    changed();
    Object.assign(state, {address, example: false, moved: null, pinning: false, searching: false});
    $('q').value = `${streetLine(address)}, ${address.zip} Berlin`;
    $('list').replaceChildren();
    put('hint', [...new Set([address.area, address.district])].join(' / '));
    track('pick');
    refreshMap();
    // The keyboard goes and the poster with the buyer's own address comes into view.
    if (phone.matches) { $('q').blur(); show($('stageCol')); }
  }

  let searchRun = 0, searchTimer, street = null;
  function search() {
    const value = $('q').value, id = ++searchRun;
    changed();
    state.searching = true;
    $('list').replaceChildren();
    clearTimeout(searchTimer);
    const {q} = splitQuery(value);
    if (street && !value.startsWith(street.street)) street = null;
    if (q.length < 2) { put('hint', t.typeAddress); return update(); }
    put('hint', t.searching);
    track('search');
    update();
    searchTimer = setTimeout(async () => {
      try {
        const all = await data.addresses(q);
        if (id !== searchRun) return;
        const rows = street ? all.filter(row => row[0] === street.street && row[2] === street.area) : all;
        const matches = searchStreets(rows, value), first = matches[0] && fold(matches[0].street);
        const numbered = !!first && q !== first && q.startsWith(first), streets = numbered ? [] : matchingStreets(rows, value);
        // A street without its number: first the street, then the number. Twelve house numbers at random help nobody.
        const pickStreet = streets.length > 0 && !streets.some(row => fold(row.street) === q);
        const item = (text, act) => Object.assign(document.createElement('button'), {type: 'button', textContent: text, onclick: act});
        put('hint', pickStreet ? t.pickStreet : !matches.length ? t.notFound : streets.length ? t.addNumber : t.pickOne);
        $('list').replaceChildren(...(pickStreet
          ? streets.map(row => item(`${row.street} · ${row.area}`, () => { street = row; $('q').value = row.street + ' '; $('q').focus(); search(); }))
          : matches.map(match => item(`${streetLine(match)} · ${match.zip} ${match.area}`, () => select(match)))));
        if (touch.matches && phone.matches) show($('find'));
      } catch (error) {
        if (id === searchRun) put('hint', t.searchFailed);
      }
    }, 180);
  }

  // ---- pin ----
  async function movePin(event) {
    const spec = map.spec, b = spec.style === 'B', box = $('poster').getBoundingClientRect();
    const x = ((event.clientX - box.left) * 900 / box.width - (b ? 36 : 0)) / (b ? 0.92 : 1);
    const y = ((event.clientY - box.top) * 1200 / box.height - (b ? 36 : 0)) / (b ? 0.92 : 1);
    const [l, , r, u] = viewBox(spec.style, spec.xy, spec.scale), k = (r - l) / 900, target = [l + x * k, u - y * k];
    const land = await data.land();
    if (x < 0 || x > 900 || y < 0 || y > (b ? 1000 : 800) || !land.some(polygon => inPolygon(target, polygon))) { put('msg', t.pinOutside); return; }
    changed();
    state.moved = target; state.pinning = false;
    track('pin');
    refreshMap();
  }

  function enlarge() {
    if (!map || map.stale || !map.ready) return;
    $('zoomImage').src = $('poster').toDataURL('image/jpeg', 0.92);
    $('zoomDialog').classList.remove('big');
    $('detail').textContent = t.detail;
    $('zoomDialog').showModal();
    track('preview');
  }

  async function add() {
    const stop = blocker(problems());
    if (state.adding || stop?.wait) return;
    if (stop) return goTo(stop.go);
    const spec = currentSpec(), choices = {...state.choices}, chosen = variant(choices);
    const fields = {[FIELDS.address]: addressLine(state.address), [FIELDS.details]: buildDetails({...spec, ref: bridge?.ref() || ''})};
    // Without a product the add runs dry: the order line is built and kept, nothing is sent.
    if (!product.productId) { window.gzDryRun = {customTextFields: fields, choices}; state.message = t.soonNote; return update(); }
    if (!bridge || !chosen) return;
    state.adding = true; state.message = '';
    track('add'); update();
    try {
      await bridge.request('add', {productId: product.productId, quantity: 1, customTextFields: fields, choices});
      state.message = t.added; $('viewCart').hidden = false;
      track('cart-ok'); bridge.added(chosen.price);
    } catch (error) {
      state.message = t.cartFail;
      track('cart-fail');
    }
    state.adding = false;
    update();
    show($('after'), 'center');
  }

  // ---- the phone bar: small poster, price and button, while neither the poster nor the buy button is on screen ----
  const seen = {poster: 1, add: 0, layout: 1};
  let typing = false;
  function syncBar() { $('bar').hidden = !(phone.matches && seen.layout > 0 && seen.poster < 0.35 && seen.add === 0 && !typing); }
  function watchBar() {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) seen[entry.target.id] = entry.isIntersecting ? entry.intersectionRatio || 0.01 : 0;
      syncBar();
    }, {rootMargin: '-64px 0px 0px 0px', threshold: [0, 0.35]});
    for (const id of ['poster', 'add', 'layout']) observer.observe($(id));
    // The keyboard needs the room; the strip above the fields shows the words meanwhile.
    const keyboard = event => touch.matches && event.target.matches?.('input:not([type=range]):not([type=checkbox])');
    // It comes back a moment after the field is left: the tap that leaves the field must not land on a bar that just appeared.
    let back;
    root.addEventListener('focusin', event => { if (keyboard(event)) { clearTimeout(back); typing = true; syncBar(); } });
    root.addEventListener('focusout', event => { if (keyboard(event)) { clearTimeout(back); back = setTimeout(() => { typing = false; syncBar(); }, 450); } });
    phone.addEventListener?.('change', () => { if (host.isConnected) { paint(); syncBar(); } });
  }

  // The store bar stays at the top and gets lower on phones after some scrolling; sticky parts and jumps keep clear of it.
  // While the keyboard of a phone is open, the browser shows only a lower part of the page area and the store bar is out of
  // sight: --gz-view is the top of what is left, where the strip with the words sits.
  function syncTop() {
    const bar = host.getRootNode().querySelector?.('.surface .d2-bar');
    const height = bar && getComputedStyle(bar).position === 'sticky' ? Math.ceil(bar.getBoundingClientRect().height) : 0;
    const view = window.visualViewport, edge = Math.max(height, view && view.scale < 1.01 ? Math.round(view.offsetTop) : 0);
    for (const [name, value] of [['--gz-top', height + 'px'], ['--gz-view', edge + 'px']]) if (host.style.getPropertyValue(name) !== value) host.style.setProperty(name, value);
  }
  function watchTop() {
    const targets = [window, window.visualViewport].filter(Boolean);
    let frame = 0;
    const look = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(() => { if (host.isConnected) return syncTop(); for (const target of targets) for (const type of ['scroll', 'resize']) target.removeEventListener(type, look); }); };
    for (const target of targets) for (const type of ['scroll', 'resize']) target.addEventListener(type, look, {passive: true});
    syncTop();
  }

  function wire() {
    for (const key of ['A', 'B']) $('style' + key).onclick = () => {
      if (state.style === key) return;
      changed(); state.style = key; state.pinning = false;
      if (key === 'B') track('style-b');
      refreshMap();
    };
    $('q').oninput = search;
    $('q').onkeydown = event => {
      if (event.key !== 'Enter' && event.key !== 'ArrowDown') return;
      event.preventDefault();
      $('list').firstChild?.[event.key === 'Enter' ? 'click' : 'focus']();
    };
    $('list').onkeydown = event => {
      if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
      event.preventDefault();
      (event.key === 'ArrowDown' ? event.target.nextSibling : event.target.previousSibling || $('q'))?.focus();
    };
    const words = () => { changed(); paint(); update(); };
    $('title').oninput = () => { state.custom.title = $('title').value; words(); };
    $('subline').oninput = () => { state.custom.subline = $('subline').value; words(); };
    $('names').oninput = () => { state.names = $('names').value; words(); };
    $('month').onchange = () => { state.month = $('month').value; words(); };
    $('year').onchange = () => { state.year = $('year').value; words(); };
    $('lang').onchange = () => { state.lang = $('lang').value === 'de' ? 'de' : 'en'; words(); };
    $('coords').onchange = () => { state.coords = $('coords').checked; words(); };
    $('scale').oninput = () => { changed(); state.scale[state.style] = Number($('scale').value); refreshMap(160); };
    $('sizes').onclick = event => {
      const button = event.target.closest('[data-size]');
      if (button) { changed(); state.choices.Size = button.dataset.size; update(); }
    };
    $('paper').onchange = () => { changed(); state.choices.Paper = $('paper').value; update(); void showDays(); };
    $('pin').onclick = () => { if (map) { state.pinning = !state.pinning; update(); } };
    $('undo').onclick = () => { changed(); state.moved = null; state.pinning = false; refreshMap(); };
    $('poster').onclick = event => (state.pinning && map ? movePin(event) : enlarge());
    $('enlarge').onclick = $('mini').onclick = enlarge;
    $('detail').onclick = () => {
      const big = $('zoomDialog').classList.toggle('big');
      $('detail').textContent = big ? t.fit : t.detail;
    };
    $('close').onclick = () => $('zoomDialog').close();
    $('msg').onclick = event => { if (event.target.id === 'retry') retry(); };
    $('add').onclick = $('barAdd').onclick = add;
    watchBar();
    watchTop();
  }

  try {
    // The words first: heading, fields and prices stand while the map data and the poster fonts load.
    const later = Promise.all([data.manifest(), posterFonts()]);
    later.catch(() => {});
    const [texts, products] = await Promise.all([get('texts.' + ui + '.json'), get('../products.json')]);
    t = texts; product = products.zuhause;
    if (bridge) product = {...product, productId: bridge.productId};
    state.choices = {...product.defaultChoices};
    root.inert = true;
    shell();
    host.dataset.giftReady = '';
    [manifest] = await later;
    const e = manifest.example;
    state.address = {street: e.street, number: e.number, zip: e.zip, area: e.area, district: e.district, xy: e.xy};
    root.inert = false;
    wire();
    $('q').disabled = false;
    refreshMap();
    void showDays();
    // The store reads its catalogue on its own schedule; it also calls giftRefresh after a redraw.
    let tries = 0;
    const wait = setInterval(() => { if (variant(state.choices) || ++tries > 40) clearInterval(wait); update(); }, 1000);
    host.giftRefresh = () => update();
    track('open');
  } catch (error) {
    console.error(error);
    root.inert = false;
    root.textContent = ui === 'de' ? 'Die Karte konnte nicht geladen werden. Bitte lade die Seite neu.' : 'The map could not be loaded. Please reload the page.';
  }
}

// A storefront-element.js from before 22 Dec 2026 can sit in a browser cache for some minutes after the release; it loads this
// file in its own iframe. Draw there too. This block can go in January 2027.
const oldFrame = window.frameElement;
if (oldFrame?.giftBridge) {
  const host = document.getElementById('gz');
  mountGift(host, {lang: document.documentElement.lang, bridge: oldFrame.giftBridge}).then(() => { oldFrame.giftRefresh = host.giftRefresh; });
}
