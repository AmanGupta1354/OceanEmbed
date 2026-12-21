import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import Landing from './pages/Landing.jsx';

const Dashboard = lazy(() => import('./pages/Dashboard.jsx'));
const Cyclone = lazy(() => import('./pages/Cyclone.jsx'));
const Fisheries = lazy(() => import('./pages/Fisheries.jsx'));
const Reef = lazy(() => import('./pages/Reef.jsx'));
const Observing = lazy(() => import('./pages/Observing.jsx'));
const Research = lazy(() => import('./pages/Research.jsx'));

export function App() {
  return (
    <Suspense fallback={<div className="h-full bg-navy-950" />}>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/dashboard" element={<Dashboard />}>
          <Route index element={<Cyclone />} />
          <Route path="cyclone" element={<Cyclone />} />
          <Route path="fisheries" element={<Fisheries />} />
          <Route path="reef" element={<Reef />} />
          <Route path="observing" element={<Observing />} />
          <Route path="research" element={<Research />} />
        </Route>
        <Route path="*" element={<Landing />} />
      </Routes>
    </Suspense>
  );
}
