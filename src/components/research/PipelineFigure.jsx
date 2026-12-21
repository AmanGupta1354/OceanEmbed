const INK = '#0B2038';
const MUTED = '#3D5670';

function Box({ x, y, w, h, title, lines = [], fill, stroke, dashed = false, bullets = true }) {
  const dark = fill === '#1B5E96';
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="4" fill={fill} stroke={stroke} strokeWidth="1" strokeDasharray={dashed ? '4 3' : undefined} />
      <text x={x + 10} y={y + 20} fontSize="14" fontWeight="600" fill={dark ? '#E8F1F8' : INK} fontFamily="IBM Plex Sans">{title}</text>
      {lines.map((l, i) => (
        <text key={l} x={x + 10} y={y + 40 + i * 16} fontSize="12" fill={dark ? '#DCEBF7' : MUTED} fontFamily="IBM Plex Sans">{bullets ? `• ${l}` : l}</text>
      ))}
    </g>
  );
}

function Arrow({ d, dashed = false }) {
  return <path d={d} fill="none" stroke={INK} strokeWidth="1.2" strokeDasharray={dashed ? '4 3' : undefined} markerEnd="url(#arrow)" />;
}

export function PipelineFigure() {
  return (
    <svg viewBox="0 0 1120 360" role="img" aria-label="OceanEmbed pipeline: offline training lane and daily operations lane sharing one model" className="h-auto w-full">
      <defs>
        <marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 z" fill={INK} />
        </marker>
      </defs>
      <rect x="4" y="4" width="1112" height="168" rx="4" fill="#DCEBF7" fillOpacity="0.55" stroke="#86BDE6" strokeDasharray="4 3" />
      <text x="16" y="24" fontSize="12" fontWeight="600" fill="#1B5E96" fontFamily="IBM Plex Mono">OFFLINE TRAINING</text>
      <Box x={20} y={36} w={150} h={124} title="Satellite inputs" lines={['SST', 'SSS', 'SLA', 'Currents U, V', 'Winds U, V']} fill="#DCEBF7" stroke="#2878B5" />
      <Box x={214} y={36} w={170} h={92} title="Harmonisation" lines={['QC', 'regrid 0.25° daily', '7-day stack', 'climatology removal']} fill="#F4F8FB" stroke="#2878B5" />
      <Box x={440} y={28} w={230} h={132} title="OceanEmbed model" lines={['CNN–Transformer encoder', 'satellite embedding z (per pixel)', 'depth decoder', '15 levels: μ, σ']} fill="#1B5E96" stroke="#123F68" bullets={false} />
      <Box x={742} y={36} w={170} h={92} title="Evaluation" lines={['gridded Argo', 'held-out floats', 'baselines', 'GLORYS ceiling']} fill="#F4F8FB" stroke="#2878B5" />
      <Arrow d="M170 90 H212" />
      <Arrow d="M384 90 H438" />
      <Arrow d="M670 90 H740" />
      <Box x={214} y={138} w={170} h={24} title="" fill="#DCEBF7" stroke="#2878B5" />
      <text x="224" y="155" fontSize="12" fontWeight="600" fill={INK} fontFamily="IBM Plex Sans">GLORYS target (15 std depths)</text>
      <Box x={742} y={138} w={170} h={24} title="" fill="#DCEBF7" stroke="#2878B5" dashed />
      <text x="752" y="155" fontSize="12" fontWeight="600" fill={INK} fontFamily="IBM Plex Sans">Simulated sparse profiles</text>
      <Arrow d="M384 150 H438" />
      <Arrow d="M742 150 H672" dashed />
      <rect x="4" y="188" width="1112" height="168" rx="4" fill="#DCEBF7" fillOpacity="0.35" stroke="#86BDE6" strokeDasharray="4 3" />
      <text x="16" y="208" fontSize="12" fontWeight="600" fill="#1B5E96" fontFamily="IBM Plex Mono">DAILY OPERATIONS (T+1)</text>
      <Box x={20} y={222} w={150} h={50} title="NRT satellite inputs" fill="#DCEBF7" stroke="#2878B5" />
      <Box x={20} y={284} w={150} h={50} title="Optional: new Argo / glider profiles" fill="#F4F8FB" stroke="#2878B5" dashed />
      <Box x={214} y={254} w={110} h={50} title="Harmonise" fill="#F4F8FB" stroke="#2878B5" />
      <Box x={380} y={212} w={230} h={132} title="OceanEmbed model" lines={['CNN–Transformer encoder', 'satellite embedding z (per pixel)', 'depth decoder', '15 levels: μ, σ (ONNX, CPU)']} fill="#1B5E96" stroke="#123F68" bullets={false} />
      <Box x={670} y={212} w={190} h={132} title="Decision products" lines={['TCHP / D26', 'D20 / MLD', 'marine-heatwave flags', 'reef heat stress', 'observation targets']} fill="#F4F8FB" stroke="#2878B5" />
      <Box x={910} y={226} w={190} h={104} title="Delivery" lines={['versioned Zarr/NetCDF', 'read-only API', 'role-based dashboard']} fill="#F4F8FB" stroke="#2878B5" />
      <Arrow d="M170 247 H190 V279 H212" />
      <Arrow d="M170 309 H190 V279" />
      <Arrow d="M324 279 H378" />
      <Arrow d="M610 279 H668" />
      <Arrow d="M860 279 H908" />
      <Arrow d="M495 212 V162" />
      <Arrow d="M1005 226 V190 H950 V82 H914" dashed />
      <text x="956" y="182" fontSize="12" fill={MUTED} fontFamily="IBM Plex Sans">live verification</text><text x="956" y="168" fontSize="12" fill={MUTED} fontFamily="IBM Plex Sans">vs new Argo</text>
      <text x="214" y="326" fontSize="12" fill={MUTED} fontFamily="IBM Plex Sans">missing inputs:</text><text x="214" y="342" fontSize="12" fill={MUTED} fontFamily="IBM Plex Sans">climatology + flag</text>
    </svg>
  );
}
