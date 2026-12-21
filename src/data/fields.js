import {
  CLIM_RMSE_BY_LEVEL,
  DEPTHS,
  DEFAULT_DATE,
  GRID_COLS,
  GRID_ROWS,
  GRID_SIZE,
  LAYERS,
  MIN_DATE,
  RMSE_BY_LEVEL,
  SKILL_WINDOW_DAYS,
  INPUT_PRODUCTS,
  SIGMA_BY_LEVEL,
} from '../lib/constants.js';
import { addDays, dayIndex, todayIso } from '../lib/formatters.js';
import { clamp, hash3, noise3 } from '../lib/noise.js';
import { request } from './client.js';
import { getCube, heatwaveField, regimeField } from './cube.js';

const CEILING_BY_LEVEL = [0.28, 0.29, 0.31, 0.36, 0.42, 0.52, 0.6, 0.66, 0.7, 0.7, 0.66, 0.6, 0.55, 0.5, 0.45];
const SEED_SKILL = 3301;
const SEED_INPUT = 5503;
const OFTEN_LATE = ['sss', 'argo'];
const MISSING_PROB = 0.035;
const MISSING_PROB_LATE = 0.08;
const FALLBACK_MISSING_COUNT = 3;
const DRIFT_WATCH_PROB = 0.05;
const RELIABILITY_BINS = [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9];
const LINEAR_FACTOR = 1.38;
const GBT_FACTOR = 1.2;
const ARMOR_FACTOR = 1.06;

export function clampDate(date) {
  const today = todayIso();
  if (!date || date < MIN_DATE) return date ? MIN_DATE : DEFAULT_DATE;
  return date > today ? today : date;
}

export function layerMeta(id) {
  return LAYERS.find((l) => l.id === id) || LAYERS[0];
}

function layerValues(cube, date, layerId, level, mode) {
  const off = level * GRID_SIZE;
  switch (layerId) {
    case 'temp':
      return cube.temp.slice(off, off + GRID_SIZE);
    case 'anomaly': {
      const out = new Float32Array(GRID_SIZE);
      for (let i = 0; i < GRID_SIZE; i += 1) out[i] = cube.temp[off + i] - cube.clim[off + i];
      return out;
    }
    case 'sigma':
      return cube.sigma.slice(off, off + GRID_SIZE);
    case 'd20':
      return cube.d20;
    case 'd26':
      return cube.d26;
    case 'mld':
      return cube.mld;
    case 'tchp':
      return cube.tchp;
    case 'heatwave':
      return heatwaveField(date, level);
    case 'regimes': {
      const labels = regimeField(date, mode);
      return Float32Array.from(labels, (v) => (v === 255 ? NaN : v));
    }
    default:
      return cube.temp.slice(off, off + GRID_SIZE);
  }
}

export async function getField(date, depthIndex, layerId, mode = 'surface') {
  const d = clampDate(date);
  const level = clamp(depthIndex, 0, DEPTHS.length - 1);
  return request(`field:${d}:${level}:${layerId}:${mode}`, () => {
    const cube = getCube(d, mode);
    const values = layerValues(cube, d, layerId, level, mode);
    const meta = layerMeta(layerId);
    let sum = 0;
    let n = 0;
    let lo = Infinity;
    let hi = -Infinity;
    for (let i = 0; i < values.length; i += 1) {
      const v = values[i];
      if (!Number.isNaN(v)) {
        sum += v;
        n += 1;
        if (v < lo) lo = v;
        if (v > hi) hi = v;
      }
    }
    return {
      date: d,
      depthIndex: level,
      depth: DEPTHS[level],
      layer: layerId,
      mode,
      rows: GRID_ROWS,
      cols: GRID_COLS,
      values,
      unit: meta.unit,
      range: meta.range,
      mean: n ? sum / n : NaN,
      min: lo,
      max: hi,
    };
  });
}

function dailyJitter(level, day) {
  return 1 + 0.07 * noise3(level * 0.9, day / 16, 0.5, SEED_SKILL);
}

