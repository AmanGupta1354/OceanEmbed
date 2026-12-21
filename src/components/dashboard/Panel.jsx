export function Panel({ title, aside, children, className = '', titleId }) {
  return (
    <section aria-labelledby={titleId} className={`border border-line bg-navy-900 p-2 shadow-panel ${className}`}>
      <header className="mb-1 flex items-baseline justify-between gap-1">
        <h2 id={titleId} className="text-base text-ink">{title}</h2>
        {aside && <div className="num text-xs text-ink-muted">{aside}</div>}
      </header>
      {children}
    </section>
  );
}
