// "One more copy" (experiment, local candidate 19 Dec 2026; growth path 1 of output/store/bahnliebe-next-20261218/buyume/YOLLAR_TR.md).
// On the personalised 1928 and 1979 street prints, once the buyer has SEEN their own preview, one short row under the Add to cart button points to the multi-print saving
// that is already live in the cart (10 Dec 2026): two posters or digital files in the cart take 10 % off (3 or more 15 %, backend ys1928Multi.web.js TIER_RATE, coupon 4f3f5ced).
// Nothing here prices anything: the amounts shown are the selected poster's own price times two, minus 10 %, and the cart takes the saving off by itself.
// Two buttons: "Same address again" (this print twice, quantity 2 in one line) and "Another address" (this print once, then the same page opens with an empty search and the same
// options; the cart link "+ Add another address" is untouched). Framed, canvas, digital file and the several-homes print are outside the row (see copyEligible).
// Counted like the other steps of the configurator (funnel.js ysStep, consent-free path counts, no query string, no address): copy-shown, copy-same, copy-other.
export const COPY_STEPS = Object.freeze({shown: 'copy-shown', same: 'copy-same', other: 'copy-other'});
export const COPY_COUNT = 2;
export const COPY_OFF = 0.10;   // the live rule for exactly two prints; three or more is 15 %, never promised here

// Cents from a price in euros (the configurators hold euros as numbers, e.g. 29.9).
export const toCents = euros => { const n = Math.round(Number(euros) * 100); return Number.isFinite(n) && n > 0 ? n : null; };
export function copyAmounts(unitEuros) {
  const unit = toCents(unitEuros); if (unit === null) return null;
  const total = unit * COPY_COUNT, off = Math.round(total * COPY_OFF);
  return {unit, total, off, after: total - off};
}
// German: 53,82 € (a no-break space before the sign); English: €53.82.
export const money = (cents, german = false) => { const text = (cents / 100).toFixed(2); return german ? `${text.replace('.', ',')}\u00a0€` : `€${text}`; };
export const isGermanPage = (search = '', pathname = '') => new URLSearchParams(search).get('lang') === 'de' || /^\/de(?:\/|$)/.test(pathname);

const TEXT = Object.freeze({
  en: {
    line: (after, before) => `Another address, another print? Two prints: ${after} instead of ${before} (10% off, taken off in the cart).`,
    same: 'Same address again', other: 'Another address', group: 'One more copy',
    add: price => `Add 2 to cart · ${price}`, yes: price => `Yes, add 2 to cart · ${price}`,
  },
  de: {
    line: (after, before) => `Noch eine Adresse? Zwei Drucke: ${after} statt ${before} (10\u00a0% Rabatt, wird im Warenkorb abgezogen).`,
    same: 'Gleiche Adresse noch einmal', other: 'Andere Adresse', group: 'Noch ein Druck',
    add: price => `2 in den Warenkorb · ${price}`, yes: price => `Ja, 2 in den Warenkorb · ${price}`,
  },
});
export const copyText = german => TEXT[german ? 'de' : 'en'];
export function copyLine(unitEuros, german = false, gift = false) {
  const a = copyAmounts(unitEuros); if (!a) return '';
  if (gift) {
    const price = money(a.after, german), before = money(a.total, german);
    return german ? `Ein Exemplar für dich, eins für deine Eltern. Zwei Drucke für ${price} statt ${before}.`
      : `One for you, one for your parents. Two prints for ${price} instead of ${before}.`;
  }
  return copyText(german).line(money(a.after, german), money(a.total, german));
}
// The add buttons show the same discounted subtotal as the row line and the cart (1928 confirmation offers since 20 Dec 04:55; 1979 too since Yusuf, 20 Dec 2026:
// "Göster tabi"). The row only shows while the cart will give exactly that saving: no sale window, no other code, no other multi-print item in the cart (copyOk).
export function copyAddLabel(kind, unitEuros, german = false, discounted = false) {
  const a = copyAmounts(unitEuros); if (!a) return '';
  return copyText(german)[kind === 'yes' ? 'yes' : 'add'](money(discounted ? a.after : a.total, german));
}

// Who gets the row. Poster only: the multi-print rule counts the unframed poster and the digital file, never framed or canvas (ys1928Multi.web.js MULTI_PRODUCT_IDS; the cart note says so),
// and a second copy of a digital file for the same address is the same file, so the row is for the poster. The several-homes print already holds more than one address.
// A sale window that pauses the saving (storefront bfActive) and another code in the cart (the saving is not given then) take the row away too.
// addFile: the digital-file box is ticked. The button would then add 2 prints and 1 file = 3 items, which the cart prices with the 15 % tier, so the row's "two prints, 10 %" would not be true: the row hides while the box is ticked (and a chosen "same address" intent is dropped).
export function copyEligible({format = 'poster', homes = 1, lat, previewShown, blank, paused, otherCode, addFile, unitEuros} = {}) {
  if (!['poster', undefined, ''].includes(format)) return false;
  if (Number(homes) > 1) return false;
  if (!lat || previewShown !== true || blank === true) return false;
  if (paused === true || otherCode === true || addFile === true) return false;
  return toCents(unitEuros) !== null;
}

