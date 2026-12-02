// "Tell me when the puzzle is here" (2 Dec 2026, Yusuf: "koyalım"): demand test for a 1000-piece jigsaw puzzle of the personalised street prints.
// ONE card in the "Similar designs" row of the 1928 page and the 1979 page (EN and DE, both A/B arms alike: the row is far below the preview and the card never
// touches the strip, the share row, the mail box or the phone buy bar). A tap opens a small form; the button is the consent to ONE email, sent when the puzzle is
// available, and nothing else. The address goes to the lead engine (asset puzzle-1000-notify, public action=submit): double opt-in click first, own label, no
// ladder, no newsletter (content-app puzzle-notify.js). Nothing is sold and no price is named.
// Counting (consent-free page counter, funnel.js count()): /step-puzzle-tap under the product page when the card is tapped, /step-puzzle-send when a sign-up is
// sent. Confirmed sign-ups are the LeadAssetRequests rows of the asset (scripts/puzzle-notify-report.mjs).
// Switch: data/puzzle-notify.json ({"puzzle":{"on":true,"start":"<ISO>","end":"<ISO>"}}), read with cache: 'no-cache'. Outside that window, with "on" false, the card
// leaves the row (the page already showing it drops it as soon as the file has been read). While the file has not been read yet, or cannot be read, the card shows:
// the switch is for switching off, so a failed read never decides. Turning it off needs no commit: scripts/puzzle-notify-switch.sh off.
import {readStoreJson} from './store-data.js';

export const PUZZLE_ASSET_ID = 'puzzle-1000-notify';
export const PUZZLE_ENDPOINT = 'https://app.berlinwalk.com/api/download-lead?action=submit';
export const PUZZLE_CONSENT_METHOD = 'puzzle_notify_button_one_email_with_doi';
export const PUZZLE_VERSION = Object.freeze({en: 'puzzle-1000-notify-en-v1-2026-12-02', de: 'puzzle-1000-notify-de-v1-2026-12-02'});
// The sentences under the button, word for word as the content app registers them (api/_lib/puzzle-notify.js; the server refuses any other text). The privacy
// link is the last sentence of each: "Read the Privacy Policy." / "Lies die Datenschutzerklärung."
export const PUZZLE_CONSENT = Object.freeze({
  en: 'With this button I send you one email when the 1000-piece puzzle of your street is available, and nothing else. First I send you an email to confirm your address, and you can unsubscribe at any time.',
  de: 'Mit diesem Knopf schicke ich dir eine einzige E-Mail, sobald das 1000-Teile-Puzzle deiner Straße erhältlich ist, und sonst nichts. Vorher schicke ich dir eine E-Mail, in der du deine Adresse bestätigst, und du kannst dich jederzeit abmelden.'
});
export const PUZZLE_PRIVACY = Object.freeze({en: 'Read the Privacy Policy.', de: 'Lies die Datenschutzerklärung.'});
const PUZZLE_PRIVACY_LEAD = Object.freeze({en: 'Read the', de: 'Lies die'}), PUZZLE_PRIVACY_LINK = Object.freeze({en: 'Privacy Policy', de: 'Datenschutzerklärung'});
export const PUZZLE_PRIVACY_URL = 'https://walkofberlin.com/privacy-policy';
export const PUZZLE_TEXT = Object.freeze({
  en: Object.freeze({
    name: '1000-piece puzzle of your street', place: 'Coming in January', action: 'Tell me when', badge: '1000 pieces',
    alt: 'A jigsaw puzzle cut over the picture of a personalised street print',
    title: 'Tell me when the puzzle is here', lead: 'I plan a 1000-piece jigsaw puzzle of your own street, made from the same aerial picture as the print. Leave your email and I write to you once, when it is available.',
    label: 'Your email', button: 'Tell me when', busy: 'Sending…', close: 'Close',
    invalid: 'Please enter a valid email address.', failed: 'I could not send that just now. Please try again in a minute, or write to info@walkofberlin.com.',
    done: 'Almost done. I sent you an email: open it and press the button in it, so I know the address is yours. After that I write to you once, when the puzzle is here.'
  }),
  de: Object.freeze({
    name: '1000-Teile-Puzzle deiner Straße', place: 'Kommt im Januar', action: 'Sag mir Bescheid', badge: '1000 Teile',
    alt: 'Ein Puzzle, geschnitten über dem Bild eines persönlichen Straßendrucks',
    title: 'Sag mir Bescheid, wenn das Puzzle da ist', lead: 'Ich plane ein 1000-Teile-Puzzle deiner eigenen Straße, gemacht aus demselben Luftbild wie der Druck. Hinterlass deine E-Mail-Adresse, und ich schreibe dir einmal, sobald es erhältlich ist.',
    label: 'Deine E-Mail', button: 'Sag mir Bescheid', busy: 'Wird gesendet…', close: 'Schließen',
    invalid: 'Bitte gib eine gültige E-Mail-Adresse ein.', failed: 'Das hat gerade nicht geklappt. Bitte versuche es in einer Minute noch einmal oder schreibe an info@walkofberlin.com.',
    done: 'Fast geschafft. Ich habe dir eine E-Mail geschickt: Öffne sie und drücke den Knopf darin, damit ich weiß, dass die Adresse dir gehört. Danach schreibe ich dir einmal, sobald das Puzzle da ist.'
  })
});
// Two products carry the card: the 1928 poster ('ys') and the 1979 poster ('ys1979'). Their sample picture is the art of the card.
export const PUZZLE_PRODUCTS = Object.freeze({ys: {year: '1928', image: {en: 'ys-sample.jpg', de: 'ys-sample-de.jpg'}}, ys1979: {year: '1979', image: {en: 'ys1979-sample.jpg', de: 'ys1979-sample.jpg'}}});
export const PUZZLE_END = '2027-01-11T00:00:00+01:00';   // sign-ups are counted until the end of 10 Jan 2027 (Berlin)

