// Our Home in Berlin / Unser Zuhause: the store configurator. Runs inside the storefront's iframe (storefront-element.js
// mountGift); the cart goes through window.frameElement.giftBridge (berlin-gifts/store-bridge.js).
import {FIELDS, LIMITS, STYLES, addressLine, buildDetails, clean, defaultText, inPolygon, orderPoint, splitQuery, searchStreets, streetLine, unsupported, validMonth, viewBox} from './core.mjs?v=berlin-gifts-20261222-v1';
import {createData, VERSION} from './data.mjs?v=berlin-gifts-20261222-v1';
import {drawMap, drawPoster, loadFonts, mapKey} from './draw.mjs?v=berlin-gifts-20261222-v1';

const HERE = import.meta.url;
const bridge = window.frameElement?.giftBridge || null;
const ui = document.documentElement.lang === 'de' ? 'de' : 'en';
const root = document.getElementById('gz');
const data = createData();
const EXAMPLE = {names: 'Lea & Jonas', month: '2021-05'};
const track = step => bridge?.track(step);
const get = async file => {
  const response = await fetch(new URL(file + '?v=' + VERSION, HERE), {referrerPolicy: 'no-referrer'});
  if (!response.ok) throw Error('DATA_' + response.status);
  return response.json();
};
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const $ = id => document.getElementById(id);

let t, product, manifest;
const state = {
  style: 'A', lang: ui, address: null, example: true, moved: null, pinning: false, searching: false,
  custom: {title: null, subline: null}, names: '', month: '', coords: true,
  scale: {A: STYLES.A.scale, B: STYLES.B.scale}, choices: null, adding: false, message: '',
};
// The map layer currently on screen: {key, spec, layer, buildings, hit, ready, failed}
let map = null, sequence = 0, timer, controller, pointFor = null, point = null;

function currentSpec() {
  const source = state.moved || state.address.xy;
  if (pointFor !== source) { pointFor = source; point = orderPoint(source); }
  const words = defaultText(state.style, state.lang, state.address);
  return {
    style: state.style, lang: state.lang, lat: point.lat, lon: point.lon, xy: point.xy, scale: state.scale[state.style],
    coords: state.style === 'B' && state.coords,
    title: clean(state.custom.title ?? words.title, LIMITS.title),
    subline: clean(state.custom.subline ?? words.subline, LIMITS.subline),
    names: clean(state.names || (state.example ? EXAMPLE.names : ''), LIMITS.names),
    month: validMonth(state.month) ? state.month : (state.example && !state.month ? EXAMPLE.month : ''),
  };
}

function problems() {
  const spec = currentSpec(), found = {};
  const check = (key, value) => { const bad = unsupported(value, manifest.glyphs); if (bad.length) found[key] = t.unsupported.replace('{chars}', bad.join(' ')); };
  check('title', spec.title); check('subline', spec.subline); check('names', spec.names);
  if (!spec.title) found.title = t.titleNeeded;
  if (state.month && !validMonth(state.month)) found.month = t.monthFormat;
  return found;
}

const variant = choices => bridge?.variants().find(v => Object.keys(choices).every(key => v.choices[key] === choices[key]));
const money = amount => new Intl.NumberFormat(ui === 'de' ? 'de-DE' : 'en-IE', {style: 'currency', currency: bridge?.currency() || 'EUR'}).format(amount);

