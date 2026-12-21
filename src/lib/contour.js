import { GRID_COLS, GRID_ROWS } from './constants.js';
import { colToLon, rowToLat } from './geo.js';

/** Marching squares on the 100 x 240 grid; returns an array of [[lat, lon], [lat, lon]] segments. */
export function contourSegments(values, level) {
  const segs = [];
  const v = (r, c) => values[r * GRID_COLS + c];
  const pt = (r0, c0, r1, c1, a, b) => {
    const f = (level - a) / (b - a);
    return [rowToLat(r0 + (r1 - r0) * f), colToLon(c0 + (c1 - c0) * f)];
  };
  for (let r = 0; r < GRID_ROWS - 1; r += 1) {
    for (let c = 0; c < GRID_COLS - 1; c += 1) {
      const a = v(r, c);
      const b = v(r, c + 1);
      const d = v(r + 1, c);
      const e = v(r + 1, c + 1);
      if (Number.isNaN(a) || Number.isNaN(b) || Number.isNaN(d) || Number.isNaN(e)) continue;
      const idx = (a >= level ? 8 : 0) | (b >= level ? 4 : 0) | (e >= level ? 2 : 0) | (d >= level ? 1 : 0);
      if (idx === 0 || idx === 15) continue;
      const top = () => pt(r, c, r, c + 1, a, b);
      const right = () => pt(r, c + 1, r + 1, c + 1, b, e);
      const bottom = () => pt(r + 1, c, r + 1, c + 1, d, e);
      const left = () => pt(r, c, r + 1, c, a, d);
      switch (idx) {
        case 1: case 14: segs.push([left(), bottom()]); break;
        case 2: case 13: segs.push([bottom(), right()]); break;
        case 3: case 12: segs.push([left(), right()]); break;
        case 4: case 11: segs.push([top(), right()]); break;
        case 6: case 9: segs.push([top(), bottom()]); break;
        case 7: case 8: segs.push([left(), top()]); break;
        case 5: segs.push([left(), top()], [bottom(), right()]); break;
        case 10: segs.push([top(), right()], [left(), bottom()]); break;
        default: break;
      }
    }
  }
  return segs;
}
