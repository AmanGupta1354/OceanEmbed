import { Outlet, useLocation } from 'react-router-dom';
import { DashboardProvider, tabFromPath } from '../components/dashboard/DashboardProvider.jsx';
import { SkipLink } from '../components/SkipLink.jsx';
import { Rail } from '../components/dashboard/Rail.jsx';
import { TopBar } from '../components/dashboard/TopBar.jsx';
import { VerificationStrip } from '../components/dashboard/VerificationStrip.jsx';

function Shell() {
  const { pathname } = useLocation();
  const research = tabFromPath(pathname) === 'research';
  return (
    <div className="flex h-full bg-navy-950">
      <SkipLink />
      <Rail />
      <div className="flex min-w-0 flex-1 flex-col">
        {!research && <TopBar />}
        <main id="main" tabIndex={-1} className={`min-h-0 flex-1 ${research ? 'light overflow-hidden bg-light-bg text-light-text' : 'overflow-hidden outline-none'}`}>
          <div key={pathname} className="fade-in h-full"><Outlet /></div>
        </main>
        {!research && <VerificationStrip />}
      </div>
    </div>
  );
}

export default function Dashboard() {
  return (
    <DashboardProvider>
      <Shell />
    </DashboardProvider>
  );
}
