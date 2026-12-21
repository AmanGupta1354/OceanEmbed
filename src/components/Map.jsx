import { lazy, Suspense, useMemo } from 'react';
import { getArgoFloats, getTargets, getTracks } from '../data/products.js';
import { useAsync } from '../hooks/useAsync.js';
import { useField } from '../hooks/useField.js';
import { MS_PER_DAY } from '../lib/constants.js';
import { colormapForLayer } from '../lib/colormaps.js';
import { DOMAIN_ASPECT } from '../lib/geo.js';
import { parseIso } from '../lib/formatters.js';
import { layerMeta } from '../data/fields.js';
import { stormWindow, trackPositionAt } from '../data/tracks.js';
import { Colorbar } from './Colorbar.jsx';
import { Skeleton } from './Skeleton.jsx';

const OceanMap = lazy(() => import('./OceanMap.jsx').then((m) => ({ default: m.OceanMap })));

function activeStormAt(tracks, date) {
  if (!tracks) return null;
  const t = parseIso(date).getTime();
  const storm = tracks.find((s) => {
    const w = stormWindow(s);
    return t >= parseIso(w.start).getTime() && t < parseIso(w.end).getTime() + MS_PER_DAY;
  });
  return storm ? { storm, position: trackPositionAt(storm, t + MS_PER_DAY / 2) } : null;
}

export function MapPanel({ date, depthIndex, layer, mode, layersOn, point, onSelect, title }) {
  const meta = layerMeta(layer);
  const colormap = colormapForLayer(layer);
  const { data: field, stale } = useField(date, depthIndex, layer, mode);
  const { data: sigma } = useField(date, depthIndex, 'sigma', mode, layersOn.sigma);
  const { data: regimes } = useField(date, depthIndex, 'regimes', mode, layersOn.regimes);
  const { data: argo } = useAsync(layersOn.argo ? `argo|${date}` : null, () => getArgoFloats(date));
  const { data: tracks } = useAsync(layersOn.tracks ? 'tracks' : null, () => getTracks());
  const { data: targets } = useAsync(layersOn.targets ? `targets|${date}|${mode}` : null, () => getTargets(date, mode));
  const activeStorm = useMemo(() => activeStormAt(tracks, date), [tracks, date]);
  const shown = field || stale;

  return (
    <div className="flex gap-1">
      <div className="relative isolate min-w-0 flex-1 border border-line shadow-panel" style={{ aspectRatio: DOMAIN_ASPECT }}>
        <Suspense fallback={<Skeleton className="h-full w-full" label="Loading map" />}>
          <OceanMap
            field={shown}
            colormap={colormap}
            regimes={regimes}
            sigma={sigma}
            argo={argo}
            tracks={tracks}
            activeStorm={activeStorm}
            targets={targets}
            layersOn={layersOn}
            point={point}
            onSelect={onSelect}
            label={title}
          />
        </Suspense>
        {!field && <div className="skeleton absolute inset-x-0 top-0 z-[600] h-[3px]" role="status" aria-label="Loading field" />}
      </div>
      <Colorbar colormap={colormap} range={meta.range} unit={meta.unit} label={meta.label} />
    </div>
  );
}
