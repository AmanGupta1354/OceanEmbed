import {
  COAST_SIGMA_GAIN,
  COAST_SIGMA_RANGE_DEG,
  DEPTHS,
  EDDY_SIGMA_GAIN,
  FUSION_RADIUS_DEG,
  FUSION_SIGMA_FACTOR,
  GRID_COLS,
  GRID_ROWS,
  GRID_SIZE,
  HEATWAVE_DAYS,
  HEATWAVE_PERCENTILE,
  HEATWAVE_REF_COLUMNS,
  HEATWAVE_REF_DATES,
  REGIME_COUNT,
  SIGMA_BY_LEVEL,
} from '../lib/constants.js';
import { colToLon, getCoastDistance, getLandMask, rowToLat } from '../lib/geo.js';
import { addDays } from '../lib/formatters.js';
import { clamp, hash3, mulberry32 } from '../lib/noise.js';
import { floatsFor } from './argo.js';
import { memoSync } from './client.js';
import { d20Of, d26Of, mldOf, tchpOf } from './diagnostics.js';
import { columnParams, dateContext, tempAt } from './model.js';

const NL = DEPTHS.length;
const BOTTOM_BASE_M = 20;
const BOTTOM_PER_DEG_M = 2500;
const FUSION_SHIFT_C = 0.35;
const SEED_FUSION = 9001;

export const bottomDepth = (coastDeg) => BOTTOM_BASE_M + coastDeg * BOTTOM_PER_DEG_M;

function argoWeights(floats, mode) {
  const w = new Float32Array(GRID_SIZE);
  if (mode !== 'fusion') return w;
  floats.forEach((f) => {
    const r0 = Math.max(0, Math.floor((30 - (f.lat + FUSION_RADIUS_DEG * 1.5)) / 0.25));
    const r1 = Math.min(GRID_ROWS - 1, Math.ceil((30 - (f.lat - FUSION_RADIUS_DEG * 1.5)) / 0.25));
    const c0 = Math.max(0, Math.floor((f.lon - FUSION_RADIUS_DEG * 1.5 - 45) / 0.25));
    const c1 = Math.min(GRID_COLS - 1, Math.ceil((f.lon + FUSION_RADIUS_DEG * 1.5 - 45) / 0.25));
    for (let r = r0; r <= r1; r += 1) {
      for (let c = c0; c <= c1; c += 1) {
        const dy = rowToLat(r) - f.lat;
        const dx = (colToLon(c) - f.lon) * Math.cos((f.lat * Math.PI) / 180);
        const g = Math.exp(-(dx * dx + dy * dy) / (FUSION_RADIUS_DEG * FUSION_RADIUS_DEG));
        const i = r * GRID_COLS + c;
        if (g > w[i]) w[i] = g;
      }
    }
  });
  return w;
}

export function sigmaFor(level, coastDeg, eddyMag, argoW) {
  const coast = 1 + COAST_SIGMA_GAIN * Math.exp(-coastDeg / COAST_SIGMA_RANGE_DEG);
  const eddy = 1 + EDDY_SIGMA_GAIN * Math.min(1, eddyMag * 1.6);
  const fused = 1 - (1 - FUSION_SIGMA_FACTOR) * argoW;
  return SIGMA_BY_LEVEL[level] * coast * eddy * fused;
}

function buildCube(date, mode) {
  const ctx = dateContext(date);
  const mask = getLandMask();
  const coast = getCoastDistance();
  const floats = floatsFor(date);
  const argoW = argoWeights(floats, mode);

  const temp = new Float32Array(NL * GRID_SIZE).fill(NaN);
  const clim = new Float32Array(NL * GRID_SIZE).fill(NaN);
  const sigma = new Float32Array(NL * GRID_SIZE).fill(NaN);
  const sst = new Float32Array(GRID_SIZE).fill(NaN);
  const mld = new Float32Array(GRID_SIZE).fill(NaN);
  const d20 = new Float32Array(GRID_SIZE).fill(NaN);
  const d26 = new Float32Array(GRID_SIZE).fill(NaN);
  const tchp = new Float32Array(GRID_SIZE).fill(NaN);
  const bottom = new Float32Array(GRID_SIZE).fill(0);
  const column = new Float32Array(NL);

  for (let r = 0; r < GRID_ROWS; r += 1) {
    const lat = rowToLat(r);
    for (let c = 0; c < GRID_COLS; c += 1) {
      const i = r * GRID_COLS + c;
      if (mask[i]) continue;
      const lon = colToLon(c);
      const p = columnParams(lat, lon, ctx, true);
      const pc = columnParams(lat, lon, ctx, false);
      const bot = bottomDepth(coast[i]);
      bottom[i] = bot;
      const shift = FUSION_SHIFT_C * argoW[i] * (hash3(Math.floor(lat * 2), Math.floor(lon * 2), ctx.day % 10, SEED_FUSION) * 2 - 1);
      for (let k = 0; k < NL; k += 1) {
        const z = DEPTHS[k];
        if (z > bot) {
          column[k] = NaN;
        } else {
          column[k] = tempAt(p, z) + shift;
          temp[k * GRID_SIZE + i] = column[k];
          clim[k * GRID_SIZE + i] = tempAt(pc, z);
          sigma[k * GRID_SIZE + i] = sigmaFor(k, coast[i], p.eddyMag, argoW[i]);
        }
      }
      sst[i] = column[0];
      mld[i] = mldOf(DEPTHS, column);
      d20[i] = d20Of(DEPTHS, column) ?? NaN;
      d26[i] = d26Of(DEPTHS, column) ?? NaN;
      tchp[i] = tchpOf(DEPTHS, column);
    }
  }
  return { date, mode, temp, clim, sigma, sst, mld, d20, d26, tchp, bottom, floats, argoW };
}

