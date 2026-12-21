import { useDashboard } from '../hooks/dashboardContext.js';
import { SkillPanel } from '../components/SkillPanel.jsx';
import { TchpPanel } from '../components/TchpPanel.jsx';
import { Workspace } from '../components/dashboard/Workspace.jsx';

export default function Cyclone() {
  const { date, mode, depthIndex } = useDashboard();
  return (
    <Workspace overlays={['argo', 'tracks', 'targets', 'sigma', 'regimes']}>
      {() => (
        <>
          <TchpPanel date={date} mode={mode} />
          <SkillPanel date={date} depthIndex={depthIndex} />
        </>
      )}
    </Workspace>
  );
}
