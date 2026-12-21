const HASH_A = 374761393;
const HASH_B = 668265263;
const HASH_C = 1274126177;
const HASH_D = 2246822519;
const HASH_E = 3266489917;
const UINT_MAX = 4294967295;

export function hash3(x, y, z, seed) {
  let h = (x * HASH_A + y * HASH_B + z * HASH_C + seed * HASH_D) | 0;
  h = Math.imul(h ^ (h >>> 13), HASH_E);
  h ^= h >>> 16;
  return (h >>> 0) / UINT_MAX;
}

export function hashString(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / UINT_MAX;
  };
}

const fade = (t) => t * t * (3 - 2 * t);
const lerp = (a, b, t) => a + (b - a) * t;

/** Smooth value noise in [-1, 1]. */
export function noise3(x, y, z, seed) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const zi = Math.floor(z);
  const u = fade(x - xi);
  const v = fade(y - yi);
  const w = fade(z - zi);
  const c = (dx, dy, dz) => hash3(xi + dx, yi + dy, zi + dz, seed) * 2 - 1;
  return lerp(
    lerp(lerp(c(0, 0, 0), c(1, 0, 0), u), lerp(c(0, 1, 0), c(1, 1, 0), u), v),
    lerp(lerp(c(0, 0, 1), c(1, 0, 1), u), lerp(c(0, 1, 1), c(1, 1, 1), u), v),
    w,
  );
}

export function fbm3(x, y, z, seed) {
  return 0.65 * noise3(x, y, z, seed) + 0.35 * noise3(x * 2.1, y * 2.1, z * 1.6, seed + 17);
}

export function gaussian(x, mu, sd) {
  const d = (x - mu) / sd;
  return Math.exp(-d * d);
}

export const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
export { lerp };
