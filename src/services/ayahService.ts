/** Ayah of the day. Works fully offline: the 30 ayahs are bundled with the app. */
import { DAILY_CONTENT, normalizeContentDay } from '../data/dailyContent';
import type { Ayah } from '../types/content';
import { DayKey } from '../types/prayer';
import { hijriForDayKey } from './islamicDateService';

/** The content day (1..30) for an app day: the day of the Islamic month. */
export function contentDayForKey(dayKey: DayKey, hijriAdjustment = 0): number {
  return normalizeContentDay(hijriForDayKey(dayKey, hijriAdjustment).day);
}

export function getAyahForDay(day: number): Ayah {
  return DAILY_CONTENT[normalizeContentDay(day) - 1].ayah;
}

export function getAyahOfTheDay(dayKey: DayKey, hijriAdjustment = 0): Ayah {
  return getAyahForDay(contentDayForKey(dayKey, hijriAdjustment));
}
