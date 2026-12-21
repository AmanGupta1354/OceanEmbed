import { CACHE_LIMIT, LATENCY_MAX_MS, LATENCY_MIN_MS } from '../lib/constants.js';
import { mulberry32 } from '../lib/noise.js';

const rand = mulberry32(20170101);
const store = new Map();
const pending = new Map();

export function delay(ms) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

export function latency() {
  return delay(LATENCY_MIN_MS + rand() * (LATENCY_MAX_MS - LATENCY_MIN_MS));
}

/** Synchronous memoisation with a small LRU, for heavy computations. */
export function memoSync(key, producer, limit = CACHE_LIMIT) {
  if (store.has(key)) {
    const v = store.get(key);
    store.delete(key);
    store.set(key, v);
    return v;
  }
  const value = producer();
  store.set(key, value);
  if (store.size > limit * 8) store.delete(store.keys().next().value);
  return value;
}

/** Async request: latency on first call for a key, instant thereafter. */
export async function request(key, producer) {
  if (store.has(`req:${key}`)) return store.get(`req:${key}`);
  if (pending.has(key)) return pending.get(key);
  const p = (async () => {
    await latency();
    const value = producer();
    store.set(`req:${key}`, value);
    pending.delete(key);
    return value;
  })();
  pending.set(key, p);
  return p;
}
