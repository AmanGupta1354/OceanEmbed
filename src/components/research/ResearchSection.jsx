export function ResearchSection({ id, number, title, children }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className="scroll-mt-3 border-t border-light-line py-4">
      <h2 id={`${id}-h`} className="mb-2 text-lg text-light-text">
        <span className="num mr-1 text-sm text-blue-600">{number}</span>
        {title}
      </h2>
      <div className="flex flex-col gap-2 text-base text-light-text">{children}</div>
    </section>
  );
}

export function Prose({ children, label }) {
  return (
    <p className="max-w-[760px] text-base text-light-text">
      {label && <span className="font-semibold">{label} </span>}
      {children}
    </p>
  );
}

export function DataTable({ caption, head, rows, numeric = [], className = '' }) {
  return (
    <div className={`overflow-x-auto border border-light-line ${className}`}>
      <table className="w-full border-collapse text-left text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="bg-blue-100 text-light-text">
            {head.map((h, i) => (
              <th key={h} scope="col" className={`px-1 py-1 font-semibold ${numeric.includes(i) ? 'text-right' : ''}`}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, n) => (
            r.group ? (
              <tr key={r.group} className="bg-blue-100/60">
                <th scope="colgroup" colSpan={head.length} className="px-1 py-px text-left text-xs font-normal text-light-muted">{r.group}</th>
              </tr>
            ) : (
              <tr key={`${r.cells[0]}-${n}`} className="border-t border-light-line align-top">
                {r.cells.map((c, i) => (
                  i === 0
                    ? <th key={i} scope="row" className="px-1 py-1 text-left font-semibold">{c}</th>
                    : <td key={i} className={`px-1 py-1 text-light-muted ${numeric.includes(i) ? 'num text-right text-light-text' : ''}`}>{c}</td>
                ))}
              </tr>
            )
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Callout({ title, children }) {
  return (
    <aside className="max-w-[760px] border border-blue-500 bg-blue-100 p-2 text-sm text-light-text">
      <p className="mb-px font-semibold">{title}</p>
      <p>{children}</p>
    </aside>
  );
}

export function Figure({ caption, children }) {
  return (
    <figure className="m-0 border border-light-line bg-light-bg p-2">
      {children}
      <figcaption className="mt-1 text-sm text-light-muted">{caption}</figcaption>
    </figure>
  );
}
