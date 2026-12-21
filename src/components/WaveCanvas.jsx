import { useEffect, useRef } from 'react';
import { WAVE_LAYERS, WAVE_SPEED } from '../lib/constants.js';

const FILLS = ['#0B2B49', '#0B2F55', '#123F68', '#17497A', '#1B5E96', '#2878B5', '#2F85C0'];

export function WaveCanvas({ animate = true }) {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext('2d');
    let raf = 0;
    const draw = (t) => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      ctx.fillStyle = '#04121F';
      ctx.fillRect(0, 0, w, h);
      for (let n = 0; n < WAVE_LAYERS; n += 1) {
        const base = h * (0.35 + (n / WAVE_LAYERS) * 0.6);
        const amp = 14 + n * 6;
        const k = 0.004 + n * 0.0011;
        ctx.beginPath();
        ctx.moveTo(0, h);
        for (let x = 0; x <= w; x += 8) {
          ctx.lineTo(x, base + Math.sin(x * k + t * WAVE_SPEED * (1 + n * 0.35) + n * 1.7) * amp + Math.sin(x * k * 2.3 - t * WAVE_SPEED * 0.8) * amp * 0.35);
        }
        ctx.lineTo(w, h);
        ctx.closePath();
        ctx.globalAlpha = 0.55;
        ctx.fillStyle = FILLS[n % FILLS.length];
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (animate) raf = requestAnimationFrame(draw);
    };
    draw(0);
    const onResize = () => draw(performance.now());
    window.addEventListener('resize', onResize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
    };
  }, [animate]);
  return <canvas ref={ref} className="absolute inset-0 h-full w-full" aria-hidden="true" />;
}
