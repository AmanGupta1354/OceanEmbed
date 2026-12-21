import {
  CYCLONE_LEAD_DAYS,
  DEPTHS,
  FISHING_GROUNDS,
  GRID_COLS,
  GRID_ROWS,
  GRID_SIZE,
  HEATWAVE_DAYS,
  MS_PER_DAY,
  REEF_SITES,
  TARGET_COUNT,
  TARGET_SEPARATION_DEG,
} from '../lib/constants.js';
import { cellIndex, getCoastDistance, getLandMask, regionName, rowToLat, colToLon, haversineKm } from '../lib/geo.js';
import { addDays, parseIso } from '../lib/formatters.js';
import { gaussian, hash3 } from '../lib/noise.js';
import { floatsFor } from './argo.js';
import { request } from './client.js';
import { getCube, heatwaveDays, heatwaveThreshold } from './cube.js';
import { columnParams, dateContext, tempAt } from './model.js';
import { d20Of, d26Of, mldOf, tchpOf } from './diagnostics.js';
import { clampDate } from './fields.js';
import { stormWindow, TRACKS, trackPositionAt } from './tracks.js';

const NL = DEPTHS.length;
const ARGO_NOISE_C = 0.3;
const ARGO_LEVEL_STRIDE = 2;
const SEED_ARGO_OBS = 6001;
const CYCLONE_PRONE = [
  { lat: 16, lon: 87, sdLat: 5, sdLon: 6, weight: 1 },
  { lat: 16, lon: 66, sdLat: 4, sdLon: 5, weight: 0.8 },
];
const IMPORTANCE_REEF_RADIUS = 2;
const IMPORTANCE_FISH_RADIUS = 2.4;

function columnAt(cube, lat, lon) {
  const i = cellIndex(lat, lon);
  const temps = new Float32Array(NL);
  const sigma = new Float32Array(NL);
  const clim = new Float32Array(NL);
  for (let k = 0; k < NL; k += 1) {
    temps[k] = cube.temp[k * GRID_SIZE + i];
    sigma[k] = cube.sigma[k * GRID_SIZE + i];
    clim[k] = cube.clim[k * GRID_SIZE + i];
  }
  return { i, temps, sigma, clim };
}

export async function getProfile(date, lat, lon, mode = 'surface') {
  const d = clampDate(date);
  return request(`profile:${d}:${lat.toFixed(2)}:${lon.toFixed(2)}:${mode}`, () => {
    const cube = getCube(d, mode);
    const { i, temps, sigma, clim } = columnAt(cube, lat, lon);
    const ocean = !Number.isNaN(temps[0]);
    if (!ocean) return { date: d, lat, lon, ocean: false, levels: [] };
    const levels = DEPTHS.map((depth, k) => ({
      depth,
      t: Number.isNaN(temps[k]) ? null : temps[k],
      sigma: Number.isNaN(sigma[k]) ? null : sigma[k],
      clim: Number.isNaN(clim[k]) ? null : clim[k],
    }));
    const floats = floatsFor(d);
    let nearest = null;
    floats.forEach((f) => {
      const km = haversineKm(lat, lon, f.lat, f.lon);
      if (!nearest || km < nearest.km) nearest = { ...f, km };
    });
    let argo = null;
    if (nearest) {
      const fc = columnAt(cube, nearest.lat, nearest.lon);
      const obs = [];
      for (let k = 0; k < NL; k += ARGO_LEVEL_STRIDE) {
        if (!Number.isNaN(fc.temps[k])) {
          const n = hash3(Number(nearest.id) % 9973, k, 4, SEED_ARGO_OBS) * 2 - 1;
          obs.push({ depth: DEPTHS[k], t: fc.temps[k] + n * ARGO_NOISE_C });
        }
      }
      argo = { id: nearest.id, km: nearest.km, lat: nearest.lat, lon: nearest.lon, levels: obs };
    }
    const valid = Array.from(temps);
    const anomaly = temps[0] - clim[0];
    return {
      date: d,
      lat,
      lon,
      ocean: true,
      region: regionName(lat, lon),
      bottom: cube.bottom[i],
      levels,
      argo,
      sst: temps[0],
      sstAnomaly: anomaly,
      mld: mldOf(DEPTHS, valid),
      d20: d20Of(DEPTHS, valid),
      d26: d26Of(DEPTHS, valid),
      tchp: tchpOf(DEPTHS, valid),
      heatwave: heatwaveDays(lat, lon, d, 3),
    };
  });
}

export async function getArgoFloats(date) {
  const d = clampDate(date);
  return request(`argo:${d}`, () => floatsFor(d));
}

export async function getTracks() {
  return request('tracks', () => TRACKS.map((t) => ({ ...t, window: stormWindow(t) })));
}

