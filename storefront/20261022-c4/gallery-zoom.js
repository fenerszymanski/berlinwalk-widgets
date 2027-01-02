// Enlarge the photo that is actually on screen. The product, gallery selection and print
// settings stay in place, even when the Wix catalogue refreshes under the native dialog.
const fine = () => matchMedia('(hover:hover) and (pointer:fine)').matches;
const clamp = (x, min, max) => Math.min(max, Math.max(min, x));
const srcOf = img => (img.srcset && img.currentSrc) || img.getAttribute('src') && img.src || img.dataset.src || '';
const icons = {
  open:'<circle cx="10" cy="10" r="6.8"/><path d="M15 15l6 6M7.3 10h5.4M10 7.3v5.4"/>',
  close:'<path d="M5 5l14 14M19 5L5 19"/>',
  in:'<path d="M4 12h16M12 4v16"/>',
  out:'<path d="M4 12h16"/>',
  fit:'<path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/>'
};
function button(kind, label) {
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'gz-' + kind;
  b.setAttribute('aria-label', label); b.title = label;
  b.innerHTML = `<svg aria-hidden="true" width="1.35em" height="1.35em" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">${icons[kind]}</svg>`;
  if (kind === 'open') b.setAttribute('aria-haspopup', 'dialog');
  return b;
}

const TRIGGERS = `
.gz-anchor{position:relative}
.gz-ready{cursor:zoom-in}
.gallery-stage>img.gz-hover,.bw-ys-photo-view>img.gz-hover{transition:transform .08s linear}
.tile>img.tile-photo.gz-hover{transition:transform .14s ease-out}
.tile:not(.audio-device-card){touch-action:var(--gz-touch,pan-x pan-y)}
@media(prefers-reduced-motion:reduce){.tile>img.tile-photo.gz-hover{transition:none}}
button.gz-open,.gz-dialog button{box-sizing:border-box;display:grid;place-items:center;min-width:44px;width:44px;height:44px;min-height:44px;padding:0;margin:0;border:1px solid #123d1840;border-radius:50%;background:#fafaf5f5;color:#123d18;cursor:pointer;font:16px/1 'Space Grotesk',sans-serif;touch-action:manipulation}
button.gz-open{position:absolute;right:9px;top:9px;z-index:4;box-shadow:0 1px 5px #123d181a}
.s3-pics figure>div>svg{pointer-events:none}
button.gz-open[aria-busy=true],button.ys-hzoom[aria-busy=true]{cursor:progress;background:#ffe600;color:#123d18}
.gz-open :is(.gz-wait,.gz-failed),.ys-hzoom :is(.gz-wait,.gz-failed){position:absolute;top:calc(100% + 4px);right:0;width:max-content;max-width:100px;border-radius:6px;padding:5px 8px;background:#fafaf5;color:#123d18;font:500 13px/1.3 'Space Grotesk',sans-serif;pointer-events:none}
#landing>.gz-open :is(.gz-wait,.gz-failed){left:0;right:auto}
button.gz-open svg,.gz-dialog button svg{position:static;stroke:currentColor;stroke-width:1.85;display:block;width:1.35em;height:1.35em;pointer-events:none}
button.gz-open:focus-visible,.gz-dialog button:focus-visible{outline:3px solid #123d18;outline-offset:2px;box-shadow:0 0 0 3px #fff}
@media (hover:hover){button.gz-open:hover,.gz-dialog button:enabled:hover{background:#ffe600;color:#123d18}}
.ys-zoom-shot:has(>canvas[hidden])>.gz-open,.gallery-stage:has(>video:not([hidden]))>.gz-open,
.ys-stage:has(>[data-ys=sheet]:not([hidden])):not(:has(.ys-photo-1928>canvas))>.gz-open,
.ys-stage:has(>[data-ys=sheet]:not([hidden]) .ys-photo-today:not([hidden])):not(:has(.ys-photo-today>canvas))>.gz-open,
[data-photo-warning] .ys-stage>.gz-open,[data-ys-host]:has([data-photo-declined]) .ys-stage>.gz-open,
.homes-sheet:not(:has(.homes-photo svg))>.gz-open,.homes-sheet:has(.homes-photo>span)>.gz-open{display:none}
.ys-zoom-shot>.gz-open,.p12-real-photos .gz-open,.ys-sample-crop .gz-open,.s3-half .gz-open{top:5px;right:5px}
.gz-wrap{display:block;position:relative;min-width:0}
.room>.gz-wrap>img{display:block;width:100%;height:auto;border-radius:6px}
#landing>.gz-open{left:10px;right:auto;top:10px}
@media(min-width:900px){#landing>.gz-open{top:26px}}
`;
const CSS = TRIGGERS + `
dialog.gz-dialog{position:fixed;inset:0;box-sizing:border-box;width:100vw;height:100vh;height:100dvh;max-width:none;max-height:none;margin:0;padding:0;border:0;border-radius:0;background:#f4f3ee;color:#123d18;overflow:hidden;overscroll-behavior:none}
.gz-dialog::backdrop{background:#123d18cc}
.gz-dialog .gz-frame{position:absolute;inset:0 0 calc(70px + env(safe-area-inset-bottom,0px));overflow:hidden;touch-action:none;cursor:zoom-in;user-select:none;-webkit-user-select:none}
.gz-dialog.gz-zoomed .gz-frame{cursor:grab}
.gz-dialog .gz-frame>:is(.gz-media,.gz-size){position:absolute;left:0;top:0;transform-origin:0 0;max-width:none;max-height:none;margin:0;pointer-events:none;-webkit-user-drag:none;will-change:transform}
.gz-dialog .gz-frame>img.gz-media{width:100%;height:100%;object-fit:contain}
.gz-dialog .gz-size{fill:none;stroke:#083818;stroke-width:.55}
.gz-dialog .gz-size text{fill:#083818;stroke:none;font:600 5.6px 'Space Grotesk','Space Grotesk Fallback',sans-serif;text-anchor:middle}
.gz-dialog .gz-frame>.ys-sheet{box-shadow:0 2px 6px #123d1814}
.gz-dialog .gz-close{position:absolute;top:max(12px,env(safe-area-inset-top));right:max(12px,env(safe-area-inset-right));z-index:2}
.gz-dialog .gz-bar{position:absolute;left:0;right:0;bottom:0;background:#fafaf5;border-top:1px solid #123d1826;display:flex;align-items:center;justify-content:center;gap:10px;padding:12px 0 calc(12px + env(safe-area-inset-bottom,0px))}
.gz-dialog .gz-scale{font:600 16px/1.3 'Space Grotesk',sans-serif;font-variant-numeric:tabular-nums;min-width:54px;text-align:center}
.gz-dialog button:disabled{opacity:.42;cursor:default}
.gz-dialog .gz-hint{position:absolute;left:50%;bottom:calc(84px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);padding:6px 12px;border-radius:18px;background:#fafaf5f5;color:#123d18;font-size:13px;font-weight:500;line-height:1.3;max-width:92vw;width:max-content;text-align:center;pointer-events:none;margin:0}
.gz-dialog.gz-zoomed .gz-hint{display:none}
@media(max-height:550px){.gz-dialog .gz-hint{display:none}.gz-dialog .gz-frame{bottom:0}.gz-dialog .gz-bar{left:50%;right:auto;bottom:max(6px,env(safe-area-inset-bottom));transform:translateX(-50%);width:max-content;padding:4px 8px;border-radius:26px;background:#fafaf5eb}}
`;

