// Cart picture for a Your Berlin Tree line: the buyer's own print instead of the example print (3 Dec 2026).
// Drawn from the two fields the cart line carries (tree match and name), with the same register snapshot,
// model and renderer as the product page. Loaded by the store only when a tree line is in the cart.
import {APPROVED_DESIGN,decodeTreeMatch,TREE_FIELDS} from './contract.js';
import {openRegistry} from './pipeline/snapshot.mjs';
import {loadPosterState} from './poster/poster-model.mjs';
import {renderPoster} from './poster/poster-renderer.mjs';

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

export async function treeThumb(fields, registryUrl, { width = 270 } = {}) {
  const match = decodeTreeMatch(fields?.[TREE_FIELDS.match]);
  const store = await registry(new URL(registryUrl), match.version);
  const state = await loadPosterState(store, { gisid: match.gisid, year: match.year, name: fields[TREE_FIELDS.name] ?? '',
    theme: match.theme, language: match.language, ...APPROVED_DESIGN });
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
    return canvas.toDataURL('image/jpeg', .86);
  } finally {
    for (const url of [leafUrl, wordmarkUrl]) if (url) URL.revokeObjectURL(url);
  }
}
