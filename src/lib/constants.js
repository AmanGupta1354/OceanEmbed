export const TEAM = {
  name: 'Team Dark Neuron',
  members: ['Aman Gupta', 'Darshan Davda', 'Mayuresh Gavankar'],
};

export const DOMAIN = { latMin: 5, latMax: 30, lonMin: 45, lonMax: 105, res: 0.25 };
export const GRID_ROWS = 100;
export const GRID_COLS = 240;
export const GRID_SIZE = GRID_ROWS * GRID_COLS;

export const DEPTHS = [0, 5, 10, 20, 30, 50, 75, 100, 150, 200, 300, 400, 500, 700, 1000];
export const DEFAULT_DEPTH_INDEX = 7;
export const MAX_DEPTH = 1000;
export const DEEP_TEMP = 8;
export const DEEP_TEMP_TOLERANCE = 0.4;

export const MIN_DATE = '2017-01-01';
export const DEFAULT_DATE = '2020-05-19';
export const MS_PER_DAY = 86400000;
export const DAYS_PER_YEAR = 365.25;

export const LATENCY_MIN_MS = 150;
export const LATENCY_MAX_MS = 400;
export const CACHE_LIMIT = 6;

export const RHO_SEA = 1025;
export const CP_SEA = 3985;
export const J_M2_PER_KJ_CM2 = 1e7;
export const TCHP_REF_TEMP = 26;
export const D20_TEMP = 20;
export const MLD_CRITERION = 0.2;
export const MLD_REF_DEPTH = 10;

export const HEATWAVE_DAYS = 5;
export const HEATWAVE_PERCENTILE = 0.9;
export const HEATWAVE_REF_DATES = 24;
export const HEATWAVE_REF_COLUMNS = 400;

export const ARGO_FLOAT_COUNT = 64;
export const ARGO_CYCLE_DAYS = 10;
export const FUSION_RADIUS_DEG = 3;
export const FUSION_SIGMA_FACTOR = 0.55;
export const TARGET_COUNT = 12;
export const TARGET_SEPARATION_DEG = 3.5;

export const SIGMA_BY_LEVEL = [0.3, 0.31, 0.33, 0.38, 0.44, 0.58, 0.72, 0.84, 0.92, 0.96, 0.98, 0.95, 0.9, 0.82, 0.75];
export const RMSE_BY_LEVEL = [0.32, 0.33, 0.35, 0.4, 0.46, 0.62, 0.78, 0.88, 0.96, 0.98, 0.95, 0.88, 0.82, 0.76, 0.7];
export const CLIM_RMSE_BY_LEVEL = [0.9, 0.95, 1.05, 1.25, 1.45, 1.75, 1.95, 2.0, 1.9, 1.75, 1.45, 1.2, 1.05, 0.9, 0.8];
export const COAST_SIGMA_GAIN = 0.6;
export const COAST_SIGMA_RANGE_DEG = 1.5;
export const EDDY_SIGMA_GAIN = 0.35;
export const SKILL_WINDOW_DAYS = 30;

export const CYCLONE_LEAD_DAYS = 8;
export const CYCLONE_WIND_THRESHOLDS = [
  { min: 0, label: 'Depression' },
  { min: 34, label: 'Cyclonic storm' },
  { min: 48, label: 'Severe cyclonic storm' },
  { min: 64, label: 'Very severe cyclonic storm' },
  { min: 90, label: 'Extremely severe cyclonic storm' },
  { min: 120, label: 'Super cyclonic storm' },
];

export const LAYERS = [
  { id: 'temp', label: 'Temperature', unit: '°C', range: [4, 32], depthDependent: true },
  { id: 'anomaly', label: 'Temperature anomaly', unit: '°C', range: [-3, 3], depthDependent: true },
  { id: 'sigma', label: 'Uncertainty (σ)', unit: '°C', range: [0.2, 1.6], depthDependent: true },
  { id: 'd20', label: 'Thermocline depth (D20)', unit: 'm', range: [20, 220], depthDependent: false },
  { id: 'd26', label: '26°C isotherm depth (D26)', unit: 'm', range: [0, 140], depthDependent: false },
  { id: 'mld', label: 'Mixed-layer depth (MLD)', unit: 'm', range: [5, 90], depthDependent: false },
  { id: 'tchp', label: 'Cyclone heat potential (TCHP)', unit: 'kJ cm⁻²', range: [0, 140], depthDependent: false },
  { id: 'heatwave', label: 'Subsurface heatwave days', unit: 'd', range: [0, 5], depthDependent: true },
];

