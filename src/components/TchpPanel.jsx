import { Bar, BarChart, CartesianGrid, Cell, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { getTCHP } from '../data/products.js';
import { useAsync } from '../hooks/useAsync.js';
import { TCHP_INTENSIFICATION_THRESHOLD } from '../lib/constants.js';
import { fmt } from '../lib/formatters.js';
import { Panel } from './dashboard/Panel.jsx';
import { Skeleton } from './Skeleton.jsx';

const RAMP = ['#1B5E96', '#2878B5', '#2F85C0', '#4F9AD4', '#5FA6DB', '#74B2E0', '#86BDE6', '#9ACAEC'];
const TICK = { fill: '#9DB6CB', fontSize: 12, fontFamily: 'IBM Plex Mono' };

export function TchpPanel({ date, mode }) {
  const { data } = useAsync(`tchp|${date}|${mode}`, () => getTCHP(date, mode));
  return (
    <Panel
      titleId="tchp-title"
      title={'TCHP along track (kJ cm\u207b\u00b2)'}
      aside={data ? <>Current: <span className="font-semibold text-ink">{fmt(data.current, 0)}</span> kJ cm&#8315;&sup2;</> : null}
    >
      {data ? (
        <>
          <p className="mb-1 text-xs text-ink-muted">
            {data.stormName}{data.active ? '' : ', no active cyclone on this date'}.
          </p>
          <div className="h-[140px]" role="img" aria-label={`TCHP along the ${data.stormName} track for lead times 0 to 7 days`}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.series} margin={{ top: 8, right: 8, bottom: 16, left: 0 }}>
                <CartesianGrid stroke="#1D4468" vertical={false} />
                <XAxis dataKey="lead" tick={TICK} stroke="#1D4468" label={{ value: 'Lead time (days)', position: 'insideBottom', offset: -8, fill: '#9DB6CB', fontSize: 12 }} />
                <YAxis tick={TICK} stroke="#1D4468" width={36} domain={[0, 'auto']} />
                <Tooltip cursor={{ fill: '#0B2B49' }} contentStyle={{ background: '#071E33', border: '1px solid #1D4468', borderRadius: 4, fontSize: 12 }} formatter={(v) => [`${Number(v).toFixed(0)} kJ cm⁻²`, 'TCHP']} labelFormatter={(l) => `Lead ${l} d`} />
                <ReferenceLine y={TCHP_INTENSIFICATION_THRESHOLD} stroke="#E8833A" strokeDasharray="4 3" label={{ value: String(TCHP_INTENSIFICATION_THRESHOLD), position: 'right', fill: '#E8833A', fontSize: 12 }} />
                <Bar dataKey="tchp" radius={[2, 2, 0, 0]} isAnimationActive={false}>
                  {data.series.map((s, i) => <Cell key={s.lead} fill={RAMP[i % RAMP.length]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </>
      ) : (
        <Skeleton className="h-[170px] w-full" label="Loading TCHP" />
      )}
    </Panel>
  );
}
