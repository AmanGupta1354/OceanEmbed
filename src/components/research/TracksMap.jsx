import { lazy, Suspense } from 'react';
import { getTracks } from '../../data/products.js';
import { useAsync } from '../../hooks/useAsync.js';
import { DOMAIN_ASPECT } from '../../lib/geo.js';
import { Skeleton } from '../Skeleton.jsx';

const OceanMap = lazy(() => import('../OceanMap.jsx').then((m) => ({ default: m.OceanMap })));
const LAYERS_ON = { tracks: true };

export function TracksMap() {
  const { data: tracks } = useAsync('tracks', () => getTracks());
  return (
    <div className="border border-light-line" style={{ aspectRatio: DOMAIN_ASPECT }}>
      <Suspense fallback={<Skeleton className="h-full w-full" label="Loading map" />}>
        <OceanMap tracks={tracks} layersOn={LAYERS_ON} label="IBTrACS best tracks of Fani, Amphan and Mocha" theme="light" />
      </Suspense>
    </div>
  );
}