export const MODES = [
  { id: 'surface', label: 'Surface-only' },
  { id: 'fusion', label: 'Fusion' },
];

export const TABS = [
  { id: 'cyclone', label: 'Cyclone', defaultLayer: 'anomaly', defaultDepth: 7 },
  { id: 'fisheries', label: 'Fisheries', defaultLayer: 'd20', defaultDepth: 7 },
  { id: 'reef', label: 'Reef', defaultLayer: 'heatwave', defaultDepth: 2 },
  { id: 'observing', label: 'Observing', defaultLayer: 'sigma', defaultDepth: 7 },
  { id: 'research', label: 'Research', defaultLayer: 'temp', defaultDepth: 7 },
];

export const MAP_LAYERS = [
  { id: 'argo', label: 'Argo floats' },
  { id: 'tracks', label: 'Cyclone tracks' },
  { id: 'targets', label: 'Observation targets' },
  { id: 'sigma', label: 'σ contours' },
  { id: 'regimes', label: 'Regime clusters' },
];

export const REGIME_COUNT = 5;
export const SIGMA_CONTOUR_LEVELS = [0.6, 0.8, 1.0];
export const FIELD_OPACITY = 0.82;
export const MAP_ZOOM = { min: 2, max: 9, initial: 4 };
export const MAP_CENTER = [17.5, 75];

export const REEF_SITES = [
  { id: 'lakshadweep', name: 'Lakshadweep', lat: 10.6, lon: 72.6 },
  { id: 'andaman', name: 'Andaman Islands', lat: 12.0, lon: 92.8 },
  { id: 'mannar', name: 'Gulf of Mannar', lat: 8.9, lon: 79.1 },
  { id: 'kutch', name: 'Gulf of Kutch', lat: 22.4, lon: 69.6 },
  { id: 'mergui', name: 'Mergui Archipelago', lat: 11.8, lon: 98.2 },
  { id: 'nicobar', name: 'Nicobar Islands', lat: 8.0, lon: 93.8 },
];

export const FISHING_GROUNDS = [
  { id: 'kerala', name: 'Kerala shelf break', lat: 10, lon: 74.5 },
  { id: 'gujarat', name: 'Gujarat coast', lat: 20.5, lon: 70 },
  { id: 'oman', name: 'Oman upwelling', lat: 19, lon: 58.5 },
  { id: 'odisha', name: 'Odisha coast', lat: 19.5, lon: 86.5 },
  { id: 'srilanka', name: 'Sri Lanka dome', lat: 7.5, lon: 82 },
  { id: 'tamil', name: 'Coromandel coast', lat: 13, lon: 81 },
];

export const TRANSECT_LAT = 15;
export const SKILL_CLASS_LABELS = { ok: 'Nominal', warn: 'Degraded', fallback: 'Climatology fallback' };
export const PIPELINE_LATENCY_DAYS = 1;
export const TIME_AXIS_DAYS = 30;

export const INPUT_PRODUCTS = [
  { id: 'sst', label: 'SST', product: 'OSTIA' },
  { id: 'sss', label: 'SSS', product: 'Multi-obs SSS' },
  { id: 'sla', label: 'SLA', product: 'DUACS L4' },
  { id: 'cur', label: 'Currents', product: 'OSCAR v2' },
  { id: 'wind', label: 'Winds', product: 'CCMP v3' },
  { id: 'argo', label: 'Argo', product: 'Argo GDAC' },
];

export const REVEAL_OFFSET_PX = 24;
export const REVEAL_DURATION_S = 0.7;
export const REVEAL_STAGGER_S = 0.08;
export const REVEAL_START = 'top 85%';