// Pure: is the card allowed to show now? `config` is the parsed data file or null (not read yet / unreadable = shows).
export function puzzleOpen(config, now = Date.now()) {
  if (config === null || config === undefined) return true;
  const switchData = config.puzzle;
  if (!switchData || switchData.on !== true) return false;
  const start = Date.parse(switchData.start), end = Date.parse(switchData.end);
  return Number.isFinite(start) && Number.isFinite(end) && now >= start && now < end;
}
let config = null;
let closed = false;
let requested = false;
const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, ch => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[ch]));

// A jigsaw cut: a 4 x 5 grid whose inner edges carry one knob each (alternating sides), drawn over the picture. Deterministic, no randomness.
export function puzzleCutPath(cols = 4, rows = 5, width = 300, height = 400) {
  const cw = width / cols, ch = height / rows, k = Math.min(cw, ch) * 0.16;
  let d = '';
  for (let r = 1; r < rows; r++) {
    const y = r * ch;
    for (let c = 0; c < cols; c++) {
      const x0 = c * cw, x1 = x0 + cw, mid = x0 + cw / 2, dir = (r + c) % 2 ? 1 : -1;
      d += `M${x0.toFixed(1)} ${y.toFixed(1)}H${(mid - k * 0.9).toFixed(1)}C${(mid - k * 0.9).toFixed(1)} ${(y + dir * k * 1.5).toFixed(1)} ${(mid - k * 1.5).toFixed(1)} ${(y + dir * k * 2).toFixed(1)} ${mid.toFixed(1)} ${(y + dir * k * 2).toFixed(1)}C${(mid + k * 1.5).toFixed(1)} ${(y + dir * k * 2).toFixed(1)} ${(mid + k * 0.9).toFixed(1)} ${(y + dir * k * 1.5).toFixed(1)} ${(mid + k * 0.9).toFixed(1)} ${y.toFixed(1)}H${x1.toFixed(1)}`;
    }
  }
  for (let c = 1; c < cols; c++) {
    const x = c * cw;
    for (let r = 0; r < rows; r++) {
      const y0 = r * ch, y1 = y0 + ch, mid = y0 + ch / 2, dir = (r + c) % 2 ? -1 : 1;
      d += `M${x.toFixed(1)} ${y0.toFixed(1)}V${(mid - k * 0.9).toFixed(1)}C${(x + dir * k * 1.5).toFixed(1)} ${(mid - k * 0.9).toFixed(1)} ${(x + dir * k * 2).toFixed(1)} ${(mid - k * 1.5).toFixed(1)} ${(x + dir * k * 2).toFixed(1)} ${mid.toFixed(1)}C${(x + dir * k * 2).toFixed(1)} ${(mid + k * 1.5).toFixed(1)} ${(x + dir * k * 1.5).toFixed(1)} ${(mid + k * 0.9).toFixed(1)} ${x.toFixed(1)} ${(mid + k * 0.9).toFixed(1)}V${y1.toFixed(1)}`;
    }
  }
  return d;
}
const CUT = puzzleCutPath();

