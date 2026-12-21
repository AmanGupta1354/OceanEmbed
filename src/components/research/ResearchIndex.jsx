import { useEffect, useState } from 'react';

export const SECTIONS = [
  ['overview', 'Overview'],
  ['problem', 'Problem, gap and users'],
  ['solution', 'Proposed solution'],
  ['architecture', 'Architecture'],
  ['data', 'Data'],
  ['splits', 'Splits'],
  ['evaluation', 'Evaluation modes'],
  ['metrics', 'Metrics'],
  ['baselines', 'Baselines'],
  ['ceiling', 'Reference ceiling'],
  ['reliability', 'Reliability diagram'],
  ['skill-decay', 'Skill decay with depth'],
  ['products', 'Decision products'],
  ['pipeline', 'Daily pipeline'],
  ['case-studies', 'Case studies'],
  ['robustness', 'Robustness'],
  ['feasibility', 'Feasibility'],
  ['risks', 'Risks'],
  ['stack', 'Technology stack'],
  ['roadmap', 'Differentiation and roadmap'],
  ['access', 'Data access'],
  ['references', 'References'],
];

export function ResearchIndex({ scroller }) {
  const [active, setActive] = useState(SECTIONS[0][0]);
  useEffect(() => {
    const root = scroller.current;
    if (!root) return undefined;
    const io = new IntersectionObserver(
      (entries) => {
        const seen = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (seen.length) setActive(seen[0].target.id);
      },
      { root, rootMargin: '0px 0px -70% 0px', threshold: 0 },
    );
    SECTIONS.forEach(([id]) => {
      const el = root.querySelector(`#${id}`);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, [scroller]);
  return (
    <nav aria-label="Research sections" className="sticky top-3 hidden max-h-[calc(100vh-48px)] w-[216px] shrink-0 self-start overflow-y-auto border border-light-line p-1 lg:block">
      <p className="mb-1 px-1 text-xs font-semibold uppercase tracking-wider text-light-muted">Index</p>
      <ol className="m-0 list-none p-0">
        {SECTIONS.map(([id, label], n) => (
          <li key={id}>
            <a
              href={`#${id}`}
              aria-current={active === id ? 'true' : undefined}
              onClick={(e) => {
                e.preventDefault();
                scroller.current.querySelector(`#${id}`).scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
                setActive(id);
              }}
              className={`flex gap-1 border-l-2 px-1 py-px text-sm no-underline ${active === id ? 'border-blue-600 bg-blue-100 font-semibold text-light-text' : 'border-transparent text-light-muted hover:text-light-text'}`}
            >
              <span className="num w-2 shrink-0 text-xs">{n || ""}</span>
              {label}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
