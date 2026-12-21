import { MS_PER_DAY } from './constants.js';

export const fmt = (v, digits = 1) => (v === null || v === undefined || Number.isNaN(v) ? '–' : v.toFixed(digits));

export function fmtLat(lat) {
  return `${Math.abs(lat).toFixed(2)}°${lat >= 0 ? 'N' : 'S'}`;
}

export function fmtLon(lon) {
  return `${Math.abs(lon).toFixed(2)}°${lon >= 0 ? 'E' : 'W'}`;
}

export const fmtTemp = (v, digits = 1) => (v === null || v === undefined ? '–' : `${v.toFixed(digits)} °C`);
export const fmtDepth = (v) => (v === null || v === undefined ? '–' : `${Math.round(v)} m`);

export function toIso(date) {
  return date.toISOString().slice(0, 10);
}

export function parseIso(str) {
  return new Date(`${str}T00:00:00Z`);
}

export function dayIndex(str) {
  return Math.floor(parseIso(str).getTime() / MS_PER_DAY);
}

export function dayOfYear(str) {
  const d = parseIso(str);
  return Math.floor((d.getTime() - Date.UTC(d.getUTCFullYear(), 0, 0)) / MS_PER_DAY);
}

export function addDays(str, n) {
  return toIso(new Date(parseIso(str).getTime() + n * MS_PER_DAY));
}

export function todayIso() {
  return toIso(new Date());
}

export function fmtShortDate(str) {
  const d = parseIso(str);
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', timeZone: 'UTC' });
}
