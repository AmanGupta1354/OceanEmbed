import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion.js';
import { DEFAULT_DATE } from '../../lib/constants.js';
import { useProfile } from '../../hooks/useProfile.js';
import { Skeleton } from '../Skeleton.jsx';
import { ProfileMini } from './ProfileMini.jsx';
import { StackDiagram, EncoderDiagram } from './Diagrams.jsx';

gsap.registerPlugin(ScrollTrigger);

const POINT = { lat: 16.5, lon: 89.2 };
const PRODUCT_ROWS = [
  ['TCHP, D26', 'Cyclone desks'],
  ['D20, MLD', 'Fisheries advisories'],
  ['Heatwave flag, 5–30 m heat stress', 'Reef managers'],
  ['σ × importance ranking', 'Argo and glider planners'],
  ['Mean and σ, NetCDF/Zarr', 'Research, assimilation'],
];

function Panel({ n, title, text, children }) {
  return (
    <article className="flex h-[520px] w-[min(640px,86vw)] shrink-0 flex-col gap-2 border border-line bg-navy-900 p-3 shadow-panel">
      <p className="num text-xs text-blue-300">Stage {n} of 4</p>
      <h3 className="text-lg text-ink">{title}</h3>
      <p className="text-sm text-ink-muted">{text}</p>
      <div className="mt-auto flex flex-1 items-center justify-center">{children}</div>
    </article>
  );
}

export function HowItWorks() {
  const wrap = useRef(null);
  const track = useRef(null);
  const reduced = usePrefersReducedMotion();
  const { data } = useProfile(DEFAULT_DATE, POINT, 'surface');

  useEffect(() => {
    if (reduced) return undefined;
    const ctx = gsap.context(() => {
      const distance = () => Math.max(0, track.current.scrollWidth - window.innerWidth + 64);
      gsap.to(track.current, {
        x: () => -distance(),
        ease: 'none',
        scrollTrigger: { trigger: wrap.current, start: 'top top', end: () => `+=${distance()}`, pin: true, scrub: 0.5, invalidateOnRefresh: true, anticipatePin: 1 },
      });
    }, wrap);
    return () => ctx.revert();
  }, [reduced]);

  return (
    <section id="method" className="border-t border-line bg-navy-950">
      <div ref={wrap} className={reduced ? 'py-10' : 'flex h-screen flex-col justify-center overflow-hidden'}>
        <div className="mx-auto w-full max-w-[1120px] px-4 pb-3">
          <p className="num mb-1 text-xs uppercase tracking-wider text-blue-300">02 How it works</p>
          <h2 className="max-w-[760px] text-xl text-ink">One surface stack in, one embedding per cell, a full profile with uncertainty out.</h2>
        </div>
        <div ref={track} className={`flex gap-3 px-4 ${reduced ? 'flex-col items-center' : 'w-max'}`} style={reduced ? undefined : { paddingLeft: 'max(32px, calc((100vw - 1120px) / 2 + 32px))' }}>
          <Panel n={1} title="Surface stack, days t−6 to t" text="SST, SSS, SLA, currents and winds on the 0.25° grid, with bathymetry, position and day of year. An optional sparse in-situ grid carries temperature at 15 depths with mask and age channels.">
            <StackDiagram />
          </Panel>
          <Panel n={2} title="Satellite embedding z" text="A residual CNN down-samples to 1/8 resolution, two Transformer blocks (~400 tokens) link the basin, and the up-sampling path returns a vector z of 32–64 values for every cell.">
            <EncoderDiagram />
          </Panel>
          <Panel n={3} title="Depth decoder: mean and σ" text="A shared MLP maps z to temperature and log-variance at the 15 standard depths. No monotonic constraint: winter inversions in the Bay of Bengal are preserved.">
            {data ? <ProfileMini profile={data} /> : <Skeleton className="h-[260px] w-full" label="Loading profile" />}
          </Panel>
          <Panel n={4} title="Decision products" text="Each profile yields deterministic indicators for the people who act on them.">
            <ul className="m-0 w-full list-none p-0">
              {PRODUCT_ROWS.map(([a, b]) => (
                <li key={a} className="flex items-baseline justify-between gap-2 border-b border-line py-1">
                  <span className="num text-sm text-ink">{a}</span>
                  <span className="text-sm text-ink-muted">{b}</span>
                </li>
              ))}
            </ul>
          </Panel>
        </div>
      </div>
    </section>
  );
}
