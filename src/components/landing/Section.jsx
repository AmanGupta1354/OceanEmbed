export function Section({ id, eyebrow, title, children, tone = 'base', className = '' }) {
  const bg = tone === 'alt' ? 'bg-navy-900' : 'bg-navy-950';
  return (
    <section id={id} className={`${bg} border-t border-line py-10 ${className}`}>
      <div className="mx-auto max-w-[1120px] px-4">
        {eyebrow && <p className="num reveal mb-1 text-xs uppercase tracking-wider text-blue-300">{eyebrow}</p>}
        {title && <h2 className="reveal mb-4 max-w-[760px] text-xl text-ink">{title}</h2>}
        {children}
      </div>
    </section>
  );
}
