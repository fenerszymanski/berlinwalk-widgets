// The rotatable model: a small renderer of its own (parallel projection, one sun with a shadow map), because it has to run on every phone
// and in browsers without WebGL. Everything is in millimetres of the print; the lettering lies on the frame like the real one.
import {MM} from './core.mjs?v=strasse3d-20261227-v1';

const TAU = Math.PI * 2, clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
const FRAME = 1, GROUND = 2, HOUSE = 3, HOME = 4, TREE = 5, CUT = 8;
const WHITE = [255, 253, 248], GREY = [210, 211, 211], GREEN = [63, 142, 67], BLUE = [0, 120, 191];
const SUNSIZE = 1280, TOP = MM.thick + MM.rise, W = MM.width / 2, H = MM.height / 2, LIP = -H + MM.low, INK = 14;   // INK: pixels per millimetre of the lettering
const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));

function axes(a, e, k, w, h, x, y, z) {
  const s = Math.sin(a), c = Math.cos(a), u = Math.cos(e), v = Math.sin(e);
  return {R: [c, -s, 0], U: [-v * s, -v * c, -u], F: [u * s, u * c, -v], k, X: w / 2 - k * (x * c - y * s), Y: h / 2 + k * (x * v * s + y * v * c + z * u)};
}
const SUN = axes(0.82, 0.86, SUNSIZE / 261, SUNSIZE, SUNSIZE, 0, 0, 0);

function mesh(v, f, material, id = 0) {
  const shade = new Float32Array(f.length / 3 * 2);
  for (let j = 0, l = 0; j < f.length; j += 3) {
    const p = f[j] * 3, q = f[j + 1] * 3, r = f[j + 2] * 3, bx = v[q] - v[p], by = v[q + 1] - v[p + 1], bz = v[q + 2] - v[p + 2],
      cx = v[r] - v[p], cy = v[r + 1] - v[p + 1], cz = v[r + 2] - v[p + 2], x = by * cz - bz * cy, y = bz * cx - bx * cz, z = bx * cy - by * cx, n = Math.hypot(x, y, z) || 1;
    shade[l++] = 0.325 + 0.189 * z / n + 0.082 * Math.max(0, (x * 0.74 + y * 0.4 + z * 0.55) / n);
    shade[l++] = 0.61 * Math.max(0, -(x * SUN.F[0] + y * SUN.F[1] + z * SUN.F[2]) / n);
  }
  return {v, f, material, id, shade, p: new Float32Array(v.length)};
}

