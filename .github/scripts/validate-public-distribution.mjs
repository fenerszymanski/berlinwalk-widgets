#!/usr/bin/env node

import crypto from 'node:crypto';
import {
  lstat,
  readFile,
  readdir,
} from 'node:fs/promises';
import path from 'node:path';
import { isDeepStrictEqual } from 'node:util';
import { compactCatalog } from './build-open-today-catalog.mjs';

const root = path.resolve(process.argv[2] || '_public-dist');
const errors = [];
const warnings = [];
const files = [];

const ALLOWED_EXTENSIONS = new Set([
  '.avif', '.css', '.geojson', '.gif', '.html', '.ico', '.jpeg', '.jpg',
  '.js', '.json', '.m4a', '.mjs', '.mp3', '.mp4', '.ogg', '.otf', '.pdf', '.png',
  '.svg', '.ttf', '.txt', '.vtt', '.wav', '.webm', '.webp', '.woff', '.woff2',
]);
// 3D models are published by exact path only (same list as build-public-distribution.mjs).
const EXACT_PUBLIC_MODEL_ASSETS = new Set([
  'brandenburg-gate-3d/gate.glb',
  'brandenburg-gate-3d/gate.glb.gz',
  'brandenburg-gate-details/gate.glb',
  'brandenburg-gate-details/gate.glb.gz',
]);
const TEXT_EXTENSIONS = new Set(['.css', '.geojson', '.html', '.js', '.json', '.mjs', '.svg', '.txt', '.vtt']);
const FORBIDDEN_DIRECTORIES = new Set([
  '.agents', '.claude', '.git', '.github', '.playwright-cli', '_src', 'archive',
  'chatgpt-standard-2026-06-12', 'email', 'mockups', 'node_modules', 'output', 'performance', 'previews', 'qa',
  'research', 'scripts', 'source', 'test', 'tests', 'velo',
]);
const FORBIDDEN_ROOTS = new Set([
  'berlinwalk-widgets', 'blog-post-mockup', 'content-upgrade-card',
  'email-journey', 'performance', 'public-repo', 'security',
]);
const REQUIRED_PATHS = [
  '.nojekyll',
  '_compat/wix/e7ea2563499af1987863402a1c181dfcbd44b3a5/booking-calendar-element.js',
  '_compat/wix/f985d8f5288df84d46e904298ad9186236561df1/history-lead-magnet-element.js',
  'audio-tour/audio-tour-element.js',
  'audio-tour/index.html',
  'blog-index/index.json',
  'booking-calendar/book-now-intro-patch.js',
  'css/brand.css',
  'embed-resize.js',
  'homepage-editorial/homepage-editorial.css',
  'history-lead-magnet/assets-manifest.json',
  'history-lead-magnet/assets/optimized/bethlehem-before.jpg',
  'history-lead-magnet/assets/optimized/bethlehem-now.jpg',
  'history-lead-magnet/assets/optimized/engelbecken-before.jpg',
  'history-lead-magnet/assets/optimized/engelbecken-now.jpg',
  'history-lead-magnet/assets/optimized/monbijou-before.jpg',
  'history-lead-magnet/assets/optimized/monbijou-now.jpg',
  'history-lead-magnet/history-lead-magnet-element.js',
  'js/blog-journey-inject.js',
  'js/brand.js',
  'kitkat-door-test/index.html',
  'page-editorial/page-editorial.css',
  'tools-hub/data.json',
  'tools-hub/open-today.json',
  'tools-hub/tools-hub-element.js',
  'ultimate-berlin-trip-planner/assets/berlinwalk-logo-rounded.png',
  'widgets-hub/widgets-hub-element.js',
];
const EXPECTED_COMPATIBILITY_HASHES = new Map([
  ['homepage-editorial/homepage-editorial.css', '7077de8a302995ad3ad2db5caeb9c6b3f674ee979fac2e8176848f272c2c2ee3'],
  ['_compat/wix/f985d8f5288df84d46e904298ad9186236561df1/history-lead-magnet-element.js', '0e2f99098dd6dee94d112b0349a1542b61194b9b1cf8fb0e9cb88a858405666d'],
  ['_compat/wix/e7ea2563499af1987863402a1c181dfcbd44b3a5/booking-calendar-element.js', 'dcc49ee9a72c2b94071e0a64279e22916c41c292637990eedb8edf79ab2ddc4c'],
]);
// Enforce SRI on the local files and their host tags. A correct-looking tag
// alone cannot catch a vendor file that changed during a distribution build.
const LEAFLET_MAPS = [
  'alexanderplatz-parking-map',
  'berlin-atm-fee-checker',
  'berlin-bauhaus-lineage-map',
  'berlin-beer-gardens-map',
  'berlin-bezirk-finder',
  'berlin-day-trips-finder',
  'berlin-free-map',
  'berlin-gas-lamp-map',
  'berlin-hotel-location-checker',
  'berlin-lakes-map',
  'berlin-landmarks-map',
  'berlin-market-hall-clock',
  'berlin-museums-map',
  'berlin-pools-map',
  'berlin-pride-parade-map',
  'berlin-private-route-brief',
  'berlin-reading-stop-line',
  'berlin-shopping-areas',
  'berlin-two-day-route-map',
  'berlin-wall-map',
  'cafe-achteck-survivor-map',
  'christmas-markets-map',
  'currywurst-finder',
  'drinking-water-map',
  'east-west-1989',
  'free-things-map',
  'gleisdreieck-rail-relic-walk',
  'koepenick-waterside-route',
  'leipziger-platz-look-for-walk',
  'luggage-storage-map',
  'mitte-christmas-market-walk',
  'public-toilets-map',
  'safety-map',
  'sunday-map',
  'tiergarten-loop-planner',
  'tv-tower-sightline-map',
  'vegan-berlin-locations-map',
];
const REQUIRED_SUBRESOURCE_INTEGRITY = [
  {
    hosts: LEAFLET_MAPS,
    asset: 'js/vendor/leaflet/1.9.4/leaflet.min.js',
    integrity: 'sha384-NElt3Op+9NBMCYaef5HxeJmU4Xeard/Lku8ek6hoPTvYkQPh3zLIrJP7KiRocsxO',
  },
  {
    hosts: LEAFLET_MAPS,
    asset: 'js/vendor/leaflet/1.9.4/leaflet.min.css',
    integrity: 'sha384-c6Rcwz4e4CITMbu/NBmnNS8yN2sC3cUElMEMfP3vqqKFp7GOYaaBBCqmaWBjmkjb',
  },
  {
    hosts: ['east-west-1989'],
    asset: 'js/vendor/turf/6.5.0/geometry.min.js',
    integrity: 'sha384-BRqKIYrmd9EeJVWZWjeDdXfNDZ5GAD/rzgifXQPGshu3IDfv0XG3TdrGdaXtwy1S',
  },
];
// The guard exists to stop a customer or lead address reaching the public
// distribution. Berlin's twelve district traffic-authority mailboxes are the
// opposite of that: published contact points on berlin.de and service.berlin.de,
// and they are the entire payload of the moving-permit planner, which exists to
// tell a resident which office to write to. Listed one by one so a new address
// still has to be added deliberately.
const BERLIN_DISTRICT_TRAFFIC_AUTHORITY_EMAILS = [
  'sga@ba-mitte.berlin.de',
  'tiefgruen@ba-fk.berlin.de',
  'svb@ba-pankow.berlin.de',
  'svb@charlottenburg-wilmersdorf.de',
  'sga@ba-spandau.berlin.de',
  'svb@ba-sz.berlin.de',
  'sv@ba-ts.berlin.de',
  'svb@bezirksamt-neukoelln.de',
  'sga-svb@ba-tk.berlin.de',
  'sondernutzung_ag@ba-mh.berlin.de',
  'sga@lichtenberg.berlin.de',
  'strassenverkehrsbehoerde@reinickendorf.berlin.de',
];
const ALLOWED_EMAILS = new Set([
  'info@berlinwalk.com',
  'info@walkofberlin.com',   // the guest-facing contact address (CLAUDE.md, 30 Sep 2026); shown on the 1928 page since 26 Oct 2026
  'you@example.com',
  ...BERLIN_DISTRICT_TRAFFIC_AUTHORITY_EMAILS,
]);
const MAX_PUBLIC_FILE_BYTES = 20 * 1024 * 1024;

