import { DEPTHS } from '../../lib/constants.js';

const W = 560;
const H = 270;
const PAD = { l: 52, r: 16, t: 12, b: 36 };
const T_MIN = 4;
const T_MAX = 32;

/** Compact profile chart: mean line with a sigma band; `band` scales sigma, `argo` toggles in-situ points. */
export function ProfileMini({ profile, band = 1, argoOpacity = 0 }) {
  const levels = profile.levels.filter((l) => l.t !== null);
  const x = (t) => PAD.l + ((t - T_MIN) / (T_MAX - T_MIN)) * (W - PAD.l - PAD.r);
  const y = (d) => PAD.t + (Math.sqrt(d) / Math.sqrt(DEPTHS[DEPTHS.length - 1])) * (H - PAD.t - PAD.b);
  const line = levels.map((l, i) => `${i ? 'L' : 'M'}${x(l.t).toFixed(1)} ${y(l.depth).toFixed(1)}`).join(' ');
  const hi = levels.map((l) => `${x(l.t + l.sigma * band).toFixed(1)} ${y(l.depth).toFixed(1)}`);
  const lo = levels.map((l) => `${x(l.t - l.sigma * band).toFixed(1)} ${y(l.depth).toFixed(1)}`).reverse();
  const area = `M${hi.join(' L')} L${lo.join(' L')} Z`;
  const ticks = [0, 100, 300, 1000];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Temperature profile with uncertainty band" className="h-full w-full">
      {ticks.map((d) => (
        <g key={d}>
          <line x1={PAD.l} x2={W - PAD.r} y1={y(d)} y2={y(d)} stroke="#1D4468" />
          <text x={PAD.l - 8} y={y(d) + 4} textAnchor="end" fill="#9DB6CB" fontSize="12" fontFamily="IBM Plex Mono">{d}</text>
        </g>
      ))}
      {[5, 10, 15, 20, 25, 30].map((t) => (
        <text key={t} x={x(t)} y={H - 18} textAnchor="middle" fill="#9DB6CB" fontSize="12" fontFamily="IBM Plex Mono">{t}</text>
      ))}
      <text x={(W + PAD.l) / 2} y={H - 2} textAnchor="middle" fill="#9DB6CB" fontSize="12" fontFamily="IBM Plex Sans">Temperature (&#176;C)</text>
      <text x="12" y={H / 2} fill="#9DB6CB" fontSize="12" fontFamily="IBM Plex Sans" transform={`rotate(-90 12 ${H / 2})`} textAnchor="middle">Depth (m)</text>
      <path d={area} fill="#4F9AD4" fillOpacity="0.28" />
      <path d={line} fill="none" stroke="#86BDE6" strokeWidth="2" />
      {profile.argo && profile.argo.levels.map((o) => (
        <circle key={o.depth} cx={x(o.t)} cy={y(o.depth)} r="3.5" fill="#E8833A" opacity={argoOpacity} />
      ))}
    </svg>
  );
}
