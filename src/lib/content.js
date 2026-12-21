export const TITLE = 'OceanEmbed: Satellite Embedding-Based Deep Learning Framework for Reconstruction of Subsurface Ocean Temperature';

export const ABSTRACT =
  'OceanEmbed reconstructs daily 3D ocean temperature at 15 standard depths (0–1000 m) over the North Indian Ocean (5°–30°N, 45°–105°E) at 0.25° from satellite SST, SSS, SLA, surface currents and winds. A CNN–Transformer encoder compresses a 7-day surface stack into a per-pixel satellite embedding; a shared depth decoder predicts temperature with calibrated uncertainty. One model runs surface-only or fuses whatever sparse in-situ profiles exist that day. Profiles become decision products (cyclone heat potential, thermocline and mixed-layer depth, subsurface heatwave and reef heat-stress indices, and an observation-targeting map) served by a daily, CPU-only pipeline and validated against INCOIS gridded Argo and held-out Argo floats, with GLORYS’s own error as the reference ceiling.';

export const KEYWORDS = ['Subsurface temperature', 'Satellite embedding', 'Observation fusion', 'Uncertainty', 'Cyclone heat potential', 'North Indian Ocean'];

export const PROBLEM = [
  'Subsurface temperature governs cyclone intensification, marine heatwaves, fish habitat and ocean–monsoon coupling, yet in-situ profiles are sparse [9]. Satellite surface fields carry subsurface signatures (thermocline displacement, eddies, mixing, remotely forced waves), but the mapping is nonlinear and regime-dependent across the Arabian Sea, the Bay of Bengal and monsoon phases.',
  'Existing 3D fields, reanalyses [1] and statistical merges such as ARMOR3D [2], are costly to run or rerun, rarely carry per-pixel uncertainty, and are not packaged as decisions. A learned model runs in seconds, making daily ensembles, reruns and what-if queries effectively free.',
];

export const GAP =
  'A fast, uncertainty-aware estimate that works from surface data alone, improves with any in-situ profile, and outputs decision-ready indicators.';

export const USERS = [
  ['Cyclone desks (IMD, INCOIS)', 'TCHP and 26 °C isotherm depth, with σ'],
  ['Fisheries advisories', 'Thermocline depth (D20), mixed-layer depth'],
  ['Reef managers', 'Subsurface heat stress at 5–30 m'],
  ['Argo and glider planners', 'Uncertainty-ranked observation targets'],
  ['Research, assimilation', 'Profiles + σ as NetCDF/Zarr'],
];

export const SOLUTION = [
  ['Satellite embedding', 'A per-cell latent vector z (d = 32–64) summarising the multi-day surface neighbourhood. As the only path to the output, it is reusable and clusterable into ocean regimes.'],
  ['Dual-mode fusion', 'Optional sparse in-situ channels, so one model serves surface-only coverage and operational use.'],
  ['Calibrated uncertainty', 'σ at every level (variance head plus small ensemble).'],
  ['Decision products', 'Derived deterministically from each profile.'],
];

export const MODEL_TEXT = [
  ['Inputs', 'SST, SSS, SLA, currents and winds (U, V) for days t−6…t, plus bathymetry, lat/lon and day-of-year; optionally a sparse grid of in-situ temperature at 15 depths with mask and age channels.'],
  ['Architecture', 'A residual CNN down-samples to 1/8 resolution; two Transformer blocks at the bottleneck (~400 tokens) capture basin-scale links such as coastal Kelvin waves travelling from the Bay of Bengal into the Arabian Sea. An up-sampling path outputs z per cell, and a shared MLP maps z to mean and log-variance at the 15 standard depths.'],
  ['Targets and loss', 'GLORYS [1] is interpolated to the standard depths and expressed as anomalies from a daily climatology, standardised per depth, so no hand-tuned depth weights are needed. Training minimises a bathymetry-masked Gaussian negative log-likelihood. No monotonic-with-depth constraint is imposed: the Bay of Bengal has winter temperature inversions.'],
  ['Robustness', 'Channel dropout tolerates late input products. Simulated profiles (0 to N GLORYS columns at historical Argo positions, with noise, and none on many days) teaches the model to use observations without depending on them.'],
];

