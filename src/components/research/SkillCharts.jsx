import { Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, ReferenceLine, ResponsiveContainer, Scatter, ScatterChart, Tooltip, XAxis, YAxis, ZAxis } from 'recharts';
import { LIGHT } from '../../lib/lightChart.js';
import { THERMOCLINE_LEVELS } from '../../lib/constants.js';
import { Skeleton } from '../Skeleton.jsx';

const DEPTH_TICKS = [0, 100, 300, 1000];
const mean = (rows, key) => rows.reduce((s, r) => s + r[key], 0) / rows.length;

function Frame({ data, height = 260, label, children }) {
  if (!data) return <Skeleton className="w-full" label="Loading chart" style={{ height }} />;
  return (
    <div style={{ height }} role="img" aria-label={label}>
      <ResponsiveContainer width="100%" height="100%">{children}</ResponsiveContainer>
    </div>
  );
}

export function BaselinesChart({ skill }) {
  const band = skill ? skill.byDepth.slice(THERMOCLINE_LEVELS[0], THERMOCLINE_LEVELS[1] + 1) : null;
  const rows = band
    ? [
        { name: 'Climatology', v: mean(band, 'clim'), c: LIGHT.clim },
        { name: 'Linear regression', v: mean(band, 'linear'), c: '#86BDE6' },
        { name: 'Gradient-boosted trees', v: mean(band, 'gbt'), c: '#4F9AD4' },
        { name: 'ARMOR3D', v: mean(band, 'armor'), c: '#2878B5' },
        { name: 'OceanEmbed', v: mean(band, 'rmse'), c: LIGHT.model },
      ]
    : null;
  return (
    <Frame data={rows} label="Thermocline RMSE of OceanEmbed against baselines" height={250}>
      <BarChart data={rows || []} layout="vertical" margin={{ top: 8, right: 32, bottom: 20, left: 24 }}>
        <CartesianGrid stroke={LIGHT.grid} horizontal={false} />
        <XAxis type="number" domain={[0, 2.2]} tick={LIGHT.tick} stroke={LIGHT.axis} label={{ value: 'RMSE, 50–300 m (°C)', position: 'insideBottom', offset: -10, ...LIGHT.label }} />
        <YAxis type="category" dataKey="name" width={150} tick={{ ...LIGHT.tick, fontFamily: 'IBM Plex Sans' }} stroke={LIGHT.axis} />
        <Tooltip contentStyle={LIGHT.tip} formatter={(v) => [`${Number(v).toFixed(2)} °C`, 'RMSE']} />
        <Bar dataKey="v" isAnimationActive={false} label={{ position: 'right', fill: LIGHT.text, fontSize: 12, fontFamily: 'IBM Plex Mono', formatter: (v) => v.toFixed(2) }}>
          {(rows || []).map((r) => <Cell key={r.name} fill={r.c} />)}
        </Bar>
      </BarChart>
    </Frame>
  );
}

export function CeilingChart({ skill }) {
  return (
    <Frame data={skill} label="RMSE by depth for OceanEmbed, climatology and the GLORYS versus gridded Argo ceiling" height={280}>
      <LineChart data={skill ? skill.byDepth : []} margin={{ top: 8, right: 16, bottom: 24, left: 8 }}>
        <CartesianGrid stroke={LIGHT.grid} />
        <XAxis type="number" dataKey="depth" scale="sqrt" domain={[0, 1000]} ticks={DEPTH_TICKS} tick={LIGHT.tick} stroke={LIGHT.axis} label={{ value: 'Depth (m)', position: 'insideBottom', offset: -12, ...LIGHT.label }} />
        <YAxis domain={[0, 2.2]} tick={LIGHT.tick} stroke={LIGHT.axis} width={52} label={{ value: 'RMSE (°C)', angle: -90, position: 'insideLeft', ...LIGHT.label }} />
        <Tooltip contentStyle={LIGHT.tip} formatter={(v, n) => [`${Number(v).toFixed(2)} °C`, n]} labelFormatter={(l) => `${l} m`} />
        <Legend verticalAlign="top" height={28} wrapperStyle={{ fontSize: 12 }} />
        <Line type="monotone" dataKey="clim" name="Climatology" stroke={LIGHT.clim} strokeDasharray="5 4" dot={false} isAnimationActive={false} />
        <Line type="monotone" dataKey="rmse" name="OceanEmbed vs Argo" stroke={LIGHT.model} strokeWidth={2} dot={{ r: 2.5 }} isAnimationActive={false} />
        <Line type="monotone" dataKey="ceiling" name="Ceiling: GLORYS vs gridded Argo" stroke={LIGHT.ceiling} strokeWidth={2} dot={false} isAnimationActive={false} />
      </LineChart>
    </Frame>
  );
}