function shell() {
  const styleButton = (key, image) => `<button type="button" id="style${key}" aria-pressed="false"><img src="${new URL(image + '?v=' + VERSION, HERE).href}" alt="" width="44" height="58"><span><b>${esc(t['style' + key])}</b><small>${esc(t['style' + key + 'Hint'])}</small></span></button>`;
  const field = (id, label, control) => `<div class="field"><label for="${id}">${esc(label)}</label>${control}<p class="warn" id="${id}Warn" role="alert"></p></div>`;
  root.innerHTML = `<h1>${esc(t.heading)}</h1><p class="intro">${esc(t.intro)}</p>
<div class="layout"><div class="stage-col">
<div class="stage"><span class="badge" id="badge">${esc(t.example)}</span><canvas id="poster" width="1800" height="2400" role="img" aria-label="${esc(t.preview)}"></canvas><span class="busy" id="busy">${esc(t.loading)}</span></div>
<div class="tools"><button type="button" id="enlarge" disabled>${esc(t.enlarge)}</button><button type="button" id="pin" aria-pressed="false" disabled>${esc(t.movePin)}</button><button type="button" id="undo" hidden>${esc(t.backToAddress)}</button></div>
<p class="msg" id="msg" role="status"></p></div>
<div class="form">
<fieldset><legend>${esc(t.style)}</legend><div class="styles">${styleButton('A', 'style-a.jpg')}${styleButton('B', 'style-b.jpg')}</div></fieldset>
<div class="field"><label for="q">${esc(t.address)}</label><input id="q" type="search" autocomplete="off" enterkeyhint="search" placeholder="${esc(t.addressPlaceholder)}" disabled><div class="results" id="list"></div><p class="hint" id="hint" role="status"></p></div>
${field('title', t.titleLabel, `<input id="title" maxlength="${LIMITS.title}" autocomplete="off">`)}
${field('subline', t.subline, `<input id="subline" maxlength="${LIMITS.subline}" autocomplete="off">`)}
${field('names', t.names, `<input id="names" maxlength="${LIMITS.names}" autocomplete="off" placeholder="${EXAMPLE.names}">`)}
<div class="pair">${field('month', t.month, `<input id="month" type="month" min="1800-01" max="2100-12" placeholder="${EXAMPLE.month}">`)}
${field('lang', t.printLang, `<select id="lang"><option value="de">Deutsch</option><option value="en">English</option></select>`)}</div>
<div class="field"><div class="range-head"><label for="scale">${esc(t.width)}</label><span id="measure"></span></div><input type="range" id="scale"></div>
<label class="check" id="coordsRow"><input type="checkbox" id="coords">${esc(t.coords)}</label>
<fieldset id="sizeSet"><legend>${esc(t.size)}</legend><div class="sizes" id="sizes" role="radiogroup" aria-label="${esc(t.size)}">${product.choices.Size.map(size => `<button type="button" role="radio" data-size="${esc(size)}" aria-checked="false"><b>${esc(size)}</b><small></small></button>`).join('')}</div></fieldset>
<div class="field" id="paperRow"><label for="paper">${esc(t.paper)}</label><select id="paper">${product.choices.Paper.map(paper => `<option value="${esc(paper)}">${esc(t.papers[paper] || paper)}</option>`).join('')}</select></div>
<button type="button" class="buy" id="add" disabled>${esc(t.add)}</button>
<p class="after" id="after" role="status"><span id="afterText"></span><a id="viewCart" target="_top" hidden href="https://www.walkofberlin.com/${ui === 'de' ? 'de/' : ''}cart-page">${esc(t.viewCart)}</a></p>
<p class="fine">${esc(t.fine)}</p><p class="fine">${esc(t.credit)}</p>
</div></div>
<dialog id="zoomDialog" aria-label="${esc(t.preview)}"><div class="tools"><button type="button" id="detail">${esc(t.detail)}</button><button type="button" id="close">${esc(t.close)}</button></div><img id="zoomImage" alt="${esc(t.preview)}"></dialog>`;
}

// ---- drawing ----
function paint() {
  if (!map) return;
  const spec = currentSpec();
  // Words follow the fields at once; place, width and design follow the map layer that is loaded.
  drawPoster($('poster'), {...spec, style: map.spec.style, xy: map.spec.xy, scale: map.spec.scale, coords: map.spec.style === 'B' && state.coords}, map.db, map.buildings, map.layer);
}

function layerFor(spec, db, buildings) {
  const layer = map?.spare || document.createElement('canvas');
  layer.width = 1800; layer.height = 2400;
  const c = layer.getContext('2d');
  c.setTransform(2, 0, 0, 2, 0, 0);
  c.fillStyle = spec.style === 'B' ? '#fcf8f0' : '#fff2dd'; c.fillRect(0, 0, 900, 1200);
  const hit = drawMap(c, spec, db, buildings);
  return {layer, hit};
}

