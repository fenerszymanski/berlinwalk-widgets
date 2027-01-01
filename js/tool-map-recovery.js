
/* Loaded after the original locally hosted Leaflet library. Keep place data
   available during outages. Only a visitor action can request an asset again. */
(() => {
  'use strict';
  const config = document.currentScript.dataset;
  const target = document.getElementById(config.bwMap);
  if (!target || !document.documentElement.hasAttribute('data-bw-ui')) return;
  const lib = document.querySelector('script[src$="/leaflet.min.js"][integrity]');
  let css = document.querySelector('link[rel="stylesheet"][href$="/leaflet.min.css"][integrity]');
  let tileLayer, resetTimer, timeout, inFlight = false, retried = false, reloadOnly = false;
  const box = document.createElement('div');
  const shadow = box.attachShadow({mode:'open'});
  shadow.innerHTML = `<style>
    :host { display:block; min-width:0; max-width:100%; margin:8px 0; color:#123d18; font:inherit; }
    *, *::before, *::after { box-sizing:border-box; }
    .note { display:flex; flex-wrap:wrap; align-items:center; gap:8px; padding:10px 12px; background:#fff9cb; color:#123d18; border:1px solid #c6b56c; border-radius:10px; text-align:left; font:inherit; }
    span, output { display:block; font-size:14px; font-weight:550; line-height:1.45; overflow-wrap:anywhere; }
    span { color:inherit; flex:1 1 152px; }
    button,select { font:inherit; font-weight:700; line-height:1.3; min-height:44px; cursor:pointer; padding:9px 12px; border-radius:8px; }
    button { font-size:14px; border:0; background:#123d18; color:#fff; }
    button:hover { background:#1b5e20; }
    :focus-visible { outline:3px solid #123d18; outline-offset:3px; }
    button[aria-disabled=true] { cursor:progress; }
    :host([data-narrow-edge]) { padding-inline:12px; box-sizing:border-box; }
    :host([data-bw-list-ready]) { background:#fff; border:1px solid #d5e0c6; padding:10px; box-sizing:border-box; border-radius:12px; }
    :host([data-bw-kept-place]) { background:#f6faf1; border:1px solid #b5c8ad; padding:12px; border-radius:12px; }
    :host([data-bw-kept-place]) button { display:block; font-size:13px; padding:6px 12px; color:#123d18; background:#fff; border:1px solid #618164; }
    label { display:block; padding:12px 0 0; color:#123d18; font-size:14px; font-weight:750; line-height:1.45; }
    select { display:block; width:100%; max-width:100%; margin:6px 0 9px; font-size:16px; background:white; border:1px solid #618164; color:#123d18; }
    a { display:inline-flex; min-height:44px; align-items:center; font-size:14px; font-weight:700; color:#123d18; text-decoration:underline; text-underline-offset:3px; }
    [hidden] { display:none!important; }
  </style><div class="note"><span role="status" aria-atomic="true"></span><button type="button"></button></div>`;
  const label = shadow.querySelector('span'), action = shadow.querySelector('button');
  const hidden = new Map();
  function hide(el) {
    if (!hidden.has(el)) hidden.set(el, [el.style.getPropertyValue('display'),el.style.getPropertyPriority('display')]);
    el.style.setProperty('display','none','important');
  }
  function restore() {
    hidden.forEach(([value,priority],el) => {
      if (value) el.style.setProperty('display',value,priority);
      else el.style.removeProperty('display');
    });
    hidden.clear();
  }
  function showPlaces() {
    const places = window.bwToolMapPlaces;
    if (!places?.length || shadow.querySelector('select')) return;
    box.setAttribute('data-bw-list-ready','');
    const caption = document.createElement('label');
    caption.textContent = config.bwLabel || 'Choose a place from the list';
    const picker = document.createElement('select');
    const info = document.createElement('output');
    const link = document.createElement('a');
    link.textContent = 'Open in Google Maps';
    link.target = '_blank'; link.rel = 'noopener noreferrer';
    places.forEach((place,i) => picker.add(new Option(place.name || place.title, String(i))));
    const choose = () => {
      const row = places[picker.value];
      const coords = row.coords || row.ll || [row.lat,row.lng ?? row.lon];
      const name = row.name || row.title;
      info.textContent = [name, row.address, row.area || row.district, row.station, row.details].filter(Boolean).join(' · ');
      const query = row.search || (coords.length === 2 && coords.every(Number.isFinite) ? coords.join(',') : '');
      link.hidden = !query;
      if (query) {
        link.href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(query);
        link.setAttribute('aria-label', 'Open in Google Maps: ' + name);
      } else link.removeAttribute('href');
    };
    picker.addEventListener('change',() => {
      picker.dataset.chosen = 'yes';
      choose();
    });
    caption.append(picker);
    shadow.append(caption,info,link);
    choose();
  }
  function position(kind) {
    if (box.isConnected) return;
    if ((kind === 'library' || kind === 'data') && config.bwPending) {
      const waiting = Array.from(document.querySelectorAll(config.bwPending));
      if (waiting.length) {
        waiting[0].before(box);
        waiting.forEach(hide);
        const loading = document.getElementById('bw-atm-live');
        if (loading) hide(loading.parentElement);
        showPlaces();
      }
    }
    if (!box.isConnected) {
      let anchor = document.getElementById(config.bwAnchor) || target;
      while (anchor.parentElement && anchor.parentElement !== document.body) {
        const parent = anchor.parentElement;
        const style = getComputedStyle(parent);
        const child = getComputedStyle(anchor);
        if (!['absolute','fixed'].includes(child.position)
          && !/grid|flex/.test(style.display) && style.display !== 'none'
          && (!parent.clientWidth || parent.clientWidth >= Math.min(205,window.innerWidth - 44))
          && (style.overflowY === 'visible' || parent.offsetHeight > target.offsetHeight + 20)) break;
        anchor = parent;
      }
      anchor.before(box);
    }
    if (!box.getClientRects().length || box.clientWidth < 104) document.body.prepend(box);
    box.toggleAttribute('data-narrow-edge',box.getBoundingClientRect().left < 10);
  }
  function note(kind,text,button) {
    box.dataset.bwMapRecovery = kind;
    if (label.textContent !== text) label.textContent = text;
    if (action.textContent !== button) action.textContent = button;
    action.setAttribute('aria-disabled',String(inFlight));
    position(kind);
  }
  function resolve() {
    const focusBack = shadow.activeElement === action;
    if (shadow.querySelector('select[data-chosen]')) {
      // Only carry forward a choice the visitor actually made in the temporary list.
      const saved = document.createElement('aside');
      saved.setAttribute('data-bw-kept-place','');
      saved.setAttribute('aria-label','Place selected while loading the map');
      const dismiss = document.createElement('button');
      dismiss.type = 'button';
      dismiss.textContent = 'Dismiss';
      dismiss.setAttribute('aria-label','Dismiss selected place');
      const inner = saved.attachShadow({mode:'open'});
      inner.append(shadow.querySelector('style').cloneNode(true),shadow.querySelector('output'),shadow.querySelector('a'),dismiss);
      dismiss.addEventListener('click',() => {
        saved.remove();
        if (!target.hasAttribute('tabindex')) target.tabIndex = -1;
        target.focus({preventScroll:true});
      });
      box.before(saved);
    }
    box.removeAttribute('data-bw-list-ready');
    box.remove();
    restore();
    shadow.querySelectorAll('label,output,a').forEach(el => el.remove());
    if (focusBack) {
      const dest = target.getClientRects().length ? target : target.parentElement;
      if (dest && !dest.hasAttribute('tabindex')) dest.tabIndex = -1;
      dest?.focus({preventScroll:true});
    }
  }
  function hasStyles(node) {
    if (!node?.sheet) return false;
    try { return node.sheet.cssRules.length > 0; }
    catch {
      // A refused same-origin stylesheet can still have an unreadable sheet.
      const pane = target.querySelector('.leaflet-pane');
      return !!pane && getComputedStyle(pane).position === 'absolute';
    }
  }
  function collapse() {
    const wrapper = target.closest('.bw-map-container,.bw-map-wrap,.mapbox,.gl-mapbox,.ts-mapbox');
    const item = wrapper && !wrapper.querySelector('input,button:not(.leaflet-control-zoom-in,.leaflet-control-zoom-out),select') ? wrapper : target;
    if (item.contains(box)) item.before(box);
    hide(item);
  }
  function assets() {
    if (inFlight) return false;
    if (window.bwToolMapMissingData) {
      note('data','The place data did not load. Check your connection.','Reload tool');
      return false;
    }
    if ((!window.L?.map && lib) || reloadOnly) {
      const canStart = !reloadOnly && typeof window.bwToolMapStart === 'function';
      let text = retried ? 'The map is still unavailable. Check your connection.' : 'The map did not load. Check your connection and try again.';
      if (!canStart) text = config.bwOwnNotice !== undefined ? 'Reloading resets this view.' : 'The map did not load. Reload this tool to try again.';
      note('library',text,canStart ? 'Try again' : 'Reload tool');
      if (!config.bwPending && config.bwOwnNotice === undefined) collapse();
      return false;
    }
    if (css && !hasStyles(css)) {
      note('style','The map styles did not load. Try again to see the map.','Try again');
      collapse();
      return false;
    }
    return true;
  }
  function inspect() {
    if (!assets()) return;
    const tiles = Array.from(target.querySelectorAll('img.leaflet-tile')).filter(img=>img.getAttribute('src')&&!img.src.startsWith('data:'));
    if (tiles.length && tiles.every(img=>img.complete && !img.naturalWidth)) {
      clearTimeout(timeout);
      const canRetry = !!tileLayer?.getContainer?.();
      const text = config.bwOwnTiles !== undefined ? 'Try loading the streets again.' : retried ? 'The map background is still unavailable.' : 'The map background did not load.';
      note('tiles',text,canRetry?'Retry tiles':'Reload tool');
    } else if (tiles.some(img=>img.naturalWidth) || !tiles.length) {
      clearTimeout(timeout);
      if (box.isConnected) resolve();
      retried = false;
    }
  }
  function schedule() {
    clearTimeout(resetTimer);
    resetTimer = setTimeout(inspect,480);
  }
  function track() {
    const next = window.bwToolTiles;
    if (next && tileLayer !== next) {
      if (tileLayer) tileLayer.off('load tileload tileerror', schedule);
      tileLayer = next;
      tileLayer.on('load tileload tileerror', schedule);
    }
    schedule();
  }
  function loadAsset(original) {
    const fresh = document.createElement(original.localName);
    fresh.crossOrigin = original.crossOrigin;
    fresh.integrity = original.integrity;
    if (fresh.localName === 'link') {
      fresh.rel = 'stylesheet'; fresh.href = original.href;
    } else fresh.src = original.src;
    return new Promise(ok=>{
      const finish = success => {
        clearTimeout(timeout);
        fresh.onload = fresh.onerror = null;
        if (!success) fresh.remove();
        ok(success);
      };
      timeout = setTimeout(() => {
        if (fresh.localName === 'script') reloadOnly = true;
        finish(false);
      },12000);
      fresh.onload = () => {
        if (fresh.localName === 'link' && hasStyles(fresh)) css = fresh;
        finish(true);
      };
      fresh.onerror = () => finish(false);
      original.after(fresh);
    });
  }
  action.addEventListener('click',async () => {
    if (inFlight || action.getAttribute('aria-disabled') === 'true') return;
    const kind = box.dataset.bwMapRecovery;
    if (action.textContent === 'Reload tool') { location.reload();return; }
    inFlight = true;retried = true;
    note(kind,'Trying the map again…','Loading…');
    if (kind === 'tiles') {
      tileLayer.redraw();
      inFlight = false;
      timeout = setTimeout(() => {
        if (box.isConnected) note(kind,'The map background is taking too long.','Retry tiles');
      },12000);
      schedule();return;
    }
    const ok = await loadAsset(kind === 'library' ? lib : css);
    inFlight = false;
    if (!ok) { assets();return; }
    if (kind === 'library') {
      if (!window.L?.map) { assets();return; }
      const start = window.bwToolMapStart;
      delete window.bwToolMapStart;
      delete window.bwToolMapPlaces;
      restore();
      start();
    } else {
      if (!hasStyles(css)) { assets();return; }
      restore();
      window.dispatchEvent(new Event('resize'));
    }
    resolve();
    if (assets()) track();
  });
  const imageEvent = e => { if (e.target?.classList?.contains('leaflet-tile')) track(); };
  target.addEventListener('error',imageEvent,true);
  target.addEventListener('load',imageEvent,true);
  function ready() { if (assets()) track(); }
  if (document.readyState !== 'complete') window.addEventListener('DOMContentLoaded',ready,{once:true});
  else ready();
})();
