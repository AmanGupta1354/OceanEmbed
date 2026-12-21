import { DEPTHS, LAYERS, MIN_DATE, MODES } from '../../lib/constants.js';
import { todayIso } from '../../lib/formatters.js';
import { useDashboard } from '../../hooks/dashboardContext.js';
import { layerMeta } from '../../data/fields.js';
import { StatusChip } from './StatusChip.jsx';

const CONTROL = 'h-4 rounded-sm border border-line bg-navy-800 px-1 text-sm text-ink num';

function Field({ id, label, children }) {
  return (
    <div className="flex flex-col">
      <label htmlFor={id} className="mb-px text-xs text-ink-muted">{label}</label>
      {children}
    </div>
  );
}

export function TopBar() {
  const { date, setDate, depthIndex, setDepthIndex, layer, setLayer, mode, setMode } = useDashboard();
  const depthLocked = !layerMeta(layer).depthDependent;
  return (
    <div className="flex flex-wrap items-end gap-2 border-b border-line bg-navy-950 px-2 py-1" role="toolbar" aria-label="Field controls">
      <Field id="ctl-date" label="Date (UTC)">
        <input id="ctl-date" type="date" className={CONTROL} value={date} min={MIN_DATE} max={todayIso()} aria-label="Date" onChange={(e) => e.target.value && setDate(e.target.value)} />
      </Field>
      <Field id="ctl-depth" label="Depth">
        <select id="ctl-depth" className={`${CONTROL} ${depthLocked ? 'opacity-60' : ''}`} value={depthIndex} disabled={depthLocked} title={depthLocked ? 'This layer is a column diagnostic' : undefined} aria-label="Depth level" onChange={(e) => setDepthIndex(Number(e.target.value))}>
          {DEPTHS.map((d, i) => (
            <option key={d} value={i}>{d} m</option>
          ))}
        </select>
      </Field>
      <Field id="ctl-layer" label="Layer">
        <select id="ctl-layer" className={`${CONTROL} min-w-[232px]`} value={layer} aria-label="Map layer" onChange={(e) => setLayer(e.target.value)}>
          {LAYERS.map((l) => (
            <option key={l.id} value={l.id}>{l.label}</option>
          ))}
        </select>
      </Field>
      <div className="flex flex-col">
        <span id="ctl-mode-label" className="mb-px text-xs text-ink-muted">Mode</span>
        <div role="radiogroup" aria-labelledby="ctl-mode-label" className="flex">
          {MODES.map((m, i) => (
            <button
              key={m.id}
              type="button"
              role="radio"
              aria-checked={mode === m.id}
              aria-label={`${m.label} mode`}
              onClick={() => setMode(m.id)}
              className={`h-4 border border-line px-1 text-sm ${i === 0 ? 'rounded-l-sm' : 'rounded-r-sm border-l-0'} ${mode === m.id ? 'bg-blue-600 font-semibold text-ink' : 'bg-navy-800 text-ink-muted hover:text-ink'}`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>
      <div className="ml-auto flex flex-col">
        <span className="mb-px text-xs text-ink-muted">Status</span>
        <StatusChip />
      </div>
    </div>
  );
}
