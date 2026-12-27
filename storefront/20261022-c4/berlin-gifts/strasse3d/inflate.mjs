// Unpacks a gzip file where the browser has no DecompressionStream (Safari before 16.4, Firefox before 113). RFC 1951 and 1952, no checksum.
function table(lengths) {
  const count = new Uint16Array(16), next = new Uint16Array(16), symbols = new Uint16Array(lengths.length);
  for (const l of lengths) count[l]++;
  count[0] = 0;
  for (let i = 1; i < 16; i++) next[i] = next[i - 1] + count[i - 1];
  lengths.forEach((l, s) => { if (l) symbols[next[l]++] = s; });
  return {count, symbols};
}
const LENGTH = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258], LENGTH_BITS = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0];
const FAR = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577], FAR_BITS = FAR.map((_, i) => i < 4 ? 0 : (i >> 1) - 1);
const ORDER = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];

export function inflate(input) {
  if (input[0] !== 0x1f || input[1] !== 0x8b || input[2] !== 8) throw Error('GZIP');
  const flags = input[3];
  let at = 10, hold = 0, have = 0, o = 0;
  if (flags & 4) at += 2 + input[at] + 256 * input[at + 1];
  for (const flag of [8, 16]) if (flags & flag) while (input[at++]);
  if (flags & 2) at += 2;
  const n = input.length, out = new Uint8Array(new DataView(input.buffer, input.byteOffset + n - 4, 4).getUint32(0, true));
  const bits = need => {
    while (have < need) { if (at >= n) throw Error('GZIP'); hold |= input[at++] << have; have += 8; }
    const value = hold & (1 << need) - 1;
    hold >>>= need; have -= need;
    return value;
  };
  const symbol = ({count, symbols}) => {
    for (let code = 0, first = 0, index = 0, l = 1; l < 16; l++) {
      code |= bits(1);
      if (code - count[l] < first) return symbols[index + code - first];
      index += count[l]; first = first + count[l] << 1; code <<= 1;
    }
    throw Error('GZIP');
  };
  const fixed = [table([...Array(144).fill(8), ...Array(112).fill(9), ...Array(24).fill(7), ...Array(8).fill(8)]), table(Array(30).fill(5))];
  for (let last = 0; !last;) {
    last = bits(1);
    const kind = bits(2);
    if (!kind) {
      at -= have >> 3; hold = have = 0;
      const size = input[at] + 256 * input[at + 1];
      out.set(input.subarray(at + 4, at + 4 + size), o); at += 4 + size; o += size;
      continue;
    }
    let [codes, far] = fixed;
    if (kind === 2) {
      const a = bits(5) + 257, b = bits(5) + 1, c = bits(4) + 4, small = Array(19).fill(0), lengths = [];
      for (let i = 0; i < c; i++) small[ORDER[i]] = bits(3);
      const t = table(small);
      while (lengths.length < a + b) {
        const s = symbol(t);
        if (s < 16) lengths.push(s);
        else { const value = s === 16 ? lengths.at(-1) : 0; for (let i = s === 16 ? 3 + bits(2) : s === 17 ? 3 + bits(3) : 11 + bits(7); i--;) lengths.push(value); }
      }
      codes = table(lengths.slice(0, a)); far = table(lengths.slice(a, a + b));
    } else if (kind === 3) throw Error('GZIP');
    for (let s; (s = symbol(codes)) !== 256;) {
      if (s < 256) { out[o++] = s; continue; }
      let size = LENGTH[s - 257] + bits(LENGTH_BITS[s - 257]);
      const d = symbol(far), back = FAR[d] + bits(FAR_BITS[d]);
      for (; size--; o++) out[o] = out[o - back];
    }
  }
  return out;
}