export function ReliabilityChart({ skill }) {
  const data = skill ? [{ nominal: 0, observed: 0 }, ...skill.reliability, { nominal: 1, observed: 1 }] : null;
  return (
    <Frame data={data} label="Reliability diagram: observed coverage against nominal probability" height={280}>
      <LineChart data={data || []} margin={{ top: 8, right: 16, bottom: 24, left: 8 }}>
        <CartesianGrid stroke={LIGHT.grid} />
        <XAxis type="number" dataKey="nominal" domain={[0, 1]} ticks={[0, 0.25, 0.5, 0.75, 1]} tick={LIGHT.tick} stroke={LIGHT.axis} label={{ value: 'Nominal central interval probability', position: 'insideBottom', offset: -12, ...LIGHT.label }} />
        <YAxis type="number" domain={[0, 1]} ticks={[0, 0.25, 0.5, 0.75, 1]} tick={LIGHT.tick} stroke={LIGHT.axis} width={52} label={{ value: 'Observed coverage', angle: -90, position: 'insideLeft', ...LIGHT.label }} />
        <Tooltip contentStyle={LIGHT.tip} formatter={(v) => Number(v).toFixed(3)} />
        <ReferenceLine segment={[{ x: 0, y: 0 }, { x: 1, y: 1 }]} stroke={LIGHT.ceiling} strokeDasharray="5 4" />
        <Line type="monotone" dataKey="observed" name="Observed" stroke={LIGHT.model} strokeWidth={2} dot={{ r: 3 }} isAnimationActive={false} />
      </LineChart>
    </Frame>
  );
}

export function SkillDecayChart({ skill }) {
  const data = skill ? skill.byDepth.map((r) => ({ depth: String(r.depth), score: 1 - r.rmse / r.clim })) : null;
  return (
    <Frame data={data} label="Skill relative to climatology by depth" height={260}>
      <BarChart data={data || []} margin={{ top: 8, right: 16, bottom: 24, left: 8 }}>
        <CartesianGrid stroke={LIGHT.grid} vertical={false} />
        <XAxis dataKey="depth" tick={LIGHT.tick} stroke={LIGHT.axis} label={{ value: 'Depth (m)', position: 'insideBottom', offset: -12, ...LIGHT.label }} />
        <YAxis domain={[0, 1]} tick={LIGHT.tick} stroke={LIGHT.axis} width={52} label={{ value: '1 − RMSE / RMSE_clim', angle: -90, position: 'insideLeft', ...LIGHT.label }} />
        <Tooltip contentStyle={LIGHT.tip} formatter={(v) => [Number(v).toFixed(2), 'Skill score']} labelFormatter={(l) => `${l} m`} />
        <Bar dataKey="score" fill={LIGHT.model} radius={[2, 2, 0, 0]} isAnimationActive={false} />
      </BarChart>
    </Frame>
  );
}

export function SpreadChart({ skill }) {
  const data = skill ? skill.byDepth.map((r) => ({ err: r.rmse, spread: r.sigmaMean, depth: r.depth })) : null;
  return (
    <Frame data={data} label="Mean predicted sigma against RMSE at each depth" height={240}>
      <ScatterChart margin={{ top: 8, right: 16, bottom: 24, left: 8 }}>
        <CartesianGrid stroke={LIGHT.grid} />
        <XAxis type="number" dataKey="err" name="RMSE" domain={[0, 1.2]} tick={LIGHT.tick} stroke={LIGHT.axis} label={{ value: 'RMSE (°C)', position: 'insideBottom', offset: -12, ...LIGHT.label }} />
        <YAxis type="number" dataKey="spread" name="Mean σ" domain={[0, 1.2]} tick={LIGHT.tick} stroke={LIGHT.axis} width={52} label={{ value: 'Mean σ (°C)', angle: -90, position: 'insideLeft', ...LIGHT.label }} />
        <ZAxis range={[40, 40]} />
        <Tooltip contentStyle={LIGHT.tip} cursor={{ strokeDasharray: '3 3' }} formatter={(v) => Number(v).toFixed(2)} />
        <ReferenceLine segment={[{ x: 0, y: 0 }, { x: 1.2, y: 1.2 }]} stroke={LIGHT.ceiling} strokeDasharray="5 4" />
        <Scatter data={data || []} fill={LIGHT.model} isAnimationActive={false} />
      </ScatterChart>
    </Frame>
  );
}
