export function Skeleton({ className = '', label = 'Loading', style }) {
  return <div role="status" aria-label={label} className={`skeleton ${className}`} style={style} />;
}
