/* Berlin Then and Now: EUR 15 on every date (B17, Yusuf, 26 Oct 2026). Checkout prices are enforced separately in Wix. */
(() => {
  'use strict';
  const VERSION = '20261026-eur15';
  if (window.BWTourOffer && window.BWTourOffer.version === VERSION) {
    if (document.readyState !== 'loading') window.BWTourOffer.refresh();
    return;
  }
  // The old pages still print the former EUR 25; every tour mention now shows EUR 15, no end date.
  const active = () => true;
  const price = () => 15;
  const scopes = 'bw-home-two-doors,bw-route-story,bw-meeting-point,bw-then-now-landing,bw-the-guide,.bw-footer-note,.bw-home-booking-facts,.bw-blog-booking-facts,.bw-c-rail-choice-walk,.bw-c-tourband-sub,.bw-ci-rt-line,.bw-exit-copy,.bw-tools-shell-v2-tour-facts,#bw-ca05-strip,[data-bw-tour-offer-scope]';
  const excluded = 'bw-tour-checkout,[data-bw-offer-price],.home-budget,script,style,textarea,input,select,code,pre,del';
  const context = /Berlin Then and Now|2[.,]5\s*h(?:ours?)?|11 stops|archive photo|World Clock|max(?:imum)?\s*10|walking tour with me/i;
  const token = /(?:€\s*25|EUR\s+25)(?:[.,]00)?(?!\d|[.,]\d)/g;
  // Same pattern without the global flag: a cheap first test before any ancestor work.
  const hasToken = /(?:€\s*25|EUR\s+25)(?:[.,]00)?(?!\d|[.,]\d)/;
  const roots = new Set([document]);
  const pending = new Set();
  const definitions = new Map();
  const styleValues = new Map();
  const replaced = new Set();
  const schemas = new Map();
  let scheduled = false;
  let started = false;
  let campaignActive;
  let boundaryTimer;
  const observer = new MutationObserver(changes);

  function matching(root, selector) {
    return [...(root.nodeType === 1 && root.matches(selector) ? [root] : []),
      ...(root.querySelectorAll ? root.querySelectorAll(selector) : [])];
  }
  // textContent.length < limit without building the whole string of a large container.
  function shortText(element, limit) {
    let length = 0;
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) { length += walker.currentNode.nodeValue.length; if (length >= limit) return false; }
    return true;
  }
  function styleOnce(element, value) {
    if (!styleValues.has(value)) {
      const sample = document.createElement('span');
      sample.style.cssText = value;
      styleValues.set(value, sample.style.cssText);
    }
    const normalized = styleValues.get(value);
    if (element.style.cssText !== normalized) element.style.cssText = normalized;
  }
  function inheritedScope(root) {
    let host = root.getRootNode().host;
    while (host) {
      if (host.matches(scopes) || host.closest(scopes)) return true;
      host = host.getRootNode().host;
    }
    return false;
  }

  function inTour(node, inherited) {
    let p = node.parentElement;
    if (!p || p.closest(excluded)) return false;
    if (inherited || p.closest(scopes)) return true;
    // In tools and audio pages only the nearby guided-tour paragraph qualifies.
    for (let depth = 0; p && depth < 3; depth++, p = p.parentElement) {
      if (/^(BODY|HTML|MAIN)$/.test(p.tagName)) break;
      const text = p.textContent || '';
      if (text.length < 700 && context.test(text)) return true;
    }
    return false;
  }
  function display(node) {
    const text = node.nodeValue;
    if (node.parentElement.closest('summary') && /^What is included in the €25\?$/.test(text.trim())) {
      node.nodeValue = 'What is included in the walk?'; return;
    }
    token.lastIndex = 0;
    if (!token.test(text)) return;
    token.lastIndex = 0;
    const fragment = document.createDocumentFragment();
    let at = 0, m;
    while ((m = token.exec(text))) {
      fragment.append(document.createTextNode(text.slice(at, m.index)));
      const span = document.createElement('span');
      span.dataset.bwOfferPrice = '';
      span.dataset.regularPrice = m[0];
      span.style.cssText = 'display:inline;white-space:normal';
      span.style.cssText = 'display:inline;white-space:nowrap';
      span.textContent = '€15';
      fragment.append(span); replaced.add(span);
      at = m.index + m[0].length;
    }
    fragment.append(document.createTextNode(text.slice(at)));
    node.replaceWith(fragment);
  }
  function tidy(root) {
    // Price replacements inherit the surrounding line; never introduce block rows in fact bars or chips.
    for (const span of matching(root, '[data-bw-offer-price]')) {
      styleOnce(span, 'display:inline;white-space:nowrap');
      replaced.add(span);
    }
    // The published Wix frontend still emits the old date detail on every guest/date render.
    // Keep this removal narrow; the selected-date pricing and all payment rules remain untouched.
    for (const detail of matching(root, 'small')) {
      if (!detail.matches('bw-tour-checkout .bwtc-guests .bwtc-hint small')) continue;
      if (/^For walks from 8 Oct to 7 Nov 2026/.test(detail.textContent.trim())) {
        const lineBreak = detail.previousSibling;
        if (lineBreak && lineBreak.nodeName === 'BR') lineBreak.remove();
        detail.remove();
      }
    }
  }
  function updateSchema(root) {
    for (const script of matching(root, 'script[type="application/ld+json"]')) {
      if (schemas.get(script)?.rendered === script.textContent) continue;
      let json; try { json = JSON.parse(script.textContent); } catch { continue; }
      let changed = false;
      const walk = (value, tour = false) => {
        if (!value || typeof value !== 'object') return;
        if (Array.isArray(value)) { value.forEach(x => walk(x, tour)); return; }
        tour = tour || /Then and Now/i.test(value.name || '') || /then-and-now/.test(value.url || value['@id'] || '');
        if (tour && value['@type'] === 'Offer' && Number(value.price) === 25 && value.priceCurrency === 'EUR') {
          value.price = 15; delete value.priceValidUntil; changed = true;
        }
        Object.values(value).forEach(x => walk(x, tour));
      };
      walk(json);
      if (changed) {
        const original = script.textContent, rendered = JSON.stringify(json);
        schemas.set(script, { original, rendered });
        script.textContent = rendered;
      } else schemas.delete(script);
    }
  }
  // A shadow root is invisible to the document observer. Discover it once on
  // insertion or custom-element upgrade, then observe only its own changes.
  function discover(element) {
    if (element.shadowRoot) {
      roots.add(element.shadowRoot);
      visit(element.shadowRoot);
    }
    const name = element.localName;
    if (!name?.includes('-') || customElements.get(name)) return;
    if (!definitions.has(name)) {
      const hosts = new Set();
      definitions.set(name, hosts);
      customElements.whenDefined(name).then(() => {
        definitions.delete(name);
        for (const host of hosts) if (host.isConnected) enqueue(host);
      });
    }
    definitions.get(name).add(element);
  }
  function visit(root) {
    if (!root.isConnected && root !== document) return;
    const inherited = inheritedScope(root);
    const nodes = [];
    const inspect = node => {
      if (node.nodeType === 1) discover(node);
      else if (node.nodeType === 3 && hasToken.test(node.nodeValue) && inTour(node, inherited)) nodes.push(node);
    };
    inspect(root);
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) inspect(node);
    nodes.forEach(display);
    tidy(root);
    updateSchema(root);
  }
  function enqueue(node) {
    if (!started || !node?.isConnected) return;
    // Text mutations need their small parent, including a JSON-LD script or
    // a re-rendered checkout hint. Never promote a mutation to the whole page.
    if (node.nodeType === 3) node = node.parentNode;
    if (node) pending.add(node);
    if (!scheduled) { scheduled = true; requestAnimationFrame(flush); }
  }
  function changes(records) {
    if (!active()) { if (campaignActive) refresh(); return; }
    for (const record of records) {
      if (record.type === 'characterData') enqueue(record.target);
      else {
        // Replacing script text or a compact paragraph may change an existing
        // price sibling. Restrict that contextual rescan to a small container.
        const target = record.target;
        if (target.nodeType === 1 && !/^(BODY|HTML|MAIN)$/.test(target.tagName) &&
            shortText(target, 700)) enqueue(target);
        else for (const node of record.addedNodes) enqueue(node);
      }
    }
  }
  function reconnect() {
    if (!started || !active()) return;
    for (const root of roots) {
      if (root !== document && !root.host.isConnected) { roots.delete(root); continue; }
      observer.observe(root, { childList: true, subtree: true, characterData: true });
    }
  }
  function flush() {
    scheduled = true;
    if (!active()) { scheduled = false; refresh(); return; }
    // Include already queued external work, then suspend observation while
    // applying our own DOM changes. Those writes cannot schedule another pass.
    changes(observer.takeRecords());
    observer.disconnect();
    const work = [...pending]; pending.clear();
    scheduled = false;
    try {
      for (const root of work) {
        if (work.some(other => other !== root && other.contains(root))) continue;
        visit(root);
      }
      for (const span of replaced) if (!span.isConnected) replaced.delete(span);
      for (const script of schemas.keys()) if (!script.isConnected) schemas.delete(script);
    } finally { reconnect(); }
  }
  function scheduleBoundary() {
    clearTimeout(boundaryTimer);
    const next = null; // No campaign boundary: EUR 15 has no end date.
    if (next !== null) boundaryTimer = setTimeout(refresh, 0);
  }
  function restore(root) {
    const within = node => {
      if (!root) return true;
      for (let target = node; target; target = target.getRootNode().host) {
        if (root.contains(target)) return true;
      }
      return false;
    };
    for (const span of replaced) {
      if (!within(span)) continue;
      if (span.isConnected) span.replaceWith(document.createTextNode(span.dataset.regularPrice));
      replaced.delete(span);
    }
    for (const [script, value] of schemas) {
      if (!within(script)) continue;
      if (script.isConnected && script.textContent === value.rendered) script.textContent = value.original;
      schemas.delete(script);
    }
  }
  // Paint an already-connected component before DOMContentLoaded without
  // observing the still-parsing Wix document or copying campaign logic.
  function render(root) {
    if (!root?.isConnected || root.ownerDocument !== document || ![1, 11].includes(root.nodeType)
      || root === document.documentElement || root === document.body) return false;
    if (started) changes(observer.takeRecords());
    observer.disconnect();
    try {
      if (active()) visit(root);
      else restore(root);
    } finally { reconnect(); }
    return true;
  }
  function refresh() {
    started = true;
    observer.disconnect();
    pending.clear();
    campaignActive = active();
    if (!campaignActive) restore();
    else if (document.body) {
      try { visit(document); } finally { reconnect(); }
    }
    scheduleBoundary();
  }
  window.BWTourOffer = Object.freeze({ version: VERSION, active, price, refresh, render });
  // The deferred body copy can start us after parsing but before this event.
  const start = () => { if (!started) refresh(); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
  else start();
  // DOM insertion handles SPA renders. Waking a suspended page only checks the
  // campaign boundary; it does not walk the document again on every focus.
  const checkBoundary = () => { if (started && active() !== campaignActive) refresh(); };
  document.addEventListener('visibilitychange', checkBoundary);
  window.addEventListener('pageshow', checkBoundary);
})();

// Included gifts runtime; its selectors never alter other tours or prices.
(() => { import('https://app.berlinwalk.com/tour-gifts/booking-runtime.mjs?v=20261008-gifts1').catch(() => {}); })();
