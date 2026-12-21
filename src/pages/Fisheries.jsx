import { CartesianGrid, Legend, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Panel } from '../components/dashboard/Panel.jsx';
import { Workspace } from '../components/dashboard/Workspace.jsx';
import { Skeleton } from '../components/Skeleton.jsx';
import { getSites, getTransect } from '../data/products.js';
import { useDashboard } from '../hooks/dashboardContext.js';
import { useAsync } from '../hooks/useAsync.js';
import { FISHING_GROUNDS, TRANSECT_LAT } from '../lib/constants.js';
import { fmt } from '../lib/formatters.js';

const TICK = { fill: '#9DB6CB', fontSize: 12, fontFamily: 'IBM Plex Mono' };
const TIP = { background: '#071E33', border: '1px solid #1D4468', borderRadius: 4, fontSize: 12 };

function Transect({ date, mode, lon }) {
  const { data } = useAsync(`transect|${date}|${mode}`, () => getTransect(date, TRANSECT_LAT, mode));
  return (
    <Panel titleId="transect-title" title={`Thermocline along ${TRANSECT_LAT}°N`} aside="m">
      {data ? (
        <div className="h-[168px]" role="img" aria-label={`D20 and mixed-layer depth along ${TRANSECT_LAT} degrees north`}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 8, right: 12, bottom: 16, left: 0 }}>
              <CartesianGrid stroke="#1D4468" />
              <XAxis type="number" dataKey="lon" domain={[45, 105]} ticks={[45, 60, 75, 90, 105]} tick={TICK} stroke="#1D4468" tickFormatter={(v) => `${v}°E`} />
              <YAxis reversed tick={TICK} stroke="#1D4468" width={36} domain={[0, 'auto']} />
              <Tooltip contentStyle={TIP} formatter={(v, n) => [`${Number(v).toFixed(0)} m`, n]} labelFormatter={(l) => `${Number(l).toFixed(2)}°E`} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <ReferenceLine x={lon} stroke="#4F9AD4" strokeDasharray="2 3" />
              <Line type="monotone" dataKey="d20" name="D20" stroke="#86BDE6" strokeWidth={2} dot={false} connectNulls={false} isAnimationActive={false} />
              <Line type="monotone" dataKey="mld" name="MLD" stroke="#4F9AD4" strokeDasharray="5 4" dot={false} isAnimationActive={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <Skeleton className="h-[168px] w-full" label="Loading transect" />
      )}
    </Panel>
  );
}

function Grounds({ date, mode }) {
  const { data } = useAsync(`grounds|${date}|${mode}`, () => getSites(date, FISHING_GROUNDS, mode));
  const { setPoint } = useDashboard();
  return (
    <Panel titleId="grounds-title" title="Fishing grounds" aside="D20, MLD in m">
      {data ? (
        <table className="w-full border-collapse text-sm">
          <caption className="sr-only">Thermocline and mixed-layer depth at fishing grounds</caption>
          <thead>
            <tr className="border-b border-line text-left text-xs text-ink-muted">
              <th scope="col" className="py-px font-normal">Ground</th>
              <th scope="col" className="py-px text-right font-normal">SST</th>
              <th scope="col" className="py-px text-right font-normal">D20</th>
              <th scope="col" className="py-px text-right font-normal">MLD</th>
            </tr>
          </thead>
          <tbody>
            {data.map((g) => (
              <tr key={g.id} className="border-b border-line">
                <th scope="row" className="py-px text-left font-normal">
                  <button type="button" className="text-left text-ink hover:text-blue-300" aria-label={`Select ${g.name}`} onClick={() => setPoint({ lat: g.lat, lon: g.lon })}>{g.name}</button>
                </th>
                <td className="num py-px text-right text-ink-muted">{fmt(g.sst, 1)}</td>
                <td className="num py-px text-right text-ink">{g.d20 === null || Number.isNaN(g.d20) ? '–' : fmt(g.d20, 0)}</td>
                <td className="num py-px text-right text-ink">{fmt(g.mld, 0)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <Skeleton className="h-[160px] w-full" label="Loading fishing grounds" />
      )}
    </Panel>
  );
}

export default function Fisheries() {
  const { date, mode, point } = useDashboard();
  return (
    <Workspace overlays={['argo', 'regimes', 'sigma']} showClimatology tabNote="Regime clusters group cells by SST, D20 and MLD.">
      {() => (
        <>
          <Transect date={date} mode={mode} lon={point.lon} />
          <Grounds date={date} mode={mode} />
        </>
      )}
    </Workspace>
  );
}
