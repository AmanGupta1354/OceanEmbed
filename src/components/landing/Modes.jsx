import { useState } from 'react';
import { DEFAULT_DATE, FUSION_SIGMA_FACTOR, SIGMA_BY_LEVEL } from '../../lib/constants.js';
import { useProfile } from '../../hooks/useProfile.js';
import { Skeleton } from '../Skeleton.jsx';
import { ProfileMini } from './ProfileMini.jsx';
import { Section } from './Section.jsx';

const POINT = { lat: 16.5, lon: 89.2 };
const SLIDER_MAX = 100;
const READ_LEVEL = 9;

export function Modes() {
  const [v, setV] = useState(0);
  const { data } = useProfile(DEFAULT_DATE, POINT, 'surface');
  const t = v / SLIDER_MAX;
  const factor = 1 - (1 - FUSION_SIGMA_FACTOR) * t;
  const sigma = SIGMA_BY_LEVEL[READ_LEVEL] * factor;
  return (
    <Section id="modes" eyebrow="03 Two modes, one model" title="Surface-only for coverage. Fusion when in-situ profiles exist." tone="alt">
      <div className="grid items-start gap-6 lg:grid-cols-[1fr_1.2fr]">
        <div className="reveal flex flex-col gap-3">
          <p className="text-base text-ink-muted">
            The same network runs with or without the sparse in-situ channels. Where an Argo or glider profile exists that day, the estimate is pulled toward it and the uncertainty contracts around it. Elsewhere the model falls back to what the satellites can see.
          </p>
          <div>
            <label htmlFor="mode-slider" className="mb-1 flex justify-between text-sm text-ink">
              <span>Surface-only</span>
              <span>Fusion</span>
            </label>
            <input
              id="mode-slider"
              type="range"
              min={0}
              max={SLIDER_MAX}
              value={v}
              onChange={(e) => setV(Number(e.target.value))}
              aria-label="Blend from surface-only to fusion mode"
              className="w-full accent-blue-400"
            />
          </div>
          <dl className="m-0 grid grid-cols-2 gap-px border border-line bg-line">
            <div className="bg-navy-950 p-2">
              <dt className="text-sm text-ink-muted">Mode</dt>
              <dd className="m-0 text-base font-semibold text-ink">{t < 0.5 ? 'Surface-only' : 'Fusion'}</dd>
            </div>
            <div className="bg-navy-950 p-2">
              <dt className="text-sm text-ink-muted">&sigma; at 200 m</dt>
              <dd className="num m-0 text-base font-semibold text-ink">{sigma.toFixed(2)} &deg;C</dd>
            </div>
          </dl>
        </div>
        <div className="reveal h-[290px] border border-line bg-navy-950 p-2 shadow-panel">
          {data ? <ProfileMini profile={data} band={factor} argoOpacity={t} /> : <Skeleton className="h-full w-full" label="Loading profile" />}
        </div>
      </div>
    </Section>
  );
}