function pickStorm(date) {
  const t = parseIso(date).getTime();
  const active = TRACKS.find((s) => {
    const w = stormWindow(s);
    return t >= parseIso(w.start).getTime() && t <= parseIso(w.end).getTime() + MS_PER_DAY;
  });
  if (active) return { storm: active, active: true };
  let best = TRACKS[0];
  let bd = Infinity;
  TRACKS.forEach((s) => {
    const w = stormWindow(s);
    const dist = Math.min(Math.abs(t - parseIso(w.start).getTime()), Math.abs(t - parseIso(w.end).getTime()));
    if (dist < bd) {
      bd = dist;
      best = s;
    }
  });
  return { storm: best, active: false };
}

/** TCHP at the analysis date along the best track, for lead times 0..7 days. */
export async function getTCHP(date, mode = 'surface', stormId = null) {
  const d = clampDate(date);
  return request(`tchp:${d}:${mode}:${stormId}`, () => {
    const picked = stormId ? { storm: TRACKS.find((s) => s.id === stormId) || TRACKS[0], active: true } : pickStorm(d);
    const { storm } = picked;
    const w = stormWindow(storm);
    const cube = getCube(d, mode);
    const startMs = Math.min(Math.max(parseIso(d).getTime(), parseIso(w.start).getTime()), parseIso(w.end).getTime());
    const series = [];
    const endMs = Date.parse(storm.points[storm.points.length - 1].time);
    for (let lead = 0; lead < CYCLONE_LEAD_DAYS; lead += 1) {
      if (lead > 0 && startMs + lead * MS_PER_DAY > endMs) break;
      const p = trackPositionAt(storm, startMs + lead * MS_PER_DAY);
      const i = cellIndex(p.lat, p.lon);
      series.push({ lead, lat: p.lat, lon: p.lon, tchp: Number.isNaN(cube.tchp[i]) ? 0 : cube.tchp[i], d26: Number.isNaN(cube.d26[i]) ? null : cube.d26[i] });
    }
    return {
      date: d,
      stormId: storm.id,
      stormName: `${storm.name} ${storm.year}`,
      active: picked.active,
      from: new Date(startMs).toISOString().slice(0, 10),
      series,
      current: series[0].tchp,
    };
  });
}

function importance(lat, lon) {
  let best = { v: 0.15, cat: 'Open ocean' };
  const take = (v, cat) => {
    if (v > best.v) best = { v, cat };
  };
  CYCLONE_PRONE.forEach((c) => take(c.weight * gaussian(lat, c.lat, c.sdLat) * gaussian(lon, c.lon, c.sdLon), 'Cyclone-prone waters'));
  REEF_SITES.forEach((s) => take(0.95 * gaussian(Math.hypot(lat - s.lat, lon - s.lon), 0, IMPORTANCE_REEF_RADIUS), 'Reef region'));
  FISHING_GROUNDS.forEach((s) => take(0.8 * gaussian(Math.hypot(lat - s.lat, lon - s.lon), 0, IMPORTANCE_FISH_RADIUS), 'Fishing ground'));
  return best;
}

const TARGET_LEVEL = 7;

export async function getTargets(date, mode = 'surface') {
  const d = clampDate(date);
  return request(`targets:${d}:${mode}`, () => {
    const cube = getCube(d, mode);
    const mask = getLandMask();
    const coast = getCoastDistance();
    const cands = [];
    for (let i = 0; i < mask.length; i += 1) {
      if (mask[i] || coast[i] < 0.5) continue;
      const s = cube.sigma[TARGET_LEVEL * GRID_SIZE + i];
      if (Number.isNaN(s)) continue;
      const lat = rowToLat(Math.floor(i / GRID_COLS));
      const lon = colToLon(i % GRID_COLS);
      const imp = importance(lat, lon);
      cands.push({ lat, lon, sigma: s, importance: imp.v, category: imp.cat, score: s * imp.v });
    }
    cands.sort((a, b) => b.score - a.score);
    const picked = [];
    cands.forEach((c) => {
      if (picked.length >= TARGET_COUNT) return;
      if (picked.every((p) => Math.hypot(p.lat - c.lat, p.lon - c.lon) >= TARGET_SEPARATION_DEG)) picked.push(c);
    });
    return picked.map((p, n) => ({ ...p, rank: n + 1, id: `T${n + 1}`, region: regionName(p.lat, p.lon) }));
  });
}

const CASES = [
  { id: 'fani-2019', title: 'Cyclone Fani, April to May 2019', date: '2019-04-30', kind: 'cyclone' },
  { id: 'amphan-2020', title: 'Cyclone Amphan, May 2020', date: '2020-05-17', kind: 'cyclone' },
  { id: 'mocha-2023', title: 'Cyclone Mocha, May 2023', date: '2023-05-12', kind: 'cyclone' },
  { id: 'iod-2019', title: 'Positive Indian Ocean Dipole, 2019', date: '2019-10-15', kind: 'iod' },
];

