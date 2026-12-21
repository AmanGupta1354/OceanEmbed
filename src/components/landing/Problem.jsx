import { GAP, PROBLEM, SOLUTION } from '../../lib/content.js';
import { Section } from './Section.jsx';

const FIGURES = [
  ['100 × 240', 'cells per field'],
  ['15', 'standard depths, 0–1000 m'],
  ['~1.4 MB', 'per field per day'],
  ['seconds', 'CPU inference, no GPU'],
];

export function Problem() {
  return (
    <Section id="problem" eyebrow="01 Problem and gap" title="Subsurface temperature drives the hazards, and it is sparsely observed.">
      <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        <div className="flex flex-col gap-2 text-base text-ink-muted">
          {PROBLEM.map((p) => (
            <p key={p.slice(0, 24)} className="reveal">{p}</p>
          ))}
          <p className="reveal border-l border-blue-400 pl-2 text-ink">
            <span className="font-semibold">Gap. </span>
            {GAP}
          </p>
        </div>
        <dl className="m-0 grid grid-cols-2 gap-px self-start border border-line bg-line">
          {FIGURES.map(([v, l]) => (
            <div key={l} className="reveal bg-navy-900 p-2">
              <dt className="num text-lg font-semibold text-ink">{v}</dt>
              <dd className="m-0 text-sm text-ink-muted">{l}</dd>
            </div>
          ))}
        </dl>
      </div>
      <ol className="mt-6 grid list-none gap-2 p-0 md:grid-cols-2 lg:grid-cols-4">
        {SOLUTION.map(([t, b], n) => (
          <li key={t} className="reveal border border-line bg-navy-900 p-2" data-delay={n}>
            <p className="num mb-1 text-xs text-blue-300">0{n + 1}</p>
            <h3 className="mb-1 text-base text-ink">{t}</h3>
            <p className="text-sm text-ink-muted">{b}</p>
          </li>
        ))}
      </ol>
    </Section>
  );
}
