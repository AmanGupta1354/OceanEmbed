import { ARGO_CYCLE_DAYS, ARGO_FLOAT_COUNT, DOMAIN, GRID_COLS } from '../lib/constants.js';
import { cellIndex, getLandMask } from '../lib/geo.js';
import { dayIndex } from '../lib/formatters.js';
import { hash3, mulberry32 } from '../lib/noise.js';
import { memoSync } from './client.js';

const DRIFT_PERIOD_DAYS = 41;
const DRIFT_DEG = 0.9;
const MIN_COAST_ROWS = 2;
const SEED = 7741;

function homes() {
  return memoSync('argo-homes', () => {
    const rand = mulberry32(SEED);
    const mask = getLandMask();
    const list = [];
    let guard = 0;
    while (list.length < ARGO_FLOAT_COUNT && guard < 5000) {
      guard += 1;
      const lat = DOMAIN.latMin + 0.5 + rand() * (DOMAIN.latMax - DOMAIN.latMin - 1);
      const lon = DOMAIN.lonMin + 0.5 + rand() * (DOMAIN.lonMax - DOMAIN.lonMin - 1);
      const i = cellIndex(lat, lon);
      const near = [i, i - 1, i + 1, i - GRID_COLS, i + GRID_COLS].every((j) => !mask[j]);
      if (near && lat > DOMAIN.latMin + MIN_COAST_ROWS * 0.25) {
        list.push({ id: 2902000 + list.length * 37 + Math.floor(rand() * 30), lat, lon, phase: rand() * 6.28 });
      }
    }
    return list;
  });
}

export function floatsFor(date) {
  const day = dayIndex(date);
  return homes().map((h, n) => {
    const lat = h.lat + DRIFT_DEG * Math.sin(day / DRIFT_PERIOD_DAYS + h.phase);
    const lon = h.lon + DRIFT_DEG * Math.cos(day / DRIFT_PERIOD_DAYS + h.phase * 1.3);
    const cycleOffset = Math.floor(hash3(n, 3, 5, SEED) * ARGO_CYCLE_DAYS);
    const lastProfileDaysAgo = (day + cycleOffset) % ARGO_CYCLE_DAYS;
    return {
      id: String(h.id),
      lat: Math.min(DOMAIN.latMax - 0.3, Math.max(DOMAIN.latMin + 0.3, lat)),
      lon: Math.min(DOMAIN.lonMax - 0.3, Math.max(DOMAIN.lonMin + 0.3, lon)),
      cycle: Math.floor(day / ARGO_CYCLE_DAYS) % 400,
      lastProfileDaysAgo,
    };
  });
}
