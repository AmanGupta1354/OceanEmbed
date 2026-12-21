import { DOMAIN, FIELD_IMAGE_HEIGHT, FIELD_IMAGE_WIDTH, GRID_COLS, GRID_ROWS } from './constants.js';
import { getLut, REGIME_COLORS } from './colormaps.js';
import { invMercY, mercY } from './geo.js';

const hexToRgb = (hex) => {
  const v = parseInt(hex.slice(1), 16);
  return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
};

/**
 * Renders a 100 x 240 field into a Web Mercator aligned canvas and returns a data URL.
 * Values are interpolated bilinearly; land (NaN) stays transparent.
 */
export function renderFieldImage(values, { colormap, range, categorical = false, hideZero = false }) {
  const w = FIELD_IMAGE_WIDTH;
  const h = FIELD_IMAGE_HEIGHT;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(w, h);
  const lut = categorical ? null : getLut(colormap);
  const palette = REGIME_COLORS.map(hexToRgb);
  const yMax = mercY(DOMAIN.latMax);
  const yMin = mercY(DOMAIN.latMin);
  const span = range[1] - range[0];
  for (let y = 0; y < h; y += 1) {
    const lat = invMercY(yMax - ((y + 0.5) / h) * (yMax - yMin));
    const fr = (DOMAIN.latMax - lat) / DOMAIN.res - 0.5;
    const r0 = Math.max(0, Math.min(GRID_ROWS - 1, Math.floor(fr)));
    const r1 = Math.min(GRID_ROWS - 1, r0 + 1);
    const ty = Math.min(1, Math.max(0, fr - r0));
    for (let x = 0; x < w; x += 1) {
      const fc = ((x + 0.5) / w) * GRID_COLS - 0.5;
      const c0 = Math.max(0, Math.min(GRID_COLS - 1, Math.floor(fc)));
      const c1 = Math.min(GRID_COLS - 1, c0 + 1);
      const tx = Math.min(1, Math.max(0, fc - c0));
      const nearest = values[(ty < 0.5 ? r0 : r1) * GRID_COLS + (tx < 0.5 ? c0 : c1)];
      if (Number.isNaN(nearest) || (hideZero && nearest <= 0)) continue;
      const k = (y * w + x) * 4;
      if (categorical) {
        const rgb = palette[nearest] || palette[0];
        img.data[k] = rgb[0];
        img.data[k + 1] = rgb[1];
        img.data[k + 2] = rgb[2];
        img.data[k + 3] = 255;
        continue;
      }
      let sum = 0;
      let wsum = 0;
      const add = (r, c, wt) => {
        const v = values[r * GRID_COLS + c];
        if (!Number.isNaN(v)) {
          sum += v * wt;
          wsum += wt;
        }
      };
      add(r0, c0, (1 - tx) * (1 - ty));
      add(r0, c1, tx * (1 - ty));
      add(r1, c0, (1 - tx) * ty);
      add(r1, c1, tx * ty);
      const v = wsum > 0 ? sum / wsum : nearest;
      const t = Math.min(1, Math.max(0, (v - range[0]) / span));
      const li = Math.round(t * 255) * 3;
      img.data[k] = lut[li];
      img.data[k + 1] = lut[li + 1];
      img.data[k + 2] = lut[li + 2];
      img.data[k + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return canvas.toDataURL('image/png');
}
