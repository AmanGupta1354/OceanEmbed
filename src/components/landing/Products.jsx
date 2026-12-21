import { Link } from 'react-router-dom';
import { PRODUCTS } from '../../lib/content.js';
import { Section } from './Section.jsx';

export function Products() {
  return (
    <Section id="products" eyebrow="04 Decision products" title="Indicators derived deterministically from every profile.">
      <div className="grid gap-2 md:grid-cols-2">
        {PRODUCTS.map((p, n) => (
          <article key={p.id} className="reveal flex flex-col gap-1 border border-line border-l-blue-400 bg-navy-900 p-3" data-delay={n % 2}>
            <h3 className="text-lg text-ink">{p.name}</h3>
            <p className="text-sm text-ink-muted">{p.body}</p>
            <Link to={`/dashboard/${p.tab}`} aria-label={`Open the ${p.name} view`} className="num mt-1 text-sm text-blue-300 no-underline hover:text-ink">
              Open view &rarr;
            </Link>
          </article>
        ))}
      </div>
    </Section>
  );
}
