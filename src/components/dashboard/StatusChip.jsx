import { useDashboard } from '../../hooks/dashboardContext.js';
import { useSkill } from '../../hooks/useSkill.js';

const STYLE = {
  ok: { dot: 'bg-ok', ring: 'border-ok' },
  warn: { dot: 'bg-heat-500', ring: 'border-heat-500' },
  fallback: { dot: 'bg-heat-600', ring: 'border-heat-600' },
};

export function StatusChip() {
  const { date } = useDashboard();
  const { data } = useSkill(date);
  if (!data) return <div className="skeleton h-4 w-[160px]" role="status" aria-label="Loading status" />;
  const s = STYLE[data.status.state];
  return (
    <div role="status" aria-label={`System status: ${data.status.label}`} className={`flex h-4 items-center gap-1 rounded-sm border bg-navy-900 px-1 text-sm ${s.ring}`}>
      <span className={`h-1 w-1 rounded-sm ${s.dot}`} aria-hidden="true" />
      <span className="text-ink">{data.status.label}</span>
    </div>
  );
}