export const DATA_TABLE = [
  { group: 'Inputs (all regridded to 0.25°, daily)' },
  { v: 'SST', p: 'OSTIA', r: '3', n: '0.05°, daily' },
  { v: 'SSS', p: 'Multi-obs SSS', r: '4', n: '0.125°, daily' },
  { v: 'SLA', p: 'DUACS L4', r: '5', n: '0.25°, daily' },
  { v: 'Currents', p: 'OSCAR v2', r: '6', n: '0.25°, daily' },
  { v: 'Winds', p: 'CCMP v3', r: '7', n: '0.25°, 6-hourly' },
  { group: 'Target and evaluation' },
  { v: 'Temp.', p: 'GLORYS12 (target)', r: '1', n: '1/12°, 50 levels' },
  { v: 'Temp.', p: 'INCOIS gridded Argo', r: '8', n: '1°, monthly' },
  { v: 'Profiles', p: 'Argo GDAC (fusion/eval.)', r: '9', n: 'point, daily' },
];

export const SPLITS =
  'Year blocks with buffer gaps: train 1993–2014, validate 2015–16, test 2017 onward, including cyclones Fani (2019), Amphan (2020), Mocha (2023) and the 2019 positive Indian Ocean Dipole.';

export const EVAL_MODES = [
  ['Surface-only', 'Gridded Argo (1°, monthly)', 'Skill vs. observations unseen in training'],
  ['Fusion', 'Held-out Argo floats (daily)', 'Value of in-situ data; daily skill'],
  ['Emulation', 'GLORYS test years', 'Fidelity of the learned mapping'],
  ['Ceiling', 'GLORYS vs. gridded Argo', 'Best achievable from GLORYS'],
];

export const METRICS =
  'RMSE, bias, correlation and skill relative to climatology, per depth × basin × season × event; σ calibration (spread–error agreement).';
export const BASELINES = 'Climatology, linear regression, gradient-boosted trees, and ARMOR3D [2] where available.';
export const HEADLINE =
  'Headline results focus on the 50–300 m thermocline band, where surface-to-depth inference is most demanding and most valuable.';

export const PRODUCTS = [
  { id: 'cyclone', name: 'Cyclone', body: 'Tropical cyclone heat potential (TCHP) and 26 °C isotherm depth.', tab: 'cyclone', metric: 'kJ cm⁻²' },
  { id: 'fisheries', name: 'Fisheries', body: 'Thermocline depth (D20) and mixed-layer depth.', tab: 'fisheries', metric: 'm' },
  { id: 'reef', name: 'Marine heatwaves and reef stress', body: 'Subsurface flags where anomalies exceed the climatological 90th percentile for several days; reef heat stress at 5–30 m for reef regions.', tab: 'reef', metric: '°C' },
  { id: 'observing', name: 'Observation targeting', body: 'Cells ranked by σ × importance (cyclone-prone waters, reefs, fishing grounds), backed by σ calibration checks.', tab: 'observing', metric: '°C' },
];

export const PIPELINE_TEXT =
  'At T+1 day a scheduled job fetches near-real-time inputs and new Argo profiles, harmonises them, runs the ensemble on CPU via ONNX, adds climatology back, derives products and writes versioned, CF-compliant Zarr/NetCDF. A read-only API serves profiles, maps, indicators and skill. If too many inputs are missing, the system serves climatology with a visible flag instead of failing silently. Every file records model and input-product versions; the API is read-only and rate-limited.';
export const LIVE_VERIFICATION =
  'Each day’s new Argo profiles score the previous reconstruction, feeding a rolling skill panel and drift alert.';

export const PIPELINE_STEPS = [
  ['Fetch', 'Near-real-time SST, SSS, SLA, currents, winds; new Argo and glider profiles.'],
  ['Harmonise', 'Quality control, regrid to 0.25° daily, 7-day stack, climatology removal.'],
  ['Infer', 'Ensemble on CPU via ONNX Runtime. Missing inputs fall back to climatology with a flag.'],
  ['Derive', 'TCHP, D26, D20, MLD, heatwave flags, reef heat stress, observation targets.'],
  ['Deliver', 'Versioned CF-compliant Zarr/NetCDF and a read-only, rate-limited API.'],
  ['Verify', 'New Argo profiles score the previous day; rolling skill and drift alert.'],
];

