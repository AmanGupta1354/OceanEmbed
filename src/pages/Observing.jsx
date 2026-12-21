import { CartesianGrid, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Panel } from '../components/dashboard/Panel.jsx';
import { Workspace } from '../components/dashboard/Workspace.jsx';
import { Skeleton } from '../components/Skeleton.jsx';
import { getTargets } from '../data/products.js';
import { useDashboard } from '../hooks/dashboardContext.js';
import { useAsync } from '../hooks/useAsync.js';
import { useSkill } from '../hooks/useSkill.js';
import { fmt, fmtLat, fmtLon } from '../lib/formatters.js';

const TICK = { fill: '#9DB6CB', fontSize: 12, fontFamily: 'IBM Plex Mono' };
const TIP = { background: '#071E33', border: '1px solid #1D4468', borderRadius: 4, fontSize: 12 };
const X_TICKS = [0, 100, 300, 1000];

function Targets({ date, mode }) {
  const { data } = useAsync(`targets|${date}|${mode}`, () => getTargets(date, mode));
  const { setPoint } = useDashboard();
  return (
    <Panel titleId="targets-title" title="Observation targets" aside={'ranked by σ × importance'}>
      {data ? (
        <table className="w-full border-collapse text-sm">
          <caption className="sr-only">Cells ranked by uncertainty times importance</caption>
          <thead>
            <tr className="border-b border-line text-left text-xs text-ink-muted">
              <th scope="col" className="py-px font-normal">#</th>
              <th scope="col" className="py-px font-normal">Location</th>
              <th scope="col" className="py-px text-right font-normal">&sigma; 100 m</th>
              <th scope="col" className="py-px text-right font-normal">Score</th>
            </tr>
          </thead>
          <tbody>
            {data.map((t) => (
              <tr key={t.id} className="border-b border-line align-top">
                <td className="num py-px pr-1 text-ink-muted">{t.rank}</td>
                <td className="py-px">
                  <button type="button" className="text-left hover:text-blue-300" aria-label={`Select target ${t.rank}, ${t.region}`} onClick={() => setPoint({ lat: t.lat, lon: t.lon })}>
                    <span className="block text-ink">{t.region}</span>
                    <span className="num block text-xs text-ink-muted">{fmtLat(t.lat)} {fmtLon(t.lon)} &middot; {t.category}</span>
                  </button>
                </td>
                <td className="num py-px text-right text-ink">{fmt(t.sigma, 2)}</td>
                <td className="num py-px text-right text-ink">{fmt(t.score, 2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <Skeleton className="h-[240px] w-full" label="Loading targets" />
      )}
    </Panel>
  );
}

function Calibration({ date }) {
  const { data } = useSkill(date);
  return (
    <Panel titleId="calib-title" title={'σ calibration'} aside="spread / error by depth">
      {data ? (
        <div className="h-[152px]" role="img" aria-label="Spread to error ratio by depth, one is perfectly calibrated">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data.byDepth} margin={{ top: 8, right: 12, bottom: 16, left: 0 }}>
              <CartesianGrid stroke="#1D4468" />
              <XAxis type="number" dataKey="depth" scale="sqrt" domain={[0, 1000]} ticks={X_TICKS} tick={TICK} stroke="#1D4468" label={{ value: 'Depth (m)', position: 'insideBottom', offset: -8, fill: '#9DB6CB', fontSize: 12 }} />
              <YAxis domain={[0.7, 1.3]} ticks={[0.8, 1, 1.2]} tick={TICK} stroke="#1D4468" width={36} />
              <Tooltip contentStyle={TIP} formatter={(v) => [Number(v).toFixed(2), 'Spread / error']} labelFormatter={(l) => `${l} m`} />
              <ReferenceLine y={1} stroke="#3FA796" strokeDasharray="4 3" />
              <Line type="monotone" dataKey="spreadSkill" stroke="#86BDE6" strokeWidth={2} dot={{ r: 2.5, fill: '#86BDE6' }} isAnimationActive={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <Skeleton className="h-[152px] w-full" label="Loading calibration" />
      )}
    </Panel>
  );
}

export default function Observing() {
  const { date, mode } = useDashboard();
  return (
    <Workspace overlays={['argo', 'targets', 'sigma', 'regimes']} tabNote="Switch to Fusion to see uncertainty contract around Argo profiles.">
      {() => (
        <>
          <Targets date={date} mode={mode} />
          <Calibration date={date} />
        </>
      )}
    </Workspace>
  );
}
