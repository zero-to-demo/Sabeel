/**
 * Everything the Today screen (or a day opened from the street) needs.
 *
 *   const { slots, progress, toggle, hijriLabel } = usePrayerTracking();
 *   const past = usePrayerTracking('2027-02-10');   // a day opened from the street
 */
import { useCallback, useEffect, useMemo, useState } from 'react';
import { DailyProgress, DayKey, LampLook, NoorMood, PrayerName, PrayerSlot, PrayerTimesResult } from '../types/prayer';
import { daysBetween } from '../services/dateUtils';
import { formatHijri, hijriForDayKey, monthLength, monthName } from '../services/islamicDateService';
import { lampLook, moodChangeIfMarked } from '../services/lampService';
import { cancelQazaReminder, syncPrayerReminders } from '../services/notificationService';
import { getNextPrayer, getPrayerSlots, getPrayerTimes } from '../services/prayerService';
import { getDailyProgress, togglePrayer, ToggleResult } from '../services/trackingService';
import { useSabeel } from './SabeelProvider';

export interface PrayerTracking {
  loading: boolean;
  dayKey: DayKey;
  isToday: boolean;
  isDemo: boolean;
  hijriLabel: string;
  /** "Day 14 of 30" / "Day 9 of Ramadan". */
  dayNumber: number;
  monthLength: number;
  monthName: string;
  /** Islamic month number (9 = Ramadan). */
  hijriMonth: number;
  /** Noor's look for this day (mood, colours, gold star, face on/off). */
  look: LampLook;
  /** For the qaza sheet: "Noor goes from happy to glowing". */
  moodChangeIfMarked: { from: NoorMood; to: NoorMood };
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
  const { markChanged } = app;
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

  const [reloads, setReloads] = useState(0);
  const load = useCallback(() => setReloads((n) => n + 1), []);

  useEffect(() => {
    let alive = true;
    getDailyProgress({ dayKey: key, today: app.today, adjustment, dhikrTarget, scope: app.scope }).then(
      (p) => alive && setProgress(p),
    );
    return () => {
      alive = false;
    };
  }, [key, app.today, adjustment, dhikrTarget, app.scope, app.dataVersion, reloads]);

  const slots = useMemo(() => {
    const records = progress?.dayKey === key ? progress.prayers : {};
    // Past days are open in full; future days are closed; today opens prayer by prayer.
    return getPrayerSlots(times, app.now, records, { demo: isDemo, dayOffset: offset });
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
      if (res.ok) {
        markChanged();
        // Qaza reminders: marking cancels this prayer's nudge; unmarking plans it again.
        if (!isDemo) {
          const update = res.marked ? cancelQazaReminder(key, prayer) : syncPrayerReminders(app.settings);
          update.catch(() => undefined);
        }
      }
      return res;
    },
    [key, app.today, app.todayTimes, app.scope, app.settings, isDemo, markChanged],
  );

  const hijri = hijriForDayKey(key, adjustment);
  const shown = progress?.dayKey === key ? progress : null;
  const look = lampLook(shown?.brightness ?? 0, {
    dhikrComplete: shown?.dhikrComplete,
    showFace: app.settings.showLampFaces,
  });

  return {
    loading: progress?.dayKey !== key,
    dayKey: key,
    isToday: offset === 0,
    isDemo,
    hijriLabel: formatHijri(hijri),
    dayNumber: hijri.day,
    monthLength: monthLength(hijri.year, hijri.month),
    monthName: monthName(hijri.month),
    hijriMonth: hijri.month,
    look,
    moodChangeIfMarked: moodChangeIfMarked(shown?.completedCount ?? 0),
    times,
    slots,
    progress: shown,
    nextPrayer: offset === 0 && !isDemo ? getNextPrayer(times, app.now) : null,
    toggle,
    reload: load,
  };
}
