/**
 * Everything the Today screen (or a day opened from the street) needs.
 *
 *   const { slots, progress, toggle, hijriLabel } = usePrayerTracking();
 *   const past = usePrayerTracking('2027-02-10');   // a day opened from the street
 */
import { useCallback, useEffect, useMemo, useState } from 'react';
import { DailyProgress, DayKey, PrayerName, PrayerSlot, PrayerTimesResult } from '../types/prayer';
import { daysBetween } from '../services/dateUtils';
import { formatHijri, hijriForDayKey } from '../services/islamicDateService';
import { getNextPrayer, getPrayerSlots, getPrayerTimes } from '../services/prayerService';
import { getDailyProgress, togglePrayer, ToggleResult } from '../services/trackingService';
import { useSabeel } from './SabeelProvider';

export interface PrayerTracking {
  loading: boolean;
  dayKey: DayKey;
  isToday: boolean;
  isDemo: boolean;
  hijriLabel: string;
  times: PrayerTimesResult;
  /** Five rows: time, whether the checkbox is open, and the saved record. */
  slots: PrayerSlot[];
  /** Brightness, counts, dhikr; null only before the first load. */
  progress: DailyProgress | null;
  /** Next prayer to begin (today only). */
  nextPrayer: { prayer: PrayerName; at: Date } | null;
  /** Tick/untick. Resolves with ok:false and a reason if it isn't allowed yet. */
  toggle: (prayer: PrayerName) => Promise<ToggleResult>;
  reload: () => void;
}

export function usePrayerTracking(dayKey?: DayKey, dhikrTarget?: number): PrayerTracking {
  const app = useSabeel();
  const key = dayKey ?? app.today;
  const offset = daysBetween(app.today, key);
  const isDemo = !!app.demo;
  const adjustment = isDemo ? 0 : app.settings.hijriAdjustment;
  const [progress, setProgress] = useState<DailyProgress | null>(null);

  const times = useMemo(
    () =>
      offset === 0
        ? app.todayTimes
        : getPrayerTimes(key, app.location, { method: app.settings.method, madhab: app.settings.madhab }),
    [key, offset, app.todayTimes, app.location, app.settings.method, app.settings.madhab],
  );

  const load = useCallback(async () => {
    const p = await getDailyProgress({ dayKey: key, today: app.today, adjustment, dhikrTarget, scope: app.scope });
    setProgress(p);
  }, [key, app.today, adjustment, dhikrTarget, app.scope]);

  useEffect(() => {
    load();
  }, [load, app.dataVersion]);

  const slots = useMemo(() => {
    const records = progress?.dayKey === key ? progress.prayers : {};
    // Past days are open in full; future days are closed; today opens prayer by prayer.
    const s = getPrayerSlots(times, app.now, records, isDemo || offset < 0);
    return offset > 0 ? s.map((x) => ({ ...x, available: false })) : s;
  }, [times, app.now, progress, key, isDemo, offset]);

  const toggle = useCallback(
    async (prayer: PrayerName) => {
      const res = await togglePrayer({
        dayKey: key,
        prayer,
        today: app.today,
        times: app.todayTimes,
        now: new Date(),
        scope: app.scope,
        demo: isDemo,
      });
      if (res.ok) app.markChanged();
      return res;
    },
    [key, app.today, app.todayTimes, app.scope, isDemo, app.markChanged],
  );

  return {
    loading: progress?.dayKey !== key,
    dayKey: key,
    isToday: offset === 0,
    isDemo,
    hijriLabel: formatHijri(hijriForDayKey(key, adjustment)),
    times,
    slots,
    progress: progress?.dayKey === key ? progress : null,
    nextPrayer: offset === 0 && !isDemo ? getNextPrayer(times, app.now) : null,
    toggle,
    reload: load,
  };
}
