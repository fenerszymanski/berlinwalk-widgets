// Gallery media labels (19 Dec 2026, local candidate; idea from the real-photo habits of Opal and June and The House Portrait,
// output/research/pod-brands-20261219/OZET_TR.md). Every product picture is one of two kinds, and the page names the first one:
//   - a real photograph of a real print or garment that I took: "Photo of a real print" / "Foto eines echten Drucks" (the word follows the product);
//   - everything else (supplier previews, room scenes, model images, styling examples): no line. 30 Dec 2026 (Yusuf: "tüm mağazadan kaldıralım"): the words "Product visualisation" are gone from the whole store.
// A picture is called real in exactly one way: its gallery entry in data/presentation.json has an `alt` that starts with "Real photograph by Yusuf"
// (the convention realPrintPhotos() in storefront-element.js already uses), or the entry carries `"media": "real"`. Nothing is guessed from a file name.
// To add a real photo later: append {"image": "<file>", "alt": "Real photograph by Yusuf of ...", "media": "real"} to that product's `gallery`. No code change.
// A live configurator preview (the first slide on the 1928, 1979 and house pages) is the visitor's own preview, not a picture of a product: no label.
// A video slide is not labelled either (the apparel videos show the real sample, the room videos do not; a video label needs its own decision).
export const REAL_ALT = /^Real photograph by Yusuf/;

export const MEDIA_WORDS = Object.freeze({
  en: {real: {poster: 'Photo of a real print', apparel: 'Photo of the real garment', mug: 'Photo of a real mug', tote: 'Photo of a real tote bag', sign: 'Photo of a real sign', other: 'Photo of the real product'}},
  de: {real: {poster: 'Foto eines echten Drucks', apparel: 'Foto des echten Kleidungsstücks', mug: 'Foto einer echten Tasse', tote: 'Foto einer echten Tasche', sign: 'Foto eines echten Schilds', other: 'Foto des echten Produkts'}},
});

// Which word to use for a real photo of this product.
export function mediaKind(product) {
  if (!product) return 'other';
  if (product.apparelKind === 'tote') return 'tote';
  if (product.group === 'apparel') return 'apparel';
  if (product.group === 'berlin-mugs') return 'mug';
  if (product.group === 'personalised-sign') return 'sign';
  if (['everyday', 'sets', 'calendars', 'personalised-calendar'].includes(product.group)) return 'other';
  return 'poster';
}

// 'real' only for an entry that says so; 'visual' for every other picture.
export const classifyMedia = item => (item && (item.media === 'real' || REAL_ALT.test(item.alt || ''))) ? 'real' : 'visual';

export function mediaLabel(item, product, de) {
  const words = MEDIA_WORDS[de ? 'de' : 'en'];
  return classifyMedia(item) === 'real' ? words.real[mediaKind(product)] : '';
}

// The entry shown by the pressed thumbnail, or null when no label applies (live preview, video).
export function shownItem(gallery, product) {
  const pressed = gallery.querySelector('.thumbnails button.thumb[aria-pressed="true"]');
  if (!pressed) return null;
  const slide = pressed.dataset.bwYsSlide;
  if (slide != null) return Number(slide) === 0 ? null : (product?.gallery || [])[Number(slide) - 1] || null;
  const action = pressed.dataset.action || '';
  if (action === 'video') return null;
  const nth = /^g(\d+)$/.exec(action);
  if (nth) return (product?.gallery || [])[Number(nth[1])] || {alt: ''};
  if (action === 'poster') return {alt: '', media: product?.leadMedia === 'real' ? 'real' : ''};
  return {alt: ''};   // room scene and any other view
}

// Paints the chip under the stage for a real photo, removes it for every other picture. `anchor` is the element the chip follows.
export function paintMediaTag(gallery, product, de, anchor) {
  if (!gallery || !anchor) return null;
  let tag = gallery.querySelector('.bw-media-tag');
  const item = shownItem(gallery, product);
  if (!item || classifyMedia(item) !== 'real') { tag?.remove(); return null; }
  if (!tag) { tag = gallery.ownerDocument.createElement('p'); tag.className = 'bw-media-tag bw-raw'; tag.dataset.bwMediaTag = ''; }
  if (tag.previousElementSibling !== anchor) anchor.after(tag);
  tag.dataset.bwMedia = 'real';
  tag.textContent = mediaLabel(item, product, de);
  return tag;
}

// Keeps the chip in step with the thumbnails (the generic page re-renders on a click, the 1928/1979 pages only flip aria-pressed).
export function installMediaLabel(gallery, product, de, anchor) {
  if (!gallery || !anchor) return;
  const paint = () => paintMediaTag(gallery, product, de, anchor);
  paint();
  if (gallery.__bwMediaObserver) return;
  const thumbs = gallery.querySelector('.thumbnails');
  if (!thumbs || !gallery.ownerDocument.defaultView?.MutationObserver) return;
  gallery.__bwMediaObserver = new gallery.ownerDocument.defaultView.MutationObserver(paint);
  gallery.__bwMediaObserver.observe(thumbs, {attributes: true, attributeFilter: ['aria-pressed'], subtree: true});
}