// Frame with rounded corners, open in the middle; the plate inside is one flat face that takes its colours from the ground picture.
function frame(shift, half) {
  const v = [], f = [], outer = [], inner = [], r = MM.round, put = (x, y, z) => v.push(x, y, z) / 3 - 1;
  for (const [cx, cy, from] of [[W - r, H - r, 0], [r - W, H - r, 1], [r - W, r - H, 2], [W - r, r - H, 3]])
    for (let i = 0; i <= 6; i++) { const t = (from + i / 6) * TAU / 4; outer.push([cx + r * Math.cos(t), cy + r * Math.sin(t)]); inner.push([cx > 0 ? half : -half, shift + (cy > 0 ? half : -half)]); }
  const n = outer.length;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n, [a, b] = outer[i], [c, d] = outer[j], [p, q] = inner[i], [s, t] = inner[j];
    const A = put(a, b, TOP), B = put(c, d, TOP), C = put(s, t, TOP), D = put(p, q, TOP);
    f.push(A, B, C, A, C, D);
    const E = put(a, b, 0), F = put(c, d, 0);
    f.push(E, F, B, E, B, A);
    if (p !== s || q !== t) { const G = put(p, q, MM.thick), I = put(s, t, MM.thick); f.push(D, C, I, D, I, G); }
  }
  return mesh(Float32Array.from(v), Uint16Array.from(f), FRAME);
}
function plate(shift, half) {
  const a = -half, b = half, z = MM.thick;
  return mesh(Float32Array.of(a, a + shift, z, b, a + shift, z, b, b + shift, z, a, b + shift, z), Uint16Array.of(0, 1, 2, 0, 2, 3), GROUND);
}
// Colours of the ground at 0.5 m, a little softened, so that shores and kerbs do not look like stairs.
function groundPicture({ground, size, water}) {
  const paved = water ? WHITE : GREY, tone = [[paved, water ? 0.86 : 0.985], [paved, water ? 0.72 : 0.88], [paved, water ? 0.8 : 0.97], [GREEN, 1], [BLUE, 0.9]];
  const flat = new Float32Array(size * size * 3), out = new Float32Array(size * size * 3), row = size * 3;
  for (let i = 0; i < ground.length; i++) { const [c, l] = tone[ground[i]] || tone[0]; for (let q = 0; q < 3; q++) flat[3 * i + q] = c[q] * Math.sqrt(l); }
  for (const [from, to, step, wide] of [[flat, out, 3, true], [out, flat, row, false]])
    for (let i = 0; i < from.length; i++) { const at = wide ? (i % row) / 3 | 0 : i / row | 0; to[i] = (from[at ? i - step : i] + 2 * from[i] + from[at < size - 1 ? i + step : i]) / 4; }
  return flat;
}
function crowns(list) {
  const v = [], f = [], SIDES = 9;
  for (const [x, y, r, h] of list) {
    const at = v.length / 3;
    for (const [w, z] of [[1, 0], [0.8, 0.6]]) for (let i = 0; i < SIDES; i++) v.push(x + r * w * Math.cos(i * TAU / SIDES), y + r * w * Math.sin(i * TAU / SIDES), MM.thick + h * z);
    v.push(x, y, MM.thick + h);
    for (let i = 0; i < SIDES; i++) { const j = (i + 1) % SIDES; f.push(at + i, at + j, at + SIDES + j, at + i, at + SIDES + j, at + SIDES + i, at + SIDES + i, at + SIDES + j, at + 2 * SIDES); }
  }
  return mesh(Float32Array.from(v), Uint32Array.from(f), TREE);
}

function raster(list, A, w, h, depth, base, direct, kind, who) {
  const {R, U, F, k, X, Y} = A;
  for (const {v, f, material, id, shade, p} of list) {
    for (let j = 0; j < v.length; j += 3) {
      const x = v[j], y = v[j + 1], z = v[j + 2];
      p[j] = X + k * (x * R[0] + y * R[1]); p[j + 1] = Y + k * (x * U[0] + y * U[1] + z * U[2]); p[j + 2] = x * F[0] + y * F[1] + z * F[2];
    }
    const open = material === HOUSE && base;   // seen from inside through the cut at the edge: painted as the flat cut face
    for (let j = 0, l = 0; j < f.length; j += 3, l += 2) {
      const pi = 3 * f[j], qi = 3 * f[j + 1], ri = 3 * f[j + 2], ax = p[pi], ay = p[pi + 1], az = p[pi + 2], bx = p[qi], by = p[qi + 1], cx = p[ri], cy = p[ri + 1],
        ux = bx - ax, uy = by - ay, vx = cx - ax, vy = cy - ay, det = ux * vy - uy * vx, back = det > 0;
      if (det > -1e-8 && (!open || det < 1e-8)) continue;
      const x0 = Math.max(0, Math.ceil(Math.min(ax, bx, cx))), x1 = Math.min(w - 1, Math.floor(Math.max(ax, bx, cx))), y0 = Math.max(0, Math.ceil(Math.min(ay, by, cy))), y1 = Math.min(h - 1, Math.floor(Math.max(ay, by, cy)));
      if (x0 > x1 || y0 > y1) continue;
      const dx = vy / det, dy = -vx / det, ex = -uy / det, ey = ux / det, db = p[qi + 2] - az, dc = p[ri + 2] - az;
      for (let y = y0; y <= y1; y++) {
        let u = dx * (x0 - ax) + dy * (y - ay), t = ex * (x0 - ax) + ey * (y - ay);
        for (let x = x0, i = y * w + x0; x <= x1; x++, i++, u += dx, t += ex) {
          if (u < -0.00001 || t < -0.00001 || u + t > 1.00001) continue;
          const z = az + u * db + t * dc;
          if (z >= depth[i]) continue;
          depth[i] = z;
          if (base) { base[i] = back ? 0.66 : shade[l]; direct[i] = back ? 0 : shade[l + 1]; kind[i] = back ? material | CUT : material; if (who) who[i] = id; }
        }
      }
    }
  }
}

