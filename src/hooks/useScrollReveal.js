import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { REVEAL_DURATION_S, REVEAL_OFFSET_PX, REVEAL_START, REVEAL_STAGGER_S } from '../lib/constants.js';

gsap.registerPlugin(ScrollTrigger);

/** Fade + 24 px translate for children marked with `.reveal` inside the returned ref. */
export function useScrollReveal() {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const items = el.querySelectorAll('.reveal');
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      gsap.set(items, { opacity: 1, y: 0 });
      return undefined;
    }
    const ctx = gsap.context(() => {
      items.forEach((item) => {
        gsap.fromTo(
          item,
          { opacity: 0, y: REVEAL_OFFSET_PX },
          { opacity: 1, y: 0, duration: REVEAL_DURATION_S, ease: 'power2.out', delay: REVEAL_STAGGER_S * Number(item.dataset.delay || 0), scrollTrigger: { trigger: item, start: REVEAL_START, once: true } },
        );
      });
    }, el);
    return () => ctx.revert();
  }, []);
  return ref;
}
