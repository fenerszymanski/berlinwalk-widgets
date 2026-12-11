// Cart picture for a Your Berlin Tree line: the buyer's own print instead of the example print (3 Dec 2026).
// Drawn from the two fields the cart line carries (tree match and name), with the same register snapshot,
// model and renderer as the product page. Loaded by the store only when a tree line is in the cart.
import {APPROVED_DESIGN,decodeTreeMatch,TREE_FIELDS} from './contract.js?v=tree-place-20261211-v1';
import {openRegistry} from './pipeline/snapshot.mjs?v=tree-place-20261211-v1';
import {loadPosterState} from './poster/poster-model.mjs?v=tree-place-20261211-v1';
import {renderPoster} from './poster/poster-renderer.mjs?v=tree-place-20261211-v1';

const assetURL = filename => new URL('./assets/' + filename, import.meta.url).href;
const registries = new Map();
let leavesPromise;

// The leaf and the wordmark come from another origin. Drawn straight from there they would lock the canvas against
// export, so each is fetched once and handed to the renderer as a local object URL.
async function local(url) {
  if (!url) return null;
  const response = await fetch(url);
  if (!response.ok) throw Error('TREE_THUMB_ASSET');
  return URL.createObjectURL(await response.blob());
}

function registry(root, version) {
  const key = root.href + '|' + version;
  if (!registries.has(key)) {
    const pending = openRegistry(root, undefined, version);
    registries.set(key, pending);
    pending.catch(() => registries.delete(key));
  }
  return registries.get(key);
}

// 11 Dec 2026: the framed print's picture shows the natural wood frame (photo of the real frame, the print drawn into its opening, as on the page).
const FRAME = {url: new URL('../assets/berlin-tree-frame-view.webp?v=tree-place-20261211-v1', import.meta.url).href, ratio: 972 / 760, left: .088912, top: .068684, width: .82113, height: .852003};
async function framedPicture(poster, width) {
  const frameUrl = await local(FRAME.url);
  try {
    const img = new Image(); img.src = frameUrl; await img.decode();
    const canvas = document.createElement('canvas'); canvas.width = width; canvas.height = Math.round(width * FRAME.ratio);
    const ctx = canvas.getContext('2d'), x = Math.round(width * FRAME.left), y = Math.round(canvas.height * FRAME.top), w = Math.round(width * FRAME.width), h = Math.round(canvas.height * FRAME.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height); ctx.drawImage(poster, x, y, w, h);
    ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.fillRect(x, y, w, 2); ctx.fillRect(x, y, 2, h);
    return canvas;
  } finally { URL.revokeObjectURL(frameUrl); }
}

export async function treeThumb(fields, registryUrl, { width = 270, framed = false, details } = {}) {
  const match = decodeTreeMatch(fields?.[TREE_FIELDS.match]);
  const store = await registry(new URL(registryUrl), match.version);
  const state = await loadPosterState(store, { ...match, name: fields[TREE_FIELDS.name] ?? '',
    theme: match.theme, language: match.language, ...APPROVED_DESIGN });
  details?.({ occasion: match.occasion, street: store.catalog.streets[match.street]?.[0] ?? null });
  leavesPromise ??= fetch(assetURL('leaves.json')).then(response => {
    if (!response.ok) throw Error('TREE_LEAVES');
    return response.json();
  }).catch(error => { leavesPromise = null; throw error; });
  const leaf = (await leavesPromise)[state.tree.genus?.latin];
  const [leafUrl, wordmarkUrl] = await Promise.all([
    local(leaf ? assetURL(leaf + '.webp') : null),
    local(assetURL('wordmark-' + (match.theme === 'dark' ? 'white' : 'green') + '.png')),
  ]);
  try {
    const canvas = document.createElement('canvas');
    await renderPoster(canvas, state, { trimWidth: width, trimHeight: Math.round(width * 4 / 3), leafUrl, wordmarkUrl, assetUrl: assetURL });
    if (framed) { try { return (await framedPicture(canvas, width)).toDataURL('image/jpeg', .86); } catch { /* the plain print below */ } }
    return canvas.toDataURL('image/jpeg', .86);
  } finally {
    for (const url of [leafUrl, wordmarkUrl]) if (url) URL.revokeObjectURL(url);
  }
}
