// "Your station isn't here yet?" on the Bahnliebe page (19 Dec 2026, local candidate; idea from Peak Art's "ask for a missing city" form,
// output/research/pod-brands-20261219/OZET_TR.md). One small line under the three station buttons opens a searchable list of every Berlin U-Bahn and
// S-Bahn station that has no design yet. The visitor picks one and sends. Nothing else is asked and nothing is typed in freely.
//
// Counting: one identifier-free count on my own page counter (funnel.js count(), the same contract as every other step: the body is only
// {"v":1,"p":"/bahnliebe-request/step-<station-slug>"}; no cookie, no storage, no address, no free text). The slug comes from the closed list in
// data/rail-stations.json, never from what was typed. The counter keeps views per (day, path), so "requests per station" is a sum of `views`.
// A visitor who blocks counting (Global Privacy Control, opt-out, automated browser) still sees the thank-you line; the request is not counted then.
//
// Station list: VBB Verkehrsverbund Berlin-Brandenburg GmbH, VBB-Fahrplandaten via GTFS, CC BY 4.0 (see data/rail-stations.json "source").
import {readStoreJson} from './store-data.js';

export const REQUEST_BASE = '/bahnliebe-request';
export const REQUEST_EXCLUDED = Object.freeze(['alexanderplatz', 'kleistpark', 'wittenbergplatz']);   // the stations that already have designs
export const REQUEST_DATA = 'data/rail-stations.json?v=release-20261219-v1';
export const REQUEST_RESULTS = 8;

export const REQUEST_TEXT = Object.freeze({
  en: {
    line: 'Your station isn’t here yet?', open: 'Tell me which one.',
    label: 'Search all U-Bahn and S-Bahn stations', placeholder: 'Station or line, for example Kottbusser Tor or U8',
    none: 'No station found. Try the first letters of the name.', loading: 'Loading stations…', failed: 'The station list did not load. Please try again.',
    chosen: 'Your station', pick: 'Choose a station from the list.', send: 'Send', cancel: 'Close',
    thanks: 'Noted. The most requested stations get drawn next.',
    source: 'Station list: VBB Verkehrsverbund Berlin-Brandenburg GmbH, CC BY 4.0, adapted by Walk of Berlin.',
    results: n => (n === 1 ? '1 station found' : n + ' stations found'),
  },
  de: {
    line: 'Deine Station fehlt noch?', open: 'Sag mir, welche.',
    label: 'Alle U-Bahn- und S-Bahn-Stationen durchsuchen', placeholder: 'Station oder Linie, zum Beispiel Kottbusser Tor oder U8',
    none: 'Keine Station gefunden. Probier die ersten Buchstaben des Namens.', loading: 'Stationen werden geladen…', failed: 'Die Stationsliste wurde nicht geladen. Bitte versuch es noch einmal.',
    chosen: 'Deine Station', pick: 'Wähle eine Station aus der Liste.', send: 'Senden', cancel: 'Schließen',
    thanks: 'Notiert. Die meistgewünschten Stationen zeichne ich als Nächstes.',
    source: 'Stationsliste: VBB Verkehrsverbund Berlin-Brandenburg GmbH, CC BY 4.0, von Walk of Berlin angepasst.',
    results: n => (n === 1 ? '1 Station gefunden' : n + ' Stationen gefunden'),
  },
});
export const requestText = de => REQUEST_TEXT[de ? 'de' : 'en'];

// Same rule as the build script (work/build-stations.py): ASCII lower case, ä ö ü ß spelled out, everything else a hyphen. Only [a-z0-9-], so the counter's path contract holds.
export function stationSlug(name) {
  return String(name ?? '').toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
    .normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}
export const requestPath = slug => REQUEST_BASE + '/step-' + slug;

const fold = value => stationSlug(value).replace(/-/g, ' ');
// Search: every word typed must start a word of the name or of the line list ("kott tor", "u8", "ostk"); "str" also finds "Straße" because the folded name spells it "strasse".
export function searchStations(list, query, limit = REQUEST_RESULTS) {
  const words = fold(query).split(' ').filter(Boolean);
  if (!words.length) return [];
  const scored = [];
  for (const row of list) {
    const name = fold(row[0]).split(' '), lines = String(row[2] || '').toLowerCase().split(' ');
    const hit = words.every(w => name.some(n => n.startsWith(w)) || lines.includes(w) || (w.length > 2 && fold(row[0]).includes(w)));
    if (!hit) continue;
    const first = fold(row[0]).startsWith(words[0]) ? 0 : 1;
    scored.push([first, row[0].length, row]);
  }
  return scored.sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2][0].localeCompare(b[2][0], 'de')).slice(0, limit).map(entry => entry[2]);
}
export const usable = list => Array.isArray(list) ? list.filter(r => Array.isArray(r) && r[0] && r[1] === stationSlug(r[0]) && !REQUEST_EXCLUDED.includes(r[1])) : [];

