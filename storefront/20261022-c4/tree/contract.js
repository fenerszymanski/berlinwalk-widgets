export const TREE_SLUG = 'your-berlin-tree';
export const TREE_FIELDS = Object.freeze({ name: 'Name on the print', match: 'Tree match' });
export const TREE_STEPS = Object.freeze(['search', 'result', 'another', 'email', 'add']);
export const SIZE = '30 x 40 cm';
export const PAPER = 'Premium Matte';
export const PAPERS = Object.freeze({
  poster: Object.freeze([PAPER, 'Classic Matte', 'Museum-Quality Matte', 'Premium Semi-Gloss', 'Classic Semi-Gloss']),
  framed: Object.freeze([PAPER, 'Fine Art']),
});
export const FRAMES = Object.freeze(['Black', 'White', 'Natural wood']);
export const APPROVED_DESIGN = Object.freeze({ leafAngle: -150, showWordmark: true });
export const PROOF = 'bt';
export const REGISTRY_VERSION = /^\d{8}-[a-f0-9]{16}$/;
const GISID = /^[a-f0-9]{8}_[a-f0-9]{8}$/i;
export const TREE_PATH = '/product-page/' + TREE_SLUG;
export const MARKETING_VERSION = 'berlin-tree-offers-20261202-1';
export const MARKETING_TEXT = {
  en: 'I would like to receive occasional offers from Walk of Berlin by email. I can unsubscribe at any time.',
  de: 'Ich möchte gelegentlich Angebote von Walk of Berlin per E-Mail erhalten. Ich kann mich jederzeit abmelden.',
};

export function treeIdentity(value) {
  const { version, year, gisid } = value ?? {};
  if (typeof version !== 'string' || !REGISTRY_VERSION.test(version)
    || !Number.isInteger(year) || year < 1000 || year > 9999
    || typeof gisid !== 'string' || !GISID.test(gisid)) throw Error('TREE_MATCH_INVALID');
  return { version, year, gisid };
}

export function printName(value) {
  const name = String(value ?? '').normalize('NFC').replace(/[\p{Cc}\p{Cf}]/gu,'')
    .replace(/\s+/gu,' ').trim();
  if ([...name].length > 64 || !name || /[<>]/u.test(name)) throw Error('TREE_NAME_INVALID');
  return name;
}

export const TREE_OCCASIONS = Object.freeze(['birth', 'wedding', 'together', 'berlin']);

export function treePersonalisation({ occasion = 'birth', street = null } = {}) {
  if (!TREE_OCCASIONS.includes(occasion)
    || (street !== null && (!Number.isSafeInteger(street) || street < 0))) throw Error('TREE_MATCH_INVALID');
  return { occasion, street };
}

export function encodeTreeMatch(value) {
  const { version, year, gisid } = treeIdentity(value);
  const { occasion, street } = treePersonalisation(value);
  if (!['dark','light'].includes(value.theme) || !['en','de'].includes(value.language)) throw Error('TREE_MATCH_INVALID');
  const fields = [version, year, gisid, value.theme, value.language];
  if (occasion === 'birth' && street === null) return ['BT1', ...fields].join(':');
  return ['BT2', ...fields, occasion, street ?? '-'].join(':');
}

export function decodeTreeMatch(value) {
  const [schema, version, year, gisid, theme, language, occasion, street] = String(value ?? '').split(':');
  if (schema !== 'BT1' && schema !== 'BT2') throw Error('TREE_MATCH_INVALID');
  const identity = treeIdentity({ version, year: Number(year), gisid });
  const result = {
    ...identity, theme, language,
    ...treePersonalisation(schema === 'BT2' ? { occasion, street: street === '-' ? null : Number(street) } : {}),
  };
  if (encodeTreeMatch(result) !== value) throw Error('TREE_MATCH_INVALID');
  return result;
}

export function treeFormat(variants, format) {
  return ['framed','poster','digital'].includes(format) && Array.isArray(variants?.[format]) ? variants[format] : [];
}
