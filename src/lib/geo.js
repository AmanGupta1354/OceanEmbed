import { DOMAIN, GRID_ROWS, GRID_COLS, GRID_SIZE } from './constants.js';
import coastline from '../data/coastline.json';

let landMask = null;
let coastDist = null;

export const rowToLat = (row) => DOMAIN.latMax - (row + 0.5) * DOMAIN.res;
export const colToLon = (col) => DOMAIN.lonMin + (col + 0.5) * DOMAIN.res;
export const latToRow = (lat) => Math.floor((DOMAIN.latMax - lat) / DOMAIN.res);
export const lonToCol = (lon) => Math.floor((lon - DOMAIN.lonMin) / DOMAIN.res);
export const inDomain = (lat, lon) =>
  lat >= DOMAIN.latMin && lat <= DOMAIN.latMax && lon >= DOMAIN.lonMin && lon <= DOMAIN.lonMax;

export function cellIndex(lat, lon) {
  const row = Math.min(GRID_ROWS - 1, Math.max(0, latToRow(lat)));
  const col = Math.min(GRID_COLS - 1, Math.max(0, lonToCol(lon)));
  return row * GRID_COLS + col;
}

export function getCoastline() {
  return coastline;
}

function buildLandMask() {
  const mask = new Uint8Array(GRID_SIZE);
  coastline.features.forEach((f) => {
    f.geometry.coordinates.forEach((poly) => {
      for (let r = 0; r < GRID_ROWS; r += 1) {
        const lat = rowToLat(r);
        const xs = [];
        poly.forEach((ring) => {
          for (let j = 0; j < ring.length - 1; j += 1) {
            const [x0, y0] = ring[j];
            const [x1, y1] = ring[j + 1];
            if ((y0 <= lat && y1 > lat) || (y1 <= lat && y0 > lat)) xs.push(x0 + ((lat - y0) / (y1 - y0)) * (x1 - x0));
          }
        });
        xs.sort((p, q) => p - q);
        for (let n = 0; n + 1 < xs.length; n += 2) {
          const c0 = Math.max(0, Math.ceil((xs[n] - DOMAIN.lonMin) / DOMAIN.res - 0.5));
          const c1 = Math.min(GRID_COLS - 1, Math.floor((xs[n + 1] - DOMAIN.lonMin) / DOMAIN.res - 0.5));
          for (let c = c0; c <= c1; c += 1) mask[r * GRID_COLS + c] = 1;
        }
      }
    });
  });
  return mask;
}

/** 1 = land, 0 = ocean. */
export function getLandMask() {
  if (!landMask) landMask = buildLandMask();
  return landMask;
}

/** Distance to nearest land cell in degrees (two-pass chamfer). */
export function getCoastDistance() {
  if (coastDist) return coastDist;
  const mask = getLandMask();
  const d = new Float32Array(GRID_SIZE);
  const big = 1e6;
  const diag = Math.SQRT2;
  for (let i = 0; i < GRID_SIZE; i += 1) d[i] = mask[i] ? 0 : big;
  const at = (r, c) => (r < 0 || c < 0 || r >= GRID_ROWS || c >= GRID_COLS ? big : d[r * GRID_COLS + c]);
  for (let r = 0; r < GRID_ROWS; r += 1) {
    for (let c = 0; c < GRID_COLS; c += 1) {
      const i = r * GRID_COLS + c;
      d[i] = Math.min(d[i], at(r - 1, c) + 1, at(r, c - 1) + 1, at(r - 1, c - 1) + diag, at(r - 1, c + 1) + diag);
    }
  }
  for (let r = GRID_ROWS - 1; r >= 0; r -= 1) {
    for (let c = GRID_COLS - 1; c >= 0; c -= 1) {
      const i = r * GRID_COLS + c;
      d[i] = Math.min(d[i], at(r + 1, c) + 1, at(r, c + 1) + 1, at(r + 1, c + 1) + diag, at(r + 1, c - 1) + diag);
    }
  }
  for (let i = 0; i < GRID_SIZE; i += 1) d[i] = Math.min(d[i], 99) * DOMAIN.res;
  coastDist = d;
  return d;
}

export function haversineKm(lat1, lon1, lat2, lon2) {
  const rad = Math.PI / 180;
  const dLat = (lat2 - lat1) * rad;
  const dLon = (lon2 - lon1) * rad;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin(dLon / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(a));
}

export function regionName(lat, lon) {
  if (lon > 94 && lat > 5 && lat < 16 && lon < 99) return 'Andaman Sea';
  if (lat < 10.5 && lon >= 76 && lon < 82) return 'Gulf of Mannar and Sri Lanka';
  if (lon >= 80 && lat >= 5 && lat < 23 && lon < 100) return lat > 15 ? 'Northern Bay of Bengal' : 'Southern Bay of Bengal';
  if (lon < 78 && lat > 5 && lat < 26 && lon > 45) {
    if (lat > 20 && lon < 62) return 'Gulf of Oman';
    return lat > 15 ? 'Northern Arabian Sea' : 'Southern Arabian Sea';
  }
  if (lat < 8) return 'Equatorial Indian Ocean';
  return 'North Indian Ocean';
}

export const mercY = (lat) => Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360));
export const invMercY = (y) => ((2 * Math.atan(Math.exp(y)) - Math.PI / 2) * 180) / Math.PI;

export const DOMAIN_ASPECT = (((DOMAIN.lonMax - DOMAIN.lonMin) * Math.PI) / 180) / (mercY(DOMAIN.latMax) - mercY(DOMAIN.latMin));
