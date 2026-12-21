import { getSkill } from '../data/fields.js';
import { useAsync } from './useAsync.js';

export function useSkill(date) {
  return useAsync(`skill|${date}`, () => getSkill(date));
}
