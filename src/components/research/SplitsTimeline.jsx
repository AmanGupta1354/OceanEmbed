import { SPLIT_EVENTS, SPLIT_YEARS } from '../../lib/constants.js';

const W = 900;
const H = 96;
const PAD = 16;
const x = (yr) => PAD + ((yr - SPLIT_YEARS.start) / (SPLIT_YEARS.end - SPLIT_YEARS.start)) * (W - 2 * PAD);

export function SplitsTimeline() {
  const bars = [
    { label: 'Train 1993–2014', from: SPLIT_YEARS.train[0], to: SPLIT_YEARS.train[1] + 1, fill: '#1B5E96', text: '#E8F1F8' },
    { label: 'Validate', from: SPLIT_YEARS.valid[0], to: SPLIT_YEARS.valid[1] + 1, fill: '#86BDE6', text: '#0B2038' },
    { label: 'Test 2017 onward', from: SPLIT_YEARS.test[0], to: SPLIT_YEARS.test[1], fill: '#4F9AD4', text: '#0B2038' },
  ];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Year-block splits: train 1993 to 2014, validate 2015 to 2016, test 2017 onward, with cyclone events marked" className="h-auto w-full">
      {bars.map((b) => (
        <g key={b.label}>
          <rect x={x(b.from)} y="40" width={x(b.to) - x(b.from) - 2} height="28" fill={b.fill} />
          <text x={x(b.from) + 6} y="59" fontSize="12" fill={b.text} fontFamily="IBM Plex Sans">{b.label}</text>
        </g>
      ))}
      {SPLIT_EVENTS.map((e) => (
        <g key={e.label}>
          <line x1={x(e.year + 0.4)} x2={x(e.year + 0.4)} y1="26" y2="40" stroke="#0B2038" />
          <text x={x(e.year + 0.4)} y="20" textAnchor="middle" fontSize="12" fill="#0B2038" fontFamily="IBM Plex Mono">{e.label}</text>
        </g>
      ))}
      {[1993, 2000, 2010, 2017, 2026].map((yr) => (
        <text key={yr} x={x(yr)} y="88" textAnchor="middle" fontSize="12" fill="#3D5670" fontFamily="IBM Plex Mono">{yr}</text>
      ))}
    </svg>
  );
}
