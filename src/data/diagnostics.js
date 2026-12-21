import {
  CP_SEA,
  D20_TEMP,
  J_M2_PER_KJ_CM2,
  MLD_CRITERION,
  MLD_REF_DEPTH,
  RHO_SEA,
  TCHP_REF_TEMP,
} from '../lib/constants.js';

/** Depth where temperature first falls below thr going down; null if never or already below at surface. */
export function isothermDepth(depths, temps, thr) {
  if (!(temps[0] >= thr)) return null;
  for (let k = 1; k < depths.length; k += 1) {
    if (Number.isNaN(temps[k])) return null;
    if (temps[k] < thr) {
      const f = (temps[k - 1] - thr) / (temps[k - 1] - temps[k]);
      return depths[k - 1] + f * (depths[k] - depths[k - 1]);
    }
  }
  return null;
}

export const d20Of = (depths, temps) => isothermDepth(depths, temps, D20_TEMP);
export const d26Of = (depths, temps) => isothermDepth(depths, temps, TCHP_REF_TEMP);

/** Mixed-layer depth, 0.2 C criterion relative to the 10 m temperature. */
export function mldOf(depths, temps) {
  const refIdx = depths.indexOf(MLD_REF_DEPTH);
  const ref = temps[refIdx];
  let last = MLD_REF_DEPTH;
  for (let k = refIdx + 1; k < depths.length; k += 1) {
    if (Number.isNaN(temps[k])) return last;
    if (temps[k] < ref - MLD_CRITERION) {
      const f = (ref - MLD_CRITERION - temps[k - 1]) / (temps[k] - temps[k - 1]);
      return depths[k - 1] + f * (depths[k] - depths[k - 1]);
    }
    last = depths[k];
  }
  return last;
}

/** TCHP = rho cp integral(T - 26) dz down to D26, in kJ cm-2. */
export function tchpOf(depths, temps) {
  const d26 = d26Of(depths, temps);
  if (d26 === null) return 0;
  let integral = 0;
  for (let k = 0; k < depths.length - 1; k += 1) {
    const z0 = depths[k];
    const z1 = depths[k + 1];
    if (z0 >= d26) break;
    if (z1 <= d26) {
      integral += ((temps[k] - TCHP_REF_TEMP + temps[k + 1] - TCHP_REF_TEMP) / 2) * (z1 - z0);
    } else {
      integral += ((temps[k] - TCHP_REF_TEMP) * (d26 - z0)) / 2;
    }
  }
  return (RHO_SEA * CP_SEA * integral) / J_M2_PER_KJ_CM2;
}
