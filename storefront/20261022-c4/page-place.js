// The visitor's place on a store page (26 Dec 2026). Two things threw it away:
// 1. Wix builds the bw-storefront element a second time 1.7 to 5 s after a page opened. The old element leaves, the new one is empty for a
//    moment, the document gets short and the browser jumps up (measured: a visitor at 900 stood at 265).
// 2. Back from a product to a list opened the list at the top: the list is a new document, still short when the browser tries to restore,
//    and Wix loads that document a second time (Chromium, 0.2 s after Back: this file may not have run in the first one).
// 3. Safari on the iPhone shows the list it kept in memory, at the top: the same document again, only pageshow tells (measured in real Safari).
// A spare box in body keeps the document as long as it was (as ysKeep does while somebody types), the new element gets the page that was
// drawn, and on Back the list is put where it was left. A visitor who scrolls meanwhile is never moved. Nothing leaves the browser: the
// place of a list (scroll position, card, loaded rows, and the one list last left, as drawn) stays in this tab's session storage, under a
// key kept in this history entry.
const LIST = /^\/(?:de\/)?category\//;
const VIEW = ['cityIndex', 'cityFilter', 'cityLimit', 'cityShowSets', 'fourGroup', 'fourShelf', 'fourLimit'];   // rows a list has loaded and the group chosen on it; filters and sort are in the address
const OWN_WIDGET = '[data-ml-frame],[data-gift-frame],[data-tree-host]';   // a live editor is never copied, the new element starts its own
const INPUTS = ['touchstart', 'wheel', 'keydown', 'mousedown'];
const PICTURE = 'wob-list-drawn';
const AT = 'wob-list-at:';