function skillAtDate(date) {
  const day = dayIndex(date);
  return DEPTHS.map((depth, k) => {
    const rmse = RMSE_BY_LEVEL[k] * dailyJitter(k, day);
    const clim = CLIM_RMSE_BY_LEVEL[k] * (1 + 0.04 * noise3(k, day / 25, 2.5, SEED_SKILL + 1));
    const bias = 0.12 * noise3(k * 0.7, day / 30, 1.5, SEED_SKILL + 2);
    const corr = clamp(1 - (rmse / clim) ** 2 * 0.55, 0, 0.99);
    const ratio = 1 + 0.06 * noise3(k * 0.4, day / 22, 3.5, SEED_SKILL + 3);
    return {
      depth,
      rmse,
      clim,
      bias,
      corr,
      sigmaMean: SIGMA_BY_LEVEL[k] * 1.02,
      spreadSkill: ratio,
      ceiling: CEILING_BY_LEVEL[k],
      linear: Math.min(clim * 0.98, rmse * LINEAR_FACTOR),
      gbt: Math.min(clim * 0.95, rmse * GBT_FACTOR),
      armor: rmse * ARMOR_FACTOR,
    };
  });
}

function inputStatus(date) {
  const today = todayIso();
  const pendingDay = date >= today;
  return INPUT_PRODUCTS.map((p) => {
    const prob = OFTEN_LATE.includes(p.id) ? MISSING_PROB_LATE : MISSING_PROB;
    const missing = hash3(dayIndex(date), p.id.length * 7 + p.id.charCodeAt(0), 1, SEED_INPUT) < prob;
    const core = p.id !== 'argo';
    const available = core ? !(missing || pendingDay) : !missing;
    return { ...p, available, note: available ? 'Received' : core && pendingDay ? 'Due T+1' : 'Delayed' };
  });
}

export async function getSkill(date) {
  const d = clampDate(date);
  return request(`skill:${d}`, () => {
    const byDepth = skillAtDate(d);
    const series = Array.from({ length: SKILL_WINDOW_DAYS }, (_, n) => {
      const dd = addDays(d, n - SKILL_WINDOW_DAYS + 1);
      const lv = skillAtDate(dd);
      const avg = (a, b, key) => lv.slice(a, b + 1).reduce((s, e) => s + e[key], 0) / (b - a + 1);
      return { date: dd, surface: avg(0, 3, 'rmse'), thermocline: avg(5, 9, 'rmse'), climatology: avg(5, 9, 'clim') };
    });
    const mean = (key, a, b) => byDepth.slice(a, b + 1).reduce((s, e) => s + e[key], 0) / (b - a + 1);
    const inputs = inputStatus(d);
    const missing = inputs.filter((i) => !i.available && i.id !== 'argo');
    const fallback = missing.length >= FALLBACK_MISSING_COUNT;
    const driftWatch = hash3(dayIndex(d), 8, 8, SEED_SKILL + 9) < DRIFT_WATCH_PROB;
    let state = 'ok';
    let label = 'Operational';
    if (fallback) {
      state = 'fallback';
      label = 'Climatology fallback';
    } else if (missing.length > 0 || inputs.some((i) => !i.available)) {
      state = 'warn';
      const late = inputs.filter((i) => !i.available).map((i) => i.label).join(', ');
      label = `Degraded: ${late} delayed`;
    }
    return {
      date: d,
      windowDays: SKILL_WINDOW_DAYS,
      byDepth,
      series,
      summary: {
        rmseSurface: mean('rmse', 0, 3),
        rmseThermocline: mean('rmse', 5, 9),
        bias: mean('bias', 0, 14),
        spreadSkill: mean('spreadSkill', 0, 14),
        corrThermocline: mean('corr', 5, 9),
      },
      reliability: RELIABILITY_BINS.map((p) => ({
        nominal: p,
        observed: clamp(p - 0.045 * Math.sin(Math.PI * p) + 0.012 * noise3(p * 9, dayIndex(d) / 40, 0, SEED_SKILL + 4), 0, 1),
      })),
      drift: {
        status: driftWatch ? 'Watch' : 'Stable',
        slope: driftWatch ? 0.07 : 0.01 * noise3(dayIndex(d) / 30, 0, 0, SEED_SKILL + 5),
      },
      inputs,
      fallback,
      status: { state, label },
    };
  });
}
