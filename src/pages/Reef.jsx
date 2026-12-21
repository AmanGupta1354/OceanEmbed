import { CartesianGrid, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Panel } from '../components/dashboard/Panel.jsx';
import { Workspace } from '../components/dashboard/Workspace.jsx';
import { Skeleton } from '../components/Skeleton.jsx';
import { getReefSeries, getSites } from '../data/products.js';
import { useDashboard } from '../hooks/dashboardContext.js';
import { useAsync } from '../hooks/useAsync.js';
import { HEATWAVE_DAYS, REEF_SITES } from '../lib/constants.js';
import { fmt, fmtShortDate } from '../lib/formatters.js';

const TICK = { fill: '#9DB6CB', fontSize: 12, fontFamily: 'IBM Plex Mono' };
const TIP = { background: '#071E33', border: '1px solid #1D4468', borderRadius: 4, fontSize: 12 };

function Series({ date, point }) {
  const { data } = useAsync(`reefseries|${date}|${point.lat.toFixed(2)}|${point.lon.toFixed(2)}`, () => getReefSeries(date, point.lat, point.lon));
  return (
    <Panel titleId="reef-series-title" title="10 m anomaly, last 30 days" aside={'°C vs climatology'}>
      {data ? (
        <div className="h-[152px]" role="img" aria-label="Thirty-day 10 m temperature anomaly against the climatological 90th percentile">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 8, right: 12, bottom: 8, left: 0 }}>
              <CartesianGrid stroke="#1D4468" />
              <XAxis dataKey="date" tick={TICK} stroke="#1D4468" tickFormatter={fmtShortDate} interval={6} />
              <YAxis tick={TICK} stroke="#1D4468" width={36} tickFormatter={(v) => v.toFixed(1)} />
              <Tooltip contentStyle={TIP} formatter={(v, n) => [`${Number(v).toFixed(2)} °C`, n]} />
              <ReferenceLine y={data[0].threshold} stroke="#E8833A" strokeDasharray="4 3" label={{ value: 'P90', position: 'right', fill: '#E8833A', fontSize: 12 }} />
              <ReferenceLine y={0} stroke="#1D4468" />
              <Line type="monotone" dataKey="anomaly" name="Anomaly" stroke="#86BDE6" strokeWidth={2} dot={false} isAnimationActive={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <Skeleton className="h-[152px] w-full" label="Loading anomaly series" />
      )}
    </Panel>
  );
}

function Sites({ date, mode }) {
  const { data } = useAsync(`reefsites|${date}|${mode}`, () => getSites(date, REEF_SITES, mode));
  const { setPoint } = useDashboard();
  return (
    <Panel titleId="reef-sites-title" title="Reef regions" aside={`Flag: > P90 for ${HEATWAVE_DAYS} d`}>
      {data ? (
        <table className="w-full border-collapse text-sm">
          <caption className="sr-only">Subsurface heat stress at reef regions, 5 to 30 metres</caption>
          <thead>
            <tr className="border-b border-line text-left text-xs text-ink-muted">
              <th scope="col" className="py-px font-normal">Region</th>
              <th scope="col" className="py-px text-right font-normal">5&ndash;30 m, &deg;C</th>
              <th scope="col" className="py-px text-right font-normal">Days</th>
              <th scope="col" className="py-px text-right font-normal">Flag</th>
            </tr>
          </thead>
          <tbody>
            {data.map((s) => (
              <tr key={s.id} className="border-b border-line">
                <th scope="row" className="py-px text-left font-normal">
                  <button type="button" className="text-left text-ink hover:text-blue-300" aria-label={`Select ${s.name}`} onClick={() => setPoint({ lat: s.lat, lon: s.lon })}>{s.name}</button>
                </th>
                <td className="num py-px text-right text-ink">{s.stress >= 0 ? '+' : ''}{fmt(s.stress, 2)}</td>
                <td className="num py-px text-right text-ink-muted">{s.heatwaveDays}</td>
                <td className={`num py-px text-right ${s.flag ? 'text-heat-500' : 'text-ink-muted'}`}>{s.flag ? 'Active' : 'None'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <Skeleton className="h-[160px] w-full" label="Loading reef regions" />
      )}
    </Panel>
  );
}

export default function Reef() {
  const { date, mode, point } = useDashboard();
  return (
    <Workspace overlays={['argo', 'sigma']} showClimatology tabNote="Layer: consecutive days above the climatological 90th percentile.">
      {() => (
        <>
          <Sites date={date} mode={mode} />
          <Series date={date} point={point} />
        </>
      )}
    </Workspace>
  );
}
