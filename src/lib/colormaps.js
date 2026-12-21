export const TEMP_STOPS = ['#0B2F5B', '#2878B5', '#6EC6D9', '#EAF4EA', '#F2C14E', '#E8833A', '#B83A24'];
export const SIGMA_STOPS = ['#071E33', '#123F68', '#1B5E96', '#2878B5', '#4F9AD4', '#86BDE6', '#DCEBF7'];
export const SEQ_HEAT_STOPS = ['#EAF4EA', '#F2C14E', '#E8833A', '#B83A24'];
export const REGIME_COLORS = ['#86BDE6', '#2878B5', '#3FA796', '#F2C14E', '#C9602A'];

const hexToRgb = (hex) => {
  const v = parseInt(hex.slice(1), 16);
  return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
};

export function buildLut(stops, size = 256) {
  const rgb = stops.map(hexToRgb);
  const lut = new Uint8ClampedArray(size * 3);
  for (let i = 0; i < size; i += 1) {
    const t = (i / (size - 1)) * (rgb.length - 1);
    const k = Math.min(rgb.length - 2, Math.floor(t));
    const f = t - k;
    for (let j = 0; j < 3; j += 1) lut[i * 3 + j] = rgb[k][j] + (rgb[k + 1][j] - rgb[k][j]) * f;
  }
  return lut;
}

const LUTS = {};
export function getLut(name) {
  if (!LUTS[name]) {
    const stops = { temp: TEMP_STOPS, sigma: SIGMA_STOPS, heat: SEQ_HEAT_STOPS }[name] || TEMP_STOPS;
    LUTS[name] = buildLut(stops);
  }
  return LUTS[name];
}

export function colormapForLayer(layerId) {
  if (layerId === 'sigma') return 'sigma';
  if (layerId === 'heatwave' || layerId === 'tchp') return 'heat';
  return 'temp';
}

export function cssGradient(name) {
  const stops = { temp: TEMP_STOPS, sigma: SIGMA_STOPS, heat: SEQ_HEAT_STOPS }[name] || TEMP_STOPS;
  return `linear-gradient(to top, ${stops.join(', ')})`;
}
