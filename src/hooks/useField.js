import { getField } from '../data/fields.js';
import { useAsync } from './useAsync.js';

export function useField(date, depthIndex, layerId, mode, enabled = true) {
  const key = enabled ? `${date}|${depthIndex}|${layerId}|${mode}` : null;
  return useAsync(key, () => getField(date, depthIndex, layerId, mode));
}
