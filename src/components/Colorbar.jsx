import { COLORBAR_TICKS } from '../lib/constants.js';
import { cssGradient } from '../lib/colormaps.js';

export function Colorbar({ colormap, range, unit, label }) {
  const ticks = Array.from({ length: COLORBAR_TICKS }, (_, i) => range[1] - (i / (COLORBAR_TICKS - 1)) * (range[1] - range[0]));
  const digits = range[1] - range[0] <= 6 ? 1 : 0;
  return (
    <figure className="m-0 flex h-full w-[72px] shrink-0 flex-col items-start" aria-label={`Colour scale, ${label}, ${unit}`}>
      <figcaption className="num mb-1 text-xs text-ink-muted">{unit}</figcaption>
      <div className="flex min-h-0 flex-1 gap-1">
        <div className="w-2 border border-line" style={{ background: cssGradient(colormap) }} aria-hidden="true" />
        <ol className="num m-0 flex list-none flex-col justify-between p-0 text-xs text-ink-muted">
          {ticks.map((t) => (
            <li key={t}>{t.toFixed(digits)}</li>
          ))}
        </ol>
      </div>
    </figure>
  );
}