// The card: the same markup shape as every card of the row (article.d2-card, a 3:4 tile, name, place, type line, bottom line), so the row keeps its rhythm.
export function puzzleCardHtml({productId, german, assetUrl}) {
  const product = PUZZLE_PRODUCTS[productId], lang = german ? 'de' : 'en', t = PUZZLE_TEXT[lang];
  const src = assetUrl(product.image[lang]);
  return `<article class="card d2-card d2-puzzle bw-raw" data-d2-rec="similar" data-puzzle-card data-puzzle-year="${product.year}" lang="${lang}">`
    + `<button type="button" class="tile d2-puzzle-tile" data-puzzle-open aria-label="${escapeHtml(t.name + ': ' + t.action)}"><img class="tile-photo" src="${escapeHtml(src)}" alt="" loading="eager" decoding="async">`
    + `<svg class="d2-puzzle-cut" viewBox="0 0 300 400" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="${CUT}"/><rect x="1.5" y="1.5" width="297" height="397" rx="3"/></svg>`
    + `<span class="d2-puzzle-badge">${escapeHtml(t.badge)}</span></button>`
    + `<div class="card-copy"><button type="button" class="product-name d2-puzzle-name" data-puzzle-open>${escapeHtml(t.name)}</button><span class="place">${escapeHtml(t.place)}</span>`
    + `<div class="card-bottom"><span class="price"><button type="button" class="d2-puzzle-action" data-puzzle-open>${escapeHtml(t.action)} →</button></span></div></div></article>`;
}

// Used by design2.js d2recommendations: returns the cards of the "similar" row with the puzzle card in the LAST of its four places (the row is four wide on a
// desktop and two by two on a phone, a fifth card would wrap alone or, on a phone, not show at all). Anything else gets the row back untouched.
export function puzzleRow(cards, {productId, german, assetUrl}) {
  if (!PUZZLE_PRODUCTS[productId] || closed || !puzzleOpen(config) || !Array.isArray(cards) || cards.length < 3) return cards;
  return [...cards.slice(0, 3), {puzzleCard: true, html: puzzleCardHtml({productId, german, assetUrl})}];
}

// Reads the switch file once per page load. A "closed" answer removes a card that is already drawn.
export function puzzleLoadSwitch(store, now = Date.now()) {
  if (requested) return;
  requested = true;
  let url;
  try { url = new URL('./data/puzzle-notify.json', import.meta.url).href; } catch (e) { return; }
  readStoreJson(url, {cache: 'no-cache'}).then(data => {
    config = data && typeof data === 'object' ? data : null;
    if (puzzleOpen(config, now)) return;
    closed = true;
    for (const root of new Set([store?.shadowRoot, document.querySelector('bw-storefront')?.shadowRoot])) root?.querySelectorAll('[data-puzzle-card]').forEach(node => node.remove());
  }, () => {});
}

