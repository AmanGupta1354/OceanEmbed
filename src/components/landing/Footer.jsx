import { Link } from 'react-router-dom';
import { TEAM } from '../../lib/constants.js';
import { REFERENCES } from '../../lib/content.js';

export function Footer() {
  return (
    <footer className="border-t border-line bg-navy-950 py-8">
      <div className="mx-auto grid max-w-[1120px] gap-6 px-4 lg:grid-cols-[1fr_1.6fr]">
        <div className="flex flex-col gap-2">
          <p className="text-lg font-semibold text-ink">OceanEmbed</p>
          <p className="text-sm text-ink-muted">Daily 3D subsurface ocean temperature, North Indian Ocean, with per-pixel uncertainty.</p>
          <p className="text-sm text-ink">{TEAM.name}</p>
          <p className="text-sm text-ink-muted">{TEAM.members.join(', ')}</p>
          <nav aria-label="Footer" className="mt-1 flex gap-2 text-sm">
            <Link to="/dashboard" className="text-blue-300 no-underline hover:text-ink">Dashboard</Link>
            <Link to="/dashboard/research" className="text-blue-300 no-underline hover:text-ink">Research</Link>
          </nav>
        </div>
        <div>
          <h2 className="mb-1 text-base text-ink">References</h2>
          <ol className="m-0 list-none p-0 text-xs text-ink-muted">
            {REFERENCES.map(([text, doi, url], n) => (
              <li key={text} className="mb-1 flex gap-1">
                <span className="num shrink-0">[{n + 1}]</span>
                <span>
                  {text}{' '}
                  {url && <a href={url} className="num text-blue-300 hover:text-ink" target="_blank" rel="noreferrer">{doi}</a>}
                </span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </footer>
  );
}
