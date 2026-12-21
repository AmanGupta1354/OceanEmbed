import { useDashboard } from '../../hooks/dashboardContext.js';
import { useSkill } from '../../hooks/useSkill.js';
import { fmt } from '../../lib/formatters.js';

function Stat({ label, value, unit }) {
  return (
    <div className="flex flex-col">
      <dt className="text-xs text-ink-muted">{label}</dt>
      <dd className="num m-0 text-sm text-ink">
        {value}
        {unit && <span className="text-ink-muted"> {unit}</span>}
      </dd>
    </div>
  );
}

export function VerificationStrip() {
  const { date } = useDashboard();
  const { data } = useSkill(date);
  if (!data) return <div className="h-8 border-t border-line bg-navy-950 p-1"><div className="skeleton h-full w-full" role="status" aria-label="Loading verification" /></div>;
  const s = data.summary;
  const driftWatch = data.drift.status === 'Watch';
  return (
    <section aria-label="Live verification" className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-line bg-navy-950 px-2 py-1">
      <h2 className="text-sm text-ink">Live verification</h2>
      <dl className="m-0 flex flex-wrap gap-x-3 gap-y-1">
        <Stat label={`${data.windowDays}-day RMSE, 0–30 m`} value={fmt(s.rmseSurface, 2)} unit={'°C'} />
        <Stat label={`${data.windowDays}-day RMSE, 50–300 m`} value={fmt(s.rmseThermocline, 2)} unit={'°C'} />
        <Stat label="Bias" value={`${s.bias >= 0 ? '+' : ''}${fmt(s.bias, 2)}`} unit={'°C'} />
        <Stat label={'σ calibration (spread/error)'} value={fmt(s.spreadSkill, 2)} />
        <div className="flex flex-col">
          <dt className="text-xs text-ink-muted">Drift status</dt>
          <dd className={`num m-0 text-sm ${driftWatch ? 'text-heat-500' : 'text-ok'}`}>{data.drift.status}</dd>
        </div>
      </dl>
      <ul className="m-0 flex list-none flex-wrap gap-1 p-0" aria-label="Input availability">
        {data.inputs.map((i) => (
          <li key={i.id} title={`${i.product}: ${i.note}`} className={`num rounded-sm border px-1 text-xs ${i.available ? 'border-line text-ink-muted' : 'border-heat-500 text-heat-500'}`}>
            {i.label} {i.available ? 'ok' : i.note.toLowerCase()}
          </li>
        ))}
      </ul>
      <p className={`num ml-auto rounded-sm border px-1 text-xs ${data.fallback ? 'border-heat-600 text-heat-500' : 'border-line text-ink-muted'}`}>
        Climatology fallback: {data.fallback ? 'active' : 'off'}
      </p>
    </section>
  );
}
