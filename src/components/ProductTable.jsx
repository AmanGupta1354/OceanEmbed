import { fmt } from '../lib/formatters.js';
import { Skeleton } from './Skeleton.jsx';

function Row({ k, v, u, hot }) {
  return (
    <div className="flex items-baseline justify-between border-t border-line py-px">
      <dt className="text-sm text-ink-muted">{k}</dt>
      <dd className={`num m-0 text-sm ${hot ? 'text-heat-500' : 'text-ink'}`}>
        {v} <span className="text-xs text-ink-muted">{u}</span>
      </dd>
    </div>
  );
}

export function ProductTable({ profile, loading }) {
  if (loading || !profile) return <Skeleton className="h-[96px] w-full" label="Loading indicators" />;
  if (!profile.ocean) return null;
  const dash = '\u2013';
  return (
    <dl className="m-0 grid grid-cols-2 gap-x-2" aria-label="Derived indicators at the selected point">
      <Row k="SST" v={fmt(profile.sst, 1)} u={'\u00b0C'} />
      <Row k="D26" v={profile.d26 === null ? dash : fmt(profile.d26, 0)} u="m" />
      <Row k="D20" v={profile.d20 === null ? dash : fmt(profile.d20, 0)} u="m" />
      <Row k="MLD" v={fmt(profile.mld, 0)} u="m" />
      <Row k="TCHP" v={fmt(profile.tchp, 0)} u={'kJ cm\u207b\u00b2'} />
      <Row k="SST anomaly" v={`${profile.sstAnomaly >= 0 ? '+' : ''}${fmt(profile.sstAnomaly, 1)}`} u={'\u00b0C'} />
      <Row k="Heatwave, 10 m" v={profile.heatwave >= 5 ? 'Active' : 'None'} u={`${profile.heatwave} d`} hot={profile.heatwave >= 5} />
      <Row k="Seabed" v={profile.bottom > 4000 ? '>4000' : fmt(profile.bottom, 0)} u="m" />
    </dl>
  );
}
