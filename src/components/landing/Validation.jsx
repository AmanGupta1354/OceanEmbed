import { DEFAULT_DATE, DEPTHS } from '../../lib/constants.js';
import { getSkill } from '../../data/fields.js';
import { useAsync } from '../../hooks/useAsync.js';
import { BASELINES, EVAL_MODES, HEADLINE, METRICS } from '../../lib/content.js';
import { Skeleton } from '../Skeleton.jsx';
import { Section } from './Section.jsx';

const W = 520;
const H = 260;
const PAD = { l: 44, r: 12, t: 12, b: 40 };
const SERIES = [
  { key: 'clim', label: 'Climatology', color: '#9DB6CB', dash: '5 4' },
  { key: 'ceiling', label: 'GLORYS vs. gridded Argo', color: '#3FA796', dash: '2 3' },
  { key: 'rmse', label: 'OceanEmbed', color: '#86BDE6', dash: '' },
];

function SkillChart({ rows }) {
  const x = (i) => PAD.l + (i / (rows.length - 1)) * (W - PAD.l - PAD.r);
  const max = 2.2;
  const y = (v) => H - PAD.b - (v / max) * (H - PAD.t - PAD.b);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="RMSE by depth for OceanEmbed, climatology and the GLORYS ceiling" className="h-auto w-full">
      {[0, 0.5, 1, 1.5, 2].map((v) => (
        <g key={v}>
          <line x1={PAD.l} x2={W - PAD.r} y1={y(v)} y2={y(v)} stroke="#1D4468" />
          <text x={PAD.l - 6} y={y(v) + 4} textAnchor="end" fill="#9DB6CB" fontSize="12" fontFamily="IBM Plex Mono">{v.toFixed(1)}</text>
        </g>
      ))}
      {rows.map((r, i) => (i % 2 === 0 ? (
        <text key={r.depth} x={x(i)} y={H - 22} textAnchor="middle" fill="#9DB6CB" fontSize="12" fontFamily="IBM Plex Mono">{r.depth}</text>
      ) : null))}
      <text x={(W + PAD.l) / 2} y={H - 4} textAnchor="middle" fill="#9DB6CB" fontSize="12" fontFamily="IBM Plex Sans">Depth (m)</text>
      <text x="12" y={H / 2} fill="#9DB6CB" fontSize="12" fontFamily="IBM Plex Sans" transform={`rotate(-90 12 ${H / 2})`} textAnchor="middle">RMSE (&#176;C)</text>
      {SERIES.map((s) => (
        <path key={s.key} d={rows.map((r, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(r[s.key === 'clim' ? 'clim' : s.key]).toFixed(1)}`).join(' ')} fill="none" stroke={s.color} strokeWidth="2" strokeDasharray={s.dash} />
      ))}
    </svg>
  );
}

export function Validation() {
  const { data } = useAsync(DEFAULT_DATE, () => getSkill(DEFAULT_DATE));
  return (
    <Section id="validation" eyebrow="06 Validation" title="Depth-wise skill against observations, with the reference ceiling." >
      <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr]">
        <div className="reveal flex flex-col gap-3">
          <table className="w-full border-collapse text-left text-sm">
            <caption className="sr-only">Evaluation modes</caption>
            <thead>
              <tr className="border-b border-line text-ink-muted">
                <th scope="col" className="py-1 pr-2 font-semibold">Mode</th>
                <th scope="col" className="py-1 pr-2 font-semibold">Reference</th>
                <th scope="col" className="py-1 font-semibold">What it proves</th>
              </tr>
            </thead>
            <tbody>
              {EVAL_MODES.map(([a, b, c]) => (
                <tr key={a} className="border-b border-line align-top">
                  <th scope="row" className="py-1 pr-2 text-left font-semibold text-ink">{a}</th>
                  <td className="py-1 pr-2 text-ink-muted">{b}</td>
                  <td className="py-1 text-ink-muted">{c}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="text-sm text-ink-muted"><span className="font-semibold text-ink">Metrics. </span>{METRICS}</p>
          <p className="text-sm text-ink-muted"><span className="font-semibold text-ink">Baselines. </span>{BASELINES}</p>
          <p className="text-sm text-ink-muted">{HEADLINE}</p>
        </div>
        <figure className="reveal m-0 border border-line bg-navy-900 p-2 shadow-panel">
          <figcaption className="mb-1 text-sm text-ink">30-day rolling RMSE vs Argo by depth</figcaption>
          {data ? <SkillChart rows={data.byDepth} /> : <Skeleton className="h-[260px] w-full" label="Loading skill" />}
          <ul className="m-0 mt-1 flex list-none flex-wrap gap-2 p-0 text-xs text-ink-muted">
            {SERIES.map((s) => (
              <li key={s.key} className="flex items-center gap-1">
                <svg width="20" height="8" aria-hidden="true"><line x1="0" x2="20" y1="4" y2="4" stroke={s.color} strokeWidth="2" strokeDasharray={s.dash} /></svg>
                {s.label}
              </li>
            ))}
          </ul>
          <p className="num mt-1 text-xs text-ink-muted">{DEPTHS.length} levels, window ending {DEFAULT_DATE}</p>
        </figure>
      </div>
    </Section>
  );
}