// Only the original belonging to this responsive file, or a visibly matching Wix original.
function load(src) {
  return new Promise(resolve => {
    const im = new Image(); im.crossOrigin = 'anonymous'; im.decoding = 'async';
    im.onload = () => resolve(im); im.onerror = () => resolve(null); im.src = src;
  });
}
function signature(im) {
  // A direct reduction to a thumbnail aliases the street grid in Chromium. Average in
  // steps, so 800px and 1200px versions give the same result in WebKit and Chromium.
  let detail;
  for (let w = 384; w >= 24; w /= 2) {
    const canvas = document.createElement('canvas'); canvas.width = w; canvas.height = w * 4 / 3;
    const g = canvas.getContext('2d'); g.drawImage(im, 0, 0, w, canvas.height);
    if (w === 384) detail = g.getImageData(0, 0, w, canvas.height).data;
    if (w === 24) return {detail, thumb:g.getImageData(0, 0, w, canvas.height).data};
    im = canvas;
  }
}
function changedDetail(a, b) {
  // A different caption or colour can occupy too little of an otherwise identical
  // poster to change the average. Reject strong differences even in one 4px patch.
  const row = 384 * 4;
  for (let top = 0; top < a.length; top += 4 * row) {
    for (let start = top; start < top + row; start += 16) {
      let diff = 0;
      for (let i = start; i < start + 4 * row; i += row) {
        for (let j = i; j < i + 16; j++) diff += Math.abs(a[j] - b[j]);
      }
      if (diff > 80 * 16 * 3) return true;
    }
  }
  return false;
}
export function samePhoto(a, b) {
  if (!a || !b || b.naturalWidth <= a.naturalWidth * 1.15 ||
    Math.abs(b.naturalWidth / b.naturalHeight - a.naturalWidth / a.naturalHeight) > .01) return false;
  try {
    const x = signature(a), y = signature(b);
    let diff = 0;
    for (let i = 0; i < x.thumb.length; i++) diff += Math.abs(x.thumb[i] - y.thumb[i]);
    return diff / x.thumb.length < 5 && !changedDetail(x.detail, y.detail);
  } catch { return false; }
}
async function sharperPhoto(app, photo, current) {
  const src = current.src;
  const wix = /^https:\/\/static\.wixstatic\.com\/media\/([^/]+)\//.exec(src);
  let candidate = app.zoomOriginal?.(src) || (wix && 'https://static.wixstatic.com/media/' + wix[1]);
  if (!candidate && photo.matches('.gallery-stage>img:not(.extra):not(.wall):not(.room-fill)')) {
    const product = app.model?.products?.find(p => p.wixProductId === app.productViewId?.());
    const native = product?.nativeImageUrl?.replace(/^wix:image:\/\/v1\/([^/#]+).*$/, 'https://static.wixstatic.com/media/$1');
    if (/^https:\/\//.test(native)) candidate = native;
  }
  if (!candidate || candidate === src) return;
  const [small, large] = await Promise.all([load(src), load(candidate)]);
  if (!current.isConnected || !samePhoto(small, large)) return;
  // Changing src after a CORS comparison can trigger a second download in WebKit.
  // Keep the first photo on screen until its verified replacement is ready to paint.
  try { await large.decode(); } catch { return; }
  return large;
}

// Take a read-only snapshot of a locally painted preview. No encoding, upload, change to
// the print or re-use of editable IDs. Crosshairs, lettering and watermark scale together.
function snapshot(source) {
  const copy = source.cloneNode(true);
  const canvases = el => el.matches('canvas') ? [el] : [...el.querySelectorAll('canvas')];
  const originals = canvases(source);
  if (!originals.length) return null;
  if (source.matches('.ys-sheet') && [...source.querySelectorAll('.ys-photo:not([hidden])')].some(photo => !photo.querySelector('canvas'))) return null;
  canvases(copy).forEach((el, i) => el.getContext('2d').drawImage(originals[i], 0, 0));
  copy.querySelectorAll('button:not(.homes-photo),.ys-status,.ys-zoom-wait,.ys-words-tag,.ys-photo>img').forEach(el => el.remove());
  // Multi-address tiles are edit buttons on the page. A snapshot needs only the
  // rectangular photo, not a second set of controls or the dialog button shape.
  for (const edit of copy.querySelectorAll('button.homes-photo')) {
    const tile = document.createElement('div');
    tile.className = 'homes-photo'; tile.style.cssText = edit.style.cssText;
    tile.append(...edit.childNodes); edit.replaceWith(tile);
  }
  for (const el of [copy, ...copy.querySelectorAll('*')]) {
    for (const attr of [...el.attributes]) {
      if (/^(id|data-ys$|data-home|data-photo|data-cal|data-sg|data-gz|tabindex)/.test(attr.name)) el.removeAttribute(attr.name);
    }
  }
  copy.classList.remove('gz-ready','gz-anchor'); copy.inert = true;
  return copy;
}

// Thumb rows, videos, recommended products, maps and navigation links are not photos.
// An ordinary gallery may swap its single image in place. Resolve the visible source on each tap.
const tiles = [
  '.gallery-stage>img', '.bw-ys-photo-view>img', '.ys-print-detail>div>img',
  '.p12-real-photos>figure>img', '.ys-sample-crop>img', '.s3-pics figure>div>img',
  '.cal-pictures>figure>img', '.bt-gallery:not(.story) [data-bt-panel]>img'
].join(',');
const nativeZoom = '.ys-visual-1979,.ys-visual-house';
function style(root, css) {
  if (root.querySelector('style[data-gz]')) return;
  const s = document.createElement('style'); s.dataset.gz = '1'; s.textContent = css; root.append(s);
}
function wrap(img) {
  if (!img.parentElement.matches('.gz-wrap')) {
    const box = document.createElement('div'); box.className = 'gz-wrap'; img.before(box); box.append(img);
  }
  return img.parentElement;
}
function hover(img) {
  img.addEventListener('mousemove', e => {
    if (!fine()) return;
    if (!img.classList.contains('gz-hover')) {
      const r = img.getBoundingClientRect(), parent = img.parentElement.getBoundingClientRect();
      img.gzBounds = {dx:r.left - parent.left, dy:r.top - parent.top, w:r.width, h:r.height};
      img.classList.add('gz-hover');
    }
    const p = img.parentElement.getBoundingClientRect(), {dx,dy,w,h} = img.gzBounds;
    img.style.transformOrigin = clamp((e.clientX - p.left - dx) / w, 0, 1) * 100 + '% ' + clamp((e.clientY - p.top - dy) / h, 0, 1) * 100 + '%';
    img.style.transform = 'scale(2)';
  });
  img.addEventListener('mouseleave', () => clearHover(img));
}
function clearHover(img) {
  if (!img.classList.contains('gz-hover')) return;
  img.style.transform = ''; img.style.transformOrigin = ''; img.classList.remove('gz-hover');
}

// Product cards in the lists (2 Jan 2027, Yusuf: "burada da bence mouse over zoom yapsin").
// Mouse: the photo grows 2x under the pointer, as on the product page. A click still opens the product.
// Touch: two fingers lift the photo off its card, it follows them and goes back when they let go.
// One finger scrolls and a tap opens the product as before. A page the visitor has enlarged keeps its own pinch.
const tileOf = e => e.target.closest?.('.surface .tile:not(.audio-device-card)');
const photoOf = tile => { const img = tile?.querySelector(':scope>img.tile-photo'); return img?.naturalWidth ? img : null; };
// Ask for the larger version of the same picture. The card keeps its photo until that one can be painted.
function larger(img, width) {
  const big = new Image();
  big.sizes = Math.ceil(width) + 'px'; big.srcset = img.srcset;
  return big.decode().then(() => big);
}
let card = null, rest = null;   // one mouse per page: the enlarged card, and the one the pointer has just reached
function leaveCard() {
  clearTimeout(rest?.timer); rest = null;
  if (!card) return;
  card.img.style.transform = ''; card.img.classList.remove('gz-hover');   // the origin stays, so the way back does not jump
  card = null;
}
function aim({tile, img}, [x, y]) {
  const r = tile.getBoundingClientRect();
  const at = (p, start, size) => clamp((p - start) / size, 0, 1) * 100 + '%';
  img.style.transformOrigin = at(x, r.left + tile.clientLeft + img.offsetLeft, img.offsetWidth) + ' ' + at(y, r.top + tile.clientTop + img.offsetTop, img.offsetHeight);
  img.style.transform = 'scale(2)';
}
// A list that scrolls, or a window that closes, under a resting mouse also reports a move.
// Only a mouse that has really moved enlarges a card, so its place is read for the whole page.
let pointer = [], resting = false;
function readMouse(e) {
  if (e.pointerType !== 'mouse') return;
  resting = e.clientX === pointer[0] && e.clientY === pointer[1];
  pointer = [e.clientX, e.clientY];
}
function cardHover(e) {
  if (e.pointerType !== 'mouse' || !fine()) return;
  const tile = tileOf(e);
  if (card && card.tile === tile && card.img.isConnected) return aim(card, pointer);
  if (!tile) return leaveCard();
  if (resting || rest?.tile === tile) return;
  leaveCard();
  rest = {tile, timer:setTimeout(() => {
    const img = photoOf(tile);
    rest = null;
    if (!img?.isConnected) return;
    card = {tile, img};
    img.classList.add('gz-hover');
    aim(card, pointer);
    if (img.srcset && !img.gzLarge) {
      img.gzLarge = true;
      larger(img, img.offsetWidth * 2).then(big => { img.sizes = big.sizes; }, () => { img.gzLarge = false; });
    }
  }, 90)};
}

// Touch events and not pointer events: Safari takes two fingers for a scroll and cancels the pointers, but goes on
// reporting the touches. All listeners are passive, so a scroll that starts on a photo never waits for this file.
let lifted = null, landing = null;
const TOUCH = ['touchmove', 'touchend', 'touchcancel'];
const pairOf = ([a, b]) => ({d:Math.max(1, Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY)), mid:[(a.clientX + b.clientX) / 2, (a.clientY + b.clientY) / 2]});
function fingerDown(e) {
  putBack();
  if (e.touches.length !== 2 || (window.visualViewport?.scale || 1) > 1.01) return;
  const targets = [...e.touches].map(t => t.target);
  const img = targets.map(target => photoOf(tileOf({target}))).find(Boolean);
  if (!img) return;
  lift(img);
  lifted.pair = pairOf(e.touches);
  // A touch stays with the element it began on, even when the list is drawn again under the fingers.
  lifted.targets = new Set(targets);
  for (const el of lifted.targets) for (const type of TOUCH) el.addEventListener(type, fingerMove, {passive:true});
}
function fingerMove(e) {
  if (!lifted) return;
  if (e.type !== 'touchmove' || e.touches.length !== 2) return putBack();
  const before = lifted.pair, now = lifted.pair = pairOf(e.touches);
  lifted.draw(lifted.view = magnify(lifted.view, now.d / before.d, now.mid, before.mid));
}
function lift(img) {
  landing?.();
  const r = img.getBoundingClientRect(), look = getComputedStyle(img);
  const layer = document.createElement('div'), shade = document.createElement('div'), photo = new Image();
  layer.dataset.gzLift = ''; layer.setAttribute('aria-hidden', 'true');
  layer.style.cssText = 'position:fixed;inset:0;z-index:2147483000;overflow:hidden;pointer-events:none;margin:0;padding:0';
  shade.style.cssText = 'position:absolute;inset:0;background:#123d18;opacity:0';
  photo.src = srcOf(img); photo.alt = '';
  photo.style.cssText = `position:absolute;left:0;top:0;width:${r.width}px;height:${r.height}px;max-width:none;max-height:none;margin:0;transform-origin:0 0;will-change:transform;object-fit:${look.objectFit};object-position:${look.objectPosition};background:${getComputedStyle(img.parentElement).backgroundColor}`;
  layer.append(shade, photo);
  const draw = ({x, y, z}) => {
    photo.style.transform = `translate(${x}px,${y}px) scale(${z})`;
    shade.style.opacity = clamp((z - 1) / 2, 0, .5);
  };
  lifted = {img, layer, view:{x:r.left, y:r.top, z:1}, draw};
  draw(lifted.view);
  document.body.append(layer);
  img.style.visibility = 'hidden';
  if (img.srcset) larger(img, r.width * 5).then(big => { if (layer.isConnected) photo.src = big.currentSrc; }, () => {});
}
function putBack(atOnce) {
  if (!lifted) return;
  const {img, layer, draw, targets, view} = lifted;
  lifted = null;
  for (const el of targets) for (const type of TOUCH) el.removeEventListener(type, fingerMove);
  const done = landing = () => { landing = null; img.style.visibility = ''; layer.remove(); };
  const start = performance.now();
  // The page can still be moving from the two fingers, so each step aims at the place the card has now.
  const step = () => {
    if (landing !== done) return;
    const left = (1 - clamp((performance.now() - start) / 220, 0, 1)) ** 3, r = img.getBoundingClientRect();
    if (!left || !r.width) return done();
    draw({x:r.left + (view.x - r.left) * left, y:r.top + (view.y - r.top) * left, z:1 + (view.z - 1) * left});
    requestAnimationFrame(step);
  };
  if (atOnce === true || matchMedia('(prefers-reduced-motion:reduce)').matches) done(); else requestAnimationFrame(step);
  // The end of a pinch is never a tap on the card.
  const still = e => { e.preventDefault(); e.stopPropagation(); };
  window.addEventListener('click', still, true);
  setTimeout(() => window.removeEventListener('click', still, true), 300);
}
const cardRoots = new WeakSet();
function bindCards(root) {
  if (cardRoots.has(root)) return;
  cardRoots.add(root);
  root.addEventListener('pointermove', cardHover, {passive:true});
  root.addEventListener('pointerout', e => { if (e.pointerType === 'mouse' && !e.relatedTarget?.closest?.('.tile')) leaveCard(); });
  root.addEventListener('wheel', leaveCard, {passive:true});
  root.addEventListener('touchstart', fingerDown, {passive:true});
}
function watchPage() {
  if (!globalThis.window) return;   // unit tests
  window.addEventListener('pointermove', readMouse, {capture:true, passive:true});
  window.addEventListener('pagehide', () => { leaveCard(); putBack(true); landing?.(); });
  const view = window.visualViewport;
  view?.addEventListener('resize', () => {
    const page = document.documentElement.style;
    if (view.scale > 1.01) page.setProperty('--gz-touch', 'auto'); else page.removeProperty('--gz-touch');
  });
}

// Use the existing button for components that have one. Its original handler stays available
// if the image has not loaded or a native top-layer dialog is unavailable.
function bind(app, box, get, existing, direct = true) {
  if (!box || (box.gzTrigger && box.contains(box.gzTrigger))) return;
  const print = box.matches('.ys-stage,.homes-sheet');
  const label = print ? app.gzText('Enlarge print', 'Druck vergrößern') : app.gzText('Enlarge photo', 'Foto vergrößern');
  const open = existing || button('open', label);
  if (print) open.querySelector('svg').innerHTML = icons.fit + '<path d="M9 12h6M12 9v6"/>';
  if (!existing && box.matches('figure,.ys-sample-crop,.ys-zoom-shot,.s3-pics figure>div')) {
    const crop = get(), text = crop?.alt || crop?.querySelector('canvas')?.getAttribute('aria-label');
    if (text) open.setAttribute('aria-description', text);
  }
  // A gallery can replace only the children of an existing stage. Drop the previous
  // listener as well as its reference to the detached opener before binding the new one.
  if (box.gzClick) box.removeEventListener('click', box.gzClick);
  box.gzTrigger = open;
  if (!existing) { box.classList.add('gz-anchor'); box.append(open); }
  const launch = event => {
    const source = get();
    if (!source || !app.gzOpen(source, open)) return;
    event.preventDefault(); event.stopImmediatePropagation();
  };
  open.addEventListener('click', launch, true);
  if (!direct) return;
  box.classList.add('gz-ready');
  box.gzClick = e => {
    if (e.defaultPrevented || e.target.closest('button,a,input,video,select,textarea,summary,[contenteditable],.ys-photo,.ys-words-tag,.cal-stage.is-own')) return;
    const source = get();
    if (source && (e.target === box || source.contains(e.target))) launch(e);
  };
  box.addEventListener('click', box.gzClick);
}

export function installGalleryZoom(Store) {
  const P = Store.prototype;
  if (P.gzInstalled) return;
  P.gzInstalled = true;
  watchPage();
  const render = P.render;
  P.render = function () {
    const result = render.apply(this, arguments);
    this.gzBind();
    return result;
  };
  P.gzCancelPending = function () { pendingPosters.get(this)?.cancel(); };
  P.gzText = function (en, de) { return this.campaignGerman?.() ? de : en; };
  P.gzBind = function () {
    const root = this.shadowRoot;
    if (!root) return;
    if (this.gzActive && (this.gzActive.route !== location.pathname || !this.gzActive.dialog.isConnected)) this.gzActive.dispose();
    const surface = root.querySelector('.surface');
    if (!surface) return;
    guardEditorPhotos(this, root);
    bindCards(root);
    this.gzMount(surface);
    pendingPosters.get(this)?.refresh();
  };
  P.gzMount = function (surface) {
    style(this.shadowRoot, CSS);
    for (const img of surface.querySelectorAll(tiles)) {
      if (img.closest(nativeZoom + ',a,button,dialog.gz-dialog,[data-d2-recommendations]')) continue;
      const box = img.parentElement;
      if (box.matches('.gallery-stage,.bw-ys-photo-view') && !img.classList.contains('gz-ready')) {
        img.classList.add('gz-ready'); hover(img);
      }
      bind(this, box, () => box.querySelector(':scope>img:not([hidden])'));
    }
    for (const img of surface.querySelectorAll('[data-ys-picture] img')) {
      const box = wrap(img);
      bind(this, box, () => img);
    }
    for (const stage of surface.querySelectorAll('.ys-stage')) {
      if (stage.closest(nativeZoom) || stage.querySelector('[data-ys-zoom]') || !stage.querySelector('[data-ys="example"]')) continue;
      bind(this, stage, () => stage.querySelector('[data-ys="example"]:not([hidden])>img,[data-ys="sheet"]:not([hidden])'));
    }
    for (const sheet of surface.querySelectorAll('.homes-sheet')) bind(this, sheet, () => {
      const current = this.ys?.homes?.slice(0, this.ys.homesCount) || [];
      return current.length && current.every(h => h.coverage === 'ok' && h.todayLoaded) && sheet;
    }, null, false);
    for (const shot of surface.querySelectorAll('.ys-zoom-shot')) bind(this, shot, () => shot.querySelector('canvas:not([hidden])') && shot);
    for (const sign of surface.querySelectorAll('.sg-stage')) bind(this, sign, () => sign.querySelector('[data-sg-photo]:not([hidden]),[data-sg-canvas]:not([hidden])'));
    for (const cal of surface.querySelectorAll('.cal-stage')) bind(this, cal, () => cal.querySelector('[data-cal-large]'));
    for (const story of surface.querySelectorAll('.bt-gallery .story-art')) {
      const zoom = story.querySelector('.story-zoom');
      if (zoom) bind(this, story, () => !zoom.disabled && !zoom.hidden && story.querySelector('[data-bt-panel]:not([hidden]) img'), zoom);
    }
    for (const host of surface.querySelectorAll('[data-ml-frame],[data-gift-frame]')) this.gzEmbedded(host);
  };
  P.gzEmbedded = function (host) {
    const root = host.shadowRoot;
    if (!root || !host.isConnected) return;
    const demo = root.querySelector('#landing>#demo'), myLine = root.getElementById('openPhoto');
    if (!demo && !myLine) return; // Our Home has its own poster editor, pin tool and detail view.
    style(root, TRIGGERS);
    // The main 3D demo still starts the explorer. Only its separate magnifier opens a photo.
    if (demo) bind(this, demo.parentElement, () => demo.querySelector('img'), null, false);
    if (myLine) {
      bind(this, myLine, () => root.getElementById('photo'), myLine, false);
      const wall = root.getElementById('wall');
      if (wall) bind(this, wrap(wall), () => wall);
    }
  };

  P.gzOpen = openViewer;
}

// Photo Missions is a separate light-DOM product. Isolate the same controls from Wix
// styles, and read the selected slide at click time rather than keeping the first source.
export function mountPhotoGallery(stage) {
  if (!stage?.isConnected || stage.querySelector('[data-gz-host]')) return;
  const host = document.createElement('span');
  host.dataset.gzHost = '';
  host.style.cssText = 'position:absolute;top:9px;right:9px;z-index:4;width:44px;height:44px';
  const shadowRoot = host.attachShadow({mode:'open'});
  const app = {shadowRoot, gzText:(en, de) => location.pathname.startsWith('/de/') ? de : en};
  style(shadowRoot, CSS);
  const open = button('open', app.gzText('Enlarge photo', 'Foto vergrößern'));
  open.style.inset = '0';
  shadowRoot.append(open);
  stage.append(host);
  const show = () => {
    const img = stage.querySelector(':scope>img');
    if (img) openViewer.call(app, img, open);
  };
  const select = e => { if (e.target === stage || e.target.matches('img')) show(); };
  open.addEventListener('click', show);
  stage.addEventListener('click', select);
  return () => {
    app.gzActive?.dispose();
    stage.removeEventListener('click', select);
    host.remove();
  };
}

// The 1979 and Walls editors keep their own gesture handling and personalised
// canvases. Defer only a click on a static picture that has no pixels yet.
const guardedRoots = new WeakSet();
function guardEditorPhotos(app, root) {
  if (guardedRoots.has(root)) return;
  guardedRoots.add(root);
  root.addEventListener('click', event => {
    const target = event.target;
    if (event.defaultPrevented || !target.closest?.('[data-ys-zoom],.ys-sample,.bw-ys-photo-view')) return;
    const visual = target.closest(nativeZoom);
    if (!visual || !target.closest('.surface') || target.closest('.ys-words-tag,a,input,video')) return;
    const img = visiblePhoto(visual), button = visual.querySelector('button[data-ys-zoom]');
    if (!img || !button || img.naturalWidth || !srcOf(img)) return;
    event.preventDefault(); event.stopImmediatePropagation();
    if (img.complete) return showUnavailable(app, button);
    waitForPhoto(app, img, srcOf(img), button, true);
  }, true);
}
function visiblePhoto(visual) {
  if (!visual) return null;
  const img = visual.querySelector('.bw-ys-photo-view:not([hidden]) img') ||
    visual.querySelector('.ys-sample:not([hidden]) > img');
  return img?.getClientRects().length ? img : null;
}
function showUnavailable(app, button, timedOut = false) {
  if (!button?.isConnected || !button.matches('.gz-open,button[data-ys-zoom]')) return;
  button.querySelector('.gz-failed')?.remove();
  const note = document.createElement('span');
  note.className = 'gz-failed';
  note.setAttribute('role','status');
  note.textContent = timedOut
    ? app.gzText('Still loading. Tap again.', 'Lädt noch. Erneut tippen.')
    : app.gzText('Photo unavailable','Foto nicht verfügbar');
  button.append(note);
  setTimeout(() => note.remove(), 3500);
}

// An automatic catalogue refresh can replace a pending poster image. Keep the
// original time limit and user cancellation, and transfer only an exact match.
const pendingPosters = new WeakMap();
function waitForPhoto(app, source, src, opener, native = false) {
  if (!opener) return false;
  if (source.complete) { showUnavailable(app, opener); return true; }
  if (opener.getAttribute('aria-busy') === 'true') return true;
  pendingPosters.get(app)?.cancel();
  const controller = new AbortController(), options = {signal:controller.signal, capture:true};
  const label = document.createElement('span');
  label.className = 'gz-wait'; label.setAttribute('role','status');
  label.textContent = app.gzText('Loading photo','Foto wird geladen');
  const route = location.href;
  const selector = source.closest('.ys-stage')
    ? '.surface .ys-stage > [data-ys="example"]:not([hidden]) > img'
    : '.surface .product-layout .gallery-stage > img:not([hidden])';
  // On a slow mobile connection currentSrc may be empty until the browser has
  // chosen a source from srcset. Match the declared image, never another slide.
  const original = source.src, set = source.srcset, sizes = source.sizes;
  const same = img => img.src === original && img.srcset === set && img.sizes === sizes &&
    (set ? !!original : srcOf(img) === src);
  const product = (native || source.matches(selector)) && app.productViewId?.();
  let stopWatching, waitingButton = opener;
  const cancel = () => {
    if (controller.signal.aborted) return;
    controller.abort(); clearTimeout(timer);
    stopWatching?.();
    if (pendingPosters.get(app)?.cancel === cancel) pendingPosters.delete(app);
  };
  const timer = setTimeout(() => {
    cancel();
    if (!document.hidden && location.href === route && (!product || app.productViewId?.() === product) &&
        waitingButton.getClientRects().length) showUnavailable(app, waitingButton, true);
  }, 12000);
  for (const event of ['pointerdown','keydown','scroll','pagehide']) window.addEventListener(event, cancel, options);
  document.addEventListener('visibilitychange', () => { if (document.hidden) cancel(); }, options);
  const watch = (img, button) => {
    const loaded = () => {
      if (controller.signal.aborted) return;
      cancel();
      if (location.href === route && (!product || app.productViewId?.() === product) &&
          img.naturalWidth && same(img) && img.isConnected && button.isConnected &&
          img.getClientRects().length && button.getClientRects().length && !document.hidden) {
        if (!native) openViewer.call(app, img, button);
        else if (button.matches('button[data-ys-zoom]') && visiblePhoto(button.closest(nativeZoom)) === img) button.click();
      }
    };
    const failed = () => {
      if (!controller.signal.aborted && button.isConnected && same(img)) showUnavailable(app, button);
      cancel();
    };
    stopWatching = () => {
      img.removeEventListener('load', loaded, true);
      img.removeEventListener('error', failed, true);
      button.removeAttribute('aria-busy'); label.remove();
    };
    waitingButton = button;
    button.setAttribute('aria-busy','true');
    button.querySelector('.gz-failed')?.remove();
    if (native || button.matches('.gz-open')) button.append(label);
    img.addEventListener('error', failed, options);
    img.addEventListener('load', loaded, options);
    if (img.complete) img.naturalWidth ? loaded() : failed();
  };
  if (product && source.getRootNode() === app.shadowRoot) {
    let current = source;
    pendingPosters.set(app, {cancel, refresh() {
      if (document.hidden || location.href !== route || app.productViewId?.() !== product) return cancel();
      const images = native
        ? [...app.shadowRoot.querySelectorAll(nativeZoom)].map(visiblePhoto).filter(Boolean)
        : app.shadowRoot.querySelectorAll(selector);
      const next = images[0];
      if (images.length !== 1 || !same(next)) return cancel();
      if (next === current) return;
      const button = native
        ? next.closest(nativeZoom)?.querySelector('button[data-ys-zoom]')
        : next.closest('.ys-stage,.gallery-stage')?.querySelector(':scope > .gz-open');
      if (!button || !button.getClientRects().length || !next.getClientRects().length) return cancel();
      stopWatching();
      current = next;
      watch(next, button);
    }});
  }
  watch(source, opener);
  return true;
}

function openViewer(source, opener) {
  if (this.gzActive || typeof HTMLDialogElement === 'undefined' || !HTMLDialogElement.prototype.showModal) return false;
  const photo = source.matches('img'), src = photo && srcOf(source);
  if (source.matches('.ys-sheet') && (this.ys?.noPhoto || this.ys?.blank ||
    this.ys?.reviewPhase === 'loading' || this.ys?.reviewPhase === 'failed')) return false;
  if (photo && !src) return false;
  if (photo && !source.naturalWidth) return waitForPhoto(this, source, src, opener);
  clearHover(source);
  let image = photo && new Image();
  let media = image || snapshot(source);
  if (!media) return false;
  // The three German paper samples include two different details of the same photo.
  // Reuse the printed crop so zooming "today" cannot show the 1928 section instead.
  const crop = photo && source.matches('.ys-sample-crop>img,.ys-print-detail>div>img') && source.parentElement;
  const area = crop && crop.getBoundingClientRect();
  if (area?.width && area.height) {
    media = document.createElement('div');
    media.className = 'ys-sample-crop ' + ([...crop.classList].find(c => c.startsWith('ys-sample-crop-')) || 'ys-sample-crop-edge');
    media.append(image);
  }
  const t = this.gzText.bind(this);
  const dialog = document.createElement('dialog'), frame = document.createElement('div'), bar = document.createElement('div');
  dialog.className = 'gz-dialog'; frame.className = 'gz-frame'; bar.className = 'gz-bar'; media.classList.add('gz-media');
  const label = source.alt || source.getAttribute('aria-label') || source.querySelector('canvas')?.getAttribute('aria-label') || t('Product preview', 'Produktvorschau');
  dialog.setAttribute('aria-label', label);
  const close = button('close',t('Close','Schließen')), plus = button('in',t('Zoom in','Vergrößern'));
  const minus = button('out',t('Zoom out','Verkleinern')), fit = button('fit',t('Fit to screen','Ganzes Bild'));
  const scale = document.createElement('output'), hint = document.createElement('p');
  scale.className = 'gz-scale'; scale.setAttribute('aria-label',t('Zoom level','Zoomstufe'));
  hint.className = 'gz-hint';
  hint.textContent = fine() ? t('Click or scroll to zoom','Zum Zoomen klicken oder scrollen') : t('Pinch or double tap to zoom','Mit zwei Fingern oder Doppeltippen zoomen');
  frame.append(media); bar.append(minus,scale,plus,fit); dialog.append(frame,close,bar,hint);
  // On the 3D product the dimensions are an SVG overlay, not baked into the image.
  const size = source.closest('.s3-pics') && source.parentElement.querySelector(':scope>svg')?.cloneNode(true);
  if (size) { size.classList.add('gz-size'); frame.append(size); }
  this.shadowRoot.append(dialog);
  // Wix uses the body's scroll position. Do not lock html, or unlock a parent photo dialog.
  const page = document.body, overflow = page.style.overflow, y = scrollY;
  const parent = source.closest('dialog[open]');
  // A catalogue refresh can replace the opener without dismissing this dialog.
  const scope = opener?.getRootNode();
  const index = scope ? [...scope.querySelectorAll('.gz-open')].indexOf(opener) : -1;
  let resize;
  const dispose = () => {
    if (this.gzActive?.dialog !== dialog) return;
    this.gzActive = null;
    resize?.disconnect();
    if (dialog.open) dialog.close();
    dialog.remove();
    if (!parent) page.style.overflow = overflow;
    if (location.pathname === path) {
      const button = opener?.isConnected ? opener : index >= 0 && scope.querySelectorAll('.gz-open')[index];
      if (button?.isConnected && button.getClientRects().length) button.focus({preventScroll:true});
    }
    if (location.pathname === path && Math.abs(scrollY - y) > 2) scrollTo({top:y,behavior:'instant'});
  };
  const path = location.pathname;
  this.gzActive = {dialog, dispose, route:path};
  dialog.addEventListener('close', dispose, {once:true});
  close.addEventListener('click', dispose);
  if (!parent) page.style.overflow = 'hidden';
  try { dialog.showModal(); } catch { dispose(); return false; }
  const layout = wire({dialog,frame,media,scale,plus,minus,fit,size,close});
  const measure = () => {
    if (!dialog.open) return;
    if (photo && media !== image) layout(area.width, area.height);
    else if (photo) {
      // Progressive JPEGs can paint before load. Fit the selected slide immediately.
      const current = !image.naturalWidth && source.currentSrc === image.src ? source : image;
      layout(current.naturalWidth, current.naturalHeight, media);
    } else if (media.matches('canvas')) layout(media.width, media.height);
    else if (media.matches('.ys-zoom-shot')) { const c = media.querySelector('canvas'); layout(c.width, c.height); }
    else layout(900, 1200);
  };
  if (photo) {
    image.alt = label; image.draggable = false;
    image.onload = measure;
    image.onerror = dispose;
    minus.disabled = plus.disabled = fit.disabled = true;
    scale.textContent = t('Loading','Lädt');
    image.src = src;
    measure();
    void sharperPhoto(this, source, image).then(large => {
      if (!large || !dialog.open || !image.isConnected) return;
      image.onload = image.onerror = large.onload = large.onerror = null;
      large.alt = label; large.draggable = false; large.className = image.className;
      image.replaceWith(large);
      if (media === image) media = large;
      image = large;
      measure();
    });
  } else measure();
  resize = new ResizeObserver(measure); resize.observe(frame);
  this.measure?.('design2Step', 'photo-zoom');
  return true;
}

// x and y are the top left of the displayed media. A resize or a higher resolution
// source preserves the focal point. Bounds always keep the picture within reach.
export function position(view, fw, fh, w, h) {
  const z = clamp(view.z, 1, 5);
  const axis = (p, area, size) => size * z <= area ? (area - size * z) / 2 : clamp(p, area - size * z, 0);
  return {x:axis(view.x, fw, w), y:axis(view.y, fh, h), z};
}
export function magnify(view, factor, [cx,cy], [px,py] = [cx,cy]) {
  const z = clamp(view.z * factor, 1, 5);
  return {x:cx - (px - view.x) * z / view.z, y:cy - (py - view.y) * z / view.z, z};
}
function wire({dialog,frame,media,scale,plus,minus,fit,size,close}) {
  let fw, fh, w, h, v = {x:0, y:0, z:1};
  const points = new Map();
  let touch = null, moved = 0;
  const centre = () => [fw/2,fh/2];
  const apply = next => {
    if (!w || !h) return;
    v = position(next, fw, fh, w, h);
    media.style.transform = `translate(${v.x}px,${v.y}px) scale(${v.z})`;
    if (size) size.style.cssText = media.style.cssText;
    dialog.classList.toggle('gz-zoomed', v.z > 1.001);
    const focus = dialog.getRootNode().activeElement;
    minus.disabled = fit.disabled = v.z === 1;
    plus.disabled = v.z === 5;
    // Disabling a focused control can otherwise send keyboard input back to the page.
    if (focus?.disabled && dialog.contains(focus)) close.focus({preventScroll:true});
    const value = Math.round(v.z * 100) + '%';
    if (value !== scale.textContent) scale.textContent = value;
  };
  const zoom = (factor, at=centre()) => apply(magnify(v, factor, at));
  const reset = () => apply({x:0,y:0,z:1});
  plus.onclick = () => zoom(1.5);
  minus.onclick = () => zoom(1/1.5);
  fit.onclick = reset;
  dialog.addEventListener('keydown', e => {
    if (e.altKey || e.metaKey || e.ctrlKey) return;
    const pan = {ArrowDown:[0,-60],ArrowUp:[0,60],ArrowLeft:[60,0],ArrowRight:[-60,0]}[e.key];
    if (pan) apply({...v,x:v.x+pan[0],y:v.y+pan[1]});
    else if (e.key === '+' || e.key === '=') zoom(1.5);
    else if (e.key === '-') zoom(1/1.5);
    else if (e.key === '0') reset();
    else return;
    e.preventDefault(); e.stopPropagation();
  });
  const point = e => { const r = frame.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const distance = (a,b) => Math.hypot(a[0]-b[0], a[1]-b[1]);
  const pair = () => {
    const [a,b] = points.values();
    return {d:Math.max(1, distance(a,b)), mid:[(a[0]+b[0])/2,(a[1]+b[1])/2]};
  };
  frame.addEventListener('pointerdown', e => {
    if (e.button !== 0 || !w) return;
    frame.setPointerCapture?.(e.pointerId);
    if (!points.size) moved = 0;
    points.set(e.pointerId, point(e));
    if (points.size > 1) { moved = 10; touch = null; }
  });
  frame.addEventListener('pointermove', e => {
    const prev = points.get(e.pointerId); if (!prev) return;
    const before = points.size === 2 && pair(), p = point(e);
    points.set(e.pointerId, p);
    moved += distance(prev, p);
    if (before) {
      const now = pair();
      apply(magnify(v, now.d / before.d, now.mid, before.mid));
    } else if (points.size === 1 && v.z > 1) {
      apply({...v,x:v.x+p[0]-prev[0],y:v.y+p[1]-prev[1]});
    }
  });
  const up = e => {
    if (!points.delete(e.pointerId)) return;
    if (e.type !== 'pointerup' || points.size || moved > 8) { touch = null; return; }
    const p = point(e);
    if (e.pointerType !== 'mouse') {
      const now = Date.now();
      if (!touch || now - touch.time > 320 || distance(touch.p, p) > 30) { touch = {time:now,p}; return; }
    }
    touch = null;
    if (v.z > 1.01) reset(); else zoom(2.5, p);
  };
  for (const type of ['pointerup','pointercancel','lostpointercapture']) frame.addEventListener(type, up);
  frame.addEventListener('wheel', e => { e.preventDefault(); zoom(Math.exp(-e.deltaY*.0018), point(e)); }, {passive:false});
  return (nw,nh,current = media) => {
    media = current;
    if (!nw || !nh || !frame.clientWidth || !frame.clientHeight) return;
    const fx = w ? (fw/2 - v.x) / (w*v.z) : .5, fy = h ? (fh/2 - v.y) / (h*v.z) : .5;
    fw = frame.clientWidth; fh = frame.clientHeight;
    const base = Math.min(fw/nw,fh/nh);
    w = nw * base; h = nh * base;
    media.style.width = w + 'px'; media.style.height = h + 'px';
    apply({x:fw/2 - fx*w*v.z,y:fh/2 - fy*h*v.z,z:v.z});
  };
}