// The line under the station buttons and the closed panel. `esc` is the store's HTML escaper.
export function requestHtml(esc, de) {
  const t = requestText(de);
  return '<div class="bh-request bw-raw" data-bh-request><p><span>' + esc(t.line) + '</span> <button type="button" data-bh-request-open aria-expanded="false" aria-controls="bh-request-panel">' + esc(t.open) + '</button></p>' +
    '<div class="bh-request-panel" id="bh-request-panel" data-bh-request-panel hidden>' +
    '<label for="bh-request-q">' + esc(t.label) + '</label>' +
    '<input id="bh-request-q" type="search" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search" placeholder="' + esc(t.placeholder) + '" data-bh-request-q aria-controls="bh-request-list" aria-describedby="bh-request-status">' +
    '<ul id="bh-request-list" class="bh-request-list" data-bh-request-list></ul>' +
    '<p class="bh-request-status" id="bh-request-status" role="status" aria-live="polite" data-bh-request-status></p>' +
    '<div class="bh-request-send"><output data-bh-request-chosen></output><button type="button" data-bh-request-send disabled>' + esc(t.send) + '</button><button type="button" class="bh-request-close" data-bh-request-close>' + esc(t.cancel) + '</button></div>' +
    '<p class="bh-request-source">' + esc(t.source) + '</p></div></div>';
}

const loader = {};   // one read of the list per page load and address
async function loadList(base) {
  const url = new URL(REQUEST_DATA, base);
  loader[url.href] ??= readStoreJson(url).then(doc => usable(doc?.stations)).catch(error => { delete loader[url.href]; throw error; });
  return loader[url.href];
}

// Wires one rendered panel. Everything is looked up inside `host`, so a re-render (station change on the page) simply mounts again on the new markup.
// The open button is not bound here: the store's click delegate (design2.js bhClick) calls the returned toggle(), so one click never toggles twice.
// ctx: {de, esc, base (module URL), count(step, base) (store.measure('count', ...)), load (tests), reply (tests)}.
export function mountRequest(host, ctx) {
  const root = host.querySelector('[data-bh-request]'); if (!root || root.dataset.mounted) return null;
  root.dataset.mounted = '1';
  const t = requestText(ctx.de), esc = ctx.esc;
  const open = root.querySelector('[data-bh-request-open]'), panel = root.querySelector('[data-bh-request-panel]'), input = root.querySelector('[data-bh-request-q]');
  const list = root.querySelector('[data-bh-request-list]'), status = root.querySelector('[data-bh-request-status]'), chosen = root.querySelector('[data-bh-request-chosen]');
  const send = root.querySelector('[data-bh-request-send]'), close = root.querySelector('[data-bh-request-close]');
  const state = {stations: null, picked: null, shown: []};
  const setStatus = text => { status.textContent = text || ''; };
  const paintPicked = () => {
    send.disabled = !state.picked;
    chosen.textContent = state.picked ? t.chosen + ': ' + state.picked[0] : '';
  };
  const paintList = () => {
    const q = input.value.trim();
    if (!state.stations) { list.innerHTML = ''; return; }
    state.shown = q ? searchStations(state.stations, q) : [];
    list.innerHTML = state.shown.map((row, i) => '<li><button type="button" data-bh-request-pick="' + i + '" aria-pressed="' + (state.picked?.[1] === row[1]) + '"><span>' + esc(row[0]) + '</span><small>' + esc(row[2]) + '</small></button></li>').join('');
    setStatus(!q ? '' : state.shown.length ? t.results(state.shown.length) : t.none);
  };
  const load = async () => {
    if (state.stations) return;
    setStatus(t.loading);
    try { state.stations = await (ctx.load ? ctx.load() : loadList(ctx.base)); setStatus(''); paintList(); }
    catch { setStatus(t.failed); }
  };
  const show = on => {
    panel.hidden = !on; open.setAttribute('aria-expanded', String(on));
    if (on) { load(); input.focus({preventScroll: false}); } else open.focus({preventScroll: true});
  };
  close.addEventListener('click', () => show(false));
  input.addEventListener('input', () => { state.picked = null; paintPicked(); paintList(); });
  input.addEventListener('keydown', event => {
    if (event.key === 'Escape') { event.stopPropagation(); show(false); return; }
    if (event.key === 'Enter') { event.preventDefault(); if (state.shown.length) { state.picked = state.shown[0]; paintList(); paintPicked(); send.focus(); } }
  });
  list.addEventListener('click', event => {
    const button = event.target.closest?.('[data-bh-request-pick]'); if (!button) return;
    state.picked = state.shown[Number(button.dataset.bhRequestPick)] || null;
    paintList(); paintPicked(); setStatus(state.picked ? '' : t.pick);
    send.focus({preventScroll: true});
  });
  send.addEventListener('click', () => {
    const row = state.picked; if (!row || !/^[a-z0-9-]{1,60}$/.test(row[1]) || REQUEST_EXCLUDED.includes(row[1])) return;
    try { ctx.count?.(row[1], REQUEST_BASE); } catch { /* counting never blocks the thank-you */ }
    panel.innerHTML = '<p class="bh-request-thanks" role="status" tabindex="-1">' + esc(t.thanks) + '</p>';
    open.hidden = true; root.querySelector('p > span')?.setAttribute('hidden', '');
    panel.querySelector('.bh-request-thanks')?.focus({preventScroll: true});
    ctx.reply?.(row[1]);
  });
  paintPicked();
  return {show, toggle: () => show(panel.hidden), state};
}
