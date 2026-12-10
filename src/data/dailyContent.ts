/**
 * The 30 days of offline content, bundled with the app (no network needed).
 * Day = day of the Islamic month, 1..30. A 29-day month simply never shows day 30.
 * Regenerate ayahs/hadiths with:  node scripts/buildContent.mjs
 */
import type { DailyContent } from '../types/content';
import { AYAHS } from './ayahs';
import { DHIKR } from './dhikr';
import { HADITHS } from './hadiths';

export { AYAHS, DHIKR, HADITHS };
export const CONTENT_DAYS = 30;

export const DAILY_CONTENT: DailyContent[] = Array.from({ length: CONTENT_DAYS }, (_, i) => ({
  day: i + 1,
  ayah: AYAHS[i],
  hadith: HADITHS[i],
  dhikr: DHIKR[i],
}));

/** Clamp any day number into 1..30 so content is always found. */
export function normalizeContentDay(day: number): number {
  if (!Number.isFinite(day)) return 1;
  return Math.min(CONTENT_DAYS, Math.max(1, Math.floor(day)));
}
