const WIDTH = 300;
const HEIGHT = 400;
const P = Object.freeze({
  dark: { bg: '#102414', tree: '#C5E1A5', year: '#FFE600', heading: '#FFE600', text: '#FAFAF5', detail: '#C5E1A5', accentText: '#FFE600', opacity: .50 },
  light: { bg: '#FAFAF5', tree: '#1B5E20', year: '#E63946', heading: '#1B5E20', text: '#212121', detail: '#1B5E20', accentText: '#123D18', opacity: .42 },
});
const FONT_FACES = [
  ['TreeWobby', 'Wobby-Bold.woff2', '700'],
  ['TreeWobby', 'Wobby-Regular.woff2', '400'],
  ['TreeMono', 'IBMPlexMono-Regular.ttf', '400'],
  ['TreeSans', 'SpaceGrotesk-Variable.ttf', '300 700'],
];
const FONTS = {
  bold: size => `700 ${size}px TreeWobby, Arial, sans-serif`,
  editorial: size => `400 ${size}px TreeWobby, Arial, sans-serif`,
  mono: size => `400 ${size}px TreeMono, monospace`,
  sans: size => `400 ${size}px TreeSans, Arial, sans-serif`,
};

let fontsPending;
export function loadPosterFonts(assetUrl, doc = document) {
  fontsPending ??= Promise.all(FONT_FACES.map(async ([family, filename, weight]) => {
    const face = new FontFace(family, `url("${assetUrl(filename)}")`, { weight });
    doc.fonts.add(await face.load());
  })).catch(error => {
    fontsPending = null;
    throw error;
  });
  return fontsPending;
}

function dot(path, x, y, radius) {
  path.moveTo(x + radius, y);
  path.arc(x, y, radius, 0, Math.PI * 2);
}

function drawMap(ctx, state, p, bleed) {
  const scale = WIDTH / state.map.widthM;
  const ordinary = new Path2D();
  const sameYear = new Path2D();
  const minimumRadius = state.map.scale > 1 || state.map.visible < 1200 ? .66 : .43;
  for (const [dx, dy, year, crown] of state.map.points) {
    const x = WIDTH / 2 + dx * scale;
    const y = HEIGHT / 2 - dy * scale;
    const radius = Math.max(minimumRadius, Math.min(1.75, (crown ?? 4.5) * scale * .36));
    if (year === state.year) dot(sameYear, x, y, Math.max(radius, .99));
    else dot(ordinary, x, y, radius);
  }
  ctx.globalAlpha = p.opacity;
  ctx.fillStyle = p.tree;
  ctx.fill(ordinary);
  ctx.globalAlpha = 1;
  ctx.fillStyle = p.year;
  ctx.fill(sameYear);

  const top = ctx.createLinearGradient(0, -bleed, 0, 153);
  top.addColorStop(0, p.bg);
  top.addColorStop(.52, p.bg + 'ef');
  top.addColorStop(1, p.bg + '00');
  ctx.fillStyle = top;
  ctx.fillRect(-bleed, -bleed, WIDTH + 2 * bleed, 153 + bleed);
  const bottom = ctx.createLinearGradient(0, HEIGHT + bleed, 0, 282);
  bottom.addColorStop(0, p.bg);
  bottom.addColorStop(.61, p.bg + 'f7');
  bottom.addColorStop(1, p.bg + '00');
  ctx.fillStyle = bottom;
  ctx.fillRect(-bleed, 282, WIDTH + 2 * bleed, HEIGHT - 282 + bleed);
}