export const TECH_STACK = [
  ['Data access', 'Copernicus Marine Toolbox, argopy', 'Scripted, reproducible downloads'],
  ['Processing', 'xarray, Dask, xESMF, Zarr', 'Out-of-core 4D grids; conservative regridding'],
  ['Modelling', 'PyTorch (AMP), W&B', 'Training, ablations, experiment tracking'],
  ['Baselines', 'scikit-learn, LightGBM', 'Classical skill reference'],
  ['Serving', 'ONNX Runtime, Prefect, FastAPI, S3 storage', 'CPU inference, daily scheduling, read-only API'],
  ['Interface', 'Streamlit + Plotly/Folium', 'Role-based maps and profiles'],
];

export const FEASIBILITY = {
  technical:
    'The domain is ~100×240 cells: one day of output is ~1.4 MB per field (~1 GB/year with σ), and GLORYS targets since 1993 total ~15 GB. Training fits a single GPU; inference takes seconds on CPU, so serving needs no GPU. All data is open, with no licence costs.',
  operational:
    'Staged build, demoable at each step: baselines → surface-only model → uncertainty and products → fusion and targeting. Precomputed daily outputs make the API a cheap lookup that scales horizontally; other basins need only new tiles and retraining.',
};

export const RISKS = [
  ['Target inherits Argo', 'Report GLORYS-vs-Argo ceiling; held-out floats'],
  ['Reprocessed-to-NRT shift', 'NRT test period; channel dropout'],
  ['Skill decays with depth', 'Per-level skill vs. climatology'],
  ['Unseen extremes', 'Ensemble spread + daily live verification'],
  ['Fusion leakage', 'Leave-floats-out evaluation'],
];

export const DIFFERENTIATION = [
  ['One model, two modes', 'Surface-only for coverage, fusion for operations.'],
  ['Uncertainty as a product', 'Usable for assimilation and for deciding where to observe next.'],
  ['Decisions, not just fields', 'Indicators built for Indian ocean-service users.'],
  ['Rigorous validation', 'Reference ceiling, baselines and depth-wise skill, not a single headline number.'],
];

export const SCOPE =
  'Core: surface-only model, baselines, evaluation, σ, products, dashboard. Differentiators: fusion, targeting, reef index.';
export const NEXT = 'Joint salinity reconstruction (density, barrier layers, sound speed), plain-language advisories generated from API outputs, and 7–30 day subsurface forecasting.';

export const ROADMAP = [
  ['Stage 1', 'Baselines', 'Climatology, linear regression, gradient-boosted trees'],
  ['Stage 2', 'Surface-only model', 'CNN–Transformer encoder and depth decoder'],
  ['Stage 3', 'Uncertainty and products', 'σ head, ensemble, decision products'],
  ['Stage 4', 'Fusion and targeting', 'In-situ channels, observation targets, reef index'],
  ['Next', 'Extensions', 'Salinity, advisories, 7–30 day forecasts'],
];

export const DATA_ACCESS = [
  ['Profiles and maps', 'Read-only API, rate-limited; per-day profiles, maps, indicators and skill'],
  ['Gridded archive', 'Versioned CF-compliant Zarr and NetCDF; model and input-product versions recorded in every file'],
  ['Assimilation users', 'Mean and σ at 15 standard depths on the 0.25° grid'],
];

export const REFERENCES = [
  ['Copernicus Marine Service, GLORYS12V1 Global Ocean Physics Reanalysis.', 'doi:10.48670/moi-00021', 'https://doi.org/10.48670/moi-00021'],
  ['Copernicus Marine Service, ARMOR3D Multi-Observation Global Ocean 3D T/S.', 'doi:10.48670/moi-00052', 'https://doi.org/10.48670/moi-00052'],
  ['Copernicus Marine Service, OSTIA Global SST Analysis.', 'doi:10.48670/moi-00168', 'https://doi.org/10.48670/moi-00168'],
  ['Copernicus Marine Service, Multi-Observation Global SSS.', 'doi:10.48670/moi-00051', 'https://doi.org/10.48670/moi-00051'],
  ['Copernicus Marine Service, DUACS Global Sea Level L4.', 'doi:10.48670/moi-00145', 'https://doi.org/10.48670/moi-00145'],
  ['ESR / NASA PO.DAAC, OSCAR v2.0 Ocean Surface Currents.', null, null],
  ['Remote Sensing Systems, CCMP v3 Ocean Surface Wind Vectors.', null, null],
  ['INCOIS, Gridded Argo Temperature (Live Access Server / ERDDAP).', null, null],
  ['Argo, Argo float data and metadata from the Global Data Assembly Centre, SEANOE.', 'doi:10.17882/42182', 'https://doi.org/10.17882/42182'],
];
