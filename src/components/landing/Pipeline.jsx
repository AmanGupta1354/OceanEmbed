import { LIVE_VERIFICATION, PIPELINE_STEPS, PIPELINE_TEXT } from '../../lib/content.js';
import { Section } from './Section.jsx';

export function Pipeline() {
  return (
    <Section id="pipeline" eyebrow="07 Daily pipeline" title="A scheduled job at T+1 day, CPU only, versioned output." tone="alt">
      <ol className="m-0 grid list-none gap-px border border-line bg-line p-0 md:grid-cols-3 lg:grid-cols-6">
        {PIPELINE_STEPS.map(([t, b], n) => (
          <li key={t} className="reveal bg-navy-950 p-2" data-delay={n % 3}>
            <p className="num mb-1 text-xs text-blue-300">T+1 &middot; {n + 1}</p>
            <h3 className="mb-1 text-base text-ink">{t}</h3>
            <p className="text-sm text-ink-muted">{b}</p>
          </li>
        ))}
      </ol>
      <div className="reveal mt-4 grid gap-3 text-sm text-ink-muted lg:grid-cols-2">
        <p>{PIPELINE_TEXT}</p>
        <p><span className="font-semibold text-ink">Live verification. </span>{LIVE_VERIFICATION}</p>
      </div>
    </Section>
  );
}
