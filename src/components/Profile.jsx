import { useState } from 'react';
import { DEPTHS } from '../lib/constants.js';
import { fmt, fmtLat, fmtLon } from '../lib/formatters.js';
import { Skeleton } from './Skeleton.jsx';

const W = 400;
const H = 212;
const PAD = { l: 48, r: 12, t: 8, b: 40 };
const T_MIN = 0;
const T_MAX = 34;
const DEPTH_TICKS = [0, 100, 300, 1000];
const T_TICKS = [0, 5, 10, 15, 20, 25, 30];
const AXIS = '#9DB6CB';

const sx = (t) => PAD.l + ((t - T_MIN) / (T_MAX - T_MIN)) * (W - PAD.l - PAD.r);
const sy = (d) => PAD.t + (Math.sqrt(d) / Math.sqrt(DEPTHS[DEPTHS.length - 1])) * (H - PAD.t - PAD.b);

export function Profile({ profile, loading, showClimatology = false }) {
  const [hover, setHover] = useState(null);
  if (loading || !profile) return <Skeleton className="h-[212px] w-full" label="Loading profile" />;
  if (!profile.ocean) {
    return <p className="flex h-[212px] items-center justify-center text-sm text-ink-muted">Selected cell is land. Choose an ocean location.</p>;
  }
  const lv = profile.levels.filter((l) => l.t !== null);
  const line = lv.map((l, i) => `${i ? 'L' : 'M'}${sx(l.t).toFixed(1)} ${sy(l.depth).toFixed(1)}`).join(' ');
  const clim = lv.filter((l) => l.clim !== null).map((l, i) => `${i ? 'L' : 'M'}${sx(l.clim).toFixed(1)} ${sy(l.depth).toFixed(1)}`).join(' ');
  const area = `M${lv.map((l) => `${sx(l.t + l.sigma).toFixed(1)} ${sy(l.depth).toFixed(1)}`).join(' L')} L${lv.map((l) => `${sx(l.t - l.sigma).toFixed(1)} ${sy(l.depth).toFixed(1)}`).reverse().join(' L')} Z`;
  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    const y = ((e.clientY - r.top) / r.height) * H;
    let best = null;
    lv.forEach((l) => {
      const dist = Math.abs(sy(l.depth) - y);
      if (!best || dist < best.dist) best = { l, dist };
    });
    setHover(best.l);
  };
  const shown = hover || lv[0];
  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Temperature profile at ${fmtLat(profile.lat)} ${fmtLon(profile.lon)} with one-sigma band`} className="block h-auto w-full" onMouseMove={onMove} onMouseLeave={() => setHover(null)}>
        {DEPTH_TICKS.map((d) => (
          <g key={d}>
            <line x1={PAD.l} x2={W - PAD.r} y1={sy(d)} y2={sy(d)} stroke="#1D4468" />
            <text x={PAD.l - 6} y={sy(d) + 4} textAnchor="end" fill={AXIS} fontSize="12" fontFamily="IBM Plex Mono">{d}</text>
          </g>
        ))}
        {T_TICKS.map((t) => (
          <g key={t}>
            <line x1={sx(t)} x2={sx(t)} y1={PAD.t} y2={H - PAD.b} stroke="#1D4468" strokeOpacity="0.5" />
            <text x={sx(t)} y={H - PAD.b + 16} textAnchor="middle" fill={AXIS} fontSize="12" fontFamily="IBM Plex Mono">{t}</text>
          </g>
        ))}
        <text x={(W + PAD.l) / 2} y={H - 4} textAnchor="middle" fill={AXIS} fontSize="12" fontFamily="IBM Plex Sans">Temperature (&#176;C)</text>
        <text transform={`rotate(-90 10 ${H / 2})`} x="10" y={H / 2} textAnchor="middle" fill={AXIS} fontSize="12" fontFamily="IBM Plex Sans">Depth (m)</text>
        <path d={area} fill="#4F9AD4" fillOpacity="0.3" />
        {showClimatology && <path d={clim} fill="none" stroke="#9DB6CB" strokeDasharray="4 3" strokeWidth="1" />}
        <path d={line} fill="none" stroke="#86BDE6" strokeWidth="2" />
        {profile.argo && profile.argo.levels.map((o) => <circle key={o.depth} cx={sx(o.t)} cy={sy(o.depth)} r="3.5" fill="#E8833A" stroke="#04121F" />)}
        {hover && <line x1={PAD.l} x2={W - PAD.r} y1={sy(hover.depth)} y2={sy(hover.depth)} stroke="#E8F1F8" strokeOpacity="0.5" />}
        {hover && <circle cx={sx(hover.t)} cy={sy(hover.depth)} r="4" fill="#E8F1F8" />}
      </svg>
      <p className="num mt-1 text-xs text-ink-muted" aria-live="polite">
        {shown.depth} m: <span className="text-ink">{fmt(shown.t, 2)} &deg;C</span> &plusmn; {fmt(shown.sigma, 2)} &deg;C
        {shown.clim !== null && <> &middot; climatology {fmt(shown.clim, 2)} &deg;C</>}
      </p>
      <ul className="m-0 mt-1 flex list-none flex-wrap gap-x-2 gap-y-px p-0 text-xs text-ink-muted">
        <li className="flex items-center gap-1"><svg width="20" height="8" aria-hidden="true"><line x1="0" x2="20" y1="4" y2="4" stroke="#86BDE6" strokeWidth="2" /></svg>Model (&mu;)</li>
        <li className="flex items-center gap-1"><svg width="20" height="8" aria-hidden="true"><rect width="20" height="8" fill="#4F9AD4" fillOpacity="0.4" /></svg>&plusmn;1 &sigma;</li>
        {profile.argo && <li className="flex items-center gap-1"><svg width="8" height="8" aria-hidden="true"><circle cx="4" cy="4" r="3.5" fill="#E8833A" /></svg>Nearest Argo, {Math.round(profile.argo.km)} km</li>}
      </ul>
    </div>
  );
}
