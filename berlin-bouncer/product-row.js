/* One small product row on the result screen (25 Dec 2026, 4-week test): the Berlin Dresscode Hoodie, under the email box, on every
   ending. Off unless product-row.json answers {"on": true}. It never touches the email box. Counters carry no address and no id. */
(function () {
  'use strict';
  var COUNT_MESSAGE = 'bw-berghain-bouncer-count';
  var HREF = 'https://www.walkofberlin.com/product-page/berlin-dresscode-hoodie?utm_source=berghain-bouncer&utm_medium=game&utm_campaign=dresscode-hoodie';
  var on = false, shown = false, row = null, counted = {};

  function isQa() { return typeof window.bwBouncerIsQa === 'function' && window.bwBouncerIsQa(); }
  function count(step) {
    if (counted[step] || isQa() || !window.parent || window.parent === window) return;
    counted[step] = true;
    var origin = typeof window.bwBouncerParentOrigin === 'function' ? window.bwBouncerParentOrigin() : '';
    try { window.parent.postMessage({ type: COUNT_MESSAGE, step: step }, origin || '*'); } catch (error) { /* counting is optional */ }
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  /* Directly under the email box when it is there; otherwise above share and replay. */
  function place() {
    var container = document.getElementById('result-container');
    var box = container.querySelector('.mail-box');
    if (box) {
      if (box.nextElementSibling !== row) box.after(row);
    } else {
      var actions = container.querySelector('.action-row');
      if (row.nextElementSibling !== actions) actions.before(row);
    }
  }

  function build() {
    row = el('div', 'product-row');
    var thumb = el('img', 'product-row-thumb');
    thumb.src = 'assets/dresscode-hoodie-thumb.webp';
    thumb.alt = ''; thumb.width = 60; thumb.height = 60; thumb.loading = 'lazy';
    var copy = el('div', 'product-row-copy');
    var link = el('a', 'product-row-link', 'See the Berlin Dresscode Hoodie');
    link.href = HREF; link.target = '_blank'; link.rel = 'noopener';
    link.addEventListener('click', function () { count('productrow-click'); });
    link.addEventListener('auxclick', function (event) { if (event.button === 1) count('productrow-click'); });
    copy.append(el('p', 'product-row-line', 'Berlin\u2019s dress code, on a hoodie.'), link);
    row.append(thumb, copy);
    place();
    document.getElementById('bw-bouncer-sim').classList.add('has-productrow');
    /* The email box is built after its own switch file answers: keep the row under it. */
    new MutationObserver(place).observe(document.getElementById('result-container'), { childList: true });
    if ('IntersectionObserver' in window) {
      var observer = new IntersectionObserver(function (entries) {
        if (entries.some(function (entry) { return entry.isIntersecting && entry.intersectionRatio >= 0.5; })) { observer.disconnect(); count('productrow-seen'); }
      }, { threshold: [0.5] });
      observer.observe(row);
    }
  }

  function paint() {
    if (!on || !shown) return;
    if (!row) build();
    count('productrow-view');
  }

  window.BWBouncerProductRow = {
    result: function () { shown = true; paint(); },
    reset: function () { shown = false; }
  };

  window.fetch('product-row.json', { cache: 'no-store' }).then(function (response) {
    return response.ok ? response.json() : null;
  }).then(function (data) {
    if (data && data.on === true) { on = true; paint(); }
  }).catch(function () { /* off */ });
})();
