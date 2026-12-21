# OceanEmbed

Daily 3D subsurface ocean temperature for the North Indian Ocean (5-30N, 45-105E) at 0.25 deg, 15 depths (0-1000 m), with per-pixel uncertainty.

Team Dark Neuron: Aman Gupta, Darshan Davda, Mayuresh Gavankar.

## Install

```
npm install
```

Requires Node 20 or later.

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Production build to `dist/` |
| `npm run lint` | Run ESLint |
| `npm run preview` | Serve the production build |

Data layer in /src/data.

## Folder structure

```
src/
  components/   reusable UI (Map, Profile, Colorbar, Skeleton, Nav)
  pages/        Landing, Dashboard, tabs (Cyclone, Fisheries, Reef, Observing, Research)
  data/         client.js, fields.js, products.js (data layer)
  hooks/        useField, useProfile, useScrollReveal
  lib/          colormaps, geo helpers, formatters, constants
  styles/       tokens.css, globals.css
public/media/   ocean.mp4, ocean.jpg
docs/paper/     reference material
```

## Design tokens

Defined in `src/styles/tokens.css` via Tailwind `@theme`.

| Token | Hex |
|---|---|
| navy-950 | #04121F |
| navy-900 | #071E33 |
| navy-800 | #0B2B49 |
| navy-700 | #123F68 |
| blue-600 | #1B5E96 |
| blue-500 | #2878B5 |
| blue-400 | #4F9AD4 |
| blue-300 | #86BDE6 |
| blue-100 | #DCEBF7 |
| ink | #E8F1F8 |
| ink-muted | #9DB6CB |
| line | #1D4468 |
| heat-500 | #E8833A |
| heat-600 | #C9602A |
| ok | #3FA796 |
| light-bg | #F4F8FB |
| light-text | #0B2038 |

Type scale: 12 / 14 / 16 / 20 / 28 / 56 px. Weights 400 and 600. Radius 4 px maximum.
