import { useCallback, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { DEFAULT_DATE, MODES, PROFILE_DEFAULT_POINT, TABS } from '../../lib/constants.js';
import { DashboardContext } from '../../hooks/dashboardContext.js';
import { todayIso } from '../../lib/formatters.js';

const DEFAULT_LAYERS_ON = { argo: true, tracks: true, targets: true, sigma: false, regimes: false };
const TAB_LAYERS_ON = {
  cyclone: { argo: true, tracks: true, targets: true, sigma: false, regimes: false },
  fisheries: { argo: true, tracks: false, targets: false, sigma: false, regimes: true },
  reef: { argo: false, tracks: false, targets: false, sigma: false, regimes: false },
  observing: { argo: true, tracks: false, targets: true, sigma: true, regimes: false },
};

export const tabFromPath = (pathname) => TABS.find((t) => pathname.endsWith(`/${t.id}`))?.id || 'cyclone';

export function DashboardProvider({ children }) {
  const { pathname } = useLocation();
  const initialTab = TABS.find((t) => t.id === tabFromPath(pathname));
  const [date, setDate] = useState(DEFAULT_DATE < todayIso() ? DEFAULT_DATE : todayIso());
  const [depthIndex, setDepthIndex] = useState(initialTab.defaultDepth);
  const [layer, setLayer] = useState(initialTab.defaultLayer);
  const [mode, setMode] = useState(MODES[0].id);
  const [point, setPoint] = useState(PROFILE_DEFAULT_POINT);
  const [layersOn, setLayersOn] = useState(TAB_LAYERS_ON[initialTab.id] || DEFAULT_LAYERS_ON);

  const toggleLayer = useCallback((id) => setLayersOn((s) => ({ ...s, [id]: !s[id] })), []);
  const activateTab = useCallback((id) => {
    const tab = TABS.find((t) => t.id === id);
    setDepthIndex(tab.defaultDepth);
    setLayer(tab.defaultLayer);
    if (TAB_LAYERS_ON[id]) setLayersOn(TAB_LAYERS_ON[id]);
  }, []);

  const value = useMemo(
    () => ({ date, setDate, depthIndex, setDepthIndex, layer, setLayer, mode, setMode, point, setPoint, layersOn, toggleLayer, activateTab }),
    [date, depthIndex, layer, mode, point, layersOn, toggleLayer, activateTab],
  );
  return <DashboardContext.Provider value={value}>{children}</DashboardContext.Provider>;
}