function refreshMap(delay = 0) {
  const spec = currentSpec(), key = mapKey(spec);
  if (map?.key === key && map.ready) { sequence++; controller?.abort(); clearTimeout(timer); return update(); }
  const id = ++sequence;
  clearTimeout(timer); controller?.abort();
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
      map = null;
      $('busy').hidden = true;
      $('msg').innerHTML = `${esc(t.loadFailed)} <button type="button" id="retry">${esc(t.retry)}</button>`;
      $('add').disabled = true;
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

function canAdd(found) {
  return !!map && map.ready && !map.stale && map.key === mapKey(currentSpec()) && !(map.spec.style === 'B' && !map.failed && !map.buildings.length) &&
    !state.example && !state.searching && !state.pinning && !state.adding && !Object.keys(found).length;
}

function update() {
  const spec = currentSpec(), words = defaultText(state.style, state.lang, state.address), found = problems();
  for (const key of ['A', 'B']) $('style' + key).setAttribute('aria-pressed', String(state.style === key));
  for (const key of ['title', 'subline']) if (document.activeElement !== $(key)) $(key).value = state.custom[key] ?? words[key];
  for (const key of ['title', 'subline', 'names', 'month']) $(key + 'Warn').textContent = found[key] || '';
  $('lang').value = state.lang;
  const range = $('scale'), limits = STYLES[state.style];
  if (range.dataset.style !== state.style) { Object.assign(range, {min: limits.min, max: limits.max, step: limits.step}); range.dataset.style = state.style; }
  range.value = spec.scale;
  $('measure').textContent = (spec.scale / 1000).toLocaleString(ui === 'de' ? 'de-DE' : 'en-GB', {maximumFractionDigits: 2}) + ' ' + t.km;
  $('coordsRow').hidden = state.style !== 'B';
  $('coords').checked = state.coords;
  $('badge').hidden = !state.example;
  const message = status(), waiting = !map || map.stale || !map.ready;
  $('busy').hidden = !waiting;
  if (map?.failed && !waiting) $('msg').innerHTML = `${esc(message)} <button type="button" id="retry">${esc(t.retry)}</button>`;
  else $('msg').textContent = message;
  $('enlarge').disabled = waiting;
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
  const label = soon ? t.soon : state.adding ? t.adding : t.add + (chosen ? ' · ' + money(chosen.price) : '');
  if ($('add').textContent !== label) $('add').textContent = label;
  $('add').disabled = !canAdd(found) || (!soon && !chosen);
  const note = state.message || (soon ? t.soonNote : !chosen ? t.priceWait : '');
  if ($('afterText').textContent !== note) $('afterText').textContent = note;
}

function changed() { state.message = ''; $('viewCart').hidden = true; }

// ---- address search ----
function select(address) {
  changed();
  Object.assign(state, {address, example: false, moved: null, pinning: false, searching: false});
  $('q').value = `${streetLine(address)}, ${address.zip} Berlin`;
  $('list').replaceChildren();
  $('hint').textContent = [...new Set([address.area, address.district])].join(' / ');
  track('pick');
  refreshMap();
}

let searchRun = 0, searchTimer;
function search() {
  const value = $('q').value, id = ++searchRun;
  changed();
  state.searching = true;
  $('list').replaceChildren();
  clearTimeout(searchTimer);
  const {q} = splitQuery(value);
  if (q.length < 2) { $('hint').textContent = t.pickOne; return update(); }
  $('hint').textContent = t.searching;
  track('search');
  update();
  searchTimer = setTimeout(async () => {
    try {
      const rows = await data.addresses(q);
      if (id !== searchRun) return;
      const matches = searchStreets(rows, value);
      $('hint').textContent = matches.length ? t.pickOne : t.notFound;
      $('list').replaceChildren(...matches.map(match => {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = `${streetLine(match)} · ${match.zip} ${match.area}`;
        button.onclick = () => select(match);
        return button;
      }));
    } catch (error) {
      if (id === searchRun) $('hint').textContent = t.searchFailed;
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
  if (x < 0 || x > 900 || y < 0 || y > (b ? 1000 : 800) || !land.some(polygon => inPolygon(target, polygon))) { $('msg').textContent = t.pinOutside; return; }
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
  if (!canAdd(problems())) return;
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
  $('month').oninput = () => { state.month = $('month').value.trim(); words(); };
  $('lang').onchange = () => { state.lang = $('lang').value === 'de' ? 'de' : 'en'; words(); };
  $('coords').onchange = () => { state.coords = $('coords').checked; words(); };
  $('scale').oninput = () => { changed(); state.scale[state.style] = Number($('scale').value); refreshMap(160); };
  $('sizes').onclick = event => {
    const button = event.target.closest('[data-size]');
    if (button) { changed(); state.choices.Size = button.dataset.size; update(); }
  };
  $('paper').onchange = () => { changed(); state.choices.Paper = $('paper').value; update(); };
  $('pin').onclick = () => { if (map) { state.pinning = !state.pinning; update(); } };
  $('undo').onclick = () => { changed(); state.moved = null; state.pinning = false; refreshMap(); };
  $('poster').onclick = event => (state.pinning && map ? movePin(event) : enlarge());
  $('enlarge').onclick = enlarge;
  $('detail').onclick = () => {
    const big = $('zoomDialog').classList.toggle('big');
    $('detail').textContent = big ? t.fit : t.detail;
  };
  $('close').onclick = () => $('zoomDialog').close();
  $('msg').onclick = event => { if (event.target.id === 'retry') { map = null; refreshMap(); } };
  $('add').onclick = add;
}

async function start() {
  const [texts, products, info] = await Promise.all([get('texts.' + ui + '.json'), get('../products.json'), data.manifest(), loadFonts(new URL('draw.mjs', HERE))]);
  t = texts; product = products.zuhause; manifest = info;
  if (bridge) product = {...product, productId: bridge.productId};
  state.choices = {...product.defaultChoices};
  const e = manifest.example;
  state.address = {street: e.street, number: e.number, zip: e.zip, area: e.area, district: e.district, xy: e.xy};
  shell(); wire();
  $('q').disabled = false;
  refreshMap();
  // The store reads its catalogue on its own schedule; it also calls giftRefresh after a redraw.
  let tries = 0;
  const wait = setInterval(() => { if (variant(state.choices) || ++tries > 40) clearInterval(wait); update(); }, 1000);
  if (window.frameElement) window.frameElement.giftRefresh = () => update();
  track('open');
}

start().catch(error => {
  console.error(error);
  root.textContent = ui === 'de' ? 'Die Karte konnte nicht geladen werden. Bitte lade die Seite neu.' : 'The map could not be loaded. Please reload the page.';
});
