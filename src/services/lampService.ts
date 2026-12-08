import { LampBrightness, PrayerName, PrayerRecord, PRAYERS } from '../types/prayer';

/** Light each marked prayer adds. Qaza adds the same as on time. */
export const LIGHT_PER_PRAYER = 20;

/** 0 → 0%, 1 → 20%, … 5 → 100%. Counts outside 0–5 are clamped. */
export function brightnessForCount(count: number): LampBrightness {
  const n = Math.max(0, Math.min(PRAYERS.length, Math.floor(count)));
  return (n * LIGHT_PER_PRAYER) as LampBrightness;
}

/** Brightness for a day's saved prayers. */
export function brightnessForPrayers(
  prayers: Partial<Record<PrayerName, PrayerRecord>>,
): LampBrightness {
  return brightnessForCount(countPrayers(prayers).completed);
}

export function countPrayers(prayers: Partial<Record<PrayerName, PrayerRecord>>) {
  let onTime = 0;
  let qaza = 0;
  for (const name of PRAYERS) {
    const r = prayers[name];
    if (!r) continue;
    if (r.status === 'qaza') qaza++;
    else onTime++;
  }
  return { completed: onTime + qaza, onTime, qaza };
}

/** 0–1, handy for SVG opacity: brightness / 100. */
export function brightnessToOpacity(brightness: LampBrightness): number {
  return brightness / 100;
}
