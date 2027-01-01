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
  var TEXT = 'BWToolsText,"Space Grotesk",Arial,sans-serif';
  // The section itself: light page ground, no band, no stripes. It closes the page; the dark footer starts after a clear gap (1 Jan 2027, second design).
  var S4 = '#comp-mozmgdoo#comp-mozmgdoo#comp-mozmgdoo#comp-mozmgdoo';
  var PAGE_CSS = 'html[data-bw-tool-offer] body ' + S4 + '{background:#FAFAF5!important;background-image:none!important;border:0!important;border-radius:0!important;padding:32px 12px 8px!important;margin:0!important;width:100%!important;max-width:none!important;box-sizing:border-box!important}' +
    'html[data-bw-tool-offer].bw-tools-shell-v2 body ' + S4 + '{padding-bottom:32px!important}' +
    '@media (min-width:1000px){html[data-bw-tool-offer].bw-shell-v3 body ' + S4 + '{float:none!important;clear:both!important;padding:48px 0 0!important}html[data-bw-tool-offer].bw-tools-shell-v2 body ' + S4 + '{padding:48px 24px!important}}';
  var CSS = ':host{all:initial;display:block;container-type:inline-size;width:100%;max-width:1184px;margin:0 auto}*{box-sizing:border-box}' +
    '.head{margin:0 4px 14px;color:#123D18;font:700 24px/1.15 Wobby,Fraunces,Georgia,serif}' +
    '.card{display:grid;grid-template-columns:minmax(0,1fr);overflow:hidden;border:1px solid #DCE8C8;border-radius:12px;background:#fff;color:#1F2A1F;text-align:left}' +
    '.pic{position:relative;display:flex;align-items:center;justify-content:center;height:300px;overflow:hidden;background:#E9EEDD}.pic img{display:block;width:100%;height:100%;object-fit:contain}' +
    '.flat{padding:14px}.print{padding:22px}.print img{width:auto;height:100%;max-width:100%;box-shadow:0 2px 4px rgba(16,36,20,.18),0 12px 26px rgba(16,36,20,.2)}' +
    '.scene{height:auto;aspect-ratio:var(--r)}.scene img{object-fit:cover}' +
    '.pic span{position:absolute;left:10px;bottom:10px;padding:4px 9px;border-radius:6px;background:rgba(16,36,20,.88);color:#FAFAF5;font:600 13px/1.3 ' + TEXT + '}.pic span+span{left:calc(50% + 10px)}' +
    '.copy{display:flex;flex-direction:column;justify-content:center;gap:10px;min-width:0;padding:20px 20px 22px}' +
    '.kind{margin:0;color:#2F6B32;font:600 14px/1.3 ' + TEXT + '}' +
    'h3{margin:0;color:#102414;font:700 26px/1.12 Wobby,Fraunces,Georgia,serif;overflow-wrap:break-word;text-wrap:balance}h3 a{color:inherit;text-decoration:none}' +
    '.text{margin:0;color:#3A463A;font:400 16px/1.5 ' + TEXT + '}.ship{margin:0;color:#566256;font:400 14px/1.45 ' + TEXT + '}' +
    '.go{display:flex;align-items:center;justify-content:center;width:100%;min-height:50px;margin-top:8px;padding:13px 26px;border:0;border-radius:999px;background:#FFE600;color:#102414;font:700 16px/1.15 ' + TEXT + ';text-align:center;text-decoration:none;cursor:pointer}' +
    '.go:hover{background:#FFD500}a:focus-visible,button:focus-visible,input:focus-visible{outline:3px solid #2F6B32;outline-offset:3px;border-radius:8px}.go:focus-visible{border-radius:999px}' +
    'form{display:flex;flex-wrap:wrap;gap:10px;width:100%;margin:8px 0 0}form .go{margin:0}label{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}' +
    'input{flex:1 1 220px;min-width:0;min-height:50px;padding:10px 16px;border:1px solid #8AA383;border-radius:12px;background:#fff;color:#1F2A1F;font:400 16px/1.2 ' + TEXT + '}input::placeholder{color:#5D695D;opacity:1}' +
    '.say{flex:1 0 100%;margin:0;color:#9B2C1A;font:500 14px/1.4 ' + TEXT + '}.say:empty{display:none}' +
    '.credit{margin:0;font:400 12px/1.4 ' + TEXT + '}.credit a{color:#566256}' +
    '@container (min-width:640px){.head{font-size:30px;margin:0 0 18px}.card{grid-template-columns:minmax(0,46%) minmax(0,1fr)}.card.sc{grid-template-columns:minmax(0,min(46%,calc(400px * var(--r)))) minmax(0,1fr)}.pic{height:auto;min-height:360px}.scene{min-height:0;align-self:stretch}.pic img{position:absolute;inset:0;width:100%;height:100%}.flat img{inset:16px;width:calc(100% - 32px);height:calc(100% - 32px)}.print img{position:static;width:auto;height:316px}.copy{padding:36px 40px;gap:12px}h3{font-size:34px}.text{font-size:18px}.go{width:auto;align-self:flex-start;min-width:190px}form .go{flex:0 0 auto}}' +
    '@media (forced-colors:active){.go{border:1px solid ButtonText}}';

  function build(id) {
    var card = data.cards[id], host = el('div');
    host.setAttribute(HOST, id);
    host.style.cssText = 'display:block!important;width:100%!important;max-width:1184px!important;margin:0 auto!important;align-self:center!important';
    var shadow = host.attachShadow({ mode: 'open' }), style = el('style', '', CSS), box = el('div', 'card');
    // flat = product photo on a plain light ground (the ground fills the picture area), print = bare artwork (stands on the page tint), scene = fills the area.
    var pic = el('a', 'pic ' + (/^(flat|print|scene)$/.test(card.show) ? card.show : 'flat')), img = el('img');
    if (/^#[0-9A-F]{6}$/i.test(card.ground || '')) pic.style.background = card.ground;
    if (/scene/.test(pic.className)) box.className = 'card sc';
    box.style.setProperty('--r', String(Math.min(1.9, Math.max(0.85, card.w / card.h))));
    pic.href = card.href; pic.tabIndex = -1; pic.setAttribute('aria-hidden', 'true');
    img.alt = ''; img.width = card.w; img.height = card.h; img.decoding = 'async'; img.loading = 'lazy'; img.src = image(card);
    img.onerror = function () { pic.style.display = 'none'; };
    pic.appendChild(img);
    (card.labels || []).forEach(function (t) { pic.appendChild(el('span', '', t)); });
    var copy = el('div', 'copy'), h = el('h3'), a = el('a', '', card.title);
    a.href = card.href; h.appendChild(a);
    copy.appendChild(el('p', 'kind', card.kind)); copy.appendChild(h); copy.appendChild(el('p', 'text', card.text));
    // Parcels: what the reader has to know before the tap. Digital products say it in their kind line.
    if (/^\/product-page\//.test(card.href)) copy.appendChild(el('p', 'ship', (/to order/i.test(card.text) ? '' : 'Made to order. ') + (inGermany() ? 'Free shipping in Germany.' : 'I ship to the EU and the US.')));
    box.appendChild(pic); box.appendChild(copy);
    if (id === 'street-1928' && inGermany()) copy.appendChild(addressForm(id, card));
    else { var go = el('a', 'go', card.cta); go.href = card.href; copy.appendChild(go); }
    if (card.credit) { var p = el('p', 'credit'), c = el('a', '', card.credit.text); c.href = card.credit.href; c.target = '_blank'; c.rel = 'noopener'; p.appendChild(c); copy.appendChild(p); }
    shadow.appendChild(style); shadow.appendChild(el('h2', 'head', 'From my Berlin store'));
    shadow.appendChild(box);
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
  function start() {
    if (!document.getElementById('bw-tool-offer-page')) { var st = el('style', '', PAGE_CSS); st.id = 'bw-tool-offer-page'; document.head.appendChild(st); }
    apply(); watch();
  }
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
