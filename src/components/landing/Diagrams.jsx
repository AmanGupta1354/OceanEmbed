const LAYERS = ['SST', 'SSS', 'SLA', 'U, V currents', 'U, V winds'];
const LAYER_FILL = ['#E8833A', '#2878B5', '#6EC6D9', '#4F9AD4', '#86BDE6'];

export function StackDiagram() {
  return (
    <svg viewBox="0 0 560 280" role="img" aria-label="Five surface fields stacked, with an optional in-situ grid" className="h-full w-full">
      {LAYERS.map((l, i) => (
        <g key={l} transform={`translate(${20 + i * 14}, ${20 + i * 34})`}>
          <rect width="250" height="48" fill={LAYER_FILL[i]} fillOpacity="0.28" stroke={LAYER_FILL[i]} />
          <text x="10" y="29" fill="#E8F1F8" fontSize="14" fontFamily="IBM Plex Mono">{l}</text>
        </g>
      ))}
      <path d="M330 120 H390" stroke="#4F9AD4" strokeWidth="1" />
      <path d="M384 114 L392 120 L384 126" fill="none" stroke="#4F9AD4" />
      <rect x="400" y="90" width="140" height="64" fill="none" stroke="#86BDE6" />
      <text x="410" y="116" fill="#E8F1F8" fontSize="14" fontFamily="IBM Plex Sans">Encoder</text>
      <text x="410" y="138" fill="#9DB6CB" fontSize="12" fontFamily="IBM Plex Mono">7 days, 0.25&#176;</text>
      <rect x="320" y="210" width="220" height="52" fill="none" stroke="#9DB6CB" strokeDasharray="4 4" />
      {[0, 1, 2, 3, 4, 5, 6].map((k) => (
        <circle key={k} cx={336 + ((k * 53) % 188)} cy={226 + ((k * 17) % 26)} r="3" fill="#E8F1F8" />
      ))}
      <text x="330" y="204" fill="#9DB6CB" fontSize="12" fontFamily="IBM Plex Sans">Optional in-situ grid</text>
      <path d="M430 210 V160" stroke="#9DB6CB" strokeDasharray="4 4" />
    </svg>
  );
}

const DOWN = [88, 66, 46];
const UP = [46, 66, 88];

export function EncoderDiagram() {
  return (
    <svg viewBox="0 0 560 280" role="img" aria-label="CNN down-sampling, two Transformer blocks, up-sampling, embedding vector" className="h-full w-full">
      {DOWN.map((h, i) => (
        <g key={`d${i}`}>
          <rect x={16 + i * 50} y={140 - h} width="34" height={h * 2} fill="#2878B5" fillOpacity="0.35" stroke="#4F9AD4" />
          <text x={16 + i * 50 + 17} y="250" textAnchor="middle" fill="#9DB6CB" fontSize="12" fontFamily="IBM Plex Mono">C{i + 1}</text>
        </g>
      ))}
      <rect x="166" y="96" width="106" height="88" fill="none" stroke="#86BDE6" />
      <text x="219" y="124" textAnchor="middle" fill="#E8F1F8" fontSize="14" fontFamily="IBM Plex Sans">2 &#215;</text><text x="219" y="142" textAnchor="middle" fill="#E8F1F8" fontSize="14" fontFamily="IBM Plex Sans">Transformer</text>
      <text x="219" y="166" textAnchor="middle" fill="#9DB6CB" fontSize="12" fontFamily="IBM Plex Mono">~400 tokens</text>
      {UP.map((h, i) => (
        <g key={`u${i}`}>
          <rect x={280 + i * 50} y={140 - h} width="34" height={h * 2} fill="#1B5E96" fillOpacity="0.5" stroke="#86BDE6" />
          <text x={280 + i * 50 + 17} y="250" textAnchor="middle" fill="#9DB6CB" fontSize="12" fontFamily="IBM Plex Mono">U{i + 1}</text>
        </g>
      ))}
      <path d="M440 140 H470" stroke="#4F9AD4" />
      <rect x="474" y="60" width="64" height="160" fill="none" stroke="#86BDE6" />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((k) => (
        <rect key={k} x="490" y={72 + k * 18} width="32" height="14" fill="#4F9AD4" fillOpacity={0.25 + (k % 4) * 0.18} />
      ))}
      <text x="506" y="244" textAnchor="middle" fill="#E8F1F8" fontSize="14" fontFamily="IBM Plex Mono">z, d=32&#8211;64</text>
    </svg>
  );
}