function wrap(ctx, text, max) {
  const lines = [];
  let line = '';
  for (const word of text.split(/\s+/u)) {
    const joined = line ? `${line} ${word}` : word;
    if (ctx.measureText(joined).width <= max) {
      line = joined;
      continue;
    }
    if (line) lines.push(line);
    line = '';
    for (const ch of [...word]) {
      if (line && ctx.measureText(line + ch).width > max) {
        lines.push(line);
        line = '';
      }
      line += ch;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function chooseText(ctx, text, kind, preferred, min, maxWidth, maxLines) {
  for (let size = preferred; size >= min - .01; size -= .35) {
    ctx.font = FONTS[kind](size);
    if (ctx.measureText(text).width <= maxWidth) return { lines: [text], kind, size, maxWidth };
  }
  ctx.font = FONTS[kind](min);
  const lines = wrap(ctx, text, maxWidth);
  if (lines.length <= maxLines) return { lines, kind, size: min, maxWidth };
  // Canvas's maxWidth compresses only unusually long unbroken words that cannot fit.
  return { lines: lines.slice(0, maxLines - 1).concat(lines.slice(maxLines - 1).join(' ')), kind, size: min, maxWidth };
}

function drawText(ctx, block, x, baseline, spacing, colour, box) {
  ctx.font = FONTS[block.kind](block.size);
  ctx.fillStyle = colour;
  block.lines.forEach((line, i) => {
    const y = baseline + i * spacing;
    const widths = ctx.measureText(line);
    const effectiveWidth = Math.min(widths.width, block.maxWidth);
    const right = x + effectiveWidth;
    const top = y - widths.actualBoundingBoxAscent;
    const bottom = y + widths.actualBoundingBoxDescent;
    if (box && (right > box.right + 0.1 || top < box.top - 0.1 || bottom > box.bottom + 0.1)) {
      throw Error(`Poster text outside safe area (${block.kind}, '${line}')`);
    }
    ctx.fillText(line, x, y, block.maxWidth);
  });
}

function drawHeader(ctx, state, p, leaf) {
  if (leaf) {
    const angle = (state.leafAngle ?? 0) * Math.PI / 180;
    const sine = Math.abs(Math.sin(angle));
    const cosine = Math.abs(Math.cos(angle));
    const rotatedWidth = leaf.naturalWidth * cosine + leaf.naturalHeight * sine;
    const rotatedHeight = leaf.naturalWidth * sine + leaf.naturalHeight * cosine;
    const factor = Math.min(97 / rotatedWidth, 110 / rotatedHeight);
    const w = leaf.naturalWidth * factor;
    const h = leaf.naturalHeight * factor;
    ctx.save();
    if (angle) {
      ctx.translate(230, 70);
      ctx.rotate(angle);
      ctx.translate(-230, -70);
    }
    ctx.drawImage(leaf, 230 - w / 2, 70 - h / 2, w, h);
    ctx.restore();
  }
  const header = { right: 166, top: 10, bottom: 116 };
  const title = chooseText(ctx, String(state.year), 'bold', 64, 59, 144, 1);
  drawText(ctx, title, 20, 75, 0, p.heading, header);
  for (const [i, subtitle] of state.text.subtitle.entries()) {
    const line = chooseText(ctx, subtitle, 'editorial', 11.6, 9.5, 147, 1);
    drawText(ctx, line, 22, 98 + i * 13, 0, p.text, { ...header, right: 170 });
  }
}

function drawMarker(ctx, state, p) {
  const x = WIDTH / 2;
  const y = HEIGHT / 2;
  const pin = new Path2D();
  dot(pin, x, y, 2.45);
  ctx.fillStyle = p.year;
  ctx.fill(pin);
  ctx.strokeStyle = p.year;
  ctx.lineWidth = 1.15;
  const ring = new Path2D();
  dot(ring, x, y, 6.8);
  ctx.stroke(ring);

  const labelX = 180;
  const labelW = 102;
  const title = chooseText(ctx, state.text.marker.toUpperCase(), 'mono', 6.2, 4.8, 92, 2);
  const place = chooseText(ctx, state.text.location, 'mono', 5.45, 4.5, 92, 2);
  const near = state.text.near ? chooseText(ctx, state.text.near, 'mono', 5.45, 4.5, 92, 2) : null;
  if (near?.lines.length === 2) {
    // Keep the distance phrase together when the street needs its own line.
    near.lines = state.text.near.split(' · ');
  }
  const labelH = 10 + 7 * (title.lines.length + place.lines.length + (near?.lines.length ?? 0));
  const labelY = y - labelH / 2;
  ctx.beginPath();
  ctx.moveTo(x + 7.5, y);
  ctx.lineTo(labelX, y);
  ctx.lineWidth = .75;
  ctx.stroke();
  ctx.fillStyle = p.bg + 'f5';
  ctx.beginPath();
  ctx.roundRect(labelX, labelY, labelW, labelH, 2);
  ctx.fill();
  const labelBox = { right: labelX + labelW - 4, top: labelY + 1, bottom: labelY + labelH - 1 };
  drawText(ctx, title, labelX + 5, labelY + 9, 7, p.accentText, labelBox);
  drawText(ctx, place, labelX + 5, labelY + 9 + title.lines.length * 7, 7, p.text, labelBox);
  if (near) drawText(ctx, near, labelX + 5, labelY + 9 + (title.lines.length + place.lines.length) * 7, 7, p.text, labelBox);
}

function drawFooter(ctx, state, p) {
  const { text } = state;
  const safe = { right: 278, top: 305, bottom: 392 };
  const name = chooseText(ctx, text.dedication, 'bold', 17.4, 15.7, 256, 2);
  drawText(ctx, name, 22, name.lines.length === 2 ? 320 : 332, 14.5, p.text, safe);
  if (text.genus) drawText(ctx, chooseText(ctx, text.genus.toUpperCase(), 'mono', 6.55, 5.65, 256, 1), 22, 345, 0, p.detail, safe);
  if (text.measures.length) {
    const stats = chooseText(ctx, text.measures.join(' · '), 'sans', 6.15, 5.2, 256, 1);
    drawText(ctx, stats, 22, 354, 0, p.detail, safe);
  }
  const location = chooseText(ctx, [text.location, text.district, text.coords].filter(Boolean).join(' · '),
    'mono', 5.65, 5.05, 256, 2);
  drawText(ctx, location, 22, location.lines.length === 2 ? 362 : 364, 6.2, p.detail, safe);
}

async function loadImage(url) {
  if (!url) return null;
  const image = new Image();
  image.src = url;
  await image.decode();
  return image;
}

export async function renderPoster(canvas, state, { trimWidth = 900, trimHeight = 1200, bleedPx = 0, leafUrl = null, wordmarkUrl = null, assetUrl } = {}) {
  await loadPosterFonts(assetUrl);
  const p = P[state.theme];
  if (!p) throw Error('Unknown poster theme');
  canvas.width = trimWidth + 2 * bleedPx;
  canvas.height = trimHeight + 2 * bleedPx;
  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) throw Error('Canvas 2D not available');
  const scaleX = trimWidth / WIDTH;
  const scaleY = trimHeight / HEIGHT;
  const bleed = Math.max(bleedPx / scaleX, bleedPx / scaleY);
  ctx.setTransform(scaleX, 0, 0, scaleY, bleedPx, bleedPx);
  ctx.imageSmoothingQuality = 'high';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = p.bg;
  ctx.fillRect(-bleed - 1, -bleed - 1, WIDTH + 2 * bleed + 2, HEIGHT + 2 * bleed + 2);
  const [leaf, wordmark] = await Promise.all([loadImage(leafUrl), loadImage(wordmarkUrl)]);
  drawMap(ctx, state, p, bleed);
  drawHeader(ctx, state, p, leaf);
  drawMarker(ctx, state, p);
  drawFooter(ctx, state, p);
  if (wordmark) {
    const width = 32;
    const height = width * wordmark.naturalHeight / wordmark.naturalWidth;
    ctx.drawImage(wordmark, 22, HEIGHT - 12 - height, width, height);
  }
  return canvas;
}
