import { DEPTHS, DEEP_TEMP, DAYS_PER_YEAR } from '../lib/constants.js';
import { clamp, fbm3, gaussian, hashString } from '../lib/noise.js';
import { dayIndex, dayOfYear, parseIso } from '../lib/formatters.js';

const TWO_PI = Math.PI * 2;
const SEED_THERMO = 11;
const SEED_SST = 23;
const SEED_MLD = 37;
const SEED_YEAR = 41;
const EDDY_SCALE_DEG = 3.2;
const EDDY_SCALE_DAYS = 28;
const EDDY_DISPLACEMENT_M = 28;
const THERMOCLINE_FLOOR = 40;
const THERMOCLINE_CEIL = 260;
const DECAY_E_FOLDS = 3.6;
const INVERSION_AMP = 2.1;
const INVERSION_DEPTH = 48;
const INVERSION_WIDTH = 17;

const smooth = (t) => t * t * (3 - 2 * t);
const bump = (v, lo, hi) => smooth(clamp((v - lo) / (hi - lo), 0, 1));

export function dateContext(iso) {
  const d = parseIso(iso);
  return { iso, day: dayIndex(iso), doy: dayOfYear(iso), year: d.getUTCFullYear() };
}

/**
 * Parameters of the analytic vertical structure at one column.
 * eddies=false returns the daily climatology for the same day of year.
 */
export function columnParams(lat, lon, ctx, eddies) {
  const { doy, day, year } = ctx;
  const phase = (TWO_PI * (doy - 135)) / DAYS_PER_YEAR;
  const seas = Math.cos(phase);
  const monsoon = gaussian(doy, 215, 45);
  const winter = clamp(Math.cos((TWO_PI * (doy - 15)) / DAYS_PER_YEAR), 0, 1);
  const bayW = bump(lon, 79, 83) * (1 - bump(lon, 99, 103)) * (1 - bump(lat, 23, 26));

  let sst = 29.0 + 1.2 * seas - Math.max(0, lat - 12) * 0.12 * (1 - seas) * 0.9;
  sst -= 3.4 * monsoon * (gaussian(lat, 18, 5) * gaussian(lon, 58, 4) + 0.8 * gaussian(lat, 8, 4) * gaussian(lon, 52, 3));
  sst -= 1.2 * monsoon * bayW * gaussian(lat, 17, 6);

  let d20 = 125 - 2.8 * Math.max(0, lat - 14) - 28 * gaussian(lat, 8.5, 2.5) * gaussian(lon, 81.5, 3);
  d20 -= 52 * monsoon * gaussian(lat, 18, 5) * gaussian(lon, 58, 5);
  d20 += 14 * gaussian(lat, 12, 4) * gaussian(lon, 66, 6);

  let mld = 32 + 26 * winter * clamp((lat - 12) / 10, 0, 1) - 15 * bayW * monsoon;
  mld += 6 * fbm3(lon / 4, lat / 4, doy / 40, SEED_MLD);

  let eddyMag = 0;
  if (eddies) {
    const n1 = fbm3(lon / EDDY_SCALE_DEG, lat / EDDY_SCALE_DEG, day / EDDY_SCALE_DAYS, SEED_THERMO);
    const n2 = fbm3(lon / EDDY_SCALE_DEG, lat / EDDY_SCALE_DEG, day / EDDY_SCALE_DAYS, SEED_SST);
    const yearBias = 0.55 * fbm3(year * 1.7, 0.5, 0.5, SEED_YEAR);
    const preMonsoonBay = bayW * gaussian(doy, 135, 25);
    eddyMag = Math.abs(n1);
    d20 += EDDY_DISPLACEMENT_M * n1 + 12 * preMonsoonBay + 9 * yearBias;
    sst += 0.45 * n2 + 0.25 * n1 + yearBias * 0.6 + 0.35 * preMonsoonBay;
    if (year === 2019) {
      const iod = gaussian(doy, 285, 50);
      d20 += iod * 20 * ((75 - lon) / 30);
      sst += iod * 0.7 * ((75 - lon) / 30);
    }
  }
  sst = clamp(sst, 19, 32.6);
  d20 = clamp(d20, THERMOCLINE_FLOOR, THERMOCLINE_CEIL);
  mld = clamp(mld * 0.75, 6, Math.max(8, d20 - 15));

  const inv = winter * bayW * clamp((lat - 16) / 5, 0, 1);
  const tb = Math.min(20, sst - 1);
  const decay = (1000 - d20) / DECAY_E_FOLDS;
  return { sst, mld, d20, tb, decay, inv, eddyMag };
}

export function tempAt(p, z) {
  let t;
  if (z <= p.mld) {
    t = p.sst;
  } else if (z <= p.d20) {
    const u = (z - p.mld) / (p.d20 - p.mld);
    t = p.sst - (p.sst - p.tb) * smooth(u);
  } else {
    t = DEEP_TEMP + (p.tb - DEEP_TEMP) * Math.exp(-(z - p.d20) / p.decay);
  }
  if (p.inv > 0) {
    const d = (z - INVERSION_DEPTH) / INVERSION_WIDTH;
    t += INVERSION_AMP * p.inv * Math.exp(-d * d);
  }
  return t;
}

export function profileAt(lat, lon, ctx, eddies = true) {
  const p = columnParams(lat, lon, ctx, eddies);
  const out = new Float32Array(DEPTHS.length);
  for (let k = 0; k < DEPTHS.length; k += 1) out[k] = tempAt(p, DEPTHS[k]);
  return { params: p, temps: out };
}

export function seedFor(...parts) {
  return hashString(parts.join('|'));
}
