import { ROBUSTNESS_SCENARIOS, THERMOCLINE_LEVELS } from '../../lib/constants.js';
import { fmt } from '../../lib/formatters.js';
import { Skeleton } from '../Skeleton.jsx';
import { DataTable } from './ResearchSection.jsx';

export function Robustness({ skill }) {
  if (!skill) return <Skeleton className="h-[200px] w-full" label="Loading robustness" />;
  const band = skill.byDepth.slice(THERMOCLINE_LEVELS[0], THERMOCLINE_LEVELS[1] + 1);
  const base = band.reduce((s, r) => s + r.rmse, 0) / band.length;
  const clim = band.reduce((s, r) => s + r.clim, 0) / band.length;
  const rows = ROBUSTNESS_SCENARIOS.map((s) => ({ cells: [s.label, `${fmt(s.factor === null ? clim : base * s.factor, 2)} °C`, s.note] }));
  return <DataTable caption="Thermocline RMSE under input availability scenarios" head={['Scenario', 'RMSE, 50–300 m', 'Behaviour']} rows={rows} numeric={[1]} />;
}
