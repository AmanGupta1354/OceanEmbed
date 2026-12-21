import { Link } from 'react-router-dom';
import { NAV_LINKS } from '../lib/constants.js';

export function Nav() {
  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-line bg-navy-950/90">
      <nav aria-label="Primary" className="mx-auto flex h-7 max-w-[1280px] items-center justify-between px-4">
        <Link to="/" aria-label="OceanEmbed home" className="text-base font-semibold text-ink no-underline">
          OceanEmbed
        </Link>
        <ul className="m-0 hidden list-none items-center gap-3 p-0 lg:flex">
          {NAV_LINKS.map((l) => (
            <li key={l.href}>
              <a href={l.href} className="text-sm text-ink-muted no-underline hover:text-ink">
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        <Link
          to="/dashboard"
          aria-label="Open the OceanEmbed dashboard"
          className="rounded-sm border border-blue-400 bg-blue-600 px-2 py-1 text-sm font-semibold text-ink no-underline hover:bg-blue-500"
        >
          Open dashboard
        </Link>
      </nav>
    </header>
  );
}