export const PARTICLE_COUNT = 40000;
export const PARTICLE_FONT_PX = 240;
export const PARTICLE_TEXT = 'OceanEmbed';
export const PARTICLE_MAX_WIDTH_PX = 1000;
export const PARTICLE_WIDTH_RATIO = 0.8;
export const PARTICLE_SIZE_PX = 2;
export const PARTICLE_SPRING = 6;
export const PARTICLE_DAMPING = 3.4;
export const PARTICLE_REPEL_RADIUS = 96;
export const PARTICLE_REPEL_FORCE = 5200;
export const PARTICLE_CURL_GAIN = 16;
export const PARTICLE_CURL_SCALE = 170;
export const PARTICLE_CURL_SPEED = 0.18;
export const PARTICLE_DISPERSE_MIN = 120;
export const PARTICLE_DISPERSE_MAX = 520;
export const PARTICLE_GRID_W = 56;
export const PARTICLE_GRID_H = 20;
export const PARTICLE_COLORS = ['#86BDE6', '#DCEBF7', '#4F9AD4'];
export const HERO_SCROLL_FRACTION = 0.8;

export const WAVE_LAYERS = 7;
export const WAVE_SPEED = 0.00035;

export const NAV_LINKS = [
  { href: '#problem', label: 'Problem' },
  { href: '#method', label: 'Method' },
  { href: '#modes', label: 'Modes' },
  { href: '#products', label: 'Products' },
  { href: '#validation', label: 'Validation' },
  { href: '#pipeline', label: 'Pipeline' },
];

export const FIELD_IMAGE_WIDTH = 960;
export const FIELD_IMAGE_HEIGHT = 424;
export const REGIME_OPACITY = 0.55;
export const GRATICULE_STEP_DEG = 5;
export const TILE_URL_DARK = 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}';
export const TILE_URL_LIGHT = 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}';
export const TILE_ATTRIBUTION = 'Tiles © Esri';
export const TCHP_INTENSIFICATION_THRESHOLD = 50;
export const PROFILE_DEFAULT_POINT = { lat: 16.5, lon: 89.2 };
export const COLORBAR_TICKS = 7;

export const TILE_PROBE_URL = 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/4/7/11';
export const MAP_FIT_PADDING_PX = 2;
export const MAP_BREAKPOINT_PX = 1280;
export const MAP_MAX_BOUNDS = [[-14, 25], [50, 128]];
export const MAP_LABELS = [
  { text: 'Arabian Sea', lat: 15.5, lon: 62, kind: 'sea' },
  { text: 'Bay of Bengal', lat: 15, lon: 88, kind: 'sea' },
  { text: 'Indian Ocean', lat: 7, lon: 74, kind: 'sea' },
  { text: 'Andaman Sea', lat: 11.5, lon: 96.5, kind: 'sea' },
  { text: 'India', lat: 22.5, lon: 78, kind: 'land' },
  { text: 'Pakistan', lat: 28.2, lon: 68.5, kind: 'land' },
  { text: 'Iran', lat: 29, lon: 55, kind: 'land' },
  { text: 'Oman', lat: 20.5, lon: 56.5, kind: 'land' },
  { text: 'Bangladesh', lat: 24.2, lon: 90.2, kind: 'land' },
  { text: 'Myanmar', lat: 21.5, lon: 96, kind: 'land' },
  { text: 'Sri Lanka', lat: 7.6, lon: 80.8, kind: 'land' },
  { text: 'Thailand', lat: 16.5, lon: 101, kind: 'land' },
  { text: 'Somalia', lat: 7, lon: 47.5, kind: 'land' },
];

export const ROBUSTNESS_SCENARIOS = [
  { id: 'fusion', label: 'Fusion, Argo profiles present', factor: 0.82, note: 'Estimate is pulled toward the in-situ profile; σ contracts around it.' },
  { id: 'surface', label: 'Surface-only, all inputs', factor: 1, note: 'Reference configuration for coverage.' },
  { id: 'late', label: 'One surface input late', factor: 1.06, note: 'Channel dropout: the model runs on the remaining channels; σ widens.' },
  { id: 'fallback', label: 'Three or more inputs missing', factor: null, note: 'Climatology is served with a visible flag, never silently.' },
];

export const SPLIT_YEARS = { start: 1993, end: 2026, train: [1993, 2014], valid: [2015, 2016], test: [2017, 2026] };
export const SPLIT_EVENTS = [
  { year: 2019, label: 'Fani, +IOD' },
  { year: 2020, label: 'Amphan' },
  { year: 2023, label: 'Mocha' },
];
export const THERMOCLINE_LEVELS = [5, 9];
export const RESEARCH_SCROLL_OFFSET_PX = 24;
