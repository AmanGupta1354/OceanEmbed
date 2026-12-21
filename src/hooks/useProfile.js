import { getProfile } from '../data/products.js';
import { useAsync } from './useAsync.js';

export function useProfile(date, point, mode) {
  const key = point ? `${date}|${point.lat.toFixed(2)}|${point.lon.toFixed(2)}|${mode}` : null;
  return useAsync(key, () => getProfile(date, point.lat, point.lon, mode));
}
