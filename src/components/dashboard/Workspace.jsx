import { useState } from 'react';
import { DEPTHS } from '../../lib/constants.js';
import { useDashboard } from '../../hooks/dashboardContext.js';
import { useProfile } from '../../hooks/useProfile.js';
import { layerMeta } from '../../data/fields.js';
import { fmtLat, fmtLon } from '../../lib/formatters.js';
import { MapPanel } from '../Map.jsx';
import { Profile } from '../Profile.jsx';
import { ProductTable } from '../ProductTable.jsx';
import { Panel } from './Panel.jsx';
import { LayerToggles } from './LayerToggles.jsx';

/**
 * Shared layout for the operational tabs: the map keeps the domain aspect ratio and fills the
 * width of the left column, tab-specific panels sit under it, and the profile column is on the
 * right (a toggled drawer below 1280 px).
 */
export function Workspace({ children, overlays, tabNote, showClimatology = false }) {
  const ctx = useDashboard();
  const { date, depthIndex, layer, mode, point, setPoint, layersOn } = ctx;
  const [sideOpen, setSideOpen] = useState(false);
  const meta = layerMeta(layer);
  const profile = useProfile(date, point, mode);
  const title = meta.depthDependent ? `${meta.label} (${meta.unit}) at ${DEPTHS[depthIndex]} m` : `${meta.label} (${meta.unit})`;
  const side = (
    <Panel titleId="profile-title" title="Profile at selected point" aside={`${fmtLat(point.lat)}, ${fmtLon(point.lon)}`}>
      <Profile profile={profile.data} loading={profile.loading && !profile.data} showClimatology={showClimatology} />
      <div className="mt-1"><ProductTable profile={profile.data} loading={profile.loading && !profile.data} /></div>
    </Panel>
  );
  return (
    <div className="relative h-full min-h-0 p-1">
      <div className="grid h-full min-h-0 grid-cols-[minmax(0,1fr)] items-start gap-1 overflow-y-auto xl:grid-cols-[minmax(0,1fr)_400px]">
        <div className="flex min-w-0 flex-col gap-1">
        <section aria-label="Map" className="border border-line bg-navy-900 p-2 shadow-panel">
          <header className="mb-1 flex flex-wrap items-baseline justify-between gap-x-2">
            <h1 className="text-lg text-ink">{title}</h1>
            <div className="flex items-center gap-2">
              <p className="num text-xs text-ink-muted">{date} &middot; {mode === 'fusion' ? 'Fusion' : 'Surface-only'}</p>
              <button
                type="button"
                className="rounded-sm border border-line bg-navy-800 px-1 text-sm text-ink hover:bg-navy-700 xl:hidden"
                aria-expanded={sideOpen}
                aria-controls="profile-drawer"
                aria-label={sideOpen ? 'Hide profile and indicators' : 'Show profile and indicators'}
                onClick={() => setSideOpen((v) => !v)}
              >
                {sideOpen ? 'Hide profile' : 'Profile'}
              </button>
            </div>
          </header>
          <div className="mb-1 flex flex-wrap items-center gap-x-3">
            <LayerToggles only={overlays} />
            {tabNote && <p className="text-xs text-ink-muted">{tabNote}</p>}
          </div>
          <MapPanel date={date} depthIndex={depthIndex} layer={layer} mode={mode} layersOn={layersOn} point={point} onSelect={setPoint} title={title} />
        </section>
        <div className="grid items-start gap-1 lg:grid-cols-2">{children(profile.data)}</div>
        </div>
        <aside id="profile-column" aria-label="Profile and indicators" className="sticky top-0 hidden max-h-[calc(100vh-168px)] self-start overflow-y-auto xl:block">
          {side}
        </aside>
      </div>
      {sideOpen && (
        <aside id="profile-drawer" aria-label="Profile and indicators" className="absolute bottom-1 right-1 top-1 z-30 w-[360px] overflow-y-auto border border-line bg-navy-950 p-1 shadow-panel xl:hidden">
          {side}
        </aside>
      )}
    </div>
  );
}
