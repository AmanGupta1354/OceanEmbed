import { Link, NavLink } from 'react-router-dom';
import { TABS } from '../../lib/constants.js';
import { useDashboard } from '../../hooks/dashboardContext.js';

export function Rail() {
  const { activateTab } = useDashboard();
  return (
    <aside className="flex w-[136px] shrink-0 xl:w-[160px] flex-col border-r border-line bg-navy-950">
      <Link to="/" aria-label="OceanEmbed home" className="block border-b border-line px-2 py-2 text-base font-semibold text-ink no-underline">
        OceanEmbed
      </Link>
      <nav aria-label="Dashboard views" className="flex flex-col py-1">
        {TABS.map((t) => (
          <NavLink
            key={t.id}
            to={`/dashboard/${t.id}`}
            onClick={() => activateTab(t.id)}
            aria-label={`${t.label} view`}
            className={({ isActive }) =>
              `border-l-2 px-2 py-1 text-base no-underline ${isActive ? 'border-blue-400 bg-navy-800 font-semibold text-ink' : 'border-transparent text-ink-muted hover:bg-navy-900 hover:text-ink'}`
            }
          >
            {t.label}
          </NavLink>
        ))}
      </nav>
      <p className="num mt-auto border-t border-line p-2 text-xs text-ink-muted">5&ndash;30&deg;N<br />45&ndash;105&deg;E<br />0.25&deg;, 15 levels</p>
    </aside>
  );
}
