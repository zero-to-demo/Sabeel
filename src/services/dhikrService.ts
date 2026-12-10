/**
 * Dhikr of the day. The tap counter itself (saved after every tap, gold light at
 * the target) is `useDhikr` in src/hooks/useDhikr.ts; this gives it the day's text and target.
 */
import { DAILY_CONTENT, normalizeContentDay } from '../data/dailyContent';
import type { Dhikr } from '../types/content';
import { DayKey } from '../types/prayer';
import { contentDayForKey } from './ayahService';

export function getDhikrForDay(day: number): Dhikr {
  return DAILY_CONTENT[normalizeContentDay(day) - 1].dhikr;
}

export function getDhikrOfTheDay(dayKey: DayKey, hijriAdjustment = 0): Dhikr {
  return getDhikrForDay(contentDayForKey(dayKey, hijriAdjustment));
}