export async function getCaseStudies() {
  return request('cases', () =>
    CASES.map((c) => {
      const cube = getCube(c.date, 'surface');
      if (c.kind === 'cyclone') {
        const storm = TRACKS.find((s) => s.id === c.id);
        const vals = Array.from({ length: CYCLONE_LEAD_DAYS }, (_, n) => {
          const p = trackPositionAt(storm, parseIso(c.date).getTime() + n * MS_PER_DAY);
          const i = cellIndex(p.lat, p.lon);
          return { tchp: cube.tchp[i], d26: cube.d26[i], sst: cube.sst[i], sigma: cube.sigma[7 * GRID_SIZE + i] };
        }).filter((v) => !Number.isNaN(v.tchp));
        const n = vals.length || 1;
        return {
          ...c,
          storm: storm.name,
          maxTchp: Math.max(...vals.map((v) => v.tchp)),
          meanD26: vals.reduce((s, v) => s + (Number.isNaN(v.d26) ? 0 : v.d26), 0) / n,
          meanSst: vals.reduce((s, v) => s + v.sst, 0) / n,
          meanSigma: vals.reduce((s, v) => s + v.sigma, 0) / n,
        };
      }
      const band = (lo, hi) => {
        const clim = getCube(c.date, 'surface');
        let s = 0;
        let n = 0;
        for (let r = 0; r < GRID_ROWS; r += 1) {
          for (let col = 0; col < GRID_COLS; col += 1) {
            const lon = colToLon(col);
            const lat = rowToLat(r);
            const i = r * GRID_COLS + col;
            if (lon >= lo && lon <= hi && lat >= 5 && lat <= 15 && !Number.isNaN(clim.d20[i])) {
              s += clim.d20[i];
              n += 1;
            }
          }
        }
        return s / n;
      };
      return { ...c, westD20: band(50, 70), eastD20: band(90, 105) };
    }),
  );
}

export async function getTargetRegionSummary(date, mode = 'surface') {
  const t = await getTargets(date, mode);
  return t.reduce((acc, x) => {
    acc[x.category] = (acc[x.category] || 0) + 1;
    return acc;
  }, {});
}



const REEF_LEVELS = [1, 2, 3, 4];
const SERIES_DAYS = 30;

export async function getTransect(date, lat, mode = 'surface') {
  const d = clampDate(date);
  return request(`transect:${d}:${lat}:${mode}`, () => {
    const cube = getCube(d, mode);
    const row = Math.floor((30 - lat) / 0.25);
    const out = [];
    for (let c = 0; c < GRID_COLS; c += 2) {
      const i = row * GRID_COLS + c;
      if (Number.isNaN(cube.sst[i])) continue;
      out.push({ lon: colToLon(c), d20: Number.isNaN(cube.d20[i]) ? null : cube.d20[i], mld: cube.mld[i], sst: cube.sst[i] });
    }
    return out;
  });
}

export async function getSites(date, sites, mode = 'surface') {
  const d = clampDate(date);
  return request(`sites:${d}:${mode}:${sites.map((s) => s.id).join(',')}`, () => {
    const cube = getCube(d, mode);
    return sites.map((s) => {
      const i = cellIndex(s.lat, s.lon);
      const anomaly = REEF_LEVELS.map((k) => cube.temp[k * GRID_SIZE + i] - cube.clim[k * GRID_SIZE + i]);
      const stress = anomaly.reduce((a, b) => a + b, 0) / anomaly.length;
      const hw = heatwaveDays(s.lat, s.lon, d, 2);
      return {
        ...s,
        sst: cube.sst[i],
        d20: cube.d20[i],
        mld: cube.mld[i],
        tchp: cube.tchp[i],
        stress,
        heatwaveDays: hw,
        flag: hw >= HEATWAVE_DAYS,
        sigma: cube.sigma[7 * GRID_SIZE + i],
      };
    });
  });
}

export async function getReefSeries(date, lat, lon) {
  const d = clampDate(date);
  return request(`reefseries:${d}:${lat.toFixed(2)}:${lon.toFixed(2)}`, () => {
    const level = 2;
    const thr = heatwaveThreshold(level);
    return Array.from({ length: SERIES_DAYS }, (_, n) => {
      const dd = addDays(d, n - SERIES_DAYS + 1);
      const ctx = dateContext(dd);
      const a = tempAt(columnParams(lat, lon, ctx, true), DEPTHS[level]) - tempAt(columnParams(lat, lon, ctx, false), DEPTHS[level]);
      return { date: dd, anomaly: a, threshold: thr };
    });
  });
}