// ---- the form ----------------------------------------------------------------------------------------------------------
const pagePath = () => String(location.pathname || '').replace(/^\/de(?=\/|$)/, '').replace(/\/+$/, '').toLowerCase();
const isGerman = store => { try { return !!store?.campaignGerman?.() || new URLSearchParams(location.search).get('lang') === 'de' || /^\/de(?:\/|$)/.test(location.pathname); } catch (e) { return false; } };
export function puzzleRequest({email, german, year, startedAt, submittedAt, honeypot = '', idempotencyKey, path}) {
  const lang = german ? 'de' : 'en';
  return {
    assetId: PUZZLE_ASSET_ID, email, consent: true, consentVersion: PUZZLE_VERSION[lang], consentMethod: PUZZLE_CONSENT_METHOD,
    consentText: `${PUZZLE_CONSENT[lang]} ${PUZZLE_PRIVACY[lang]}`, pagePath: path, locale: lang, placement: 'puzzle_card', experiment: 'puzzle-1000', variant: year,
    website: honeypot, startedAt, submittedAt, idempotencyKey
  };
}
const STYLE = `:host{all:initial}*{box-sizing:border-box}
dialog.pz{border:0;padding:0;border-radius:14px;width:min(440px,calc(100vw - 24px));max-height:calc(100vh - 24px);overflow:auto;background:#fafaf5;color:#212121;font:16px/1.5 'Space Grotesk',system-ui,-apple-system,'Segoe UI',Arial,sans-serif;box-shadow:0 18px 60px rgba(0,0,0,.35)}
dialog.pz::backdrop{background:rgba(20,28,22,.55)}
.pz-in{padding:26px 24px 22px}.pz h2{margin:0 34px 10px 0;font:700 25px/1.2 Georgia,'Times New Roman',serif;color:#1b5e20}
.pz p{margin:0 0 14px}.pz-x{position:absolute;top:10px;right:10px;width:44px;height:44px;border:0;background:transparent;font-size:28px;line-height:1;color:#212121;cursor:pointer;border-radius:8px}
.pz label{display:block;font-weight:600;margin:0 0 6px}.pz input[type=email]{width:100%;min-height:48px;padding:10px 12px;font:inherit;font-size:16px;border:1.5px solid #8a948a;border-radius:8px;background:#fff;color:#212121}
.pz input[type=email]:focus-visible,.pz button:focus-visible,.pz a:focus-visible{outline:3px solid #1b5e20;outline-offset:2px}
.pz-go{display:block;width:100%;min-height:48px;margin:14px 0 12px;padding:10px 16px;border:0;border-radius:8px;background:#ffe600;color:#123d18;font:700 16px/1.2 inherit;cursor:pointer}
.pz-go[disabled]{opacity:.65;cursor:default}.pz-fine{font-size:13px;line-height:1.5;color:#4d554d;margin:0}.pz-fine a{color:#1b5e20;font-weight:700}
.pz-status{min-height:1.5em;margin:0 0 4px;font-size:14px;color:#8a1c1c}.pz-status[data-kind=ok]{color:#1b5e20;font-size:16px;font-weight:600}
.pz [hidden]{display:none!important}.pz-hp{position:absolute!important;left:-9999px!important;width:1px;height:1px;overflow:hidden}`;
let hostNode = null;
function ensureDialog() {
  if (hostNode?.isConnected) return hostNode;
  hostNode = document.createElement('div');
  hostNode.setAttribute('data-bw-puzzle', '');
  const root = hostNode.attachShadow({mode: 'open'});
  root.innerHTML = `<style>${STYLE}</style><dialog class="pz" aria-labelledby="pz-title"><form class="pz-in" novalidate><button type="button" class="pz-x" data-pz="close"></button><h2 id="pz-title" data-pz="title"></h2><p data-pz="lead"></p>`
    + `<label for="pz-email" data-pz="label"></label><input id="pz-email" type="email" inputmode="email" autocomplete="email" autocapitalize="none" autocorrect="off" spellcheck="false" maxlength="120" placeholder="you@example.com" data-pz="email">`
    + `<div class="pz-hp" aria-hidden="true"><input type="text" tabindex="-1" autocomplete="off" data-pz="hp"></div><p class="pz-status" data-pz="status" role="status" aria-live="polite"></p>`
    + `<button type="submit" class="pz-go" data-pz="go"></button><p class="pz-fine" data-pz="fine"></p></form></dialog>`;
  document.body.append(hostNode);
  return hostNode;
}
export function puzzleOpenForm(store, {productId = 'ys', fetchImpl = (...a) => fetch(...a)} = {}) {
  const german = isGerman(store), lang = german ? 'de' : 'en', t = PUZZLE_TEXT[lang], year = PUZZLE_PRODUCTS[productId]?.year || '1928';
  const root = ensureDialog().shadowRoot, dialog = root.querySelector('dialog');
  // A fresh copy of the form at every opening: the listeners and the state of an earlier opening are gone with the old one.
  root.querySelector('form').replaceWith(root.querySelector('form').cloneNode(true));
  const form = root.querySelector('form'), $ = name => root.querySelector(`[data-pz="${name}"]`);
  dialog.lang = lang;
  $('title').textContent = t.title; $('lead').textContent = t.lead; $('label').textContent = t.label; $('go').textContent = t.button; $('go').hidden = false; $('go').disabled = false;
  $('close').setAttribute('aria-label', t.close); $('close').textContent = '×';
  $('email').value = ''; $('email').disabled = false; $('hp').value = '';
  const link = Object.assign(document.createElement('a'), {href: PUZZLE_PRIVACY_URL, target: '_blank', rel: 'noopener', textContent: PUZZLE_PRIVACY_LINK[lang]});
  $('fine').replaceChildren(document.createTextNode(`${PUZZLE_CONSENT[lang]} ${PUZZLE_PRIVACY_LEAD[lang]} `), link, document.createTextNode('.'));
  const state = {startedAt: Date.now(), sending: false};
  const paint = (kind, text) => { $('status').textContent = text || ''; $('status').dataset.kind = kind || ''; };
  paint('', '');
  form.addEventListener('click', event => { if (event.target.closest('[data-pz="close"]')) dialog.close(); });
  dialog.onclick = event => { if (event.target === dialog) dialog.close(); };
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (state.sending || $('go').disabled) return;
    const email = $('email').value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { paint('error', t.invalid); $('email').focus(); return; }
    state.sending = true; $('go').disabled = true; $('go').textContent = t.busy; paint('', '');
    const submittedAt = Date.now(), startedAt = Math.min(state.startedAt, submittedAt - 1000);
    try {
      const response = await fetchImpl(PUZZLE_ENDPOINT, {method: 'POST', mode: 'cors', credentials: 'omit', headers: {'content-type': 'application/json'}, body: JSON.stringify(puzzleRequest({
        email, german, year, startedAt: new Date(startedAt).toISOString(), submittedAt: new Date(submittedAt).toISOString(), honeypot: $('hp').value, path: location.pathname,
        idempotencyKey: `pz-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`}))});
      if (response.status === 202 || response.ok) {
        paint('ok', t.done); $('go').hidden = true; $('email').disabled = true;
        try { store?.funnel?.count?.('puzzle-send', pagePath()); } catch (e) { /* counting never blocks */ }
      } else { paint('error', t.failed); $('go').disabled = false; $('go').textContent = t.button; }
    } catch (e) { paint('error', t.failed); $('go').disabled = false; $('go').textContent = t.button; }
    state.sending = false;
  });
  if (!dialog.open) dialog.showModal();
  $('email').focus();
  try { store?.funnel?.count?.('puzzle-tap', pagePath()); } catch (e) { /* counting never blocks */ }
  return dialog;
}
// One delegated click handler per store element, set the first time a puzzle card is drawn (a re-render replaces the card, never the shadow root).
export function armPuzzle(store, productId) {
  const root = store?.shadowRoot;
  if (!root || root.__bwPuzzleArmed) return;
  root.__bwPuzzleArmed = true;
  root.addEventListener('click', event => {
    const target = event.target?.closest?.('[data-puzzle-open]');
    if (!target || !root.contains(target)) return;
    event.preventDefault();
    const card = target.closest('[data-puzzle-card]');
    puzzleOpenForm(store, {productId: card?.dataset.puzzleYear === '1979' ? 'ys1979' : 'ys'});
  });
}
