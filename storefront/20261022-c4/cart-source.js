// Cart source label (2 Dec 2026, Yusuf: "Evet, kur"). Every paid store order must be traceable to where the buyer came from, not only the personalised
// prints whose cart line carries "Ref: src.<label>~..." in its custom text. storefront-element.js sends this one value as `src` with every add-to-cart
// request; the Wix page code posts it with the cart id to the content app (api/_lib/cart-source.js), and scripts/order-source-report.mjs joins it to the
// paid order through order.checkoutId (= the cart id).
//
// The rules are exactly the personalised Ref's (street-configurator.js sourceLabel / adRef; tests/cart-source.test.mjs fails if the two ever differ):
// read from the CURRENT page load only (the landing address's query and the browser referrer), one coarse label, a platform name or a referring site's
// host, never a URL, path or click id. utm_source wins, then gclid/gbraid/wbraid = google-ads, fbclid = instagram/facebook/meta, a known referrer,
// the referrer's host, our own hosts = site, nothing = direct; `via=share` (the "send this to someone who lived here" link) wins over all.
// Nothing is stored on the device: no cookie, no localStorage, no sessionStorage. Pure module: no import, no DOM access at load.
// Switch: data/cart-source.json ({"on": true}), read with cache "no-cache" by storefront-element.js; missing, unreadable or anything but true = nothing is sent.
export const SOURCE_HOSTS = [[/(^|\.)instagram\.com$/, 'instagram'], [/(^|\.)(facebook\.com|fb\.com|fb\.me)$/, 'facebook'], [/(^|\.)threads\.(net|com)$/, 'threads'],
  [/(^|\.)google\.[a-z.]+$/, 'google'], [/(^|\.)bing\.com$/, 'bing'], [/(^|\.)duckduckgo\.com$/, 'duckduckgo'], [/(^|\.)ecosia\.org$/, 'ecosia'],
  [/(^|\.)(t\.co|x\.com|twitter\.com)$/, 'x'], [/(^|\.)(youtube\.com|youtu\.be)$/, 'youtube'], [/(^|\.)tiktok\.com$/, 'tiktok'],
  [/(^|\.)(linkedin\.com|lnkd\.in)$/, 'linkedin'], [/(^|\.)reddit\.com$/, 'reddit'], [/(^|\.)pinterest\.[a-z.]+$/, 'pinterest'],
  [/(^|\.)(chatgpt\.com|openai\.com)$/, 'chatgpt'], [/(^|\.)perplexity\.ai$/, 'perplexity'],
  [/(^|\.)(walkofberlin\.com|walksofberlin\.com|berlinwalk\.com)$/, 'site']];
export function adRef(search = '') {
  const q = new URLSearchParams(search || '');
  const tidy = v => String(v || '').toLowerCase().replace(/[^a-z0-9_.-]+/g, '').slice(0, 32);
  const src = tidy(q.get('utm_source')), content = tidy(q.get('utm_content'));
  return src ? (content ? `${src}/${content}` : src) : '';
}
export function sourceLabel(search = '', referrer = '', via = '') {
  const q = new URLSearchParams(search || ''), tidy = v => String(v || '').toLowerCase().replace(/[^a-z0-9_.-]+/g, '').slice(0, 24);
  if (via === 'share' || /^ysmail-[a-z0-9]{1,8}$/.test(via)) return via;
  let host = ''; try { host = new URL(referrer).hostname.toLowerCase().replace(/^www\./, ''); } catch (e) { host = ''; }
  const known = SOURCE_HOSTS.find(([re]) => re.test(host))?.[1] || '';
  if (q.get('utm_source')) return tidy(q.get('utm_source'));
  if (q.has('gclid') || q.has('gbraid') || q.has('wbraid')) return 'google-ads';
  if (q.has('fbclid')) return known === 'instagram' || known === 'facebook' ? known : 'meta';
  if (known) return known;
  return host ? tidy(host) : 'direct';
}
// The landing part, read once when the element starts (the address query and the referrer of THIS page load): {label, ad}.
export function landingSource(search = '', referrer = '', via = '') {
  return {label: sourceLabel(search, referrer, via), ad: adRef(search)};
}
// First-touch source for the tree mail (8 Dec 2026, second round). The same rules street-configurator.js uses for the preview mails (firstSrcFor / cleanFirstSrc there; tests/first-touch-tree.test.mjs
// fails if the two ever differ), kept here because the tree page does not load the street module. The tree page asks its bridge (storefront-element.js) for `firstSrc()` when it sends the
// mail request, and hands the answer of the mail link's token back to `rememberFirstSrc()`, which sets the one in-memory page value cartSourceValue() reads. Nothing is stored on the device.
export const FIRST_SRC_RE = /^[a-z0-9_.:\/-]{1,60}$/;
export function cleanFirstSrc(value) {
  const text = String(value ?? '').toLowerCase().replace(/[^a-z0-9_.:\/-]+/g, '').slice(0, 60);
  return FIRST_SRC_RE.test(text) ? text : '';
}
// The labels of a page load that came through one of OUR mails (the street preview mail and the tree mail): such a load says nothing about the first visit, so it sends nothing.
export const OWN_MAIL_LABELS = Object.freeze(['ysmail', 'tree-email']);
export function firstSrcFor({restored = '', landing = '', ad = ''} = {}) {
  const kept = cleanFirstSrc(restored);
  if (kept) return kept;
  if (!landing || OWN_MAIL_LABELS.includes(landing)) return '';
  return cleanFirstSrc(ad ? `${landing}:${ad}` : landing);
}
// `target` = the page's window, passed in by the caller (this module never touches a global). An empty or bad answer never clears a value that is already there.
export function rememberFirstSrc(value, target) {
  const kept = cleanFirstSrc(value);
  if (kept && target && typeof target === 'object') target.__bwYsFirstSrc = kept;
  return kept;
}
// The value that goes with an add: "src.<label>[~j<journey>][~<utm_source>/<utm_content>]", the personalised Ref's order and alphabet. `journey` is the in-memory
// per-page-load id that only exists with analytics consent (window.__bwStoreJourneyRef, read at add time). Empty string = send nothing. Never longer than 160 characters.
// `first` (8 Dec 2026) = window.__bwYsFirstSrc, set only when the page was opened from a preview mail whose token carried the first visit's source: it is appended as "~f.<first>".
export function cartSourceValue(landing, journey = '', first = '') {
  const label = String(landing?.label || ''); if (!label) return '';
  const j = /^[a-z0-9]{6,16}$/.test(String(journey || '')) ? `j${journey}` : '';
  const base = [`src.${label}`, j, landing?.ad || ''].filter(Boolean).join('~');
  // First-touch source (8 Dec 2026): a page opened from a preview mail whose token carried the first visit's label adds it as the LAST part, "~f.<label>", the order Ref's own form.
  // A value that is not the label alphabet (or does not fit the 160) is left out; the rest of the value is what it always was.
  const f = /^[a-z0-9_.:\/-]{1,60}$/.test(String(first || '')) ? `f.${first}` : '';
  const value = f ? `${base}~${f}` : base;
  const ok = text => text.length <= 160 && /^[a-z0-9._~\/:-]+$/i.test(text);
  return ok(value) ? value : (f && ok(base) ? base : '');
}
