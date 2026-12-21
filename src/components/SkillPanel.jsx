import { CartesianGrid, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { DEPTHS } from '../lib/constants.js';
import { useSkill } from '../hooks/useSkill.js';
import { Panel } from './dashboard/Panel.jsx';
import { Skeleton } from './Skeleton.jsx';

const TICK = { fill: '#9DB6CB', fontSize: 12, fontFamily: 'IBM Plex Mono' };
const X_TICKS = [0, 100, 300, 1000];

export function SkillPanel({ date, depthIndex }) {
  const { data } = useSkill(date);
  return (
    <Panel titleId="skill-title" title="Rolling skill vs Argo" aside={data ? `RMSE by depth, last ${data.windowDays} days` : null}>
      {data ? (
        <div className="h-[152px]" role="img" aria-label="Rolling RMSE against Argo by depth for OceanEmbed and climatology">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data.byDepth} margin={{ top: 8, right: 12, bottom: 16, left: 0 }}>
              <CartesianGrid stroke="#1D4468" />
              <XAxis type="number" dataKey="depth" scale="sqrt" domain={[0, 1000]} ticks={X_TICKS} tick={TICK} stroke="#1D4468" label={{ value: 'Depth (m)', position: 'insideBottom', offset: -8, fill: '#9DB6CB', fontSize: 12 }} />
              <YAxis tick={TICK} stroke="#1D4468" width={36} domain={[0, 2.2]} ticks={[0, 0.5, 1, 1.5, 2]} label={{ value: '°C', angle: -90, position: 'insideLeft', fill: '#9DB6CB', fontSize: 12 }} />
              <Tooltip contentStyle={{ background: '#071E33', border: '1px solid #1D4468', borderRadius: 4, fontSize: 12 }} formatter={(v, n) => [`${Number(v).toFixed(2)} °C`, n]} labelFormatter={(l) => `${l} m`} />
              <ReferenceLine x={DEPTHS[depthIndex]} stroke="#4F9AD4" strokeDasharray="2 3" />
              <Line type="monotone" dataKey="clim" name="Climatology" stroke="#9DB6CB" strokeDasharray="5 4" dot={false} isAnimationActive={false} />
              <Line type="monotone" dataKey="rmse" name="OceanEmbed" stroke="#86BDE6" strokeWidth={2} dot={{ r: 2.5, fill: '#86BDE6' }} isAnimationActive={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <Skeleton className="h-[152px] w-full" label="Loading skill" />
      )}
    </Panel>
  );
}
