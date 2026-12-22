// Unser Zuhause: the one drawing of the poster. The preview (configurator.js) and the print file (render.html) both
// call drawPoster; only the canvas size differs. Design grid: 900 x 1200 units (3:4, 30 x 40 cm or 45 x 60 cm).
import {geographic, inPolygon, mapHeight, sinceLine, viewBox} from './core.mjs?v=berlin-gifts-20261222-v2';

export const SOURCE_LINE = {
  de: 'Kartendaten: Geoportal Berlin, dl-de/zero-2.0',
  en: 'Map data: Geoportal Berlin, dl-de/zero-2.0',
};
// The poster faces of the approved designs; loadFonts registers them. Fraunces is set at the same optical size and
// softness as the approved files.
export const DISPLAY_SETTINGS = '"opsz" 75, "SOFT" 45, "WONK" 0';
export async function loadFonts(base, doc = document) {
  const url = name => `url(${new URL('../../fonts/' + name + '.woff2', base).href})`;
  const faces = [
    new FontFace('BwgFra', url('Fraunces-Variable'), {weight: '100 900', variationSettings: DISPLAY_SETTINGS}),
    new FontFace('BwgSpace', url('SpaceGrotesk-Variable'), {weight: '300 700'}),
    new FontFace('BwgMono', url('IBMPlexMono-Regular-latin'), {weight: '400'}),
  ];
  await Promise.all(faces.map(async face => { await face.load(); doc.fonts.add(face); }));
  await Promise.all(['460 28px BwgFra', '500 18px BwgSpace', '400 20px BwgMono'].map(font => doc.fonts.load(font)));
}

const HEART = 'M0 19C-3 15 -21 3 -21 -7 C-21 -20 -6 -23 0 -12 C6 -23 21 -20 21 -7 C21 3 3 15 0 19Z';

export const mapKey = spec => JSON.stringify([spec.style, spec.xy, spec.scale]);

// The map layer only (no pin, no words). data = {roads: [6 groups], parks, water}; each feature {x, y, X, Y, p}.
// Returns whether a building contains the map point.
export function drawMap(c, spec, data, buildings = []) {
  const b = spec.style === 'B', [l, d, r, u] = viewBox(spec.style, spec.xy, spec.scale), k = 900 / (r - l), h = mapHeight(spec.style);
  c.save();
  if (b) { c.translate(36, 36); c.scale(0.92, 0.92); }
  c.beginPath(); c.rect(0, 0, 900, h); c.clip(); c.lineJoin = c.lineCap = 'round';
  c.fillStyle = b ? '#f3ede1' : '#f4dfc9'; c.fillRect(0, 0, 900, h);
  const visible = a => a.x <= r && a.y <= u && a.X >= l && a.Y >= d;
  const path = (rings, close = true) => {
    for (const ring of rings) {
      if (!ring.length) continue;
      c.moveTo((ring[0][0] - l) * k, (u - ring[0][1]) * k);
      for (let i = 1; i < ring.length; i++) c.lineTo((ring[i][0] - l) * k, (u - ring[i][1]) * k);
      if (close) c.closePath();
    }
  };
  const layer = (list, color, edge = 0) => {
    c.fillStyle = c.strokeStyle = color; c.lineWidth = edge;
    for (const a of list) if (visible(a)) { c.beginPath(); path(a.p); c.fill('evenodd'); if (edge) c.stroke(); }
  };
  layer(data.parks, b ? '#c2d0b4' : '#b8c2a3');
  let hit = false;
  if (b) {
    // As in the approved design: the houses of one colour are one evenodd shape, so courtyards and overlapping outlines
    // stay open; the house under the map point is filled alone, in red.
    const cells = [[], [], [], []];
    let chosen = null;
    for (const p of buildings) {
      if (inPolygon(spec.xy, p)) chosen = p;
      else cells[Math.floor(p[0][0][0] + p[0][0][1]) % 4].push(p);
    }
    hit = !!chosen;
    const houses = (list, color, edge) => {
      if (!list.length) return;
      c.beginPath();
      for (const p of list) path(p);
      c.fillStyle = color; c.fill('evenodd'); c.lineWidth = edge; c.strokeStyle = '#f3ede1'; c.stroke();
    };
    cells.forEach((list, i) => houses(list, ['#476e6a', '#5f817a', '#41665f', '#4e726b'][i], 0.24));
    houses(chosen ? [chosen] : [], '#c94730', 0.28);
    layer(data.water, '#7e9f99', 0.45);
  }
  const stroke = (color, width) => { c.strokeStyle = color; c.lineWidth = width; c.stroke(); };
  data.roads.forEach((group, j) => {
    c.beginPath();
    for (const a of group) if (visible(a)) path(a.p, false);
    if (b) {
      const size = [4.1, 5, 6.1, 7.6, 8.4, 5.1][j];
      if (j > 1) stroke('#e2c6a9', size + 0.7);
      stroke('#fffef6', size);
    } else if (!j) stroke('#ad775e', 0.75);
    else {
      const size = [0.8, 1.08, 1.34, 1.65, 2.4, 1][j];
      stroke('#db9b74', size + 0.48);
      stroke('#fff8eb', size * 0.64);
    }
  });
  if (!b) {
    layer(data.water, '#6e9fa6', 0.45);
    const fade = c.createLinearGradient(0, 784, 0, 1014);
    fade.addColorStop(0, '#fff2dd00'); fade.addColorStop(1, '#fff2dd');
    c.fillStyle = fade; c.fillRect(0, 784, 900, 244);
  }
  c.restore();
  return hit;
}