export function pagePlace(win) {
  const doc = win.document, history = win.history, location = win.location;
  // Without ?lang=: on the German pages Wix adds it after loading and sends a Back to the address without it (the history entry loses its state there).
  const address = () => {
    const query = new URLSearchParams(location.search); query.delete('lang');
    const rest = query.toString();
    return location.pathname + (rest ? '?' + rest : '');
  };
  const now = () => Date.now();
  const navigationType = () => {try {return win.performance.getEntriesByType('navigation')[0]?.type || '';} catch {return '';}};
  let room = null, swap = null, back = null, watching = false, saveTimer = 0, typed = null, seen = {y: 0, height: 0, vh: 0};
  let storage = null; try {storage = win.sessionStorage;} catch {}
  const listPage = () => LIST.test(location.pathname);
  const host = () => doc.querySelector('bw-storefront');
  const drawn = element => {const root = element?.shadowRoot; return !element || element.hidden ? null : root?.querySelector('.surface:not([hidden])') || root?.querySelector('.skeleton:not([hidden])') || null;};
  const viewOf = element => Object.fromEntries(VIEW.filter(key => element[key] !== undefined).map(key => [key, element[key]]));

  const hold = height => {
    if (!(height > 0) || !doc.body) return;
    if (!room) {
      room = doc.createElement('div'); room.setAttribute('aria-hidden', 'true'); room.setAttribute('data-bw-page-room', '');
      room.style.cssText = 'position:absolute;left:0;top:0;width:1px;height:0;visibility:hidden;pointer-events:none;z-index:-1';
      doc.body.appendChild(room);
    }
    room.style.height = Math.ceil(Math.max(height, parseFloat(room.style.height) || 0)) + 'px';
  };
  const drop = () => {if (swap || back) return; room?.remove(); room = null;};
  // True when the page without the spare box still reaches the bottom of the screen: taking the box away moves nothing.
  const stands = element => ((doc.getElementById('SITE_CONTAINER') || element).getBoundingClientRect().bottom >= win.innerHeight - 2);

  // A page drawn before is shown in an element that has nothing to show yet. Never under the key of a real drawing: the element's own next one replaces it.
  const paint = (element, html) => {
    const root = element.shadowRoot;
    if (!html || !root || element.revealed || element.hidden || typeof element.showWhenStyled !== 'function') return;
    let box = root.querySelector('.skeleton');
    if (root.querySelector('.surface:not([hidden])') || box?.querySelector('article[data-product],[data-early]')) return;
    try {
      element.ensureLink();
      const fresh = !box;
      if (fresh) {box = doc.createElement('div'); box.className = 'skeleton'; box.hidden = true;}
      box.dataset.key = 'carried'; box.innerHTML = html;
      box.querySelectorAll('dialog').forEach(node => node.remove());
      if (fresh) root.appendChild(box);
      element.showWhenStyled(box); element.watchSize(box);
    } catch {}
  };

  // ---- the second build ----
  const watch = () => {
    if (watching) return; watching = true;
    const step = () => {
      if (!swap) {watching = false; return;}
      const element = host(), age = now() - swap.at;
      if (element && address() === swap.path) carry(element);
      if (address() !== swap.path || age > 30000 || (!element && age > 3000) || (element && (element === swap.from ? age > 1000 : element.revealed) && stands(element))) {swap = null; watching = false; drop(); return;}
      win.setTimeout(step, 100);
    };
    win.setTimeout(step, 100);
  };
  const leave = element => {
    const box = drawn(element);
    if (!box || element.configuredFailure) return;
    swap = {from: element, at: now(), path: address(), view: viewOf(element), typed: typed?.path === address() && now() - typed.at < 10000 ? typed.value : null,
      html: box.querySelector(OWN_WIDGET) ? '' : box.innerHTML,
      height: element.appliedHeight || parseFloat(element.style.height) || 0,
      compact: element.hasAttribute('bar-compact'), gap: element.style.getPropertyValue('--bw-bar-gap')};
    if (seen.y > 0 && seen.path === swap.path) hold(Math.max(seen.height, seen.y + 2 * seen.vh));
    watch();
  };
  const enter = element => {
    if (back && back.path === address()) apply(element);
    if (!swap || swap.from === element || swap.path !== address() || now() - swap.at > 5000 || element.revealed || element.hidden) return;
    Object.assign(element, swap.view);
    if (swap.compact) {element.setAttribute('bar-compact', ''); element.style.setProperty('--bw-bar-gap', swap.gap);}
    if (swap.height) element.style.minHeight = Math.ceil(Math.max(swap.height, win.innerHeight)) + 'px';
    paint(element, swap.html);
    carry(element);
  };
  // What was typed into the search field of the results page goes on in the new element. A field still showing what it was drawn with gets it
  // (again after each new drawing); one the visitor has typed into is left alone.
  const carry = element => {
    if (!swap || swap.typed === null || element === swap.from) return;
    const root = element.shadowRoot;
    const field = root?.querySelector('.surface:not([hidden]) [data-d2-inline] input') || root?.querySelector('.skeleton [data-d2-inline] input');
    if (!field || field.value !== field.defaultValue || field.value === swap.typed) return;
    field.value = swap.typed; field.focus({preventScroll: true});
    try {field.setSelectionRange(swap.typed.length, swap.typed.length);} catch {}
  };

  // ---- the place on a list ----
  const entry = () => {
    let id = history.state?.wobList;
    if (!id) {id = Math.random().toString(36).slice(2, 10); history.replaceState({...history.state, wobList: id}, '');}
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';   // the browser tries too early, on a short page
    return id;
  };
  const keyOf = id => 'wob-list:' + id + '|' + address();
  const save = event => {
    win.clearTimeout(saveTimer);
    if (back || !storage || !listPage()) return;
    const element = host(), box = drawn(element);
    if (!box) return;
    try {
      const y = Math.round(win.scrollY); let anchor = null;
      if (y > 40) {
        const cards = [...box.querySelectorAll('article[data-product]')];
        const card = cards.find(node => {const at = node.getBoundingClientRect(); return at.width && at.bottom > 140;});
        if (card) anchor = {id: card.dataset.product, n: cards.filter(node => node.dataset.product === card.dataset.product).indexOf(card), top: Math.round(card.getBoundingClientRect().top)};
      }
      const id = entry();
      storage.setItem(keyOf(id), JSON.stringify({y, height: doc.documentElement.scrollHeight, anchor, view: viewOf(element), at: now()}));
      storage.setItem(AT + address(), id);
      // Only when the visitor taps or leaves, and only for one list: what was drawn, so Back shows it at once.
      if (event?.type === 'click' || event?.type === 'pagehide') {
        // Without the dialogs: the cart drawer holds the visitor's own cart lines, and none of that belongs in a stored copy.
        const html = box.querySelector(OWN_WIDGET) ? '' : box.innerHTML.replace(/<dialog\b[\s\S]*?<\/dialog>/g, '');
        storage.removeItem(PICTURE);
        if (html && html.length < 1500000) storage.setItem(PICTURE, JSON.stringify({key: keyOf(id), html, at: now()}));
      }
    } catch {}
  };
  const apply = element => {
    if (!back || back.applied === element || !element.shadowRoot) return;
    back.applied = element; element.homePositioned = true;   // the list's own "show the chosen section" step stands aside
    const view = back.record.view || {};
    Object.assign(element, view);
    if (back.html) {paint(element, back.html); return;}
    const box = element.shadowRoot.querySelector('.skeleton');
    if (box && Object.keys(view).length) {box.dataset.key = ''; element.render?.();}
  };
  const stop = () => {
    if (!back) return;
    for (const type of INPUTS) win.removeEventListener(type, stop, true);
    back = null;
    const element = host();
    if (!swap && element && !stands(element)) win.setTimeout(drop, 3000); else drop();
  };
  // Which list place belongs to this history entry. A fresh visit or a normal link has none: its new entry carries no key, and the place this
  // list was last left at is forgotten there, so a reload of that visit finds nothing either. Everything else (Back, the second load Wix makes
  // of it, a reload, a page kept in memory) goes on where the list was left, also on the German pages, where the entry loses its key.
  const wanted = kept => {
    const id = history.state?.wobList;
    if (id) return id;
    if (!kept && !['back_forward', 'reload'].includes(navigationType())) {storage.removeItem(AT + address()); return '';}
    return storage.getItem(AT + address());
  };
  // popped = a Back or Forward inside one document: the page then still stands at the place of the view being left.
  // kept = the browser shows this very document again from memory: the list is drawn as it was, only the place is gone.
  const restore = (popped, kept) => {
    stop();
    if (!storage || !listPage()) return;
    let id = ''; try {id = wanted(kept === true);} catch {}
    if (!id) return;
    let record = null; try {record = JSON.parse(storage.getItem(keyOf(id)));} catch {}
    if (!record || !(record.y > 40) || now() - record.at > 86400000) return;
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    let picture = null; try {picture = JSON.parse(storage.getItem(PICTURE));} catch {}
    const html = picture && picture.key === keyOf(id) && now() - picture.at < 1800000 ? picture.html : '';
    back = {record, html, popped: popped === true, path: address(), since: now(), applied: kept === true ? host() : null, set: null, still: 0};
    const mine = back;
    for (const type of INPUTS) win.addEventListener(type, stop, {capture: true, passive: true});
    hold(record.height);
    const step = () => {
      if (back !== mine) return;
      if (address() !== mine.path || now() - mine.since > 25000) {stop(); return;}
      const y = win.scrollY, end = doc.documentElement.scrollHeight - win.innerHeight;
      // Somebody else moved the page (a scroll bar, assistive technology, an early swipe): leave it there. Before the first
      // placing after a popstate there is nothing to compare with: the position is still the other view's.
      if ((mine.set !== null || !mine.popped) && y > 2 && y < end - 2 && Math.abs(y - (mine.set ?? record.y)) > 2) {stop(); return;}
      const element = host();
      if (element) apply(element);
      const box = drawn(element), anchor = record.anchor;
      let target = record.y;
      const card = box && anchor ? [...box.querySelectorAll('article[data-product]')].filter(node => node.dataset.product === anchor.id)[anchor.n] : null;
      const at = card?.getBoundingClientRect();
      if (at?.width) target = Math.max(0, Math.round(y + at.top - anchor.top));
      if (Math.abs(target - y) > 1) {win.scrollTo({top: target, behavior: 'instant'}); mine.still = 0;} else mine.still++;
      mine.set = win.scrollY;
      // Done once the real list has stood still for one and a half seconds (frames before it is drawn do not count).
      if (!(element?.revealed && box?.classList.contains('surface'))) mine.still = 0;
      else if (mine.still > 90) {stop(); save(); return;}
      win.requestAnimationFrame(step);
    };
    step();
  };

  const note = () => {seen = {y: win.scrollY, height: doc.documentElement.scrollHeight, vh: win.innerHeight, path: address()};};
  const scrolled = () => {note(); win.clearTimeout(saveTimer); saveTimer = win.setTimeout(save, 200);};
  win.addEventListener('scroll', scrolled, {passive: true});
  win.addEventListener('click', save, true);
  win.addEventListener('input', event => {   // the field sits in a shadow root: composedPath names it
    const field = event.composedPath?.()[0];
    if (!field?.closest?.('[data-d2-inline]')) return;
    typed = {value: field.value, path: address(), at: now()};
    if (swap) swap.typed = field.value;
  }, true);
  win.addEventListener('pagehide', save);
  win.addEventListener('pageshow', event => {if (event.persisted) restore(true, true);});
  win.addEventListener('popstate', event => {if (event.state?.wobList) restore(true);});   // inside one document (a tab or filter step); the element has drawn its new list by now
  note();
  restore();
  return {enter, leave, save, restore};
}