export function getCube(date, mode) {
  return memoSync(`cube:${date}:${mode}`, () => buildCube(date, mode));
}

function heatwaveThresholds() {
  return memoSync('hw-p90', () => {
    const rand = mulberry32(515);
    const cols = [];
    const mask = getLandMask();
    while (cols.length < HEATWAVE_REF_COLUMNS) {
      const r = Math.floor(rand() * GRID_ROWS);
      const c = Math.floor(rand() * GRID_COLS);
      if (!mask[r * GRID_COLS + c]) cols.push([rowToLat(r), colToLon(c)]);
    }
    const dates = Array.from({ length: HEATWAVE_REF_DATES }, (_, n) => addDays('2018-01-01', n * 29));
    return DEPTHS.map((z) => {
      const vals = [];
      dates.forEach((d) => {
        const ctx = dateContext(d);
        cols.forEach(([lat, lon]) => {
          vals.push(tempAt(columnParams(lat, lon, ctx, true), z) - tempAt(columnParams(lat, lon, ctx, false), z));
        });
      });
      vals.sort((a, b) => a - b);
      return vals[Math.floor(vals.length * HEATWAVE_PERCENTILE)];
    });
  });
}

export function heatwaveThreshold(level) {
  return heatwaveThresholds()[level];
}

/** Consecutive days (0..HEATWAVE_DAYS) up to `date` with anomaly above the climatological P90. */
export function heatwaveDays(lat, lon, date, level) {
  const thr = heatwaveThreshold(level);
  const z = DEPTHS[level];
  let n = 0;
  for (let back = 0; back < HEATWAVE_DAYS; back += 1) {
    const ctx = dateContext(addDays(date, -back));
    const a = tempAt(columnParams(lat, lon, ctx, true), z) - tempAt(columnParams(lat, lon, ctx, false), z);
    if (a > thr) n += 1;
    else break;
  }
  return n;
}

export function heatwaveField(date, level) {
  return memoSync(`hw:${date}:${level}`, () => {
    const mask = getLandMask();
    const out = new Float32Array(GRID_SIZE).fill(NaN);
    const thr = heatwaveThreshold(level);
    const z = DEPTHS[level];
    const ctxs = Array.from({ length: HEATWAVE_DAYS }, (_, b) => dateContext(addDays(date, -b)));
    const bottom = getCube(date, 'surface').bottom;
    for (let r = 0; r < GRID_ROWS; r += 1) {
      for (let c = 0; c < GRID_COLS; c += 1) {
        const i = r * GRID_COLS + c;
        if (mask[i] || bottom[i] < z) continue;
        const lat = rowToLat(r);
        const lon = colToLon(c);
        let n = 0;
        for (let b = 0; b < HEATWAVE_DAYS; b += 1) {
          const a = tempAt(columnParams(lat, lon, ctxs[b], true), z) - tempAt(columnParams(lat, lon, ctxs[b], false), z);
          if (a > thr) n += 1;
          else break;
        }
        out[i] = n;
      }
    }
    return out;
  });
}

/** k-means on standardised SST, D20 and MLD: ocean regimes of the embedding space. */
export function regimeField(date, mode) {
  return memoSync(`regime:${date}:${mode}`, () => {
    const cube = getCube(date, mode);
    const idx = [];
    for (let i = 0; i < GRID_SIZE; i += 1) if (!Number.isNaN(cube.sst[i]) && !Number.isNaN(cube.d20[i])) idx.push(i);
    const feats = [cube.sst, cube.d20, cube.mld];
    const stats = feats.map((f) => {
      const m = idx.reduce((s, i) => s + f[i], 0) / idx.length;
      const sd = Math.sqrt(idx.reduce((s, i) => s + (f[i] - m) ** 2, 0) / idx.length) || 1;
      return [m, sd];
    });
    const x = (i) => feats.map((f, j) => (f[i] - stats[j][0]) / stats[j][1]);
    const sorted = [...idx].sort((a, b) => cube.d20[a] - cube.d20[b]);
    let centers = Array.from({ length: REGIME_COUNT }, (_, k) => x(sorted[Math.floor(((k + 0.5) / REGIME_COUNT) * sorted.length)]));
    const labels = new Uint8Array(GRID_SIZE).fill(255);
    for (let it = 0; it < 8; it += 1) {
      const sums = centers.map(() => [0, 0, 0, 0]);
      idx.forEach((i) => {
        const v = x(i);
        let best = 0;
        let bd = Infinity;
        centers.forEach((cn, k) => {
          const d = (v[0] - cn[0]) ** 2 + (v[1] - cn[1]) ** 2 + (v[2] - cn[2]) ** 2;
          if (d < bd) {
            bd = d;
            best = k;
          }
        });
        labels[i] = best;
        sums[best][0] += v[0];
        sums[best][1] += v[1];
        sums[best][2] += v[2];
        sums[best][3] += 1;
      });
      centers = centers.map((cn, k) => (sums[k][3] ? [sums[k][0] / sums[k][3], sums[k][1] / sums[k][3], sums[k][2] / sums[k][3]] : cn));
    }
    const order = centers.map((cn, k) => [cn[0], k]).sort((a, b) => a[0] - b[0]).map((e) => e[1]);
    const remap = new Uint8Array(REGIME_COUNT);
    order.forEach((k, n) => {
      remap[k] = n;
    });
    for (let i = 0; i < GRID_SIZE; i += 1) if (labels[i] !== 255) labels[i] = remap[labels[i]];
    return labels;
  });
}

export const clampLevel = (k) => clamp(k, 0, NL - 1);
