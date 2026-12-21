import { useEffect, useRef } from 'react';
import { PARTICLE_FONT_PX } from '../../lib/constants.js';

/** Hero title rendered as ~40k three.js points. Three.js is loaded on demand. */
export function ParticleTitle({ animate, onFail }) {
  const host = useRef(null);
  useEffect(() => {
    let disposed = false;
    let stop = () => {};
    (async () => {
      try {
        const [THREE, { startParticles }] = await Promise.all([import('three'), import('./particles.js')]);
        await document.fonts.load(`600 ${PARTICLE_FONT_PX}px "IBM Plex Sans"`);
        if (disposed) return;
        stop = startParticles(THREE, host.current, { animate });
      } catch {
        if (!disposed) onFail();
      }
    })();
    return () => {
      disposed = true;
      stop();
    };
  }, [animate, onFail]);
  return <div ref={host} className="absolute inset-0" />;
}
