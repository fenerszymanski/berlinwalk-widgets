// tool-store-offer.js (1 Jan 2027). Yusuf: the tour box under every /tools/<slug> page becomes the store product that fits that tool, like on the blog.
// Which product: js/tool-store-offers.json (slug -> card for readers I can post a parcel to, and a digital one for everybody else; "none" = nothing is sold there).
// The Wix embed "BerlinTools Store Offer" hides the native tour section (#comp-mozmgdoo) at first paint and loads this file. Nothing found or no answer:
// the section stays hidden, the tour box does not come back. Way back: switch that embed off.
// Counter: cookie-free path counts, /tool-offer/<card>/step-end-<seen|click>. Country = the browser's time zone, read in the page and sent nowhere.
(function () {
  'use strict';
  if (window.__bwToolOffer) { window.__bwToolOffer(); return; }
  var BASE = 'https://fenerszymanski.github.io/berlinwalk-widgets/';
  var DATA_URL = BASE + 'js/tool-store-offers.json?v=1';
  var COUNTER_URL = 'https://app.berlinwalk.com/api/traffic-count';
  var SECTION = 'comp-mozmgdoo';
  var HOST = 'data-bw-tool-offer-host';
  var ROOT_ATTR = 'data-bw-tool-offer';
  var STREET_KEY = 'bwYsStreet'; // read once by storefront/20261022-c4/street-configurator.js, same key as the address row on the blog
  // Same list as PARCEL_ZONES in js/early-gift-strip.js: parcels go to Germany, the EU and the US.
  var PARCEL_ZONES = /^(?:Europe\/(?:Berlin|Busingen|Vienna|Brussels|Sofia|Zagreb|Nicosia|Prague|Copenhagen|Tallinn|Helsinki|Mariehamn|Paris|Athens|Budapest|Dublin|Rome|Riga|Vilnius|Luxembourg|Malta|Amsterdam|Warsaw|Lisbon|Bucharest|Bratislava|Ljubljana|Madrid|Stockholm)|Asia\/(?:Nicosia|Famagusta)|America\/(?:New_York|Chicago|Denver|Los_Angeles|Phoenix|Detroit|Boise|Anchorage|Juneau|Indiana\/.+|Kentucky\/.+|North_Dakota\/.+))$/;
  var root = document.documentElement;
  var data = null, counted = {}, seen = null;

  function slug() {
    var m = location.pathname.toLowerCase().match(/^\/tools\/([^\/]+)\/?$/);
    try { return m ? decodeURIComponent(m[1]) : ''; } catch (e) { return ''; }
  }
  function zone() { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { return ''; } }
  function inGermany() { return /^Europe\/(?:Berlin|Busingen)$/.test(zone()); }
  function cardId() {
    var row = data && Object.prototype.hasOwnProperty.call(data.tools, slug()) ? data.tools[slug()] : null;
    var id = row ? row[PARCEL_ZONES.test(zone()) ? 0 : 1] : 'none';
    return id !== 'none' && Object.prototype.hasOwnProperty.call(data.cards, id) ? id : 'none';
  }
  function count(id, step) {
    var path = '/tool-offer/' + id + '/step-end-' + step, key = location.pathname + '|' + path;
    if (counted[key]) return;
    counted[key] = true;
    try {
      if (location.hostname !== 'www.walkofberlin.com' || window.top !== window.self) return;
      if (navigator.webdriver === true || navigator.globalPrivacyControl === true) return;
      if (new URLSearchParams(location.search).get('bwqa') === '1') return;
      try { if (localStorage.getItem('bwTrafficCountOptOut') === '1') return; } catch (e) {}
      window.fetch(COUNTER_URL, { method: 'POST', mode: 'cors', credentials: 'omit', cache: 'no-store', keepalive: true, referrerPolicy: 'no-referrer', headers: { 'content-type': 'text/plain' }, body: JSON.stringify({ v: 1, p: path }) }).catch(function () {});
    } catch (e) {}
  }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; }
  function image(card) {
    if (/^https:/.test(card.media)) return card.media;
    return 'https://static.wixstatic.com/media/' + card.media + '/v1/fit/w_760,h_760,q_82/' + card.media.replace(/~mv2\.(\w+)$/, '.$1');
  }
  var CSS = ':host{all:initial;display:block;container-type:inline-size;width:100%}*{box-sizing:border-box}' +
    '.card{display:grid;grid-template-columns:minmax(104px,36%) minmax(0,1fr);gap:18px;align-items:start;max-width:920px;margin:0 auto;color:#FAFAF5;text-align:left}' +
    '.pic{display:block;background:#F3F0E6;border-radius:8px;overflow:hidden}.pic img{display:block;width:100%;height:100%;object-fit:cover}.wide{grid-template-columns:minmax(0,1fr);gap:16px}' +
    '.pic{position:relative}.pic span{position:absolute;left:8px;bottom:8px;padding:3px 7px;border-radius:5px;background:rgba(16,36,20,.86);color:#FAFAF5;font:600 12px/1.3 BWToolsText,"Space Grotesk",Arial,sans-serif}.pic span+span{left:calc(50% + 8px)}' +
    '.copy{display:flex;flex-direction:column;align-items:flex-start;gap:9px;min-width:0}' +
    '.kick{margin:0;color:#C5E1A5;font:600 11px/1.35 BWToolsMono,"IBM Plex Mono",ui-monospace,Menlo,monospace;letter-spacing:.08em}' +
    'h2{margin:0;font:400 22px/1.12 Wobby,Fraunces,Georgia,serif;overflow-wrap:break-word}h2 a{color:inherit;text-decoration:none}' +
    '.text{margin:0;color:rgba(250,250,245,.86);font:400 14px/1.45 BWToolsText,"Space Grotesk",Arial,sans-serif}' +
    '.go{display:inline-flex;align-items:center;justify-content:center;min-height:44px;margin-top:3px;padding:12px 18px;border:0;border-radius:999px;background:#FFE600;color:#123D18;font:700 14px/1.1 BWToolsText,"Space Grotesk",Arial,sans-serif;text-align:center;text-decoration:none;cursor:pointer}' +
    '.go:hover{background:#FFF176}a:focus-visible,button:focus-visible,input:focus-visible{outline:3px solid #FFE600;outline-offset:3px;border-radius:8px}.go:focus-visible{border-radius:999px;outline-color:#FAFAF5}' +
    'form{display:flex;flex-wrap:wrap;gap:10px;width:100%;margin:0}form .go{margin:0;flex:0 0 auto}label{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}' +
    'input{flex:1 1 170px;min-width:0;min-height:46px;padding:10px 14px;border:1px solid #C5E1A5;border-radius:10px;background:#FAFAF5;color:#212121;font:400 16px/1.2 BWToolsText,"Space Grotesk",Arial,sans-serif}' +
    '.say{flex:1 0 100%;margin:0;color:#FFE600;font:500 13px/1.4 BWToolsText,"Space Grotesk",Arial,sans-serif}.say:empty{display:none}' +
    '.credit{margin:0;font:400 11px/1.4 BWToolsText,"Space Grotesk",Arial,sans-serif}.credit a{color:#C5E1A5}' +
    '@container (min-width:620px){.card,.wide{grid-template-columns:220px minmax(0,1fr);gap:30px;align-items:center}.wide{grid-template-columns:380px minmax(0,1fr)}h2{font-size:30px}.text{font-size:16px}}' +
    '@media (forced-colors:active){.go{border:1px solid ButtonText}}';

  function build(id) {
    var card = data.cards[id], host = el('div');
    host.setAttribute(HOST, id);
    var shadow = host.attachShadow({ mode: 'open' }), style = el('style', '', CSS), box = el('div', 'card'), ratio = card.w / card.h;
    // A landscape picture stands above the text, a portrait or square one beside it. The box keeps its shape before the picture is there.
    if (ratio > 1.1) box.className += ' wide';
    var pic = el('a', 'pic'), img = el('img');
    pic.style.aspectRatio = String(Math.min(2, Math.max(0.66, ratio)));
    pic.href = card.href; pic.tabIndex = -1; pic.setAttribute('aria-hidden', 'true');
    img.alt = ''; img.decoding = 'async'; img.loading = 'lazy'; img.src = image(card);
    img.onerror = function () { pic.style.visibility = 'hidden'; };
    pic.appendChild(img);
    (card.labels || []).forEach(function (t) { pic.appendChild(el('span', '', t)); });
    var copy = el('div', 'copy'), h = el('h2'), a = el('a', '', card.title);
    a.href = card.href; h.appendChild(a);
    copy.appendChild(el('p', 'kick', card.kicker)); copy.appendChild(h); copy.appendChild(el('p', 'text', card.text));
    box.appendChild(pic); box.appendChild(copy);
    if (id === 'street-1928' && inGermany()) copy.appendChild(addressForm(id, card));
    else { var go = el('a', 'go', card.cta); go.href = card.href; copy.appendChild(go); }
    if (card.credit) { var p = el('p', 'credit'), c = el('a', '', card.credit.text); c.href = card.credit.href; c.target = '_blank'; c.rel = 'noopener'; p.appendChild(c); copy.appendChild(p); }
    shadow.appendChild(style); shadow.appendChild(box);
    // The credit link leads to the photo source, so it is no click on the product.
    box.addEventListener('click', function (e) { var t = e.target.closest && e.target.closest('a'); if (t && !t.closest('.credit')) count(id, 'click'); });
    return host;
  }
  // The address waits in sessionStorage for the 1928 page (used once, ten minutes). It is never in a URL and never sent to the counter.
  function addressForm(id, card) {
    var f = el('form'), l = el('label', '', 'Your street and number'), i = el('input'), b = el('button', 'go', 'See it'), say = el('p', 'say');
    i.id = 'bw-tool-offer-street'; l.htmlFor = i.id; i.type = 'text'; i.placeholder = 'Street and number'; i.autocomplete = 'street-address'; i.maxLength = 120;
    say.setAttribute('role', 'status'); b.type = 'submit'; f.noValidate = true;
    f.append(l, i, b, say);
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var street = i.value.replace(/\s+/g, ' ').trim();
      if (street.length < 3) { say.textContent = 'Type a Berlin street first.'; i.focus(); return; }
      try { sessionStorage.setItem(STREET_KEY, JSON.stringify({ q: street, at: Date.now() })); } catch (err) {}
      count(id, 'click');
      location.assign(card.href);
    });
    return f;
  }
  function apply() {
    if (!slug()) { root.removeAttribute(ROOT_ATTR); return; }
    if (!data) return;
    var id = cardId(), section = document.getElementById(SECTION);
    if (root.getAttribute(ROOT_ATTR) !== id) root.setAttribute(ROOT_ATTR, id);
    if (!section) return;
    var host = section.querySelector(':scope > [' + HOST + ']');
    if (host && host.getAttribute(HOST) !== id) { host.remove(); host = null; }
    if (id === 'none' || host) return;
    host = build(id);
    section.appendChild(host);
    if (typeof IntersectionObserver !== 'function') return;
    if (seen) seen.disconnect();
    seen = new IntersectionObserver(function (rows) { rows.forEach(function (r) { if (r.isIntersecting) { count(id, 'seen'); seen.disconnect(); } }); }, { threshold: 0.4 });
    seen.observe(host);
  }
  // Wix replaces the whole <main> a few seconds after load, so the card is put back when that happens (same pattern as berlintools-shell-v3.js).
  var queued = false, watching = null;
  function schedule() { if (queued) return; queued = true; setTimeout(function () { queued = false; apply(); }, 60); }
  function watch() {
    if (watching || typeof MutationObserver !== 'function' || !document.body) return;
    watching = new MutationObserver(schedule);
    watching.observe(document.body, { childList: true, subtree: true });
    var armed = false;
    function arm() {
      if (armed || document.readyState !== 'complete' || document.visibilityState === 'hidden') return;
      armed = true;
      setTimeout(function () { watching.disconnect(); watching = null; document.removeEventListener('visibilitychange', arm); }, 20000);
    }
    window.addEventListener('load', arm, { once: true }); document.addEventListener('visibilitychange', arm); arm();
  }
  function start() { apply(); watch(); }
  window.__bwToolOffer = start;
  function load(again) {
    fetch(DATA_URL, { credentials: 'omit' }).then(function (r) { if (!r.ok) throw new Error(String(r.status)); return r.json(); }).then(function (d) {
      if (!d || d.on !== true || !d.tools || !d.cards) return;
      data = d;
      if (document.body) start(); else document.addEventListener('DOMContentLoaded', start, { once: true });
    }).catch(function () { if (again) setTimeout(function () { load(false); }, 4000); });
  }
  load(true);
})();