// Full poster on canvas. mapLayer: an optional ready-made canvas with paper + map (preview cache); without it the map is
// drawn straight onto this canvas (print).
export function drawPoster(canvas, spec, data, buildings = [], mapLayer = null) {
  const c = canvas.getContext('2d'), b = spec.style === 'B', bg = b ? '#fcf8f0' : '#fff2dd', fg = b ? '#204945' : '#215553', red = b ? '#b94732' : '#8a492f';
  c.setTransform(canvas.width / 900, 0, 0, canvas.width / 900, 0, 0);
  c.fillStyle = bg; c.fillRect(0, 0, 900, 1200);
  let hit = false;
  if (mapLayer) c.drawImage(mapLayer, 0, 0, 900, 1200); else hit = drawMap(c, spec, data, buildings);
  const heart = (x, y, size, color) => { c.save(); c.translate(x, y); c.scale(size, size); c.fillStyle = color; c.fill(new Path2D(HEART)); c.restore(); };
  const [l, , r, u] = viewBox(spec.style, spec.xy, spec.scale), k = 900 / (r - l), x = (spec.xy[0] - l) * k, y = (u - spec.xy[1]) * k;
  c.save();
  if (b) {
    c.translate(36, 36); c.scale(0.92, 0.92);
    const circle = (cx, cy, radius, fill, line, width) => { c.beginPath(); c.arc(cx, cy, radius, 0, Math.PI * 2); c.fillStyle = fill; c.fill(); c.strokeStyle = line; c.lineWidth = width; c.stroke(); };
    const a = Math.max(36, Math.min(864, x)), up = y >= 130, h = up ? y - 88 : y + 88;
    c.beginPath(); c.moveTo(x, y); c.lineTo(a, up ? y - 62 : y + 62); c.lineCap = 'round'; c.lineWidth = 2.4; c.strokeStyle = red; c.stroke();
    circle(x, y, 4.7, red, '#fff9ee', 2.3); circle(a, h, 35, bg, red, 1.5); heart(a, h + 2, 1.03, red);
  } else {
    c.translate(x, y);
    if (y < 105) c.scale(1, -1);
    c.scale(0.94, 0.94);
    const pin = new Path2D('M0 0 C-9 -16 -37 -39 -37 -63 A37 37 0 0 1 37 -63 C37 -39 9 -16 0 0Z');
    c.fillStyle = '#fffaf0'; c.fill(pin); c.strokeStyle = fg; c.lineWidth = 2; c.stroke(pin);
    c.translate(0, -63);
    if (y < 105) c.scale(1, -1);
    c.lineCap = c.lineJoin = 'round';
    c.fillStyle = fg; c.fill(new Path2D('M-16 -2 L0 -15 16 -2V16H-16Z')); c.strokeStyle = fg; c.lineWidth = 3.8; c.stroke(new Path2D('M-21 -2L0 -20 21 -2'));
    heart(0, 4, 0.385, '#fff6e8');
  }
  c.restore();
  // Sizes, weights and letter spacing as in the approved files (haritalar-v2/studio/new.cjs). A long line shrinks to fit;
  // nothing ever grows.
  const text = (value, at, size, {family = 'BwgSpace', color = fg, space = 0, weight = 500, x = 450, align = 'center', plate = ''} = {}) => {
    if (!value) return;
    c.textAlign = align;
    for (;;) {
      c.font = `${weight} ${size}px ${family}`;
      c.letterSpacing = space + 'px';
      if (c.measureText(value).width < 808 || size <= 10) break;
      size--; space *= 0.95;
    }
    if (plate) { // a small label of map colour behind a right-aligned line that lies on the map
      const width = c.measureText(value).width;
      c.fillStyle = plate; c.fillRect(x - width - 4, at - size, width + 8, size + 3);
    }
    c.fillStyle = color;
    c.fillText(value, x, at, 810);
  };
  // Letter-spaced capitals are centred as in the approved files (half a space to the right).
  const capitals = (value, at, size, space, weight, color = fg) => text(value, at, size, {space, weight, color, x: 450 + space / 2});
  const locale = spec.lang === 'de' ? 'de-DE' : 'en-GB';
  // Capitals per person (22 Dec 2026): a name with a Turkish letter (ı İ ş Ş ğ Ğ) is upper-cased the Turkish way, so "Ümit Şahin" prints ÜMİT ŞAHİN and "Şeyma & Mia" prints ŞEYMA & MIA.
  const up = text => String(text).split(/(\s*(?:&|\+|,|·|\bund\b|\band\b)\s*)/).map(part => part.toLocaleUpperCase(/[ıİşŞğĞ]/.test(part) ? 'tr-TR' : locale)).join('');
  // The approved files set the separators wide: four spaces around the dot and between the coordinates, two in the place line.
  const who = up([spec.names, sinceLine(spec.month, spec.lang)].filter(Boolean).join('    ·    '));
  let coord = '';
  if (spec.coords) {
    const {lat, lon} = geographic(spec.xy[0], spec.xy[1]);
    const n = v => (spec.lang === 'de' ? v.toFixed(5).replace('.', ',') : v.toFixed(5));
    coord = [n(lat) + '° N', n(lon) + '° ' + (spec.lang === 'de' ? 'O' : 'E')].join('    ');
  }
  const source = SOURCE_LINE[spec.lang === 'de' ? 'de' : 'en'];
  if (b) {
    const rows = [
      spec.subline && (at => capitals(up(spec.subline), at, 19, 3.6, 580)),
      who && (at => capitals(who, at, 18, 3.7, 580)),
      coord && (at => text(coord, at, 20, {family: 'BwgMono', space: 2, weight: 400})),
    ].filter(Boolean);
    // Baselines of the title and the lines under it; with two lines these are the approved ones.
    const [top, ...lines] = [[1085], [1070, 1125], [1051, 1101, 1150], [1034, 1080, 1116, 1152]][rows.length];
    text(spec.title, top, 80, {family: 'BwgFra', space: -2.5, weight: 475});
    rows.forEach((draw, i) => draw(lines[i]));
    // Source of the map data: in the corner of the map, clear of the words and well inside the cut (over 12 mm at 30 x 40 cm).
    text(source, 36 + 0.92 * 1000 - 8, 9, {weight: 400, x: 36 + 0.92 * 900 - 8, align: 'right', plate: '#f3ede1'});
  } else {
    capitals(up(spec.title), 989, 53, 10.5, 500, red);
    text(spec.subline.replaceAll(' · ', '  ·  '), 1045, 28, {family: 'BwgFra', space: 0.3, weight: 460});
    c.fillStyle = red; c.fillRect(351, 1084.5, 78, 0.94); c.fillRect(471, 1084.5, 78, 0.94); heart(450, 1085, 0.38, red);
    capitals(who, coord ? 1120 : 1140, 18, 3.7, 580);
    text(coord, 1145, 17, {family: 'BwgMono', space: 2, weight: 400});
    // At least 12 mm above the cut edge at 30 x 40 cm (36 of 1200 units), more at 45 x 60.
    text(source, 1161, 9, {weight: 400});
  }
  c.letterSpacing = '0px';
  return hit;
}
