// The model of one square, built from the data files of 500 x 500 m (made by output/design/street-3d-print-20261225/src/page/). The bodies of
// the houses are the ones the print program makes, so the preview shows what is printed. No DOM; millimetres, middle of the frame at 0,0.
import {MM} from './core.mjs?v=strasse3d-20261227-v1';
export const CELL = 500, PIXELS = 1000;
const HALF = MM.plate / 2, SHIFT = MM.low - MM.height / 2 + HALF;   // middle of the plate above the middle of the frame

export async function unpack(buffer) {
  const head = new Uint8Array(buffer, 0, 2);
  if (head[0] !== 0x1f || head[1] !== 0x8b) return buffer;   // the server or a proxy has unpacked it already
  if (typeof DecompressionStream === 'function') return new Response(new Blob([buffer]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const {inflate} = await import('./inflate.mjs?v=strasse3d-20261227-v1');
  return inflate(new Uint8Array(buffer)).buffer;
}

// file: 'WB3D' version | bodies, vertices, indices, trees, addresses, own ids, ground runs | arrays
export function readCell(buffer, e, n) {
  const d = new DataView(buffer), u8 = new Uint8Array(buffer);
  if (d.getUint32(0, true) !== 0x44334257 || d.getUint32(4, true) !== 1) throw Error('DATA_FORMAT');
  const [nb, nv, ni, nt, na, no, ng] = Array.from({length: 7}, (_, i) => d.getUint32(8 + 4 * i, true));
  let at = 36;
  const take = (Type, count) => { at += (Type.BYTES_PER_ELEMENT - at % Type.BYTES_PER_ELEMENT) % Type.BYTES_PER_ELEMENT; const a = new Type(buffer, at, count); at += count * Type.BYTES_PER_ELEMENT; return a; };
  const cell = {e, n, x0: e * CELL, y0: n * CELL, ids: take(Uint32Array, nb), ox: take(Int32Array, nb), oy: take(Int32Array, nb), nv: take(Uint16Array, nb), ni: take(Uint32Array, nb)};
  Object.assign(cell, {x: take(Uint16Array, nv), y: take(Uint16Array, nv), z: take(Uint16Array, nv), index: take(Uint16Array, ni), trees: take(Uint16Array, nt * 4)});
  Object.assign(cell, {ax: take(Uint16Array, na), ay: take(Uint16Array, na), count: take(Uint16Array, na), own: take(Uint32Array, no)});
  // Ground: runs of (class, length) along the rows, length as a variable number of bytes.
  const g = new Uint8Array(PIXELS * PIXELS), runs = u8.subarray(at, at + ng);
  for (let i = 0, p = 0; i < runs.length;) {
    let b = runs[i++]; const kind = b & 7; let len = b >> 3 & 15, shift = 4;
    while (b & 128) { b = runs[i++]; len += (b & 127) * 2 ** shift; shift += 7; }
    g.fill(kind, p, p + len); p += len;
  }
  cell.ground = g;
  return cell;
}

export function cellsFor([x, y], half = 150) {
  const list = [];
  for (let e = Math.floor((x - half) / CELL); e <= Math.floor((x + half) / CELL); e++)
    for (let n = Math.floor((y - half) / CELL); n <= Math.floor((y + half) / CELL); n++) list.push([e, n]);
  return list;
}

export function createLoader({base, fetcher = (...a) => fetch(...a)}) {
  const store = new Map();
  let have = null, beyond = [0, 0];
  const load = async (key, e, n, signal) => {
    const response = await fetcher(new URL(key + '.bin', base).href, {referrerPolicy: 'no-referrer', signal});
    if (!response.ok) throw Error('DATA_' + response.status);
    return readCell(await unpack(await response.arrayBuffer()), e, n);
  };
  const cells = async (point, signal) => {
    have ||= fetcher(new URL('index.json', base).href, {referrerPolicy: 'no-referrer'}).then(r => { if (!r.ok) throw Error('DATA_' + r.status); return r.json(); })
      .then(list => { beyond = list.beyond || beyond; return new Set(list.cells); }).catch(error => { have = null; throw error; });
    const known = await have;
    return Promise.all(cellsFor(point).filter(([e, n]) => known.has(e + '_' + n)).map(([e, n]) => {
      const key = e + '_' + n;
      if (!store.has(key)) {
        store.set(key, load(key, e, n, signal).catch(error => { store.delete(key); throw error; }));
        if (store.size > 24) store.delete(store.keys().next().value);
      }
      return store.get(key);
    }));
  };
  cells.beyond = id => id >= beyond[0] && id < beyond[1];   // houses outside Berlin carry the last numbers (index.json)
  return cells;
}

// Address point -> numbers of the bodies that are its own house. null: no such address, []: no house stands there.
export function ownHouse(cells, [x, y]) {
  for (const c of cells) {
    let at = 0;
    for (let i = 0; i < c.ax.length; i++) {
      if (c.x0 + c.ax[i] === x && c.y0 + c.ay[i] === y) return [...c.own.subarray(at, at + c.count[i])];
      at += c.count[i];
    }
  }
  return null;
}
// Body number -> the nearest address point (inside the square) whose house it belongs to.
export function addressOf(cells, body, [cx, cy]) {
  let best = null, near = Infinity;
  for (const c of cells) {
    let at = 0;
    for (let i = 0; i < c.ax.length; i++) {
      const x = c.x0 + c.ax[i], y = c.y0 + c.ay[i], far = Math.max(Math.abs(x - cx), Math.abs(y - cy));
      if (far <= 150 && far < near) for (let j = at; j < at + c.count[i]; j++) if (c.own[j] === body) { best = [x, y]; near = far; break; }
      at += c.count[i];
    }
  }
  return best;
}

function clip(poly, axis, sign, limit) {
  const out = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length], da = limit - sign * a[axis], db = limit - sign * b[axis];
    if (da >= 0) out.push(a);
    if (da >= 0 !== db >= 0) { const t = da / (da - db); out.push([a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1]), a[2] + t * (b[2] - a[2])]); }
  }
  return out;
}