export const copyRowHtml = german => { const t = copyText(german); return `<div class="ys-copy" data-ys-copy role="group" aria-label="${t.group}" hidden><p class="ys-copy-line" data-ys-copy-line></p><div class="ys-copy-actions"><button type="button" class="ys-copy-btn" data-ys-copy-same>${t.same}</button><button type="button" class="ys-copy-btn" data-ys-copy-other>${t.other}</button></div></div>`; };

// Mounts the row once under the saving line of the buy box and returns {paint, repaintLabels, dispose}.
// ctx: state, german() -> bool, unit() -> euros of the selected poster, gate() -> {format, homes, lat, previewShown, blank, paused, otherCode}, track(step), start(kind) (runs the add flow).
export function mountCopyRow(host, ctx) {
  let row = null, seen = false, timer = 0, observer = null;
  const place = () => {
    const multi = host.querySelector('[data-ys-multi-line]'); if (!multi) return false;
    if (!row || !row.isConnected) { const holder = document.createElement('div'); holder.innerHTML = copyRowHtml(ctx.german()); row = holder.firstElementChild; multi.after(row); watch(multi.parentElement); }
    else if (row.previousElementSibling !== multi) multi.after(row);   // design2 moves the saving line below the delivery line on a phone; the row follows it
    return true;
  };
  const watch = parent => { observer?.disconnect(); if (!parent || typeof MutationObserver !== 'function') return; observer = new MutationObserver(() => { const multi = host.querySelector('[data-ys-copy-anchor], [data-ys-multi-line]'); if (row?.isConnected && multi && row.previousElementSibling !== multi) multi.after(row); }); observer.observe(parent, {childList: true}); };
  const eligible = () => copyEligible({...ctx.gate(), unitEuros: ctx.unit()});
  // The chosen "same address" intent outlives a remount of the page (the storefront redraws while the add runs, and the photos load again): it is kept while the print itself is still eligible, preview or not.
  const intentValid = () => copyEligible({...ctx.gate(), previewShown: true, unitEuros: ctx.unit()});
  const labels = () => {
    const german = ctx.german(), on = ctx.state.copyIntent?.kind === 'same' && intentValid();
    if (!on) return false;
    const price = ctx.unit();
    host.querySelectorAll('[data-ys-add],[data-ys-quickadd]').forEach(b => { b.textContent = copyAddLabel('add', price, german, true); });
    host.querySelectorAll('[data-ys-yes]').forEach(b => { b.textContent = copyAddLabel('yes', price, german, true); });
    return true;
  };
  const paint = () => {
    if (!host.isConnected) return;
    const show = eligible();
    if (!show) { if (row) row.hidden = true; if (ctx.state.copyIntent && !intentValid()) { ctx.state.copyIntent = null; ctx.relabel?.(); } return; }
    if (!place()) return;
    const german = ctx.german(), t = copyText(german);
    const line = copyLine(ctx.unit(), german, ctx.offerChoices);
    const lineEl = row.querySelector('[data-ys-copy-line]'); if (lineEl.textContent !== line) lineEl.textContent = line;
    const same = row.querySelector('[data-ys-copy-same]'), other = row.querySelector('[data-ys-copy-other]');
    if (same.textContent !== t.same) same.textContent = t.same; if (other.textContent !== t.other) other.textContent = t.other;
    same.setAttribute('aria-pressed', String(ctx.state.copyIntent?.kind === 'same')); other.setAttribute('aria-pressed', String(ctx.state.copyIntent?.kind === 'other'));
    row.hidden = false;
    if (!seen) { seen = true; ctx.track(COPY_STEPS.shown); }
  };
  const onClick = event => {
    const same = event.target.closest?.('[data-ys-copy-same]'), other = event.target.closest?.('[data-ys-copy-other]');
    if (!same && !other) return;
    event.stopPropagation(); event.preventDefault();
    if (!eligible() || ctx.busy?.()) return;
    const kind = same ? 'same' : 'other';
    ctx.state.copyIntent = {kind};
    ctx.track(same ? COPY_STEPS.same : COPY_STEPS.other);
    paint(); labels();
    ctx.start(kind);
  };
  host.addEventListener('click', onClick, true);
  return {paint, labels, dispose() { host.removeEventListener('click', onClick, true); observer?.disconnect(); clearTimeout(timer); row?.remove(); }, get row() { return row; }};
}
