const INK = '#0B2038';
const MUTED = '#3D5670';
const DOWN = [92, 70, 48];
const UP = [48, 70, 92];

export function ArchitectureFigure() {
  return (
    <svg viewBox="0 0 1000 300" role="img" aria-label="Encoder, per-pixel satellite embedding and depth decoder" className="h-auto w-full">
      <defs>
        <marker id="arrow2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 z" fill={INK} />
        </marker>
      </defs>
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x={12 + i * 8} y={24 + i * 12} width="108" height="54" fill="#DCEBF7" stroke="#2878B5" />
      ))}
      <text x="12" y="130" fontSize="14" fontWeight="600" fill={INK} fontFamily="IBM Plex Sans">Surface stack t&#8722;6&#8230;t</text>
      <text x="12" y="148" fontSize="12" fill={MUTED} fontFamily="IBM Plex Sans">SST, SSS, SLA, U,V currents,</text>
      <text x="12" y="164" fontSize="12" fill={MUTED} fontFamily="IBM Plex Sans">U,V winds, bathymetry, lat/lon, DOY</text>
      <rect x="12" y="196" width="190" height="64" fill="none" stroke={MUTED} strokeDasharray="4 3" />
      <text x="22" y="218" fontSize="14" fontWeight="600" fill={INK} fontFamily="IBM Plex Sans">Optional in-situ grid</text>
      <text x="22" y="238" fontSize="12" fill={MUTED} fontFamily="IBM Plex Sans">T @ 15 depths, mask, age</text>
      <path d="M210 90 H250" stroke={INK} markerEnd="url(#arrow2)" />
      <rect x="250" y="14" width="440" height="272" rx="4" fill="#DCEBF7" fillOpacity="0.5" stroke="#4F9AD4" strokeDasharray="4 3" />
      <text x="270" y="36" fontSize="14" fontWeight="600" fill="#1B5E96" fontFamily="IBM Plex Sans">CNN&#8211;Transformer encoder</text>
      {DOWN.map((h, i) => (
        <g key={`d${i}`}>
          <rect x={270 + i * 44} y={150 - h} width="30" height={h * 2} fill="#2878B5" fillOpacity="0.5" stroke="#1B5E96" />
          <text x={285 + i * 44} y="262" textAnchor="middle" fontSize="12" fill={MUTED} fontFamily="IBM Plex Mono">C{i + 1}</text>
        </g>
      ))}
      <rect x="410" y="110" width="84" height="80" fill="#F4F8FB" stroke="#1B5E96" />
      <text x="452" y="142" textAnchor="middle" fontSize="14" fontWeight="600" fill={INK} fontFamily="IBM Plex Sans">2 &#215;</text>
      <text x="452" y="160" textAnchor="middle" fontSize="12" fill={INK} fontFamily="IBM Plex Sans">Transformer</text>
      <text x="452" y="176" textAnchor="middle" fontSize="12" fill={MUTED} fontFamily="IBM Plex Mono">~400 tokens</text>
      {UP.map((h, i) => (
        <g key={`u${i}`}>
          <rect x={516 + i * 54} y={150 - h} width="30" height={h * 2} fill="#1B5E96" fillOpacity="0.55" stroke="#123F68" />
          <text x={531 + i * 54} y="262" textAnchor="middle" fontSize="12" fill={MUTED} fontFamily="IBM Plex Mono">U{i + 1}</text>
        </g>
      ))}
      <path d="M690 150 H730" stroke={INK} markerEnd="url(#arrow2)" />
      <rect x="734" y="60" width="96" height="96" fill="#F4F8FB" stroke="#1B5E96" />
      {Array.from({ length: 36 }, (_, k) => (
        <rect key={k} x={734 + (k % 6) * 16} y={60 + Math.floor(k / 6) * 16} width="16" height="16" fill="#2878B5" fillOpacity={0.12 + ((k * 7) % 9) * 0.09} />
      ))}
      <text x="782" y="176" textAnchor="middle" fontSize="14" fontWeight="600" fill={INK} fontFamily="IBM Plex Sans">Embedding z</text>
      <text x="782" y="194" textAnchor="middle" fontSize="12" fill={MUTED} fontFamily="IBM Plex Mono">d = 32&#8211;64 per cell</text>
      <path d="M834 108 H866" stroke={INK} markerEnd="url(#arrow2)" />
      <rect x="868" y="84" width="52" height="48" rx="4" fill="#1B5E96" stroke="#123F68" />
      <text x="894" y="104" textAnchor="middle" fontSize="12" fill="#E8F1F8" fontFamily="IBM Plex Sans">Shared</text>
      <text x="894" y="120" textAnchor="middle" fontSize="12" fill="#E8F1F8" fontFamily="IBM Plex Sans">MLP</text>
      <path d="M920 108 H940" stroke={INK} markerEnd="url(#arrow2)" />
      <path d="M958 40 C 946 90, 970 150, 952 280" fill="none" stroke="#1B5E96" strokeWidth="2" />
      <path d="M958 40 C 946 90, 970 150, 952 280" fill="none" stroke="#4F9AD4" strokeOpacity="0.35" strokeWidth="14" />
      <text x="958" y="296" textAnchor="middle" fontSize="12" fill={MUTED} fontFamily="IBM Plex Sans">15 depths: &#956; &#177; &#963;</text>
    </svg>
  );
}