function sha256(value) {
  return crypto.createHash('sha256').update(value).digest('hex');
}

async function walk(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const absolute = path.join(directory, entry.name);
    const relative = path.relative(root, absolute).split(path.sep).join('/');
    const metadata = await lstat(absolute);
    if (metadata.isSymbolicLink()) {
      errors.push(`symlink found: ${relative}`);
      continue;
    }
    if (entry.isDirectory()) await walk(absolute);
    else if (entry.isFile()) files.push({ absolute, relative, size: metadata.size });
  }
}

await walk(root);
const fileSet = new Set(files.map(({ relative }) => relative));

for (const required of REQUIRED_PATHS) {
  if (!fileSet.has(required)) errors.push(`required file missing: ${required}`);
}

for (const [relative, expectedHash] of EXPECTED_COMPATIBILITY_HASHES) {
  if (!fileSet.has(relative)) continue;
  const actualHash = sha256(await readFile(path.join(root, relative)));
  if (actualHash !== expectedHash) errors.push(`compatibility asset changed: ${relative}`);
}

for (const { hosts, asset, integrity } of REQUIRED_SUBRESOURCE_INTEGRITY) {
  if (!fileSet.has(asset)) {
    errors.push(`SRI asset missing: ${asset}`);
    continue;
  }
  const bytes = await readFile(path.join(root, asset));
  const digest = crypto.createHash('sha384').update(bytes).digest('base64');
  if (`sha384-${digest}` !== integrity) errors.push(`SRI asset changed: ${asset}`);

  const css = asset.endsWith('.css');
  for (const host of hosts) {
    const file = `${host}/index.html`;
    if (!fileSet.has(file)) {
      errors.push(`SRI host file missing: ${file}`);
      continue;
    }
    const body = await readFile(path.join(root, file), 'utf8');
    const tags = body.match(css ? /<link\b[^>]*>/gi : /<script\b[^>]*>/gi) || [];
    const url = path.posix.relative(host, asset);
    const matches = tags.filter(tag => tag.includes(` ${css ? 'href' : 'src'}="${url}"`));
    const valid = matches.length === 1 && matches[0].includes(` integrity="${integrity}"`)
      && /\scrossorigin=["']anonymous["']/i.test(matches[0])
      && (!css || /\srel=["']stylesheet["']/i.test(matches[0]));
    if (!valid) errors.push(`required subresource integrity missing or changed: ${file} -> ${url}`);
  }
}

function forbiddenFilename(relative) {
  const base = path.posix.basename(relative);
  if (/(?:codex|claude|chatgpt|imagegen)/i.test(relative)) return true;
  if (/^GENERATION_NOTES\.json$/i.test(base)) return true;
  if (/^(?:_test|temp-|test[-_.])/i.test(base)) return true;
  if (/^qa(?:[-_.]|$)/i.test(base)) return true;
  if (/\.(?:test|spec)\.(?:html|js|json)$/i.test(base)) return true;
  if (/(?:^|[-_.])receipt(?:[-_.]|$)/i.test(base)) return true;
  if (/(?:^|[-_.])preview(?:[-_.]|$)/i.test(base) && path.extname(base).toLowerCase() === '.html') return true;
  if (/^(?:LAUNCH_CONTROL_ROOM\.html|LAUNCH_STATUS\.json)$/i.test(base)) return true;
  if (/^(?:release-manifest|local-delivery-manifest|arrival-kit-placement-manifest)\.json$/i.test(base)) return true;
  if (relative === 'tools-home/icons/manifest.json') return true;
  if (relative === 'gallery/source-mapping.json') return true;
  if (relative === 'berlin-walkable-areas-planner/assets/berlin-walkable-areas-hero-source.png') return true;
  if (relative === 'page-editorial/four-page-editorial-system-head.html') return true;
  if (relative === 'page-editorial/comparison.html') return true;
  return false;
}

for (const file of files) {
  const parts = file.relative.split('/');
  const base = path.posix.basename(file.relative);
  const extension = path.extname(file.relative).toLowerCase();
  if (FORBIDDEN_ROOTS.has(parts[0])) errors.push(`forbidden root entry: ${file.relative}`);
  if (parts.some((part) => FORBIDDEN_DIRECTORIES.has(part))) errors.push(`forbidden directory: ${file.relative}`);
  if (base.startsWith('.') && base !== '.nojekyll') errors.push(`unexpected dotfile: ${file.relative}`);
  if (file.relative !== '_headers' && file.relative !== '.nojekyll' && !EXACT_PUBLIC_MODEL_ASSETS.has(file.relative) && !ALLOWED_EXTENSIONS.has(extension)) {
    errors.push(`extension is not allowlisted: ${file.relative}`);
  }
  if (forbiddenFilename(file.relative)) errors.push(`internal or temporary filename: ${file.relative}`);
  if (file.size > MAX_PUBLIC_FILE_BYTES) errors.push(`file exceeds 20 MiB public limit: ${file.relative}`);
}

const emailPattern = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi;
const forbiddenSecretPatterns = [
  /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/,
  /\bgh[pousr]_[A-Za-z0-9_]{20,}\b/,
  /\bgithub_pat_[A-Za-z0-9_]{20,}\b/,
  /\bAKIA[0-9A-Z]{16}\b/,
  /\bAIza[0-9A-Za-z_-]{30,}\b/,
  /\bxox[baprs]-[A-Za-z0-9-]{10,}\b/,
  /\bsk_(?:live|test)_[A-Za-z0-9]{16,}\b/,
  /\bsk-proj-[A-Za-z0-9_-]{20,}\b/,
];
const forbiddenInternalMarkers = [
  /\/Users\//,
  /\/private\/tmp\//,
  /\/var\/folders\//,
  /file:\/\/\//,
  /\b(?:OPENAI|WIX|GEMINI|ELEVENLABS)_API_KEY\b/,
  /\b(?:SESSION_LOG|PROJECT_MEMORY|AGENTS|CLAUDE)\.md\b/,
];
const oldCommitPin = /https:\/\/cdn\.jsdelivr\.net\/gh\/fenerszymanski\/berlinwalk-widgets@([0-9a-f]{7,40})\//gi;

for (const file of files) {
  const extension = path.extname(file.relative).toLowerCase();
  if (!TEXT_EXTENSIONS.has(extension) || file.size > 12_000_000) continue;
  const body = await readFile(file.absolute, 'utf8');
  for (const pattern of forbiddenInternalMarkers) {
    if (pattern.test(body)) errors.push(`internal marker found: ${file.relative}`);
  }
  for (const pattern of forbiddenSecretPatterns) {
    if (pattern.test(body)) errors.push(`credential-like value found: ${file.relative}`);
  }
  for (const match of body.matchAll(emailPattern)) {
    const email = match[0].toLowerCase();
    if (!ALLOWED_EMAILS.has(email)) errors.push(`unexpected email address: ${file.relative}`);
  }
  if (oldCommitPin.test(body)) errors.push(`old public Git commit dependency found: ${file.relative}`);
  oldCommitPin.lastIndex = 0;
  if (extension === '.json') {
    try {
      JSON.parse(body);
    } catch {
      errors.push(`invalid JSON: ${file.relative}`);
    }
    if (/"(?:contact|lead|booking)Id"\s*:\s*"[^"\s]+"/i.test(body)) {
      errors.push(`non-empty customer identifier found: ${file.relative}`);
    }
  }
}

function localPathFromUrl(value, sourceRelative) {
  let candidate = value.trim().replace(/^['"]|['"]$/g, '');
  if (!candidate || candidate.startsWith('#') || /^(?:data:|blob:|mailto:|tel:|javascript:|https?:|\/\/)/i.test(candidate)) return null;
  if (candidate.includes('${') || candidate.includes('{{') || candidate.includes('`')) return null;
  candidate = candidate.split('#')[0].split('?')[0];
  if (!candidate) return null;
  try { candidate = decodeURIComponent(candidate); } catch {}
  if (candidate.startsWith('/berlinwalk-widgets/')) candidate = candidate.slice('/berlinwalk-widgets/'.length);
  else if (candidate.startsWith('/')) return null;
  const resolved = path.posix.normalize(path.posix.join(path.posix.dirname(sourceRelative), candidate));
  return resolved.endsWith('/') ? `${resolved}index.html` : resolved;
}

const referencePatterns = [
  /<(?:script|img|audio|source|iframe)\b[^>]*?\b(?:src|poster)=["']([^"']+)["']/gi,
  /<link\b[^>]*?\bhref=["']([^"']+)["']/gi,
  /\bsrcset=["']([^"']+)["']/gi,
  /url\(\s*["']?([^"')]+)["']?\s*\)/gi,
];

const moduleReferencePatterns = [
  /\bfrom\s+["']([^"']+)["']/gi,
  /\bimport\s*["']([^"']+)["']/gi,
  /\bimport\s*\(\s*["']([^"']+)["']\s*\)/gi,
];

for (const file of files) {
  if (!['.css', '.html'].includes(path.extname(file.relative).toLowerCase()) || file.size > 12_000_000) continue;
  const body = await readFile(file.absolute, 'utf8');
  for (const pattern of referencePatterns) {
    for (const match of body.matchAll(pattern)) {
      const values = pattern.source.startsWith('\\bsrcset')
        ? match[1].split(',').map((item) => item.trim().split(/\s+/)[0])
        : [match[1]];
      for (const value of values) {
        const target = localPathFromUrl(value, file.relative);
        if (!target) continue;
        if (!fileSet.has(target)) warnings.push(`unresolved static reference: ${file.relative} -> ${target}`);
      }
    }
  }
}

for (const file of files) {
  if (!['.js', '.mjs'].includes(path.extname(file.relative).toLowerCase()) || file.size > 12_000_000) continue;
  const body = await readFile(file.absolute, 'utf8');
  for (const pattern of moduleReferencePatterns) {
    for (const match of body.matchAll(pattern)) {
      if (!/^(?:\.{1,2}\/|\/)/.test(match[1])) continue;
      const localPath = localPathFromUrl(match[1], file.relative);
      if (localPath && !fileSet.has(localPath)) {
        errors.push(`missing local module reference: ${file.relative} -> ${localPath}`);
      }
    }
  }
}

const toolsData = JSON.parse(await readFile(path.join(root, 'tools-hub/data.json'), 'utf8'));
try {
  const pilotData = JSON.parse(await readFile(path.join(root, 'tools-hub/open-today.json'), 'utf8'));
  if (!isDeepStrictEqual(pilotData, compactCatalog(toolsData))) {
    errors.push('Open Today catalog differs from canonical tools catalog');
  }
} catch (error) {
  errors.push(`Open Today catalog unavailable or invalid: ${error.message}`);
}
const tools = toolsData.tools || [];
let visibleTools = 0;
for (const tool of tools) {
  if (tool.hidden || tool.draft) continue;
  visibleTools += 1;
  const prefix = 'https://fenerszymanski.github.io/berlinwalk-widgets/';
  if (typeof tool.widgetUrl !== 'string' || !tool.widgetUrl.startsWith(prefix)) continue;
  const relative = tool.widgetUrl.slice(prefix.length).split(/[?#]/)[0].replace(/^\/+|\/+$/g, '');
  const entry = relative ? `${relative}/index.html` : 'index.html';
  if (!fileSet.has(entry)) errors.push(`visible tool entry missing: ${tool.slug} -> ${entry}`);
}

const totalBytes = files.reduce((sum, file) => sum + file.size, 0);
const uniqueErrors = [...new Set(errors)].sort();
const uniqueWarnings = [...new Set(warnings)].sort();
console.log(JSON.stringify({
  root,
  files: files.length,
  bytes: totalBytes,
  visibleTools,
  errors: uniqueErrors,
  warnings: uniqueWarnings.slice(0, 250),
  warningCount: uniqueWarnings.length,
}, null, 2));
process.exitCode = uniqueErrors.length ? 1 : 0;
