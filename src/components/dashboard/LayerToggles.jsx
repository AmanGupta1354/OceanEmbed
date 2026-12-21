import { MAP_LAYERS } from '../../lib/constants.js';
import { useDashboard } from '../../hooks/dashboardContext.js';

export function LayerToggles({ only }) {
  const { layersOn, toggleLayer } = useDashboard();
  const items = only ? MAP_LAYERS.filter((l) => only.includes(l.id)) : MAP_LAYERS;
  return (
    <fieldset className="m-0 flex flex-wrap items-center gap-x-2 gap-y-px border-0 p-0">
      <legend className="sr-only">Map overlays</legend>
      {items.map((l) => (
        <label key={l.id} className="flex cursor-pointer items-center gap-1 text-sm text-ink-muted hover:text-ink">
          <input type="checkbox" className="h-2 w-2 accent-blue-400" checked={!!layersOn[l.id]} onChange={() => toggleLayer(l.id)} aria-label={`Show ${l.label}`} />
          {l.label}
        </label>
      ))}
    </fieldset>
  );
}
