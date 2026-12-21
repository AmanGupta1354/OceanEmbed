import { TILE_PROBE_URL } from './constants.js';

let probe = null;

/** Resolves true when the basemap service serves tiles; false selects the bundled coastline. */
export function basemapAvailable() {
  if (!probe) {
    probe = new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve(true);
      img.onerror = () => resolve(false);
      img.src = TILE_PROBE_URL;
    });
  }
  return probe;
}
