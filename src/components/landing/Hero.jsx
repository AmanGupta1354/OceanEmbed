import { useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion.js';
import { WaveCanvas } from '../WaveCanvas.jsx';
import { ParticleTitle } from './ParticleTitle.jsx';

export function Hero() {
  const reduced = usePrefersReducedMotion();
  const [videoFailed, setVideoFailed] = useState(false);
  const [titleFailed, setTitleFailed] = useState(false);
  const onTitleFail = useCallback(() => setTitleFailed(true), []);
  const useVideo = !reduced && !videoFailed;

  return (
    <section id="top" className="relative h-screen min-h-[640px] overflow-hidden bg-navy-950">
      {useVideo ? (
        <video
          className="absolute inset-0 h-full w-full object-cover"
          src="/media/ocean.mp4"
          poster="/media/ocean.jpg"
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          aria-hidden="true"
          onError={() => setVideoFailed(true)}
        />
      ) : (
        <WaveCanvas animate={!reduced} />
      )}
      <div className="absolute inset-0 bg-navy-950/55" aria-hidden="true" />
      {!titleFailed && <ParticleTitle animate={!reduced} onFail={onTitleFail} />}
      <h1 className={titleFailed ? 'absolute inset-x-0 top-1/3 text-center text-hero text-ink' : 'sr-only'}>OceanEmbed</h1>
      <div className="reveal absolute inset-x-0 bottom-0 mx-auto flex max-w-[1120px] flex-col gap-3 px-4 pb-8">
        <p className="max-w-[680px] text-lg text-ink">
          Daily 3D subsurface ocean temperature for the North Indian Ocean, 0.25&deg; grid, 15 depths from 0 to 1000&nbsp;m, with a calibrated uncertainty at every cell.
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <Link to="/dashboard" aria-label="Open the dashboard" className="rounded-sm border border-blue-400 bg-blue-600 px-3 py-1 text-base font-semibold text-ink no-underline hover:bg-blue-500">
            Open dashboard
          </Link>
          <a href="#method" className="rounded-sm border border-blue-300 px-3 py-1 text-base text-ink no-underline hover:bg-navy-800">
            How it works
          </a>
          <span className="num text-sm text-ink-muted">5&deg;N&ndash;30&deg;N &middot; 45&deg;E&ndash;105&deg;E &middot; 100 &times; 240 cells</span>
        </div>
      </div>
    </section>
  );
}
