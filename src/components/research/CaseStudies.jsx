import { getCaseStudies } from '../../data/products.js';
import { peakWind, minPressure, stormWindow, TRACKS } from '../../data/tracks.js';
import { useAsync } from '../../hooks/useAsync.js';
import { fmt } from '../../lib/formatters.js';
import { Skeleton } from '../Skeleton.jsx';

function Stat({ k, v, u }) {
  return (
    <div className="flex items-baseline justify-between border-t border-light-line py-px">
      <dt className="text-sm text-light-muted">{k}</dt>
      <dd className="num m-0 text-sm text-light-text">{v} <span className="text-xs text-light-muted">{u}</span></dd>
    </div>
  );
}

export function CaseStudies() {
  const { data } = useAsync('cases', () => getCaseStudies());
  if (!data) return <Skeleton className="h-[260px] w-full" label="Loading case studies" />;
  return (
    <div className="grid gap-2 md:grid-cols-2">
      {data.map((c) => {
        const storm = TRACKS.find((s) => s.id === c.id);
        const w = storm ? stormWindow(storm) : null;
        return (
          <article key={c.id} className="border border-light-line p-2">
            <h3 className="mb-px text-base text-light-text">{c.title}</h3>
            {storm ? (
              <p className="mb-1 text-sm text-light-muted">
                IBTrACS best track {w.start} to {w.end}. {storm.peakClass}; peak {peakWind(storm)} kt, minimum {minPressure(storm)} hPa.
              </p>
            ) : (
              <p className="mb-1 text-sm text-light-muted">Basin-scale thermocline response, western versus eastern tropical North Indian Ocean (5&ndash;15&deg;N), analysed on {c.date}.</p>
            )}
            <dl className="m-0">
              {storm ? (
                <>
                  <Stat k="Analysis date" v={c.date} u="" />
                  <Stat k="Maximum TCHP along track" v={fmt(c.maxTchp, 0)} u={'kJ cm⁻²'} />
                  <Stat k="Mean D26 along track" v={fmt(c.meanD26, 0)} u="m" />
                  <Stat k="Mean SST along track" v={fmt(c.meanSst, 1)} u={'°C'} />
                  <Stat k={'Mean σ at 100 m'} v={fmt(c.meanSigma, 2)} u={'°C'} />
                </>
              ) : (
                <>
                  <Stat k="Mean D20, 50–70°E" v={fmt(c.westD20, 0)} u="m" />
                  <Stat k="Mean D20, 90–105°E" v={fmt(c.eastD20, 0)} u="m" />
                  <Stat k="West minus east" v={`${c.westD20 - c.eastD20 >= 0 ? '+' : ''}${fmt(c.westD20 - c.eastD20, 0)}`} u="m" />
                </>
              )}
            </dl>
          </article>
        );
      })}
    </div>
  );
}