// How far below the first line the second has to stand so that no two letters come closer than 1.6 mm (label.py asks for the same).
function gapStep(doc, boxes) {
  const Q = 5, wide = Math.ceil(Math.max(...boxes.map(b => b.right - b.left)) * Q) + 24, tall = 40 * Q, base = 20 * Q;
  const edges = boxes.map((b, i) => {
    const canvas = doc.createElement('canvas'), c = canvas.getContext('2d', {willReadFrequently: true});
    canvas.width = wide; canvas.height = tall; c.setTransform(Q * b.s, 0, 0, Q * b.s, wide / 2 - Q * (b.left + b.right) / 2, base); c.font = b.font; c.fillText(b.text, 0, 0);
    const data = c.getImageData(0, 0, wide, tall).data, edge = new Float32Array(wide).fill(NaN);
    for (let x = 0; x < wide; x++) for (let n = 0; n < tall; n++) { const y = i ? n : tall - 1 - n; if (data[4 * (y * wide + x) + 3] > 100) { edge[x] = y - base; break; } }
    return edge;
  });
  let step = 0; const r = 1.6 * Q;
  for (let x = 0; x < wide; x++) if (edges[0][x] === edges[0][x]) for (let d = -Math.floor(r); d <= r; d++) { const top = edges[1][x + d]; if (top === top && top !== undefined) step = Math.max(step, edges[0][x] - top + Math.sqrt(r * r - d * d)); }
  return step / Q;
}

// The message as the print program sets it (label.py, gift): 11.5 and 8.8 mm letters, together at most 144 x 20 mm, in the middle of the lower edge.
export function setLettering(canvas, lines, font, families) {
  const texts = lines.map(line => line.trim()).filter(Boolean), c = canvas.getContext('2d', {willReadFrequently: true});
  canvas.width = Math.round(MM.width * INK); canvas.height = Math.round(MM.low * INK);
  if (!texts.length) return null;
  const em = texts.length > 1 ? [11.5, 8.8] : [11.5], boxes = texts.map((text, i) => {
    c.font = `${families[font][i]?.weight || 400} 100px ${families[font][i]?.name || families[font][0].name}`;
    const m = c.measureText(text), s = em[i] / 100;
    return {text, font: c.font, s, left: -m.actualBoundingBoxLeft * s, right: m.actualBoundingBoxRight * s, up: m.actualBoundingBoxAscent * s, down: m.actualBoundingBoxDescent * s};
  });
  const step = texts.length > 1 ? Math.max(8.6, gapStep(canvas.ownerDocument, boxes)) : 0, wide = Math.max(...boxes.map(b => b.right - b.left)), last = boxes.length - 1;
  const up = Math.max(boxes[0].up, boxes[last].up - step * last), down = Math.max(boxes[0].down, boxes[last].down + step * last), k = Math.min(1.15, (MM.plate - 6) / wide, (MM.low - 5) / (up + down));
  // Strokes thinner than 0.62 mm are printed that wide; `thin` is the lettering's own stroke in ems, `all` the share of the letter that is that thin.
  const {thin, all} = families[font][0], grow = Math.max(0, 0.62 - thin * em[last] * k) * all, middle = MM.low / 2 + 0.5;
  boxes.forEach((b, i) => {
    c.setTransform(INK * k * b.s, 0, 0, INK * k * b.s, INK * (MM.width / 2 - k * (b.left + b.right) / 2), INK * (middle - k * (down - up) / 2 + k * step * i));
    c.font = b.font; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.lineJoin = c.lineCap = 'round';
    c.lineWidth = Math.max(0.1, grow / (k * b.s)); c.fillStyle = c.strokeStyle = '#000';
    c.strokeText(b.text, 0, 0); c.fillText(b.text, 0, 0);
  });
  c.setTransform(1, 0, 0, 1, 0, 0);
  const data = c.getImageData(0, 0, canvas.width, canvas.height).data, ink = new Uint8Array(canvas.width * canvas.height);
  for (let i = 0; i < ink.length; i++) ink[i] = data[4 * i + 3];
  return {ink, w: canvas.width, h: canvas.height, smallest: k * em[last]};
}