// {houses: [{id, v, f}], trees, ground (600 x 600 classes, north up), water}
export function makeScene(cells, [cx, cy]) {
  const houses = [], seen = new Set(), k = MM.scale;
  for (const c of cells) {
    let pv = 0, pi = 0;
    for (let b = 0; b < c.ids.length; b++) {
      const nv = c.nv[b], ni = c.ni[b], id = c.ids[b], v0 = pv, i0 = pi;
      pv += nv; pi += ni;
      if (seen.has(id)) continue;
      seen.add(id);
      const v = new Float32Array(nv * 3), ox = c.x0 + c.ox[b] / 10 - cx, oy = c.y0 + c.oy[b] / 10 - cy;
      let x = 1e9, y = 1e9, X = -1e9, Y = -1e9;
      for (let j = 0; j < nv; j++) {
        const p = v[3 * j] = k * (ox + c.x[v0 + j] / 10), q = v[3 * j + 1] = k * (oy + c.y[v0 + j] / 10);
        v[3 * j + 2] = MM.thick + k * c.z[v0 + j] / 10;
        x = Math.min(x, p); X = Math.max(X, p); y = Math.min(y, q); Y = Math.max(Y, q);
      }
      if (x >= HALF || y >= HALF || X <= -HALF || Y <= -HALF) continue;
      const cut = x < -HALF || y < -HALF || X > HALF || Y > HALF;
      // A slice thinner than 1.6 mm that the cut would leave at the edge is not printed (build.py, EDGE_MM).
      if (cut && Math.min(Math.min(X, HALF) - Math.max(x, -HALF), Math.min(Y, HALF) - Math.max(y, -HALF)) < MM.edge) continue;
      let f = c.index.slice(i0, i0 + ni), w = v;
      if (cut) {
        const verts = [], faces = [];
        for (let j = 0; j < f.length; j += 3) {
          let poly = [f[j], f[j + 1], f[j + 2]].map(q => [v[3 * q], v[3 * q + 1], v[3 * q + 2]]);
          for (const [axis, sign] of [[0, 1], [0, -1], [1, 1], [1, -1]]) if (poly.length) poly = clip(poly, axis, sign, HALF);
          const base = verts.length / 3;
          for (const q of poly) verts.push(...q);
          for (let q = 2; q < poly.length; q++) faces.push(base, base + q - 1, base + q);
        }
        if (!faces.length) continue;
        w = Float32Array.from(verts); f = Uint32Array.from(faces);
      }
      for (let j = 1; j < w.length; j += 3) w[j] += SHIFT;
      houses.push({id, v: w, f});
    }
  }
  const trees = [];
  for (const c of cells) for (let i = 0; i < c.trees.length; i += 4) {
    const x = k * (c.x0 + c.trees[i] / 10 - cx), y = k * (c.y0 + c.trees[i + 1] / 10 - cy), r = Math.min(k * c.trees[i + 2] / 10, HALF - Math.abs(x), HALF - Math.abs(y));
    if (r >= 0.7) trees.push([x, y + SHIFT, r, Math.max(r, Math.min(1.5 * r, k * c.trees[i + 3] / 10))]);
  }
  const size = 600, ground = new Uint8Array(size * size), west = Math.round(2 * (cx - 150)), north = Math.round(2 * (cy + 150));
  let wet = 0;
  for (const c of cells) {
    const px = 2 * c.x0, py = 2 * c.y0 + PIXELS;
    for (let row = Math.max(0, north - py), end = Math.min(size, north - py + PIXELS); row < end; row++) {
      const from = Math.max(0, px - west), to = Math.min(size, px + PIXELS - west), r = row + py - north;
      if (to > from) ground.set(c.ground.subarray(r * PIXELS + from + west - px, r * PIXELS + to + west - px), row * size + from);
    }
  }
  for (const q of ground) if (q === 4) wet++;
  return {houses, trees, ground, size, shift: SHIFT, half: HALF, water: wet > 250};
}
