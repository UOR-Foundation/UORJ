// BLAKE3 (default hash mode, 32-byte output), in plain JavaScript, so the register needs nothing installed.
// tests/blake3.test.mjs holds it to the published answers for the empty input and "abc", and to a 31,744-byte input.
const IV = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
const PERM = [2, 6, 3, 10, 7, 0, 4, 13, 1, 11, 12, 5, 9, 14, 15, 8];
const CHUNK_START = 1, CHUNK_END = 2, PARENT = 4, ROOT = 8;
const rotr = (x, n) => ((x >>> n) | (x << (32 - n))) >>> 0;

function g(v, a, b, c, d, x, y) {
  v[a] = (v[a] + v[b] + x) >>> 0;
  v[d] = rotr(v[d] ^ v[a], 16);
  v[c] = (v[c] + v[d]) >>> 0;
  v[b] = rotr(v[b] ^ v[c], 12);
  v[a] = (v[a] + v[b] + y) >>> 0;
  v[d] = rotr(v[d] ^ v[a], 8);
  v[c] = (v[c] + v[d]) >>> 0;
  v[b] = rotr(v[b] ^ v[c], 7);
}

function compress(cv, block, counter, length, flags) {
  let m = [];
  for (let i = 0; i < 64; i += 4) m.push((block[i] | (block[i + 1] << 8) | (block[i + 2] << 16) | (block[i + 3] << 24)) >>> 0);
  const v = [...cv, ...IV.slice(0, 4), counter >>> 0, Math.floor(counter / 4294967296) >>> 0, length, flags];
  for (let r = 0; r < 7; r += 1) {
    g(v, 0, 4, 8, 12, m[0], m[1]); g(v, 1, 5, 9, 13, m[2], m[3]);
    g(v, 2, 6, 10, 14, m[4], m[5]); g(v, 3, 7, 11, 15, m[6], m[7]);
    g(v, 0, 5, 10, 15, m[8], m[9]); g(v, 1, 6, 11, 12, m[10], m[11]);
    g(v, 2, 7, 8, 13, m[12], m[13]); g(v, 3, 4, 9, 14, m[14], m[15]);
    if (r < 6) m = PERM.map((p) => m[p]);
  }
  return [0, 1, 2, 3, 4, 5, 6, 7].map((i) => (v[i] ^ v[i + 8]) >>> 0);
}

// The chaining value and last-block arguments of one chunk (at most 1024 bytes), without ROOT.
function chunk(data, counter) {
  const count = Math.max(1, Math.ceil(data.length / 64));
  let cv = IV.slice();
  for (let i = 0; ; i += 1) {
    const part = data.subarray(i * 64, i * 64 + 64);
    const flags = (i === 0 ? CHUNK_START : 0) | (i === count - 1 ? CHUNK_END : 0);
    const block = new Uint8Array(64);
    block.set(part);
    if (i === count - 1) return [cv, block, counter, part.length, flags];
    cv = compress(cv, block, counter, 64, flags);
  }
}

function words(...lists) {
  const out = new Uint8Array(lists.length * 32);
  lists.flat().forEach((w, i) => { out[i * 4] = w & 255; out[i * 4 + 1] = (w >>> 8) & 255; out[i * 4 + 2] = (w >>> 16) & 255; out[i * 4 + 3] = w >>> 24; });
  return out;
}

// The largest power of two below n: the left subtree holds that many chunks, as the incremental hasher builds it.
const leftOf = (n) => 2 ** Math.floor(Math.log2(n - 1));

export function blake3Hex(input) {
  const data = typeof input === 'string' ? new TextEncoder().encode(input) : new Uint8Array(input);
  const hex = (bytes) => Buffer.from(bytes).toString('hex');
  const count = Math.max(1, Math.ceil(data.length / 1024));
  if (count === 1) {
    const [cv, block, counter, length, flags] = chunk(data, 0);
    return hex(words(compress(cv, block, counter, length, flags | ROOT)));
  }
  const nodes = [];
  for (let i = 0; i < count; i += 1) nodes.push(compress(...chunk(data.subarray(i * 1024, i * 1024 + 1024), i)));
  const cvOf = (lo, hi) => {
    if (hi - lo === 1) return nodes[lo];
    const left = leftOf(hi - lo);
    return compress(IV.slice(), words(cvOf(lo, lo + left), cvOf(lo + left, hi)), 0, 64, PARENT);
  };
  const left = leftOf(count);
  return hex(words(compress(IV.slice(), words(cvOf(0, left), cvOf(left, count)), 0, 64, PARENT | ROOT)));
}