export function makeViewer(canvas, {onPick = null, onView = null, calm = false} = {}) {
  const surface = document.createElement('canvas'), pen = surface.getContext('2d');
  let model = null, opts = {home: new Set(), hex: '#FF9016', mark: true}, view = null, focus = false, ticket = 0, stop = 0, letters = null, picture = null;

  function load(scene, home) {
    const list = [frame(scene.shift, scene.half), plate(scene.shift, scene.half), crowns(scene.trees), ...scene.houses.map(h => mesh(h.v, h.f, HOUSE, h.id + 1))];
    const shadow = new Float32Array(SUNSIZE * SUNSIZE).fill(Infinity);
    raster(list, SUN, SUNSIZE, SUNSIZE, shadow);
    let x = 0, y = 0, n = 0;
    for (const h of scene.houses) if (home.has(h.id)) for (let j = 0; j < h.v.length; j += 3) { x += h.v[j]; y += h.v[j + 1]; n++; }
    model = {scene, list, shadow, picture: groundPicture(scene), middle: n ? [x / n, y / n] : [0, scene.shift]};
    opts.home = home; action('angle');
  }

  function render(moving = false) {
    if (!model || !canvas.clientWidth) return;
    const w0 = canvas.clientWidth, h0 = canvas.clientHeight, res = Math.min(2.25, devicePixelRatio || 1), scale = moving ? Math.min(1.13, 470 / w0) : Math.min(res === 1 ? 2 : 3.3, 1360 / w0, 1360 / h0);
    const w = Math.round(scale * w0), h = Math.round(scale * h0), n = w * h;
    if (surface.width !== w || surface.height !== h) { surface.width = w; surface.height = h; }
    const cw = Math.round(w0 * res), ch = Math.round(h0 * res);
    if (canvas.width !== cw || canvas.height !== ch) { canvas.width = cw; canvas.height = ch; }
    const {a, e, zoom} = view, s = Math.abs(Math.sin(a)), c = Math.abs(Math.cos(a)), dx = MM.width * c + MM.height * s, dy = (MM.height * c + MM.width * s) * Math.sin(e) + Math.cos(e) * 12;
    const k = view.lip ? 0.94 * Math.min(w, 1.5 * h) / MM.width : zoom * Math.min(w * 0.927 / dx, (h - Math.min(h * 0.4, (e > 1.2 ? 128 : 95) * scale)) / dy), A = axes(a, e, k, w, h, focus ? model.middle[0] : 0, view.lip ? (h / 2 - (h0 > 420 ? 74 : 9) * scale) / (k * Math.sin(e)) - H : focus ? model.middle[1] : 0, view.lip ? 0 : focus ? 8 : 4);
    const depth = new Float32Array(n).fill(Infinity), base = new Float32Array(n), direct = new Float32Array(n), kind = new Uint8Array(n), who = new Uint32Array(n);
    raster(model.list, A, w, h, depth, base, direct, kind, who);
    const {R, U, F, X, Y} = A, N = SUNSIZE, S = model.shadow, {size, shift, half} = model.scene, soil = model.picture, spot = [0, 0, 0], pixels = pen.createImageData(w, h), out = pixels.data;
    const accent = rgb(opts.hex), home = new Set([...opts.home].map(id => id + 1)), dot = (v, t) => v[0] * t[0] + v[1] * t[1] + v[2] * t[2];
    const L = [dot(SUN.R, R) / k, dot(SUN.R, U) / k, dot(SUN.R, F)], M = [dot(SUN.U, R) / k, dot(SUN.U, U) / k, dot(SUN.U, F)], D = [dot(SUN.F, R) / k, dot(SUN.F, U) / k, dot(SUN.F, F)];
    const r = Math.max(2, Math.round(k * 1.35)), r2 = Math.max(1, Math.round(k * 0.52)), near = model.scene.water ? 0.088 : 0.067, far = model.scene.water ? 0.068 : 0.052;   // white houses on white ground need a little more shade
    for (let i = 0; i < n; i++) {
      const t = depth[i];
      if (t === Infinity) continue;
      const px = i % w - X, py = (i / w | 0) - Y, j = 4 * i, what = kind[i] & 7;
      let lum = base[i], color = WHITE, mix = 0;
      if (what === GROUND) {
        const x = px * R[0] / k + py * U[0] / k + t * F[0], y = px * R[1] / k + py * U[1] / k + t * F[1];
        const gx = clamp((x + half) / MM.plate * size - 0.5, 0, size - 1.001), gy = clamp((half - y + shift) / MM.plate * size - 0.5, 0, size - 1.001), ix = gx | 0, iy = gy | 0, fx = gx - ix, fy = gy - iy, m = 3 * (iy * size + ix), b = m + 3 * size;
        for (let q = 0; q < 3; q++) spot[q] = (soil[m + q] * (1 - fx) + soil[m + 3 + q] * fx) * (1 - fy) + (soil[b + q] * (1 - fx) + soil[b + 3 + q] * fx) * fy;
        color = spot;
      } else if (what === FRAME) {
        if (letters) {
          const x = px * R[0] / k + py * U[0] / k + t * F[0], y = px * R[1] / k + py * U[1] / k + t * F[1], z = py * U[2] / k + t * F[2];
          if (z > TOP - 0.05 && y < LIP) mix = ink(x, y);
        }
      } else if (what === TREE) color = GREEN;
      else if (opts.mark && home.has(who[i])) color = accent;
      if (direct[i] > 0.001) {
        const u = Math.round(SUN.X + SUN.k * (L[0] * px + L[1] * py + L[2] * t)), v = Math.round(SUN.Y + SUN.k * (M[0] * px + M[1] * py + M[2] * t)), loc = u + v * N, z = D[0] * px + D[1] * py + D[2] * t - 0.355;
        let lit = S[loc] >= z ? 1 : 0;
        if (!moving) lit = (lit * 4 + (S[loc - 1] >= z) + (S[loc + 1] >= z) + (S[loc - N] >= z) + (S[loc + N] >= z)) / 8;
        lum += direct[i] * lit;
      }
      const z = py * U[2] / k + F[2] * t;
      if (z > MM.thick + 0.01 && z < 9 && what !== FRAME) lum *= 0.84 + 0.026 * (z - MM.thick);
      if (!moving) {   // soft falloff along walls and at the foot of roofs
        lum *= 1 - near * ((depth[i - r2] < t - 1.08) + (depth[i + r2] < t - 1.08) + (depth[i + r2 * w] < t - 1.08) + (depth[i - r2 * w] < t - 1.08));
        lum *= 1 - far * ((depth[i - r] < t - 2.6) + (depth[i + r] < t - 2.6) + (depth[i + r * w] < t - 2.6) + (depth[i - r * w] < t - 2.6));
      }
      const v = Math.sqrt(lum * 0.984);
      for (let q = 0; q < 3; q++) out[j + q] = v * (mix ? color[q] + mix * (accent[q] - color[q]) : color[q]);
      out[j + 3] = 255;
    }
    pen.putImageData(pixels, 0, 0);
    const g = canvas.getContext('2d');
    g.clearRect(0, 0, cw, ch); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(surface, 0, 0, cw, ch);
    if (!moving) picture = {who, kind, w, h};
  }
  function ink(x, y) {
    const u = (x + W) * INK, v = (LIP - y) * INK, i = u | 0, j = v | 0;
    return i < 0 || j < 0 || i >= letters.w || j >= letters.h ? 0 : letters.ink[j * letters.w + i] / 255;
  }
  function redraw(fast = false) {
    if (ticket) cancelAnimationFrame(ticket);
    ticket = requestAnimationFrame(() => { ticket = 0; render(fast); });
    clearTimeout(stop);
    if (fast) stop = setTimeout(() => redraw(), 115);
  }
  const report = () => onView?.({above: view.e === Math.PI / 2, focus, most: view.zoom >= 4, least: view.zoom <= 0.75});
  function action(cmd, step = 0) {
    if (cmd === 'angle' || cmd === 'above') { focus = false; view = cmd === 'angle' ? {a: 0.274, e: 0.79, zoom: 1} : {a: 0, e: Math.PI / 2, zoom: 1}; }
    else if (cmd === 'words') { focus = false; view = {a: 0, e: 1.12, zoom: 1, lip: true}; }   // the edge with the lettering, as wide as the picture
    else if (cmd === 'closer') { if (focus) return action('angle'); focus = true; view = {a: 0.37, e: 0.72, zoom: 2.68}; }
    else if (view.lip) return action('angle');
    else if (cmd === 'zoom') { view.zoom = clamp(view.zoom * step, 0.75, 4); if (view.zoom <= 1) focus = false; }
    else if (cmd === 'spin') view.a = (view.a + step) % TAU;
    report(); redraw();
  }
  function pick(ev) {
    if (!picture) return 0;
    const b = canvas.getBoundingClientRect(), x = Math.floor((ev.clientX - b.left) / b.width * picture.w), y = Math.floor((ev.clientY - b.top) / b.height * picture.h);
    for (const [u, v] of [[0, 0], [4, 0], [-4, 0], [0, 4], [0, -4]]) { const i = (y + v) * picture.w + x + u; if ((picture.kind[i] & 7) === HOUSE && picture.who[i]) return picture.who[i] - 1; }
    return -1;
  }
  const pointers = new Map(); let gap = 0, dist = 0;
  canvas.addEventListener('pointerdown', ev => { try { canvas.setPointerCapture(ev.pointerId); } catch (error) {} pointers.set(ev.pointerId, [ev.clientX, ev.clientY]); gap = 0; dist = pointers.size === 1 ? 0 : 100; });
  canvas.addEventListener('pointermove', ev => {
    const old = pointers.get(ev.pointerId);
    if (!old || !view) return;
    const p = [ev.clientX, ev.clientY]; pointers.set(ev.pointerId, p);
    const dx = p[0] - old[0], dy = p[1] - old[1]; dist += Math.abs(dx) + Math.abs(dy);
    if (view.lip) view = {a: view.a, e: view.e, zoom: 1};
    if (pointers.size === 1) { if (dist < 4) return; view.a = (view.a + dx * 0.009) % TAU; view.e = clamp(view.e + dy * 0.006, 0.29, Math.PI / 2); }
    else { const [u, v] = [...pointers.values()], g = Math.hypot(u[0] - v[0], u[1] - v[1]); if (gap) view.zoom = clamp(view.zoom * g / gap, 0.75, 4); gap = g; }
    report(); redraw(true);
  });
  for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) canvas.addEventListener(name, ev => {
    if (!pointers.delete(ev.pointerId)) return;
    gap = 0;
    if (name === 'pointerup' && dist < 5 && !pointers.size) { if (!onPick?.(pick(ev))) action('closer'); } else redraw();
  });
  canvas.addEventListener('keydown', ev => {
    const cmd = {ArrowLeft: ['spin', -0.19], ArrowRight: ['spin', 0.19], Enter: ['closer'], Home: ['angle'], '+': ['zoom', 1.25], '-': ['zoom', 0.8]}[ev.key];
    if (cmd && view) { ev.preventDefault(); action(...cmd); }
  });
  const watch = new ResizeObserver(() => { if (model && canvas.clientWidth) redraw(); });
  watch.observe(canvas);
  return {
    load, action, redraw,
    set(next, fast = false) { opts = {...opts, ...next}; if ('letters' in next) letters = next.letters; redraw(fast); },
    clear() { model = null; const g = canvas.getContext('2d'); g.clearRect(0, 0, canvas.width, canvas.height); },
    busy: () => !!ticket,
  };
}
