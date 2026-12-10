/**
 * Today screen content, in one hook:
 *
 *   const { ayah, hadith, dhikr } = useDailyContent();
 *   const { count, target, complete, increment } = useDailyDhikr();
 *
 * `useDailyDhikr` plugs the day's dhikr target into the persistent counter, so
 * reaching the target turns the lamp gold (usePrayerTracking().progress.dhikrComplete).
 * Pass a dayKey to show another day (a lamp opened from the street).
 */
import { useMemo } from 'react';
import { DAILY_CONTENT } from '../data/dailyContent';
import { contentDayForKey } from '../services/ayahService';
import { DayKey } from '../types/prayer';
import { useDhikr } from './useDhikr';
import { useSabeel } from './SabeelProvider';

export function useDailyContent(dayKey?: DayKey) {
  const app = useSabeel();
  const key = dayKey ?? app.today;
  const adjustment = app.settings.hijriAdjustment;
  return useMemo(() => {
    const day = contentDayForKey(key, adjustment);
    return DAILY_CONTENT[day - 1];
  }, [key, adjustment]);
}

export function useDailyDhikr(dayKey?: DayKey) {
  const content = useDailyContent(dayKey);
  const counter = useDhikr(content.dhikr.target, dayKey);
  return { dhikr: content.dhikr, ...counter };
}
